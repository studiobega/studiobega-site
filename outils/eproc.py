"""Lit les avis e-Procurement (publicprocurement.be) comme un visiteur : ouvre chaque fiche publique et en tire
l'état (ouvert, attribué, préannonce), la date limite et les critères d'attribution avec leur poids.
Usage : python3 outils/eproc.py <lien ou identifiant> …   → JSON, un objet par marché.
Il faut www.publicprocurement.be dans les domaines autorisés de Claude (Paramètres › Capacités)."""
import json, re, shutil, sys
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
    return {'verdict': etat, 'part_prix': part, 'date_limite': dl and dl[:10], 'lots': lots}

def lire(ids):
    from playwright.sync_api import sync_playwright
    out = []
    with sync_playwright() as p:
        exe = shutil.which('google-chrome') or shutil.which('chromium')
        b = p.chromium.launch(**({'executable_path': exe} if exe else {}))
        page = b.new_page()
        for i in ids:
            try:
                with page.expect_response(lambda r: f'/publication-workspaces/{i}?' in r.url and r.ok, timeout=40000) as r:
                    page.goto(f'https://www.publicprocurement.be/publication-workspaces/{i}/general', timeout=40000)
                out.append({'id': i, **resume(r.value.json())})
            except Exception as e:
                out.append({'id': i, 'erreur': str(e).splitlines()[0][:200]})
            page.wait_for_timeout(1000)
        b.close()
    return out

if __name__ == '__main__':
    ids = list(dict.fromkeys(m.group(0) for a in sys.argv[1:] for m in [ID.search(a)] if m))
    print(json.dumps(lire(ids), ensure_ascii=False, indent=1))
