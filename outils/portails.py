"""Lit les documents publics des marchés étrangers (liens document-url-lot des avis TED), sans compte.
- vmp-rheinland.de, dtvp.de et autres « Satellite » (cosinex) : documents en accès direct ;
- marches-publics.gouv.fr (PLACE) : règlement de consultation et questions-réponses, en accès direct ;
- pmp.b2g.etat.lu (Luxembourg) : page du marché et avis complémentaire, en accès direct.
- PLACE et pmp : dossier complet, en téléchargement anonyme. Benjamin a accepté les conditions d'utilisation de ces deux
  portails (29/12/2026) ; la case n'est cochée que si le portail l'affiche. Aucun autre portail n'est concerné.
Usage : python3 outils/portails.py <lien> …   → JSON : dossier « textes », liste, passages sur les critères et les budgets."""
import json, os, re, sys, tempfile
from urllib.parse import unquote_plus, urlparse
import eproc

eproc.MOTS = re.compile(eproc.MOTS.pattern + r"|Zuschlagskriteri|Gewichtung|Auswahlkriteri|Beurteilungskrit|crit[èe]res? (?:de jugement|n° ?1)|jugement des offres", re.I)
INUTILE = re.compile(r'archive/|Pl(?:%25|ä|a)ne|Luftbild|Drohnen|Plangrund|Zeichen|Standortdok|Voruntersuch|Datenschutz|DSGVO|Sanktion|Eigenerkl|Vertragsbeding|Vertragsbestimm', re.I)

def nom_fichier(r, defaut):
    m = re.search(r'filename="?([^";]+)', r.headers.get('content-disposition', ''))
    return os.path.basename((m.group(1) if m else defaut).strip()) or defaut

CONDITIONS_OK = ('pmp.b2g.etat.lu', 'www.marches-publics.gouv.fr')
def dossier(page, d, h, lien):
    """Dossier complet en téléchargement anonyme (portails de type Atexo)."""
    page.goto(lien if lien.startswith('http') else f'https://{h}{lien}', timeout=60000); page.wait_for_timeout(2500)
    P = '[id$="EntrepriseFormulaireDemande_%s"]'
    page.locator(P % 'choixAnonyme').check(force=True); page.wait_for_timeout(1000)
    k = page.locator(P % 'accepterConditions')
    if k.count() and k.is_visible(): k.check(); print('conditions acceptées :', h, file=sys.stderr)
    page.locator('[id$="PAGE_validateButton"]').click(); page.wait_for_timeout(4000)
    with page.expect_download(timeout=240000) as x: page.locator('[id$="EntrepriseDownloadDce_completeDownload"]').click()
    x.value.save_as(os.path.join(d, 'dossier.zip'))

def lire(url, page, ctx):
    d = tempfile.mkdtemp(prefix='ted_'); h = urlparse(url).netloc; note = ''; complet = ''
    def garde(u, defaut):
        r = ctx.request.get(u, timeout=90000)
        if r.ok and len(r.body()) < 80e6: open(os.path.join(d, nom_fichier(r, defaut)), 'wb').write(r.body())
    page.goto(url, timeout=45000); page.wait_for_timeout(3000)
    if 'atellite' in page.url:
        racine = page.url.split('/documents')[0] + '/'
        for x in dict.fromkeys(a.get_attribute('href') for a in page.locator('a[href*="./documents/"]').all()):
            if re.search(r'\.(pdf|docx|zip)$', x, re.I) and not INUTILE.search(x): garde(racine + x[2:], unquote_plus(unquote_plus(x.split('/')[-1])).replace('/', '_'))
    else:
        t = page.evaluate("(document.querySelector('#main, main') || document.body).innerText")
        open(os.path.join(d, 'page.docx.txt'), 'w').write(t)
        for i, x in enumerate(dict.fromkeys(a.get_attribute('href') for a in page.locator('a').all())):
            if not x: continue
            if 'DemandeTelechargement' in x: complet = x; continue
            if re.search(r'DownloadReglement|DownloadComplement|avis-publie', x): garde(x if x.startswith('http') else f'https://{h}{x}', f'document{i}.pdf')
    if complet and h in CONDITIONS_OK:
        try: dossier(page, d, h, complet)
        except Exception as e: note = 'dossier complet pas téléchargé : ' + str(e).splitlines()[0][:150]
    elif complet: note = "dossier complet : demande d'accepter les conditions du portail"
    eproc.deballer(d); s, T = eproc.textes(d); B = []
    for f in sorted(os.listdir(s)): B += eproc.budgets(open(os.path.join(s, f)).read())
    p = os.path.join(d, 'page.docx.txt')
    return {'url': url, 'textes': s, 'liste': sorted(os.listdir(s)), 'page': open(p).read()[:6000] if os.path.exists(p) else None, 'documents': T[:5], 'references': eproc.refs_dossier(s), 'budget': list(dict.fromkeys(B))[:8], 'note': note}

if __name__ == '__main__':
    import shutil
    from playwright.sync_api import sync_playwright
    out = []
    with sync_playwright() as p:
        exe = shutil.which('google-chrome') or shutil.which('chromium')
        b = p.chromium.launch(**({'executable_path': exe} if exe else {})); c = b.new_context(accept_downloads=True, locale='fr-BE'); q = c.new_page()
        for u in sys.argv[1:]:
            try: out.append(lire(u, q, c))
            except Exception as e: out.append({'url': u, 'erreur': str(e).splitlines()[0][:200]})
        b.close()
    print(json.dumps(out, ensure_ascii=False, indent=1))
