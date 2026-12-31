"""Schéma Airtable pour Claude dans l'app studio : tables lues par l'app, champs inscriptibles (id, nom, type, choix).
Écrit dist/app/studio/schema-bega.php (servi seulement derrière la clé, par api.php?a=schema)."""
import json, os, sys, requests
BASE = "app96I5oQRuFkzTbc"
TABLES = {"tblXL8EAkTOyaAMv0","tblUMp5n4cMmvBs12","tblPXV1hhvz4ttoPk","tblbzLNq3B2BUefMe","tbl8SvCW4xtd7LtuT","tbloVXzfGfWUXzs1s",
          "tblG01HrZe3MMSw7N","tblU7IxRhqkKCbyog","tblgd2JBmD3n2CiDt","tblof4gKtY01Sa8Jx","tbl8azyiLCt376VFn","tbl6uPh1Xi9D6fFSA","tblMhMVgXk3M5lbtN","tbl7F1lMv0lhqRuZK","tblb9BwWYdnHZU212","tblpEvp9ICCykO0j5"}
CALC = {"formula","rollup","multipleLookupValues","count","autoNumber","createdTime","lastModifiedTime","createdBy","lastModifiedBy","button","aiText","externalSyncSource"}
r = requests.get(f"https://api.airtable.com/v0/meta/bases/{BASE}/tables", headers={"Authorization": "Bearer " + os.environ["AIRTABLE_TOKEN"]}, timeout=30)
r.raise_for_status()
out = {}
for t in r.json()["tables"]:
    if t["id"] not in TABLES: continue
    f = []
    for x in t["fields"]:
        if x["type"] in CALC: continue
        ch = [c["name"] for c in (x.get("options") or {}).get("choices", [])][:40]
        lk = (x.get("options") or {}).get("linkedTableId")
        f.append([x["id"], x["name"], x["type"]] + ([ch] if ch else [lk] if lk else []))
    out[t["id"]] = {"n": t["name"], "p": t["primaryFieldId"], "f": f}
dst = sys.argv[1] if len(sys.argv) > 1 else "dist/app/studio/schema-bega.php"
import base64
with open(dst, "w") as fh:
    fh.write("<?php return base64_decode('" + base64.b64encode(json.dumps(out, ensure_ascii=False).encode()).decode() + "');\n")
print(len(out), "tables")
