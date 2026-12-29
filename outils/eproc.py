"""Lit les avis e-Procurement (publicprocurement.be) comme un visiteur : ouvre chaque fiche publique et en tire
l'état (ouvert, attribué, préannonce), la date limite et les critères d'attribution avec leur poids.
Quand la répartition n'est pas dans l'avis (« Critères à lire »), télécharge le cahier des charges et rend les passages
qui parlent des critères (« passages ») ; les textes complets restent dans le dossier « textes ».
Pour tout marché ouvert, « cahier.textes » = dossier des documents en texte, à lire pour décrire le concept.
Usage : python3 outils/eproc.py <lien ou identifiant> …   → JSON, un objet par marché.
Il faut www.publicprocurement.be dans les domaines autorisés de Claude (Paramètres › Capacités)."""
import json, os, re, shutil, subprocess, sys, tempfile, zipfile
import xml.etree.ElementTree as ET

ID = re.compile(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}')
nom = lambda e: e.tag.rsplit('}', 1)[-1]
def sous(e, n): return [x for x in e.iter() if nom(x) == n]
def txt(e, n): return next((x.text.strip() for x in sous(e, n) if x.text and x.text.strip()), '')

def criteres(xml):
    """Par lot, les critères [{poids, prix, nom}] ; les lots identiques sont fusionnés."""
    lots = []
    for t in sous(ET.fromstring(xml.encode()), 'AwardingTerms'):
        L = []
        for c in sous(t, 'SubordinateAwardingCriterion'):
            n = txt(c, 'ParameterNumeric')
            L.append({'poids': float(n) if n else None, 'prix': txt(c, 'AwardingCriterionTypeCode') in ('price', 'cost'),
                      'nom': re.sub(r'\s+', ' ', txt(c, 'Name') or txt(c, 'Description'))[:300]})
        if L and L not in lots: lots.append(L)
    return lots

def attribution(xml):
    """Qui a eu le marché : [{lot, bureaux [{nom, ville}], montant}], nombre d'offres, date. Montant à 0 ou 1 € = pas publié."""
    R = ET.fromstring(xml.encode()); fils = lambda e, n: [x for x in e if nom(x) == n]
    res = next(iter(sous(R, 'NoticeResult')), None)
    if res is None: return None
    org = {}
    for o in sous(R, 'Company'):
        i = next((txt(x, 'ID') for x in fils(o, 'PartyIdentification')), '')
        n = next((txt(x, 'Name') for x in fils(o, 'PartyName')), '')
        v = next((txt(x, 'CityName') for x in fils(o, 'PostalAddress')), '')
        org[i] = {'nom': re.sub(r'\s+', ' ', n), 'ville': v}
    grp = {txt(t, 'ID'): [org[txt(x, 'ID')] for x in fils(t, 'Tenderer') if txt(x, 'ID') in org] for t in fils(res, 'TenderingParty')}
    offre = {txt(t, 'ID'): t for t in fils(res, 'LotTender')}
    signes = [txt(x, 'ID') for c in fils(res, 'SettledContract') for x in fils(c, 'LotTender')] or (list(offre) if len(offre) == 1 else [])
    G = []
    for i in dict.fromkeys(signes):
        t = offre.get(i)
        if t is None: continue
        m = next((float(txt(x, 'PayableAmount') or 0) for x in fils(t, 'LegalMonetaryTotal')), 0)
        G.append({'lot': next((txt(x, 'ID') for x in fils(t, 'TenderLot')), ''), 'montant': m if m > 1 else None,
                  'bureaux': next((grp.get(txt(x, 'ID'), []) for x in fils(t, 'TenderingParty')), [])})
    off = [int(float(txt(x, 'StatisticsNumeric') or 0)) for l in fils(res, 'LotResult') for x in fils(l, 'ReceivedSubmissionsStatistics') if txt(x, 'StatisticsCode') == 'tenders']
    return {'gagnants': G, 'offres': max(off) if off else None, 'date': next((txt(c, 'IssueDate')[:10] for c in fils(res, 'SettledContract') if txt(c, 'IssueDate')), ''),
            'sans_suite': bool(fils(res, 'LotResult')) and all(txt(l, 'TenderResultCode') == 'clos-nw' for l in fils(res, 'LotResult'))}

SOMME = re.compile(r'\d{1,3}(?:[ .\u00a0\u202f]\d{3})+(?:,\d+)?\s?(?:€|EUR|euros)', re.I)
def budgets(t):
    """Passages où un montant est donné près du mot travaux, coût, budget ou estimation, et les taux d'honoraires."""
    t = re.sub(r'\s+', ' ', t); P = []; fin = -1
    for m in SOMME.finditer(t):
        if m.start() < fin: continue
        x = t[max(0, m.start() - 170):m.end() + 130]
        if re.search(r'travaux|budget|co[uû]t|estim|enveloppe|raming|Kosten', x, re.I) and not re.search(r"assurance|chiffre d.affaires|p[ée]nalit|r[ée]f[ée]rences? ", x, re.I): P.append(x); fin = m.end() + 130
    for m in re.finditer(r"(?:taux|pourcentage)[^.]{0,40}honoraires[^.]{0,80}\d+(?:[.,]\d+)?\s?%", t, re.I): P.append(t[max(0, m.start() - 60):m.end() + 160])
    return P[:6]
texte_avis = lambda xml: ' '.join(dict.fromkeys(x.text for x in ET.fromstring(xml.encode()).iter() if nom(x) in ('Description', 'Note') and x.text))

def valeur(page, i, j):
    """Valeur des travaux d'un marché attribué : avis d'attribution, puis avis d'origine et cahier des charges du même dossier."""
    xml = ((j.get('versions') or [{}])[-1].get('notice') or {}).get('xmlContent') or ''
    R = ET.fromstring(xml.encode()); f = lambda n: [float(x.text) for x in sous(R, n) if x.text and float(x.text) > 1]
    out = {'budget': budgets(texte_avis(xml)), 'offre_basse': min(f('LowerTenderAmount'), default=None), 'offre_haute': max(f('HigherTenderAmount'), default=None), 'avis_origine': None}
    with page.expect_response(lambda r: f"/dossiers/{j['dossierId']}/publication-workspaces" in r.url and r.ok, timeout=30000) as r:
        page.goto(f'https://www.publicprocurement.be/publication-workspaces/{i}/related', timeout=40000)
    for w in r.value.json():
        if w.get('formType') != 'COMPETITION': continue
        out['avis_origine'] = w['id']
        x = ((w.get('versions') or [{}])[-1].get('notice') or {}).get('xmlContent') or ''
        if x: out['budget'] += budgets(texte_avis(x))
        try:
            d = cahier(page, w['id'])['textes']
            for t in sorted(os.listdir(d)): out['budget'] += budgets(open(os.path.join(d, t)).read())
        except Exception as e: out['cahier'] = str(e).splitlines()[0][:120]
        break
    out['budget'] = list(dict.fromkeys(out['budget']))[:8]
    return out

def ligne(a):
    """« Bureau (Ville) · montant · n offres », une ligne par bureau ; lots d'un même bureau additionnés."""
    if not a: return ''
    n = a['offres']; fin = f" · {n} offre{'s' if n > 1 else ''}" if n else ''
    if a['sans_suite']: return 'Sans suite' + (' · aucune offre reçue' if n == 0 else fin)
    B = {}
    for g in a['gagnants']:
        k = ' + '.join(f"{b['nom']} ({b['ville']})" if b['ville'] else b['nom'] for b in g['bureaux'])
        if k: B.setdefault(k, []).append(g['montant'])
    euro = lambda M: (f" · {round(sum(M)):,} €".replace(',', '.') + (f' ({len(M)} lots)' if len(M) > 1 else '')) if all(M) else ''
    return '\n'.join(k + euro(M) + fin for k, M in B.items())

def fourchette(l, v):
    """Ajoute « offres de X à Y € » à la ligne du lauréat quand l'avis publie la plus basse et la plus haute offre et que le prix retenu est dedans."""
    b, h = v.get('offre_basse'), v.get('offre_haute'); m = re.search(r' · ([\d.]+) €', l or '')
    if not (b and h and m) or '\n' in l or 'lots)' in l or h <= b: return l
    n = float(m.group(1).replace('.', '')); e = lambda x: f'{round(x):,}'.replace(',', '.')
    return f'{l} · offres de {e(b)} à {e(h)} €' if b * .99 <= n <= h * 1.01 else l

def resume(j):
    V = j.get('versions') or [{}]
    xml = (V[-1].get('notice') or {}).get('xmlContent') or ''
    lots = criteres(xml) if xml else []
    dl = next((v['submissionDeadline'] for v in reversed(V) if v.get('submissionDeadline')), None)
    etat = {'AWARD': 'Déjà attribué', 'PLANNING': 'Pas encore lancé'}.get(j.get('formType'))
    part, C = None, lots[0] if lots else []
    if C and all(c['prix'] for c in C) and (len(C) == 1 and C[0]['poids'] is None or sum(c['poids'] or 0 for c in C) >= 99.5): part = 100
    elif C and all(c['poids'] is not None for c in C):
        tot = sum(c['poids'] for c in C)
        # un prix seul noté sur moins de 100 = les autres critères ne sont pas dans l'avis
        part = round(sum(c['poids'] for c in C if c['prix']) / (100 if all(c['prix'] for c in C) else tot or 1) * 100)
    if C and any(re.search(r'voir (le )?(csc|cahier)', c['nom'], re.I) for c in C): part = None
    if not etat: etat = 'Critères à lire' if part is None else 'Prix seul' if part == 100 else 'Qualité jugée'
    out = {'verdict': etat, 'part_prix': part, 'date_limite': dl and dl[:10], 'lots': lots}
    if etat != 'Déjà attribué' and xml: out['references_avis'] = references(' . '.join(dict.fromkeys(x.text for x in ET.fromstring(xml.encode()).iter() if x.text and len(x.text) > 40)), 4)
    if etat == 'Déjà attribué' and xml: out['attribue_a'] = ligne(attribution(xml))
    return out

MOTS = re.compile(r"crit[èe]res?\s+d.\s?(attribution|adjudication|[ée]valuation)|gunningscriteri|crit[èe]res?\s+de\s+(s[ée]lection|classement)|pond[ée]ration|r[ée]partition des points", re.I)

REFS = re.compile(r"r[ée]f[ée]rences?\s+(?:de|en|d.|similaire|r[ée]cent|pertinent|exig|demand|minim|r[ée]alis|dans|pour|relativ|port)|capacit[ée]s?\s+technique|liste\s+des\s+(?:principaux\s+)?(?:services|missions|projets|r[ée]f)|chiffre\s+d.affaires|niveau\s+minimal|services\s+similaires|minimale?\s+Referenz|Mindest(?:anforderung|umsatz|standard)|Referenz(?:projekt|objekt|en)|vergleichbare\s+(?:Leistung|Projekt)|Jahresumsatz|referentie(?:s|project|opdracht)|technische\s+bekwaamheid|omzet", re.I)
def references(t, n=8):
    """Passages sur les références et capacités exigées ; ceux qui portent un montant, un nombre ou une surface d'abord."""
    t = re.sub(r'\s+', ' ', t); P, fin = [], -1
    for m in REFS.finditer(t):
        if m.start() < fin or '.....' in t[m.start():m.start() + 200]: continue
        fin = m.start() + 700; P.append(t[max(0, m.start() - 150):fin])
    P.sort(key=lambda x: -(4 * len(SOMME.findall(x)) + 2 * len(re.findall(r'm²|m2|derni[èe]res? ann|letzten|laatste|minimum|minimal|au moins|mindestens|ten minste', x, re.I)) + len(REFS.findall(x))))
    return P[:n]

def deballer(d):
    """Ouvre les zip et 7z, y compris imbriqués."""
    vus, encore = set(), True
    while encore:
        encore = False
        for r, _, F in list(os.walk(d)):
            for f in F:
                p = os.path.join(r, f)
                if p in vus or not f.lower().endswith(('.zip', '.7z')): continue
                vus.add(p); encore = True
                try:
                    if f.lower().endswith('.zip'): zipfile.ZipFile(p).extractall(p + '_x')
                    else:
                        import py7zr
                        py7zr.SevenZipFile(p).extractall(p + '_x')
                except Exception as e: print('illisible :', f, str(e)[:100], file=sys.stderr)

def textes(d):
    """Texte de chaque PDF et Word, avec les passages sur les critères ; les documents les plus parlants d'abord."""
    sortie, T = os.path.join(d, 'textes'), []
    os.makedirs(sortie, exist_ok=True)
    for r, _, F in list(os.walk(d)):
        for f in F:
            p = os.path.join(r, f); e = f.lower().rsplit('.', 1)[-1]
            cmd = ['pdftotext', '-layout', p, '-'] if e == 'pdf' else ['pandoc', '-t', 'plain', '--wrap=none', p] if e in ('docx', 'odt') else None
            if not cmd: continue
            try: t = subprocess.run(cmd, capture_output=True, timeout=120).stdout.decode('utf8', 'ignore')
            except Exception: continue
            t = re.sub(r'\n\s*\n+', '\n', re.sub(r'[ \t]{3,}', '  ', t))
            if len(t) < 200:
                T.append({'fichier': f, 'passages': [], 'note': 'scan sans texte : à lire en image', 'chemin': p}); continue
            open(os.path.join(sortie, f'{len(T):02d}_{f}.txt'), 'w').write(t)
            P, fin = [], -1
            for m in MOTS.finditer(t):
                if m.start() < fin: continue
                fin = m.start() + 1500; P.append(t[max(0, m.start() - 100):fin])
            # un passage avec des points ou des pour cent vaut plus qu'une simple mention
            P.sort(key=lambda x: -len(re.findall(r'\d+\s*(?:%|points|pts|/\s*\d+)', x)))
            if P: T.append({'fichier': f, 'passages': P[:4]})
    T.sort(key=lambda x: -sum(len(re.findall(r'\d+\s*(?:%|points|pts)', y)) for y in x['passages']))
    return sortie, T

def refs_dossier(s):
    """Les passages « références » de tout le dossier, avec le nom du document."""
    P = [(f[3:-4], x) for f in sorted(os.listdir(s)) if not re.search(r'DUME|ESPD|EEE', f) for x in references(open(os.path.join(s, f)).read(), 4)]
    P.sort(key=lambda y: -(4 * len(SOMME.findall(y[1])) + len(REFS.findall(y[1]))))
    return [{'fichier': f, 'passage': x} for f, x in P[:10]]

def cahier(page, i):
    """Télécharge tous les documents publics du marché et en sort les passages sur les critères."""
    d = tempfile.mkdtemp(prefix='csc_')
    page.goto(f'https://www.publicprocurement.be/publication-workspaces/{i}/documents', timeout=40000)
    page.wait_for_selector('tbody tr:has-text("202")', timeout=30000); page.wait_for_timeout(1500)
    page.evaluate("document.querySelectorAll('.v-snackbar,.v-footer').forEach(e=>e.remove())")
    with page.expect_download(timeout=120000) as x:
        page.locator('button:has-text("Download all"), button:has-text("Tout télécharger"), button:has-text("Alles downloaden")').first.click(force=True)
    x.value.save_as(os.path.join(d, 'documents.zip'))
    deballer(d); s, T = textes(d)
    return {'textes': s, 'liste': sorted(os.listdir(s)), 'documents': T[:5], 'references': refs_dossier(s)}

def lire(ids):
    from playwright.sync_api import sync_playwright
    out = []
    with sync_playwright() as p:
        exe = shutil.which('google-chrome') or shutil.which('chromium')
        b = p.chromium.launch(**({'executable_path': exe} if exe else {}))
        page = b.new_page(accept_downloads=True)
        for i in ids:
            try:
                with page.expect_response(lambda r: f'/publication-workspaces/{i}?' in r.url and r.ok, timeout=40000) as r:
                    page.goto(f'https://www.publicprocurement.be/publication-workspaces/{i}/general', timeout=40000)
                j = r.value.json(); m = {'id': i, **resume(j)}
                out.append(m)
                if m['verdict'] == 'Déjà attribué':
                    try: m['valeur'] = valeur(page, i, j); m['attribue_a'] = fourchette(m.get('attribue_a'), m['valeur'])
                    except Exception as e: m['valeur'] = {'erreur': str(e).splitlines()[0][:200]}
                if m['verdict'] != 'Déjà attribué':
                    try: m['cahier'] = cahier(page, i)
                    except Exception as e: m['cahier'] = {'erreur': str(e).splitlines()[0][:200]}
            except Exception as e:
                out.append({'id': i, 'erreur': str(e).splitlines()[0][:200]})
            page.wait_for_timeout(1000)
        b.close()
    return out

if __name__ == '__main__':
    ids = list(dict.fromkeys(m.group(0) for a in sys.argv[1:] for m in [ID.search(a)] if m))
    print(json.dumps(lire(ids), ensure_ascii=False, indent=1))
