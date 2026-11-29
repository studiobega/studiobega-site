# Carte relief BEGA · le système des points (contrat v1, 29/11/2026)

L'app (studiobega.be/relief/) peut changer de fond en comble. Ce contrat, lui, ne bouge pas :
un point posé aujourd'hui doit rester lisible par toutes les versions futures.

## Où vivent les points
Airtable BEGA BASE › table **Points** (tblIS58FfjoJdaSuU). Une ligne par point. Ne jamais renommer une colonne.

| Colonne | Contenu |
|---|---|
| Identifiant | identifiant unique donné par l'app (sert à fusionner, jamais de doublon) |
| Nom | nom du point |
| Territoire | semois, marche… (identifiant du territoire de la carte) |
| Dossier | P121, P120… |
| Type | belvedere (1,7 m) · tour (5 m au-dessus des arbres) · repere |
| Statut | propose · retenu · masque · supprime |
| Latitude / Longitude | WGS84, degrés décimaux (le GPS) |
| X Lambert 72 / Y Lambert 72 | EPSG:31370, mètres |
| Altitude sol (m), Hauteur (m) | sol au point, hauteur de l'œil ou de la tour |
| Couverture gagnée (%) | ce que le point ajoute à la veille au moment où il est gardé |
| Source | app · gps · claude |
| Note, Par, Créé le, Version contrat | |

Un point est rangé par ses coordonnées GPS et Lambert, jamais par une position dans une image ou une grille :
si la grille d'un territoire change (meilleur relief, autre emprise), le point reste au même endroit.

## Comment on lit et on écrit
Webhook Make « BEGA – Carte relief (studiobega.be/relief) ↔ Airtable Points » (scénario 8877509) :
https://hook.eu1.make.com/9u86mb729ykcwke4p73bvggxmavc7q3p

- lire : GET ?k=CODE&a=list&t=TERRITOIRE → { records: [{ id, fields }] } (points non supprimés, 100 max par appel)
- écrire : POST (formulaire) k=CODE, a=upsert, p=JSON des colonnes ci-dessus → { ok: true } (fusion sur Identifiant)
- code faux → 403

L'iPad garde tout en local et envoie dès qu'il a du réseau. Claude peut poser des points de la même façon (Source = claude).

## Ajouter un territoire
`territoire.py <id>` (relief Copernicus 30 m, ombrage LiDAR SPW, orthophoto 2023, PICC) puis `pack.py CODE <id>` (chiffrement),
une ligne dans data/territoires.json, et la publication du site.
