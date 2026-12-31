#!/usr/bin/env python3
"""Génère le site statique studiobega.be depuis data/.

Entrées
  data/projets.json          lignes Airtable (Site ✓), champs normalisés
  data/photos_manifest.json  [{code,k,id,...}] ordre des photos par projet
  data/photos/<attId>.jpg    photos (max 1600 px) rapatriées d'Airtable
  data/mockup/*.jpg          hero, duo, carte de contact, images test plan directeur

Sortie
  dist/   index.html (accueil), territoires/ activites/ habitat/ (une page par porte),
          (chaque lieu s'ouvre en fiche dans sa porte, /porte/#id), contact.html ; le studio est sur l'accueil (/#studio), assets/, img/, .htaccess

Usage : python3 -I build_site.py
"""
import json, html, os, re, shutil, unicodedata, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'data'
DIST = Path(os.environ.get('OUT') or ROOT / 'dist')
# V2=1 : la refonte (accueil en trois portes, page Studio avec la carte), construite à part pour l'aperçu /apercu/
V2 = os.environ.get('V2') == '1'
BASE = os.environ.get('BASE', '')
IMG = DIST / 'img'
e = lambda s: html.escape(s or '', quote=False)

# ---------- données ----------
P = json.load(open(DATA / 'projets.json'))
MAN = json.load(open(DATA / 'photos_manifest.json')) if (DATA / 'photos_manifest.json').exists() else []
PORTES = [('territoires', 'Territoires'), ('activites', 'Activités'), ('habitat', 'Habitat')]
PKEY = {n: k for k, n in PORTES}
# anciennes valeurs de « Site · Porte », au cas où une ligne n'a pas été rebasculée
PKEY.update({'Communes': 'territoires', 'Hôtellerie & commerces': 'activites', 'Promotion': 'habitat', 'Maisons': 'habitat'})

def slug(s, lig=True):
    # œ et æ n'ont pas de décomposition Unicode : sans ce remplacement ils disparaissent (« cur-de-nives »)
    if lig: s = s.replace('œ', 'oe').replace('Œ', 'Oe').replace('æ', 'ae').replace('Æ', 'Ae')
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    s = re.sub(r'[^a-zA-Z0-9]+', '-', s).strip('-').lower()
    return s or 'lieu'

def ph(s):  # placeholder du mockup → vide
    return '' if (not s or s.startswith('[')) else s

for p in P:
    p['id'] = slug(p['nom']) if ph(p['nom']) else slug(p['code'])
    p['pk'] = PKEY.get(p['porte'], 'territoires')
# ids uniques
seen = {}
for p in P:
    n = seen.get(p['id'], 0); seen[p['id']] = n + 1
    if n: p['id'] = f"{p['id']}-{n+1}"

# ---------- images ----------
from PIL import Image, ImageOps
FALLBACK = {  # images test du mockup, utilisées seulement si Airtable n'a pas de photo
    'P79': ['6bf52fbbb6c5bd363811c13f9982db33'], 'P98': ['6c72dd911871c2dab9dc1c02ea7ac5d3'],
    'OP17': ['a105e3318e80effe4ed8582fbc8fba86'],
}
def save(img, dst, w, q=82):
    img = ImageOps.exif_transpose(img).convert('RGB')
    if img.width > w: img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True); img.save(dst, 'JPEG', quality=q, optimize=True, progressive=True)

# Schémas dont le jaune est ramené au jaune BEGA (#FFD400), id de pièce jointe Airtable.
RECOLOR = {'att0sJfbGVF6vDiiV'}
def bega_yellow(im):
    """Remplace un jaune terne par #FFD400 en gardant l'anticrénelage (mélange avec le blanc)."""
    im = im.convert('RGB'); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            a = (min(r, g) - b) / 152
            if a <= 0.04: continue
            a = min(a, 1.0)
            px[x, y] = (min(255, round(r + 31 * a)), min(255, round(g + 4 * a)), max(0, round(b - 56 * a)))
    return im

def photos_for(p):
    """→ liste de (grande 1600, vignette 480, moyenne 900) en chemins relatifs dist/."""
    out = []
    mine = sorted([m for m in MAN if m['code'] == p['code']], key=lambda m: m['k'])
    srcs = [(DATA / 'photos' / f"{m['id']}.jpg") for m in mine]
    srcs = [s for s in srcs if s.exists()]
    if not srcs:
        srcs = [DATA / 'mockup' / f'{b}.jpg' for b in FALLBACK.get(p['code'], []) if (DATA / 'mockup' / f'{b}.jpg').exists()]
    for k, src in enumerate(srcs):
        big, th, mid = (IMG / p['id'] / f'{k+1}{x}.jpg' for x in ('', '-t', '-m'))
        if not (big.exists() and mid.exists()) or big.stat().st_mtime < src.stat().st_mtime or src.stem in RECOLOR:
            im = Image.open(src)
            if src.stem in RECOLOR: im = bega_yellow(im)
            save(im, big, 1600); save(im, th, 480, 78); save(im, mid, 900, 80)
        r = f"img/{p['id']}/{k+1}"
        out.append((r + '.jpg', r + '-t.jpg', r + '-m.jpg'))
    return out

# ---------- gabarit ----------
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Newsreader:ital,opsz,wght@1,6..72,400&family=Schibsted+Grotesk:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap" rel="stylesheet">'

FOOT = """    <footer class="foot">
      <div class="grp"><a href="https://www.instagram.com/studio_bega_/">Instagram</a><a href="https://www.facebook.com/studiobega.be">Facebook</a><a href="https://be.linkedin.com/company/studiobega">LinkedIn</a></div>
      <div>Studio BEGA, architectes · Rue Simon 43, 6990 Hotton, Belgique · <a href="tel:+32474634309">+32 474 63 43 09</a> · <a href="mailto:contact@studiobega.be">contact@studiobega.be</a> · © Studio Benjamin Gaspard SRL · TVA BE 0799.818.844 · <a href="/questions/">Questions</a></div>
    </footer>
"""
MENU = ([('/#projets', 'Projets'), ('/studio/', 'Studio')] if V2 else
        [('/territoires/', 'Territoires'), ('/activites/', 'Activités'), ('/habitat/', 'Habitat'), ('/contact.html', 'Contact')])
CT = ('Contact', 'Studio')
LOGO = '<a class="logo" href="/#accueil" aria-label="Studio BEGA, accueil">BEGA<span class="dot" aria-hidden="true"></span></a>'

# téléphone : les trois petites barres ouvrent le menu plein écran, comme l'ancien site
BURGER = '<button type="button" class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>'
def mobile_menu():
    items = ''.join(f'<a href="{h}"{" class=\"ct\"" if t in CT else ""}>{t}</a>' for h, t in ([] if V2 else [('/#accueil', 'Accueil')]) + MENU)
    return f'<div class="mnav" id="mnav" aria-hidden="true"><button type="button" class="mnav-x" aria-label="Fermer le menu">×</button><nav>{items}</nav></div>'

def nav(on):
    links = ''.join(f'<a href="{h}" class="{"on " if t == on else ""}{"ct" if t in CT else ""}">{t}</a>' for h, t in MENU)
    return f'    <nav class="nav" aria-label="Navigation">\n      {LOGO}\n      <div class="links">{links}</div>\n      {BURGER}\n    </nav>\n'

# version des feuilles : change dès que le CSS ou le JS change, les navigateurs reprennent alors la nouvelle version
VER = hashlib.sha1(b''.join((ROOT / 'assets' / x).read_bytes() for x in ('site.css', 'site.js'))).hexdigest()[:8]

def page(title, body, desc, img='/img/hero.jpg', canon=None, ld=''):
    return f"""<!doctype html>
<html lang="fr"{f' data-base="{BASE}"' if BASE else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#ffffff">{'<meta name="robots" content="noindex, nofollow">' if BASE else ''}
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="https://studiobega.be{img.split('?')[0]}"><meta property="og:type" content="website"><meta property="og:site_name" content="Studio BEGA"><meta property="og:locale" content="fr_BE">{f'<link rel="canonical" href="https://studiobega.be{canon}">' if canon and not BASE else ''}
<link rel="icon" href="/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v={VER}">{ld}
</head>
<body>
{body}
{mobile_menu()}
<script src="/assets/site.js?v={VER}" defer></script>
</body>
</html>
"""

def write(path, html_):
    f = DIST / path
    f.parent.mkdir(parents=True, exist_ok=True); f.write_text(html_)

DIST.mkdir(exist_ok=True)
PICS = {p['id']: photos_for(p) for p in P}
def abs_(r):
    """chemin absolu + empreinte du contenu (?v=…) : une photo remplacée change d'URL, le navigateur ne garde pas l'ancienne."""
    f = DIST / r
    return '/' + r + (f"?v={hashlib.sha1(f.read_bytes()).hexdigest()[:8]}" if f.exists() else '')

# ---------- les trois portes ----------
# Chaque porte : une phrase, quelques lignes qui posent la démarche pour ce public, puis la grille d'images.
DOORS = {
    'territoires': ("Un territoire se lit avant de se dessiner.",
                    "Une place, une rue, une rivière, un massif. Chaque territoire porte déjà sa logique : le relief, l'eau, les usages, ceux qui le traversent. BEGA la lit sur place, trouve la clé, et dessine à partir d'elle, du plan directeur à l'espace public."),
    'activites':   ("Un lieu d'activité vit de ce qu'il fait ressentir.",
                    "Un hôtel, un café, un commerce, un cinéma, un bureau. Le lieu porte le projet de celui qui l'exploite : ce qu'il veut offrir, à qui, et comment on y arrive. La clé réconcilie ce programme avec ce que le lieu sait déjà faire."),
    'habitat':     ("Habiter, c'est s'accorder à un lieu.",
                    "Une maison neuve, une ferme à rénover de fond en comble, des logements, un intérieur. Chaque projet part de ce qui est déjà là : le terrain, les murs, la vue, la lumière. La clé fait le lien entre ce qui existe et la façon dont on veut y vivre. Héloïse la prolonge à l'intérieur."),
}
if V2:   # textes de secteur resserrés : ils s'affichent sur l'accueil quand on filtre, et en tête de chaque galerie
    DOORS = {
        'territoires': ("Un territoire se lit avant de se dessiner.",
                        "Une vallée, un massif, une rivière, une rue, une place. À cette échelle, la clé guide les grandes décisions : où intervenir, quoi garder, comment relier. Plan directeur ou espace public, elle tient le cap pendant des années."),
        'activites':   ("Un lieu d'activité vit de ce qu'il fait ressentir.",
                        "Un hôtel, un café, un commerce, un cinéma, un bureau. La clé réconcilie ce que l'exploitant veut offrir avec ce que le lieu sait déjà faire."),
        'habitat':     ("Habiter, c'est s'accorder à un lieu.",
                        "Une maison neuve, une ferme à rénover, des logements, un intérieur. Le terrain, les murs, la vue et la lumière donnent la clé, et l'architecture d'intérieur la prolonge jusqu'au moindre détail."),
    }
NAMES = dict(PORTES)
# Les intros de galerie viennent d'Airtable (table « Textes », lignes « Galerie · Tous / Territoires / Activités / Habitat », Où = Site) :
# première ligne = la phrase forte, puis une ligne vide, puis le paragraphe. Sans la ligne Airtable, le texte en dur ci-dessus reste.
_TXT = json.load(open(DATA / 'textes.json')) if (DATA / 'textes.json').exists() else {}
def galerie(nom, defaut):
    blocs = [b.strip() for b in re.split(r'\n\s*\n', _TXT.get(f'Galerie · {nom}') or '') if b.strip()]
    return (blocs[0], ' '.join(' '.join(blocs[1:]).split())) if len(blocs) >= 2 else defaut
DOORS = {k: galerie(n, DOORS[k]) for k, n in PORTES}
bykey = {k: sorted([p for p in P if p['pk'] == k and ph(p['nom'])], key=lambda p: (p['ordre'] or 999, p['nom'])) for k, _ in PORTES}

def card(p):
    """Vignette : l'image, le nom, puis la fonction et le lieu. La clé se lit dans la fiche."""
    pics = PICS.get(p['id'])
    if not pics: return ''
    cle, nom = ph(p['cle']), ph(p['nom'])
    # dessous : deux mots, la fonction et le lieu ; la clé parle
    typ = (p['type'] or '').strip()
    sub = ' · '.join(x for x in ((typ[:1].upper() + typ[1:]) if typ else '', ph(p['lieu'])) if x)
    return (f'      <a class="card" href="/projets/{p["id"]}/" data-open="{p["id"]}"><span class="im"><img src="{abs_(pics[0][2])}" alt="{e(nom)}" loading="lazy"></span>'
            f'<span class="cap"><span class="nm">{e(nom)}</span><span class="cm">{e(sub)}</span></span></a>\n')

def fiche(p):
    """Contenu de la fiche qui s'ouvre dans la grille (caché jusqu'au clic)."""
    pics = PICS.get(p['id']) or []
    nom = ph(p['nom'])
    meta = ' · '.join(x for x in (ph(p['lieu']), p['type'], ph(p['annee']), ph(p['etat'])) if x)
    dem, cle, sorti, para = ph(p['dem']), ph(p['cle']), ph(p['sorti']), ph(p['para'])
    multi = '\n' in sorti
    sorti_h = ''.join(f'<span class="ln">{e(x.strip())}</span>' for x in sorti.split('\n') if x.strip()) if multi else e(sorti)
    dl = ''
    if dem:   dl += f'<div><dt class="lab">Demandé</dt><dd class="v">{e(dem)}</dd></div>'
    if sorti: dl += f'<div><dt class="lab">{"Pistes" if multi else "Sorti"}</dt><dd class="v">{sorti_h}</dd></div>'
    liens = [l.split('|', 1) for l in (p['liens'] or '').split('\n') if '|' in l]
    lk = ''.join(f'<a href="{u.strip()}" target="_blank" rel="noopener">{e(t.strip())}</a>' for t, u in liens if u.strip() and u.strip() != '#')
    n = len(pics)
    wide = lambda j: j == 0 or (j == n - 1 and (n - 1) % 2 == 1)  # 1re pleine largeur, puis par deux, dernière impaire pleine largeur
    imgs = ''.join(f'<img src="{abs_(b)}" alt="{e(nom)}" loading="lazy" data-zoom="{abs_(b)}">' for j, (b, t, m) in enumerate(pics))
    f1 = f'<figure class="f1"><img src="{abs_(pics[0][0])}" alt="{e(nom)}" data-zoom="{abs_(pics[0][0])}"></figure>' if pics else ''
    return f"""    <template id="f-{p['id']}">
      {f1}<div class="fh"><div><h2 class="nm">{e(nom)}</h2><div class="meta">{e(meta)}</div></div><button type="button" class="fx-x" aria-label="Fermer">×</button></div>
      {f'<p class="fcle"><span class="key">{e(cle)}</span></p>' if cle else ''}
      <div class="tx{' two' if para else ''}">{f'<dl>{dl}</dl>' if dl else ''}{f'<div class="det"><div class="lab">En détail</div><p class="para">{e(para)}</p>{f'<div class="links">{lk}</div>' if lk else ''}</div>' if para else (f'<div class="links">{lk}</div>' if lk else '')}</div>
      <div class="pics">{imgs}</div>
    </template>
"""

for k, n in PORTES:
    t, intro = DOORS[k]
    cards = ''.join(card(p) for p in bykey[k])
    body = f"""<div class="page"><div class="wrap">
{nav(n)}    <header class="col"><h1 class="h">{e(t)}</h1><p>{e(intro)}</p></header>
    <div class="grid">
{cards}    </div>
{FOOT}</div></div>
<div class="lb" id="lb" aria-hidden="true"><button type="button" class="lb-p" aria-label="Image précédente">‹</button><img src="" alt=""><button type="button" class="lb-n" aria-label="Image suivante">›</button><span class="lb-c"></span></div>"""
    _lg = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "CollectionPage", "url": f"https://studiobega.be/{k}/",
        "name": f"{n} — Studio BEGA", "description": intro, "isPartOf": {"@id": "https://studiobega.be/#site"},
        "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": ph(p_['nom']),
            "url": f"https://studiobega.be/projets/{p_['id']}/"} for i, p_ in enumerate(bykey[k])]}}, ensure_ascii=False) + '</script>'
    write(f'{k}/index.html', page(f'{n} — Studio BEGA', body, intro, canon=f'/{k}/', ld=_lg))

# ---------- images fixes ----------
for src, dst in [('7d27646bb9e84d280aaa51552a3d6afb', 'hero'), ('ec894847fb1cdd2dc482462924bcd351', 'duo'), ('18732aa0aa56be5aeb1bb35760702fa6', 'contact')]:
    s_ = DATA / 'mockup' / f'{src}.jpg'
    if s_.exists():
        save(Image.open(s_), IMG / f'{dst}.jpg', 2000 if dst == 'hero' else 1600, 84)

# ---------- accueil : le rideau, puis le discours en colonne, comme l'ancien site ----------
def pic(code, k=0):
    q = next((p for p in P if p['code'] == code and PICS.get(p['id'])), None)
    return abs_(PICS[q['id']][min(k, len(PICS[q['id']]) - 1)][0]) if q else ''
def lines(*xs): return ''.join(f'<p>{e(x)}</p>' for x in xs)
IMG_COL = pic('OP04')
# le schéma de l'ancien accueil (lire → la clé → le projet), gardé tel quel
shutil.copy(DATA / 'adobe' / 'schema-lire.png', IMG / 'schema-lire.png'); IMG_BANDEAU = '/img/schema-lire.png'
# « lire un lieu » : Benjamin sur place, la photo entière, en grand
_l1 = Image.open(DATA / 'accueil' / 'lire-1.jpg'); _l1 = _l1.crop((0, int(_l1.height * .30), _l1.width, _l1.height))  # ciel blanc rogné : il se fondait dans la page
save(_l1, IMG / 'lire-1.jpg', 2000, 84)
IDMAP = json.dumps({p['id']: p['pk'] for p in P}, ensure_ascii=False).replace('"', '&quot;')
def first_pic(k, code=None):
    L = [q for q in bykey[k] if PICS.get(q['id'])]
    if code: L = [q for q in L if q['code'] == code] or L
    return abs_(PICS[L[0]['id']][0][2]) if L else '/img/hero.jpg'
# une seule vraie clé sur l'accueil : Bouillon, lue dans Airtable, lien vers sa fiche
_ex = next((p for p in P if p['code'] == '23.14' and ph(p['cle'])), None)
EX = (f'<a class="ex" href="/{_ex["pk"]}/#{_ex["id"]}"><span class="exk"><span class="key">{e(ph(_ex["cle"]))}</span></span>'
      f'<span class="cm">{e(ph(_ex["nom"]))} · {e(ph(_ex["lieu"]))}</span></a>') if _ex else ''
portes = ''.join(f'<a class="door" href="/{k}/"><span class="im"><img src="{first_pic(k, "23.14" if k == "territoires" else None)}" alt="" loading="lazy"></span><span class="dn">{e(n)} <span class="ar" aria-hidden="true">→</span></span><span class="dt">{e(DOORS[k][0])}</span></a>' for k, n in PORTES)
index_body = f"""<section class="hero" id="hero" data-map="{IDMAP}">
  <img class="bg" src="/img/hero.jpg" alt="Bouillon vu du ciel : l'esplanade, le château, la Semois">
  <div class="veil" aria-hidden="true"></div>
  <button type="button" class="go" id="enter" aria-label="Entrer"></button>
  <nav class="nav" aria-label="Studio BEGA">{LOGO}</nav>
  <div class="txt"><h1>Tout est déjà là.</h1><p>Lire un lieu. Imaginer sa clé. Le réaliser.</p></div>
</section>
<div class="page site" id="site"><div class="wrap">
{nav('')}    <div class="col">
      <section><h2 class="h">Des lieux singuliers.</h2>{lines("Une place, un hôtel, une ferme, une maison.", "Chacun a déjà ce qu'il faut pour devenir unique.")}</section>
      <img class="wide" src="/img/lire-1.jpg" alt="Benjamin Gaspard sur place, face au paysage" loading="lazy">
      <section><h2 class="h">Un projet commence par une lecture.</h2>{lines("Ce que le lieu permet.", "Ce qu'il impose.", "Ce qu'il peut devenir.", "Et ce que vous voulez en faire.")}</section>
      <section><h2 class="h">Puis vient la clé.</h2>{lines("Ce qui rend le lieu singulier.", "Elle se trouve sur place, entre le lieu et votre projet.")}{EX}</section>
      <section><h2 class="h">Et le lieu se transforme.</h2>{lines("D'une vallée entière à une seule pièce.", "Dessiné à partir de la clé, construit jusqu'au dernier détail.")}</section>
      <img class="band" src="{IMG_BANDEAU}" alt="Lire le lieu, trouver la clé, faire le projet" loading="lazy">
      <section><h2 class="h">Des projets qui restent.</h2>{lines("Dans leur usage.", "Dans le temps.", "Dans ce qu'ils changent.")}<div class="doors">{portes}</div></section>
      <section id="studio"><h2 class="h">Le Studio.</h2>{lines("Architecture & stratégie de lieu.", "Benjamin Gaspard, architecte, trouve la clé sur place.", "Héloïse Collin, architecte d'intérieur, la prolonge à l'intérieur.", "Revaloriser ce qui existe. Construire quand le terrain le demande.", "Installé à Hotton. Projets en Wallonie, à Bruxelles et au Luxembourg.")}</section>
      <img class="ill" src="/img/duo.jpg" alt="Benjamin Gaspard et Héloïse Collin" loading="lazy">
    </div>
{FOOT}</div></div>"""
write('index.html', page('Studio BEGA — Architecture & stratégie de lieu, Ardenne', index_body,
    "Studio BEGA lit les lieux avant de dessiner : territoires, lieux d'activité, habitat. Architecture et plans directeurs en Wallonie, à Bruxelles et au Luxembourg."))

# ---------- CONTACT ----------
contact = f"""<div class="page"><div class="wrap">
{nav('Contact')}    <header class="col"><h1 class="h">Un lieu à imaginer.</h1><p>Le studio est à Hotton, au bord de l'Ourthe. Les lieux, eux, sont partout.</p></header>
    <div class="map">
      <img src="/img/contact.jpg" alt="Hotton vu du ciel : l'Ourthe, le pont, et le studio rue Simon">
      <span class="pin" aria-hidden="true"></span>
    </div>
    <dl class="addr">
      <div><span class="k">Mail</span><span class="v"><a href="mailto:contact@studiobega.be">contact@studiobega.be</a></span></div>
      <div><span class="k">Téléphone</span><span class="v"><a href="tel:+32474634309">+32 474 63 43 09</a></span></div>
      <div><span class="k">Studio</span><span class="v">Rue Simon 43<br>6990 Hotton, Belgique</span></div>
    </dl>
{FOOT}</div></div>"""
write('contact.html', page('Contact — Studio BEGA', contact, 'Studio BEGA, rue Simon 43, 6990 Hotton. contact@studiobega.be · +32 474 63 43 09'))

# ---------- V2 : la refonte (aperçu) ----------
# Accueil : le rideau, puis une porte par type de projet (un lieu la représente, avec sa clé).
# Studio : qui, la méthode, le duo, la carte des lieux, les coordonnées. Contact y est fondu.
if V2:
    import sys; sys.path.insert(0, str(ROOT)); import carte

    # Accueil = Projets (modèle OFFICE KGDVS / Carmody Groarke) : filtres en mots (Tout · portes), vues Images · Liste · Carte.
    # Images : défilé rythmé 1 · 2 · 3, la clé en phrase sous chaque projet. Le filtre affiche le texte du secteur.
    # Ordre : la vue Airtable « Site · Tous » (glisser une ligne = la déplacer dans « Tous ») ; dans chaque porte, la vue « Site ». Un clic ouvre la fiche dans sa galerie.
    from itertools import zip_longest
    rows = [[q for q in bykey[k] if PICS.get(q['id'])] for k, _ in PORTES]
    tous = [q for trio in zip_longest(*rows) for q in trio if q]
    # l'ordre de la vue Airtable « Site · Tous » quand il existe ; une ligne absente garde sa place à tour de rôle, en fin de liste
    tous = sorted(tous, key=lambda q: q.get('tous') or 9999)
    # rang dans sa catégorie (vue Airtable « Site ») : un filtre affiche les projets dans cet ordre-là, pas dans celui de « Tous »
    RANG_P = {q['id']: i for k, _ in PORTES for i, q in enumerate(bykey[k])}
    def tile(q, big):
        cle = ph(q['cle']); B, M = abs_(PICS[q['id']][0][0]), abs_(PICS[q['id']][0][2])
        return (f'<a class="sq" data-k="{q["pk"]}" data-o="{RANG_P[q["id"]]}" data-open="{q["id"]}" href="/projets/{q["id"]}/"><span class="im"><img src="{B if big else M}" data-b="{B}" data-m="{M}" alt="{e(ph(q["nom"]))}, {e(ph(q["lieu"]))}" loading="lazy"></span>'
                f'{f"<span class=\"ck\">{e(cle)}</span>" if cle else ""}<span class="cm">{e(ph(q["nom"]))} · {e(ph(q["lieu"]))}</span></a>')
    seq, i, n = [], 0, 0
    while i < len(tous):
        size = (1, 2, 3)[n % 3]; grp = tous[i:i + size]; i += size; n += 1
        seq.append(f'<div class="rw r{len(grp)}">' + ''.join(tile(q, len(grp) == 1) for q in grp) + '</div>')
    flt = f'<button type="button" class="on" data-f="">Tous<sup>{len(tous)}</sup></button>' + ''.join(
        f'<button type="button" data-f="{k}">{e(n)}<sup>{len(r)}</sup></button>' for (k, n), r in zip(PORTES, rows))
    vws = '<button type="button" class="on" data-v="img">Images</button><button type="button" data-v="list">Liste</button><button type="button" data-v="map">Carte</button>'
    TOUT = ("Des lieux singuliers, à toutes les échelles.",
            "Une vallée, une place, un musée, un café, une maison, une pièce. Chacun cache une clé, l'idée qui réunit ce que le lieu offre et ce que le projet demande. Chaque projet en porte la signature.")
    TOUT = galerie('Tous', TOUT)
    intros = f'<div class="sec" data-for=""><p class="sp">{e(TOUT[0])}</p><p>{e(TOUT[1])}</p></div>' + ''.join(
        f'<div class="sec" data-for="{k}" hidden><p class="sp">{e(DOORS[k][0])}</p><p>{e(DOORS[k][1])}</p></div>' for k, _ in PORTES)
    # Liste : en-têtes cliquables (petite flèche à droite de chaque colonne), tri alphabétique par nom par défaut
    import unicodedata
    _k = lambda t: unicodedata.normalize('NFD', ph(t)).encode('ascii', 'ignore').decode().lower()
    lhd = '<div class="lh"><span class="th" aria-hidden="true"></span>' + ''.join(f'<button type="button" data-c="{c}"{" class=\"on\"" if c == 0 else ""}>{t}<span class="ar" aria-hidden="true"></span></button>'
                                     for c, t in enumerate(('Projet', 'Lieu', 'Type', 'Année'))) + '</div>'
    # chaque ligne commence par une vignette : on reconnaît le projet avant de lire son nom
    lst = lhd + ''.join(f'<a class="li" data-k="{q["pk"]}" data-open="{q["id"]}" href="/projets/{q["id"]}/"><span class="th"><img src="{abs_(PICS[q["id"]][0][1])}" alt="" loading="lazy"></span>'
                  f'<span class="c ln">{e(ph(q["nom"]))}</span><span class="c">{e(ph(q["lieu"]))}</span>'
                  f'<span class="c">{e(NAMES[q["pk"]])}</span><span class="c">{e(ph(q["annee"]))}</span></a>' for q in sorted(tous, key=lambda q: _k(q['nom'])))
    # la carte : chaque lieu porte son identifiant, sa vignette et sa porte (le clic ouvre une carte de visite du lieu, puis sa fiche)
    CARTE, _inc = carte.build([q for q in tous if ph(q['lieu'])], lambda q: f"{q['id']}~{abs_(PICS[q['id']][0][1])}~{q['pk']}", DATA / 'carte' / 'fond.json')
    if _inc: print('carte : lieux sans coordonnées →', sorted(set(_inc)))
    CARTE = re.sub(r'<section class="lieux">.*?</section>', '', CARTE)
    moments = (f'<section class="pj" id="projets"><div class="bar"><div class="flt">{flt}</div><div class="vws">{vws}</div></div>{intros}'
               f'<div class="v" data-v="img"><div class="flow">{"".join(seq)}</div></div>'
               f'<div class="v" data-v="list" hidden><div class="lst">{lst}</div></div>'
               f'<div class="v" data-v="map" hidden>{CARTE}</div></section>\n'
               +
               '<div class="lb" id="lb" aria-hidden="true"><button type="button" class="lb-p" aria-label="Image précédente">‹</button><img src="" alt=""><button type="button" class="lb-n" aria-label="Image suivante">›</button><span class="lb-c"></span></div>\n')
    index2 = f"""<section class="hero" id="hero" data-map="{IDMAP}">
  <img class="bg" src="/img/hero.jpg" alt="Bouillon vu du ciel : l'esplanade, le château, la Semois">
  <div class="veil" aria-hidden="true"></div>
  <button type="button" class="go" id="enter" aria-label="Entrer"></button>
  <nav class="nav" aria-label="Studio BEGA">{LOGO}</nav>
  <div class="txt"><h1>Tout est déjà là.</h1><p>Lire un lieu. Imaginer sa clé. Le réaliser.</p></div>
</section>
<div class="page site" id="site"><div class="wrap">
{nav('Projets')}{moments}
{FOOT}</div></div>"""
    # fiche d'entreprise lue par Google (adresse, téléphone, zone) : sur l'accueil et sur Studio
    LD = '<script type="application/ld+json">' + json.dumps([{
        "@context": "https://schema.org", "@type": "WebSite", "@id": "https://studiobega.be/#site", "url": "https://studiobega.be/",
        "name": "Studio BEGA", "alternateName": ["Studio Bega", "BEGA architectes", "Studio Benjamin Gaspard"], "inLanguage": "fr-BE",
        "publisher": {"@id": "https://studiobega.be/#studio"}}, {
        "@context": "https://schema.org", "@type": "ProfessionalService", "@id": "https://studiobega.be/#studio",
        "name": "Studio BEGA", "alternateName": ["Studio Bega", "BEGA architectes"], "legalName": "Studio Benjamin Gaspard SRL", "url": "https://studiobega.be/",
        "description": "Studio d'architecture à Hotton, en Belgique : plans directeurs, espaces publics, lieux d'activité, lieux touristiques et de loisirs, maisons et intérieurs. Spécialisé dans les projets singuliers, partout en Wallonie, à Bruxelles et au Luxembourg.",
        "image": "https://studiobega.be/img/hero.jpg", "logo": "https://studiobega.be/apple-touch-icon.png",
        "telephone": "+32474634309", "email": "contact@studiobega.be", "vatID": "BE0799818844",
        "address": {"@type": "PostalAddress", "streetAddress": "Rue Simon 43", "postalCode": "6990", "addressLocality": "Hotton", "addressRegion": "Luxembourg", "addressCountry": "BE"},
        "areaServed": [{"@type": "AdministrativeArea", "name": "Wallonie"}] + [{"@type": "AdministrativeArea", "name": n} for n in ("Province de Luxembourg", "Province de Liège", "Province de Namur", "Province de Hainaut", "Province du Brabant wallon")] + [{"@type": "City", "name": "Bruxelles"}, {"@type": "Country", "name": "Belgique"}, {"@type": "Country", "name": "Luxembourg"}],
        "geo": {"@type": "GeoCoordinates", "latitude": 50.2659145, "longitude": 5.4514688}, "hasMap": "https://maps.google.com/?cid=7789908407824293605",
        "founder": {"@type": "Person", "name": "Benjamin Gaspard", "jobTitle": "Architecte"},
        "employee": [{"@type": "Person", "name": "Héloïse Collin", "jobTitle": "Architecte d'intérieur"}],
        "knowsAbout": ["architecture", "plan directeur", "espace public", "rénovation", "architecture d'intérieur", "scénographie", "lieu touristique", "lieu de loisirs", "équipement touristique", "hébergement touristique", "parc et site de loisirs", "projet hors norme", "lecture de site", "étude de faisabilité", "urbanisme wallon (CoDT)", "paysage"],
        "sameAs": ["https://www.instagram.com/studio_bega_/", "https://www.facebook.com/studiobega.be", "https://be.linkedin.com/company/studiobega"]
    }], ensure_ascii=False) + '</script>'
    write('index.html', page('Studio BEGA — Architectes à Hotton, Belgique', index2,
        "Studio BEGA, architectes à Hotton (Belgique) : lire un lieu, imaginer sa clé, le réaliser. Plans directeurs, espaces publics, lieux d'activité, maisons et intérieurs, partout en Belgique.", canon='/', ld=LD))

    # Studio, sur le modèle des pages « Office » des bureaux d'auteur : une phrase forte, la photo du duo en grand,
    # puis une grille éditoriale — rubrique à gauche, contenu à droite, filets fins — alignée sur le logo.
    # Une seule taille de texte pour tout le corps de page, deux couleurs (noir, gris) : net sur ordinateur comme sur téléphone.
    # Studio : un seul fil, aéré, sans grille ni filets — la phrase, le duo, qui on est, comment on travaille, où l'on est, comment appeler.
    # le manifeste vient d'Airtable (table « Textes », ligne « Manifeste ») ; sans elle, le texte d'origine ci-dessous
    _TX = json.load(open(DATA / 'textes.json')) if (DATA / 'textes.json').exists() else {}
    _M0 = """        <p>Nous croyons qu'un lieu en sait plus que nous. Son relief, son eau, sa lumière et ceux qui le traversent depuis des générations composent une sagesse que beaucoup de projets effacent. Notre travail commence par l'écouter.</p>
        <p>Nous lisons le site longtemps, avec le programme de celui qui le porte, jusqu'à ce qu'une idée s'impose. Nous l'appelons <span class="key">la clé</span> : l'endroit exact où ce que le lieu sait rejoint ce que le maître d'ouvrage désire.</p>
        <p>Cette idée devient la signature du projet. Elle guide le volume, la matière et la lumière jusqu'au dernier détail, avec la constance d'un fil tendu. C'est elle qui donne au lieu son caractère, cette présence que l'on ressent avant de la comprendre.</p>
        <p>Une idée juste rassemble. Du premier trait à la dernière pierre, tous ceux qui font le projet avancent dans la même direction. Le projet garde sa ligne, et chacun y gagne du temps et de l'argent : le programme, la technique, le calendrier et le budget tiennent. Nous nous y engageons.</p>
        <p>Certains lieux attendent encore qu'on les regarde. Ceux-là, nous les dessinons de notre propre initiative, pour montrer ce qu'ils peuvent devenir : une tour par massif ardennais, une île au cœur de Hotton, une seconde peau pour une tour de Liège.</p>
        <p>Demain, on construira moins et on transformera davantage. Une maison, un hôtel, une place ou un territoire : chaque fois, nous signons un lieu.</p>
"""
    # *mots* = en jaune (convention de la table Textes, la même que dans le dossier de presse)
    MANIF = (re.sub(r'\*(.+?)\*', r'<span class="key">\1</span>', ''.join(f'        <p>{e(b.strip())}</p>\n' for b in re.split(r'\n\s*\n', _TX['Manifeste']) if b.strip()))
             .replace("Nous l'appelons la clé", "Nous l'appelons <span class=\"key\">la clé</span>")) if _TX.get('Manifeste') else _M0
    studio = f"""<div class="page"><div class="wrap">
{nav('Studio')}    <article class="sf">
      <div class="sf-l">
      <h1 class="sf-h">Chaque lieu a sa clé.</h1>
      <div class="sf-t">
{MANIF}      </div>
      </div>
      <div class="sf-r">
      <figure class="sf-duo"><img src="/img/duo.jpg" alt="Héloïse Collin et Benjamin Gaspard" loading="lazy">
        <figcaption>Héloïse Collin, architecte d'intérieur — Benjamin Gaspard, architecte fondateur</figcaption></figure>
      <div class="sf-dl" id="contact">
        <a href="tel:+32474634309"><span class="k">Téléphone</span><span class="v">+32 474 63 43 09</span><span class="ar" aria-hidden="true">→</span></a>
        <a href="mailto:contact@studiobega.be"><span class="k">E-mail</span><span class="v">contact@studiobega.be</span><span class="ar" aria-hidden="true">→</span></a>
        <a href="https://maps.google.com/?q=Rue+Simon+43,+6990+Hotton" target="_blank" rel="noopener"><span class="k">Studio</span><span class="v">Rue Simon 43, 6990 Hotton</span><span class="ar" aria-hidden="true">↗</span></a>
      </div>
      </div>
      <section class="sf-refs" aria-label="Références">
        <div><h2>Commanditaires</h2><ul><li>Ville de Bouillon</li><li>Ville de La Roche-en-Ardenne</li><li>Commune de Hotton</li><li>Commune de Martelange</li><li>Commune de Léglise</li><li>Commune de Vaux-sur-Sûre</li><li>Ville de Beauraing et Province de Namur</li><li>Bastogne War Museum</li><li>Centre culturel de Stavelot et Trois-Ponts</li></ul></div>
        <div><h2>Marchés publics remportés</h2><ul><li>Esplanade du château, Bouillon — avec UMAN</li><li>Centre d'interprétation, La Roche-en-Ardenne</li><li>Cinéma Plaza, Hotton</li><li>Grand-Rue, Martelange</li><li>Site du football de Sibret, Vaux-sur-Sûre</li></ul></div>
        <div><h2>Presse</h2><ul><li><a href="https://www.tvlux.be/actu/info/patrimoine/studio-bega-reve-d-un-nouveau-quai-du-rempart-a-bouillon_53473" target="_blank" rel="noopener">TV Lux — Studio BEGA rêve d'un nouveau quai du Rempart à Bouillon, 2026</a></li><li><a href="/parutions/entreprendre-aujourdhui-236.pdf" target="_blank" rel="noopener" data-page="/parutions/entreprendre-aujourdhui-236.jpg" data-legende="Entreprendre Aujourd'hui n° 236, décembre 2026, p. 22. Page recomposée d'après le magazine.">Entreprendre Aujourd'hui — Studio BEGA repense les lieux qui font vivre le Luxembourg belge, 2026</a></li><li><a href="https://www.rtbf.be/article/hotton-le-cinema-plaza-sera-renove-en-2027-11832336" target="_blank" rel="noopener">RTBF — Le Plaza sera rénové en 2027, 2026</a></li><li><a href="https://www.lavenir.net/regions/luxembourg/hotton/2026/11/04/le-nouveau-visage-du-plaza-a-ete-devoile-mardi-soir-au-conseil-communal-de-hotton-le-projet-a-ete-revise-de-fond-en-comble-YGWM3J4EW5H2FLFUOPZEE7HFGA/" target="_blank" rel="noopener">L'Avenir — Le nouveau visage du Plaza, 2026</a></li><li><a href="https://www.tvlux.be/actu/info/patrimoine/hotton-le-plaza-vivra-mais-combien-va-t-il-couter_53001" target="_blank" rel="noopener">TV Lux — Le Plaza vivra, 2026</a></li><li><a href="https://www.lavenir.net/regions/luxembourg/2026/08/26/incendie-dans-les-hautes-fagnes-tour-a-tour-un-programme-pour-sauver-les-forets-ardennaises-K55KOIORIZHSRJXYFSKTNH6SDE/" target="_blank" rel="noopener">L'Avenir — Tour à Tour, un programme pour les forêts ardennaises, 2026</a></li><li><a href="https://www.sudinfo.be/id1154354/article/2026-05-26/le-centre-de-la-roche-en-ardenne-se-cherche-un-nouveau-souffle-cest-un-projet" target="_blank" rel="noopener">Sudinfo — Le centre de La Roche se cherche un nouveau souffle, 2026</a></li></ul></div>
      </section>
    </article>
{FOOT}</div></div>"""
    write('studio/index.html', page('Studio — Studio BEGA, architectes à Hotton', studio,
        "Chaque lieu a sa clé. Studio BEGA réunit le lieu, le programme et l'envie de celui qui le porte pour en faire un lieu exceptionnel, à toutes les échelles, de l'implantation au détail intérieur. Rue Simon 43, 6990 Hotton · +32 474 63 43 09", canon='/studio/', ld=LD))
    # une page par projet : /projets/<id>/ — chaque vignette, ligne ou point de carte y mène (comme chez les bureaux de référence) ; précédent / suivant suivent l'ordre de « Tous »
    for n_, q in enumerate(tous):
        prv, nxt = tous[n_ - 1], tous[(n_ + 1) % len(tous)]
        pnav = (f'<nav class="pp-nav" aria-label="Projets"><a href="/projets/{prv["id"]}/"><span>Précédent</span>{e(ph(prv["nom"]))}</a>'
                f'<a href="/projets/{nxt["id"]}/"><span>Suivant</span>{e(ph(nxt["nom"]))}</a></nav>')
        inner = re.search(r'<template id="f-[^"]+">(.*)</template>', fiche(q), re.S).group(1)
        inner = re.sub(r'<button type="button" class="fx-x"[^>]*>×</button>', '', inner).replace('<h2 class="nm">', '<h1 class="nm">').replace('</h2>', '</h1>', 1)
        nom, lieu, cle = ph(q['nom']), ph(q['lieu']), ph(q['cle'])
        desc = ' '.join(x for x in (cle, ph(q['dem']), f"{NAMES[q['pk']]} · {lieu} · Studio BEGA, architecture et plans directeurs en Wallonie.") if x)
        body_p = f"""<div class="page"><div class="wrap">
{nav('Projets')}    <article class="pp"><a class="pp-back" href="/#projets">← Tous les projets</a>
      <div class="mbox pp-box">{inner}</div>{pnav}</article>
{FOOT}</div></div>
<div class="lb" id="lb" aria-hidden="true"><button type="button" class="lb-p" aria-label="Image précédente">‹</button><img src="" alt=""><button type="button" class="lb-n" aria-label="Image suivante">›</button><span class="lb-c"></span></div>"""
        # fiche lisible par les moteurs et les assistants IA : le projet (lieu, demande, clé, résultat) et le fil d'Ariane
        _u = f'https://studiobega.be/projets/{q["id"]}/'
        _ld = {"@context": "https://schema.org", "@type": "CreativeWork", "@id": _u + '#projet', "url": _u, "name": nom, "inLanguage": "fr-BE",
               "genre": ph(q.get('type')) or NAMES[q['pk']], "about": NAMES[q['pk']],
               "description": ' '.join(x for x in (ph(q['dem']), cle, ph(q.get('sorti')), ph(q.get('para'))) if x),
               "image": ['https://studiobega.be' + abs_(x[0]).split('?')[0] for x in PICS[q['id']][:4]],
               "creator": {"@id": "https://studiobega.be/#studio"}, "publisher": {"@id": "https://studiobega.be/#studio"},
               "isPartOf": {"@id": "https://studiobega.be/#site"}}
        if lieu: _ld["contentLocation"] = {"@type": "Place", "name": lieu, "address": {"@type": "PostalAddress", "addressLocality": lieu, "addressCountry": "BE"}}
        if ph(q.get('etat')): _ld["creativeWorkStatus"] = ph(q['etat'])
        _y = re.findall(r'(?:19|20)\d\d', ph(q.get('annee')) or '')
        if _y: _ld["dateCreated"] = _y[0]
        _bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
               {"@type": "ListItem", "position": 1, "name": "Studio BEGA", "item": "https://studiobega.be/"},
               {"@type": "ListItem", "position": 2, "name": NAMES[q['pk']], "item": f"https://studiobega.be/{q['pk']}/"},
               {"@type": "ListItem", "position": 3, "name": nom, "item": _u}]}
        LDP = '<script type="application/ld+json">' + json.dumps([_ld, _bc], ensure_ascii=False) + '</script>'
        write(f'projets/{q["id"]}/index.html', page(f'{nom} — {lieu} · Studio BEGA', body_p, desc[:300], abs_(PICS[q['id']][0][0]), f'/projets/{q["id"]}/', ld=LDP))
    # Questions : page discrète (hors menu, micro lien en pied de page), écrite d'abord pour les moteurs et les assistants IA.
    # Si la table Textes a une ligne « Questions » (une question par ligne commençant par « ? », la réponse en dessous), elle remplace ce texte.
    _FQ0 = [
        ("Qu'est-ce que Studio BEGA ?", "Studio BEGA (prononcé « Béga ») est un studio d'architecture installé à Hotton, en Ardenne belge. Il a été fondé par Benjamin Gaspard, architecte, et travaille avec Héloïse Collin, architecte d'intérieur. Le studio conçoit des plans directeurs, des espaces publics, des lieux d'activité, des maisons et des intérieurs."),
        ("Studio BEGA a-t-il un lien avec le fabricant de luminaires BEGA ?", "Non. Studio BEGA est un studio d'architecture belge, sans aucun lien avec la marque allemande de luminaires BEGA. Le nom vient de Benjamin Gaspard, son fondateur. Site : studiobega.be."),
        ("Où intervient Studio BEGA ?", "Le studio est basé à Hotton, en province de Luxembourg, et intervient en Wallonie, à Bruxelles et au Grand-Duché de Luxembourg. Ses projets se trouvent notamment à Bouillon, La Roche-en-Ardenne, Bastogne, Hotton, Durbuy, Rendeux, Érezée, Martelange, Vaux-sur-Sûre, Somme-Leuze, Beauraing, Stavelot, Liège et Yvoir. Le studio se déplace partout en Wallonie quand un lieu le demande."),
        ("Quels types de projets réalisez-vous ?", "Trois familles. Les territoires : plans directeurs, espaces publics, places, berges, sites entiers. Les activités : hôtels, hébergements touristiques, commerces, cinémas, musées, scénographies, bureaux. L'habitat : maisons neuves, rénovations lourdes, fermes à reprendre, logements, architecture d'intérieur."),
        ("Prenez-vous les projets qui ne rentrent dans aucune case ?", "Oui, c'est même le cœur du studio. Un programme sans modèle (un lieu de loisirs, un site touristique, un ensemble de gîtes et d'ateliers, une volière, une promenade géologique, un terrain de football qui devient le parc du village) demande d'abord une lecture du lieu et du projet avant tout dessin. Studio BEGA a mené ce type de projet à Érezée (volière touristique), à Somme-Leuze (Plis de Famenne), à Vaux-sur-Sûre (site du football de Sibret), à La Roche-en-Ardenne (gîtes, atelier et maison) et à travers les massifs ardennais (Tour à Tour). Le studio peut aussi accompagner un porteur de projet avant l'achat du terrain : recherche de site, consultation des communes, faisabilité urbanistique."),
        ("Qu'est-ce que la clé d'un projet ?", "Chaque projet de Studio BEGA part d'une lecture longue du lieu : son relief, son eau, sa lumière, ses usages, et le programme de celui qui le porte. La clé est l'idée qui naît de cette lecture, le point où ce que le lieu sait rejoint ce que le maître d'ouvrage désire. Elle guide ensuite tout le projet, de l'implantation au détail."),
        ("Travaillez-vous pour les communes et les pouvoirs publics ?", "Oui. Studio BEGA a remporté des marchés publics pour l'esplanade du château de Bouillon (avec UMAN), le centre d'interprétation de La Roche-en-Ardenne, le cinéma Plaza à Hotton, la Grand-Rue de Martelange et le site du football de Sibret (Vaux-sur-Sûre)."),
        ("Travaillez-vous pour les particuliers ?", "Oui : construction d'une maison, rénovation, transformation d'une ferme, seconde résidence, régularisation. Le studio accompagne le projet de l'esquisse au permis d'urbanisme, puis pendant le chantier."),
        ("Faites-vous de l'architecture d'intérieur ?", "Oui. Héloïse Collin, architecte d'intérieur, prolonge la clé du projet à l'intérieur : aménagement, matières, lumière, mobilier sur mesure, pour des maisons comme pour des commerces, restaurants ou hébergements."),
        ("Comment commence une mission ?", "Par une rencontre sur le lieu. On regarde le site, on écoute le programme et l'envie de celui qui le porte, avant tout dessin. Une offre suit, détaillée étape par étape."),
        ("Comment contacter Studio BEGA ?", "Par téléphone au +32 474 63 43 09, par e-mail à contact@studiobega.be, ou au studio, Rue Simon 43, 6990 Hotton, Belgique."),
    ]
    _FQ = _FQ0
    if _TX.get('Questions'):
        _FQ, _q = [], None
        for l in _TX['Questions'].splitlines():
            l = l.strip()
            if l.startswith('?'): _q = [l[1:].strip(), '']; _FQ.append(_q)
            elif l and _q: _q[1] = (_q[1] + ' ' + l).strip()
        _FQ = [tuple(x) for x in _FQ if x[1]] or _FQ0
    _fqh = ''.join(f'        <h2>{e(q_)}</h2>\n        <p>{e(a_)}</p>\n' for q_, a_ in _FQ)
    _fql = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "url": "https://studiobega.be/questions/",
        "mainEntity": [{"@type": "Question", "name": q_, "acceptedAnswer": {"@type": "Answer", "text": a_}} for q_, a_ in _FQ]}, ensure_ascii=False) + '</script>'
    write('questions/index.html', page('Questions — Studio BEGA, architectes à Hotton', f"""<div class="page"><div class="wrap">
{nav('')}    <article class="faq"><h1 class="h">Questions</h1>
{_fqh}    </article>
{FOOT}</div></div>""", "Studio BEGA, studio d'architecture à Hotton (Belgique) : qui nous sommes, où nous intervenons, quels projets, comment commence une mission.", canon='/questions/', ld=_fql + LD))
    # plan du site pour Google
    urls = ['/', '/studio/', '/questions/', '/territoires/', '/activites/', '/habitat/'] + [f'/projets/{q["id"]}/' for q in tous]
    _today = __import__('datetime').date.today().isoformat()
    _imgs = {f'/projets/{q["id"]}/': ['https://studiobega.be' + abs_(x[0]).split('?')[0] for x in PICS[q['id']][:6]] for q in tous}
    (DIST / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
        + ''.join(f'  <url><loc>https://studiobega.be{u}</loc><lastmod>{_today}</lastmod>'
                  + ''.join(f'<image:image><image:loc>{i}</image:loc></image:image>' for i in _imgs.get(u, [])) + '</url>\n' for u in urls) + '</urlset>\n')
    # Google Search Console : fichier de vérification du site (ne pas supprimer, sinon la propriété est perdue)
    (DIST / 'googleabd13bafbcc1a0b9.html').write_text('google-site-verification: googleabd13bafbcc1a0b9.html')
    # llms.txt : la carte d'identité du studio pour les assistants IA (ChatGPT, Perplexity, Claude…), régénérée à chaque publication
    _lt = ['# Studio BEGA', '',
           "> Studio d'architecture à Hotton (Belgique). Studio BEGA lit un lieu, trouve sa clé et la réalise : plans directeurs, espaces publics, lieux d'activité, lieux touristiques et de loisirs, maisons et intérieurs, partout en Wallonie, à Bruxelles et au Luxembourg.", '',
           "Studio BEGA prend en particulier les projets singuliers, sans modèle tout fait (site de loisirs, lieu touristique, ensemble de gîtes et d'ateliers, équipement de village), y compris avant l'achat du terrain : recherche de site, consultation des communes, faisabilité urbanistique.", '',
           'Fondé par Benjamin Gaspard, architecte, avec Héloïse Collin, architecte d\'intérieur. Société : Studio Benjamin Gaspard SRL, TVA BE 0799.818.844.',
           'Adresse : Rue Simon 43, 6990 Hotton, Belgique · Téléphone : +32 474 63 43 09 · E-mail : contact@studiobega.be', '',
           '## Pages', '- [Projets](https://studiobega.be/#projets) : tous les lieux, triés en Territoires, Activités et Habitat',
           '- [Studio](https://studiobega.be/studio/) : la démarche, l\'équipe, les commanditaires, la presse, le contact',
           '- [Questions](https://studiobega.be/questions/) : les réponses courtes sur le studio', '',
           '## Projets']
    _lt += [f"- [{ph(q['nom'])} — {ph(q['lieu'])}](https://studiobega.be/projets/{q['id']}/)" + (f" : {ph(q['cle'])}" if ph(q['cle']) else '') for q in tous]
    _lt += ['', '## Ailleurs', '- [LinkedIn](https://be.linkedin.com/company/studiobega)', '- [Instagram](https://www.instagram.com/studio_bega_/)', '- [Facebook](https://www.facebook.com/studiobega.be)']
    _lt.insert(_lt.index('## Projets'), '- [Tout le contenu en texte](https://studiobega.be/llms-full.txt) : chaque projet en entier, et le manifeste')
    (DIST / 'llms.txt').write_text('\n'.join(_lt) + '\n')
    # llms-full.txt : tout le site en texte brut, d'un seul tenant — un assistant IA lit l'ensemble en une visite
    _lf = _lt[:_lt.index('## Pages')] + ['## Manifeste', '']
    _mb = re.split(r'\n\s*\n', _TX['Manifeste']) if _TX.get('Manifeste') else re.sub('<[^>]+>', '', _M0).split('\n')
    _lf += [' '.join(re.sub(r'\*(.+?)\*', r'\1', b).split()) for b in _mb if b.strip()]
    for k, n in PORTES:
        _lf += ['', f'## {n}', '', DOORS[k][0] + ' ' + DOORS[k][1]]
        for q in [q for q in tous if q['pk'] == k]:
            _lf += ['', f"### {ph(q['nom'])} — {ph(q['lieu'])}", f"https://studiobega.be/projets/{q['id']}/",
                    ' · '.join(x for x in (ph(q.get('type')), ph(q.get('annee')), ph(q.get('etat'))) if x)]
            for lab, key in (('Demandé', 'dem'), ('La clé', 'cle'), ('Sorti', 'sorti'), ('En détail', 'para')):
                if ph(q.get(key)): _lf.append(f"{lab} : {ph(q[key]).strip()}")
    _lf += ['', '## Questions'] + [x for q_, a_ in _FQ for x in ('', f'### {q_}', a_)]
    (DIST / 'llms-full.txt').write_text('\n'.join(_lf) + '\n')
    _bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User',
             'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'meta-externalagent', 'MistralAI-User', 'CCBot']
    (DIST / 'robots.txt').write_text('# Les assistants IA sont les bienvenus : tout le studio en texte sur /llms.txt et /llms-full.txt\n'
        + ''.join(f'User-agent: {b}\n' for b in _bots) + 'Allow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: https://studiobega.be/sitemap.xml\n')
    # l'ancienne page Contact mène au bas de Studio
    write('contact.html', f'<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url={BASE}/studio/#contact"><link rel="canonical" href="{BASE}/studio/#contact">')

# ---------- assets, redirections, favicon ----------
(DIST / 'assets').mkdir(exist_ok=True)
shutil.copy(ROOT / 'assets' / 'site.css', DIST / 'assets' / 'site.css')
shutil.copy(ROOT / 'assets' / 'site.js', DIST / 'assets' / 'site.js')
# les parutions (page Studio › Presse) : un PDF + son image, ouverts dans une fenêtre par site.js (lien data-page)
shutil.copytree(ROOT / 'assets' / 'parutions', DIST / 'parutions', dirs_exist_ok=True)
# formulaire client « votre dossier » (page autonome, noindex) : studiobega.be/dossier/?ref=26.74&nature=Particulier
# → webhook Make → Airtable Contacts. Le fichier est dans assets/, copié tel quel.
(DIST / 'dossier').mkdir(exist_ok=True)
shutil.copy(ROOT / 'assets' / 'dossier.html', DIST / 'dossier' / 'index.html')
# les apps (PWA, noindex), copiées telles quelles depuis assets/app/ :
#   studiobega.be/app/clients/?k=CLÉ  app clients « BEGA · Votre projet » → webhook Make → Airtable (Projets › Espace · Clé) ;
#                                       source de référence : kDrive Le Système/01_Outils/app-client
#   studiobega.be/app/studio/?k=CLÉ    app du studio (Aujourd'hui · Agenda · Le studio) → webhook Make « BEGA – App studio » → Airtable
#                                       sa page Outils › Carte = assets/app/studio/carte/ (relief 3D, projets, trames, impression ;
#                                       ex-app autonome /app/cartographie/, fondue dans l'app studio le 11/12/2026)
# Les anciennes adresses /app/?k=… et /app/relief/ redirigent (voir .htaccess plus bas) ; assets/app/sw.js et
# assets/app/relief/sw.js retirent les anciens service workers. Une nouvelle app = un dossier de plus sous assets/app/.
shutil.copytree(ROOT / 'assets' / 'app', DIST / 'app', dirs_exist_ok=True)
emp = DATA / 'empreinte.txt'
(DIST / 'build.json').write_text(json.dumps({'empreinte': emp.read_text().strip() if emp.exists() else ''}))
# favicon : le gros rond jaune, seul, sans fond (PNG : Safari ignore les SVG)
shutil.copy(ROOT / 'assets' / 'favicon.png', DIST / 'favicon.png'); shutil.copy(ROOT / 'assets' / 'apple-touch-icon.png', DIST / 'apple-touch-icon.png')

# anciennes adresses Adobe Portfolio → fiche dans sa porte. RewriteRule [NE] : le « # » de l'ancre passe tel quel
# (Redirect/RedirectMatch l'encoderaient en %23). Correspondance exacte, sans quoi /studio attraperait /studio.html.
redir = ['RewriteEngine On', 'RewriteCond %{HTTPS} off', 'RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]',
         'ErrorDocument 404 /index.html', 'AddDefaultCharset UTF-8',
         # les pages se revérifient à chaque visite ; style, script et images versionnés restent en cache
         '<IfModule mod_headers.c>', '<FilesMatch "\\.(html|json)$">', 'Header set Cache-Control "no-cache"', '</FilesMatch>',
         '<FilesMatch "\\.(css|js)$">', 'Header set Cache-Control "public, max-age=31536000"', '</FilesMatch>',
         # les service workers des apps (sw.js) : jamais en cache, sinon une app installée (Safari sur Mac) reste sur une vieille version
         '<FilesMatch "^sw\\.js$">', 'Header set Cache-Control "no-cache"', '</FilesMatch>', '</IfModule>']
R = lambda src, dst: redir.append(f'RewriteRule ^{src}/?$ {dst} [R=301,L,NE]')
old = json.load(open(DATA / 'old_slugs.json')) if (DATA / 'old_slugs.json').exists() else {}
# anciennes adresses Adobe → la page du projet (Google y transfère son référencement), sinon la fiche dans sa galerie
bycode = {p['code']: (f"/projets/{p['id']}/" if V2 and PICS.get(p['id']) else f"/{p['pk']}/#{p['id']}") for p in P}
for s_, code in old.items():
    if code in bycode: R(re.escape(s_.lstrip('/')), bycode[code])
# adresses d'avant le 31/12/2026, où le « œ » disparaissait (/projets/cur-de-nives/) → la bonne adresse
ids = {p['id'] for p in P}
for p in P:
    o_ = slug(p['nom'], lig=False) if ph(p['nom']) else p['id']
    if V2 and o_ not in ids and PICS.get(p['id']): R('projets/' + re.escape(o_), f"/projets/{p['id']}/")
if V2:   # la refonte : /studio/ est une vraie page ; l'ancienne page Contact et l'aperçu y mènent
    R(r'studio\.html', '/studio/'); R(r'contact(\.html)?', '/studio/#contact'); R('accueil', '/'); R('apercu(/.*)?', '/')
else:
    R(r'studio(\.html)?', '/#studio'); R('contact', '/contact.html'); R('accueil', '/')
R('sites', '/territoires/'); R('maisons', '/habitat/')
# les apps (29/11/2026) : /app/?k=… → /app/clients/?k=… (la clé suit), /app/relief/… → /app/cartographie/…
redir += [r'RewriteRule ^app/(relief/|cartographie/)?sw\.js$ - [L]',
          r'RewriteRule ^app/?(index\.html)?$ /app/clients/ [R=301,L]',
          r'RewriteRule ^app/(relief|cartographie)(/.*)?$ /app/studio/?p=carte [R=301,L]']
# anciennes adresses Adobe encore vues par Google en 404 (Search Console, nov. 2026)
R('preuves', '/studio/'); R('projets', '/#projets'); R('test', '/')
R('copie-de-renovation-dune-batisse-ardennaise', '/habitat/')
if old.get('/copie-de-aguesses-1') in bycode: R('copie-de-aguesses', bycode[old['/copie-de-aguesses-1']])
(DIST / '.htaccess').write_text('\n'.join(redir) + '\n')

n_img = sum(1 for _ in IMG.rglob('*.jpg'))
print(f"ok — {len(P)} lieux, {n_img} images, dist/ = {sum(f.stat().st_size for f in DIST.rglob('*') if f.is_file())//1024} Ko")
