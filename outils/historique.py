"""L'historique d'un acheteur public belge : qui a déjà eu ses marchés d'architecture et d'études, à quel prix, contre combien d'offres.
Lit la recherche publique d'e-Procurement comme un visiteur (avis d'attribution du même acheteur), puis chaque avis.
Usage : python3 outils/historique.py "La Sambrienne" "CPAS de Bruxelles|OCMW Brussel" …   (| = autres noms du même acheteur)
→ JSON {acheteur: [{date, objet, gagnants, offres, offre_basse, offre_haute, lien}]}, les plus récents d'abord.
Pendant qu'un marché est ouvert, personne ne publie qui a remis offre : l'historique, ce sont les attributions passées."""
import json, os, re, shutil, sys, unicodedata
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from eproc import attribution, ligne, sous

U = 'https://www.publicprocurement.be/api/sea/search/publications'
CPV = ['71000000', '71200000', '71210000', '71220000', '71221000', '71222000', '71223000', '71230000', '71240000', '71241000', '71242000', '71250000',
       '71300000', '71310000', '71320000', '71400000', '71410000', '71420000', '71500000', '71520000', '71530000', '71540000']
# ce qui n'est pas de l'architecture : géomètre, amiante, ascenseurs, sécurité-santé, essais…
HORS = re.compile(r'amiante|asbest|g[ée]om[èe]tre|landmeter|ascenseur|liften|pr[ée]vention|coordinat|s[ée]curit[ée]|veiligheid|essais? de sol|sondage|assurance|HVAC|informatique', re.I)
plat = lambda s: unicodedata.normalize('NFD', str(s)).encode('ascii', 'ignore').decode().lower()
fr = lambda L: next((x['text'] for l in ('FR', 'NL', 'DE', 'EN') for x in (L or []) if x.get('language') == l and x.get('text')), '')

def historique(acheteurs, n=5):
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as p:
        exe = shutil.which('google-chrome') or shutil.which('chromium')
        b = p.chromium.launch(**({'executable_path': exe} if exe else {})); page = b.new_page()
        with page.expect_request(lambda r: r.url == U, timeout=60000) as q: page.goto('https://www.publicprocurement.be/bda', timeout=60000)
        H = {k: v for k, v in q.value.headers.items() if k.lower() not in ('content-length', 'host')}
        for a in acheteurs:
            noms = [plat(x) for x in a.split('|')]; vus, L = set(), []
            try:
                for t in a.split('|'):
                    for pg in (1, 2, 3):
                        r = page.request.post(U, headers=H, data=json.dumps({'includeOrganisationChildren': True, 'page': pg, 'pageSize': 100, 'terms': t, 'cpvCodes': CPV}))
                        J = r.json().get('publications', [])
                        for x in J:
                            org = plat(' '.join(o.get('text', '') for o in (x.get('organisation') or {}).get('organisationNames', [])))
                            w = x.get('publicationWorkspaceId') or x.get('id')
                            if w in vus or not any(m in org for m in noms): continue
                            if 'RESULT' not in json.dumps([x.get(k) for k in ('noticeSubType', 'publicationType', 'formType')]).upper() and not str(x.get('noticeSubType')) in ('29', '30', '31', '32', '33', '34', '35', '36', '37', 'E4'): continue
                            ti = fr((x.get('dossier') or {}).get('titles'))
                            if HORS.search(ti) or not str((x.get('cpvMainCode') or {}).get('code', '')).startswith(('710', '7120', '7121', '7122', '7124', '7125', '714')): continue
                            vus.add(w); L.append((x.get('publicationDate') or x.get('dispatchDate') or '', w, ti, x))
                        if len(J) < 100: break
                H_ = []
                for d, w, titre, x in sorted(L, key=lambda e: e[0], reverse=True):
                    if len(H_) == n: break
                    try:
                        with page.expect_response(lambda r: f'/publication-workspaces/{w}?' in r.url and r.ok, timeout=40000) as r:
                            page.goto(f'https://www.publicprocurement.be/publication-workspaces/{w}/general', timeout=40000)
                        xml = ((r.value.json().get('versions') or [{}])[-1].get('notice') or {}).get('xmlContent') or ''
                        A = attribution(xml)
                        if not A or not A['gagnants']: continue
                        R = ET.fromstring(xml.encode()); f = lambda k: [float(e.text) for e in sous(R, k) if e.text and float(e.text) > 1]
                        H_.append({'date': A['date'] or d[:10], 'objet': titre, 'gagnants': ligne(A), 'offres': A['offres'], 'offre_basse': min(f('LowerTenderAmount'), default=None),
                                   'offre_haute': max(f('HigherTenderAmount'), default=None), 'lien': f'https://www.publicprocurement.be/publication-workspaces/{w}/general'})
                    except Exception as e: H_.append({'erreur': str(e).splitlines()[0][:150], 'objet': titre})
                    page.wait_for_timeout(800)
                out[a] = H_
            except Exception as e: out[a] = [{'erreur': str(e).splitlines()[0][:200]}]
        b.close()
    return out

if __name__ == '__main__': print(json.dumps(historique(sys.argv[1:]), ensure_ascii=False, indent=1))
