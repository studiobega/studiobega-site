/* Carte BEGA · boîte à outils, trames et impression — v20 (14/12/2026)
   app.js reste le moteur (fonds, relief, projets, enregistrement). Ce fichier n'utilise que ses données et son API :
   localStorage bega-carto-projets, window.carteBEGA (la carte) et window.BEGAcarto (ouvrir, fermer, conf, garder).
   Boîte à outils : Projet · Périmètre · Trames (+ Perspective) · Couches · Fond · Réglages (impression comprise).
   Tout ce qui se règle par projet va dans sa conf (périmètre, trames, dessins, repères) et part dans Airtable
   avec lui (BEGAcarto.garder) ; sans projet, la même conf reste sur l'appareil. */
(() => {
const $ = id => document.getElementById(id);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const SPW = (s, ly) => `${/^https:/.test(s) ? s : "https://geoservices.wallonie.be/arcgis/rest/services/" + s}/MapServer/export?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=512,512&format=png32&transparent=true${ly ? '&layers=' + ly : ''}&f=image`;

/* Les trames, dans l'ordre de la méthode : d'abord ce que la Région publie, ensuite ce qui se relève sur place.
   src = couches SPW (WalOnMap) ; une trame sans src se construit uniquement avec des points chauds. */
const TRAMES = [ // src : [clé, nom, service SPW ou null si lu dans OpenStreetMap / calculé, couches WalOnMap] — tout ce qui est libre et disponible (v5)
  { id: 'bleue', nom: 'Bleue', c: '#3E7C9B', src: [['picc', 'Eau du PICC (berges, plans d’eau)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:28,29,30'], ['hydro', 'Lit des cours d’eau', 'EAU/RES_HYDRO_WAL'], ['alea', 'Aléa inondation', 'EAU/ALEA_INOND', 'show:2'], ['zi', 'Zones inondées', 'EAU/ZONES_INONDEES', 'show:0'], ['ruissel', 'Axes de ruissellement', 'EAU/LIDAXES', 'show:1'],
    ['humide', 'Zones humides · OSM', null], ['baignade', 'Baignade', 'EAU/BAIGNADE', 'show:1,2'], ['moulins', 'Moulins', 'EAU/MOULINS_HYDRO']] },
  { id: 'verte', nom: 'Verte', c: '#5E8456', src: [['haies', 'Haies, alignements, arbres isolés (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:14,15'], ['boisp', 'Bois et bosquets (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:17'], ['walous', 'Agriculture, sylviculture, friches (WALOUS)', 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', 'show:2'], ['foret', 'Forêts', 'FORET/MASQUES_FORESTIERS'], ['prairies', 'Prairies et cultures · OSM', null], ['parcs', 'Parcs, jardins, cimetières · OSM', null],
    ['pds', 'Espaces verts (PdS)', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:22'], ['arbres', 'Arbres et haies remarquables', 'FAUNE_FLORE/AHREM', 'show:0,1,3'],
    ['ouvert', 'Sols ouverts (IA)', null], ['canopee', 'Arbres et arbustes (IA)', null], ['mineral', 'Sols minéraux (IA)', null], ['berges', 'Berges 14 m', null], ['liaison', 'Liaisons écologiques', 'AMENAGEMENT_TERRITOIRE/L_ECOLO']] },
  { id: 'mobilite', nom: 'Mobilité', c: '#7A62A8', src: [['voirie', 'Voiries et chemins (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:21'], ['ouvrages', 'Ponts et ouvrages (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:12'], ['routes', 'Routes', 'MOBILITE/RES_ROUTIER_REGIONAL'], ['pied', 'À pied · OSM', null], ['velo', 'À vélo · OSM', null], ['ponts', 'Ponts et passerelles · OSM', null],
    ['ravel', 'RAVeL', 'MOBILITE/RAVEL_VELOROUTES'], ['anciennes', 'Anciennes voies ferrées', 'MOBILITE/LIGNES_SNCB_SNCV_DESAFFECT'], ['rail', 'Train', 'MOBILITE/AOT_RESEAUFER'],
    ['mineral', 'Surfaces minérales (IA)', null], ['bus', 'Arrêts de bus · OSM', null], ['parkings', 'Parkings · OSM', null], ['covoit', 'Covoiturage', 'MOBILITE/AIRES_COVOITURES', 'show:0']] },
  { id: 'patrimoine', nom: 'Patrimoine et vues', c: '#B0563F', src: [['culte', 'Lieux de culte (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:11'], ['vues', 'Vues (PdS)', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:15,16,17'], ['adesa', 'Vues ADESA', 'AMENAGEMENT_TERRITOIRE/ADESA'],
    ['iche', 'Intérêt culturel (PdS)', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:18'], ['classe', 'Biens classés', 'AMENAGEMENT_TERRITOIRE/BC_PAT', 'show:0,1,2'], ['exc', 'Patrimoine exceptionnel', 'AMENAGEMENT_TERRITOIRE/PAT_EXC'],
    ['protect', 'Zones de protection', 'AMENAGEMENT_TERRITOIRE/BC_PAT', 'show:4'], ['ipic', 'Inventaire', 'AMENAGEMENT_TERRITOIRE/IPIC'], ['osm', 'Églises, châteaux, points de vue · OSM', null]] },
  { id: 'jour', nom: 'Jour', c: '#E3B915', src: [['bati', 'Bâtiments publics, commerces (PICC)', 'TOPOGRAPHIE/PICC_VDIFF', 'show:11'], ['usages', 'Parcelles de services (WALOUS)', 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', 'show:2'], ['centr', 'Centralités', 'AMENAGEMENT_TERRITOIRE/CENTRALITES'], ['resto', 'Restauration', 'TOURISME/OFFRES_TOURISTIQUES', 'show:8'], ['loisirs', 'Loisirs', 'TOURISME/OFFRES_TOURISTIQUES', 'show:9,10,11'],
    ['office', 'Offices du tourisme', 'TOURISME/OFFRES_TOURISTIQUES', 'show:12'], ['horeca', 'Cafés et restaurants · OSM', null], ['commerces', 'Commerces · OSM', null], ['equip', 'Écoles et services · OSM', null], ['jeux', 'Jeux, sport, pique-nique · OSM', null]] },
  { id: 'nuit', nom: 'Nuit', c: '#2F3A56', src: [['noire', 'Trame noire', null], ['poteaux', 'Lumière des voiries', 'MOBILITE/RES_ROUTIER_POT_ECL'], ['eclair', 'Éclairage public', 'MOBILITE/ECLAIR_PUB'],
    ['chiro', 'Chauves-souris', 'FAUNE_FLORE/PROBA_PRES_CHIROP', 'show:0']] },
  { id: 'evenement', nom: 'Événementielle', c: '#C2577E', src: [['walous', 'Loisirs, sport, plein air (WALOUS)', 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', 'show:2'], ['loisirs', 'Zones de loisirs (PdS)', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:22'], ['campings', 'Campings', 'AMENAGEMENT_TERRITOIRE/CAMPING'], ['sport', 'Terrains de sport et de jeux · OSM', null], ['pelouses', 'Grandes pelouses (IA)', null]] },
  { id: 'preservation', nom: 'Préservation', c: '#2F5A45', src: [['naturel', 'Zones naturelles (WALOUS)', 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', 'show:2'], ['n2000', 'Natura 2000', 'FAUNE_FLORE/NATURA2000'], ['consnat', 'Réserves, zones humides, cavités', 'FAUNE_FLORE/CONSNAT', 'show:0,1,2,3,4'],
    ['parc', 'Parc naturel', 'FAUNE_FLORE/CONSNAT', 'show:5'], ['osmres', 'Réserves · OSM', null], ['lit', 'Lit préservé', null]] },
  { id: 'frequentation', nom: 'Fréquentation', c: '#C0533A', src: [['heb', 'Hébergements', 'TOURISME/OFFRES_TOURISTIQUES', 'show:1,3,4,5,7,13'], ['attrac', 'Points d’intérêt touristiques', 'TOURISME/OFFRES_TOURISTIQUES', 'show:11'], ['parkings', 'Parkings · OSM', null]] },
  { id: 'accueil', nom: 'Accueil possible', c: '#4C8C8A', src: [['friches', 'Friches, zones abandonnées (WALOUS)', 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', 'show:2'], ['dnf', 'Propriétés publiques (DNF)', 'FAUNE_FLORE/LIMITES_DNF', 'show:0'], ['public', 'Parcelles publiques', 'AMENAGEMENT_TERRITOIRE/UNIT_SECT_PUBLIC__2023'],
    ['services', 'Services publics (PdS)', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:22'], ['nus', 'Sols nus (IA)', null]] },
  { id: 'saisons', nom: 'Saisons', c: '#8C7A5B', src: [['baignade', 'Baignade (été)', 'EAU/BAIGNADE', 'show:1,2'], ['feuillus', 'Feuillus et résineux · OSM', null], ['ia', 'Feuillus, résineux (IA)', null]] },
  // v9 · deux trames de référence, superposables à toutes les autres
  { id: 'relief', nom: 'Relief', c: '#8C6E4E', src: [['courbes', 'Courbes de niveau (IGN)', 'IGN/CONTOURLINES'],
    ['pentes', 'Pentes (LiDAR)', 'RELIEF/WALLONIE_MNP_2013_2014__PENTES', 'show:0']] },
  { id: 'cadastre', nom: 'Cadastre', c: '#55574F', src: [['parcelles', 'Parcelles (plan cadastral 2025)', 'PLAN_REGLEMENT/CADMAP_2025_PARCELLES', 'show:0'], ['batis', 'Bâtiments cadastrés', 'PLAN_REGLEMENT/CADMAP_2025_PARCELLES', 'show:1']] },
];
const FILTRE = { id: 'secteur', nom: 'Plan de secteur', c: '#77776f', src: [['pds', 'Plan de secteur', 'AMENAGEMENT_TERRITOIRE/PDS']], filtre: true };
const TOUTES = [...TRAMES]; // v10 : le plan de secteur n'est plus un filtre, c'est une couche (voir COUCHES)
const tr = id => TOUTES.find(t => t.id === id);

let C = null, A = null, map = null, pose = null; // pose = id de la trame qui attend un clic sur la carte
/* v12 : sans projet ouvert, la carte marche quand même — trames, points et dessins se gardent sur cet appareil */
const SANS = { id: '__libre', nom: 'Sans projet', libre: true };
let confLibre = {}; try { confLibre = JSON.parse(localStorage.getItem('bega-carto-libre') || '{}') || {}; } catch (_) {}
const projet = () => (A && A.ouvert()) || SANS;
const conf = p => { const c = p.libre ? confLibre : A.conf(p); c.trames ||= {}; c.chauds ||= []; c.dessins ||= []; return c; };
const garder = p => { if (p.libre) { try { localStorage.setItem('bega-carto-libre', JSON.stringify(confLibre)); } catch (_) {} } else A.garder(p); };

/* ── onglets ───────────────────────────────────────────── */
/* v11 : plus d'onglets — un seul panneau « Outils » (le projet en tête, Trames, Couches, Réglages) ; Imprimer s'ouvre à part. */
let onglet = 'trames', imprOuvert = false;
function montrer(o) {
  if (o === 'imprimer') { ouvrirImpr(true); return; }
  onglet = 'trames';
  document.querySelectorAll('#panneau .onglet').forEach(d => d.hidden = false);
  dessinerTrames(); dessinerCouches(); dessinerFond(); dessinerProjet();
}
function ouvrirImpr(v) { const d = $('reglagesD'); if (d && v) d.open = true; imprOuvert = !!(d ? d.open : v); if (imprOuvert) dessinerImpr(); }
if ($('reglagesD')) $('reglagesD').addEventListener('toggle', () => { imprOuvert = $('reglagesD').open; if (imprOuvert) dessinerImpr(); });
// blocs repliables du panneau (trames, couches, fond) — se souviennent de leur état sur l'appareil
let PLIS = { trames: false, couches: true, fond: true, perim: false }; try { PLIS = { ...PLIS, ...JSON.parse(localStorage.getItem('bega-carte-plis') || '{}') }; } catch (_) {}
function blocH(nom, info, cle, apres) {
  const b = el('button', 'blocH'); b.append(el('span', '', nom), el('small', '', info || ''), el('i', '', PLIS[cle] ? '▸' : '▾')); // info : seulement pour le projet
  b.onclick = () => { PLIS[cle] = !PLIS[cle]; try { localStorage.setItem('bega-carte-plis', JSON.stringify(PLIS)); } catch (_) {} apres(); };
  return b;
}
const traceMode = () => { try { return localStorage.getItem('bega-carto-trace') || 'arrondi'; } catch (_) { return 'arrondi'; } };
document.querySelectorAll('#onglets [data-o]').forEach(b => b.onclick = () => montrer(b.dataset.o));
// 31/12 : la carte s'ouvre nue ; le bouton Calques montre ou range le panneau, et l'appareil s'en souvient
function panneauCalques(v) { document.body.classList.toggle('replie', !v); $('deplier').setAttribute('aria-pressed', String(!!v)); }
const calquesLus = () => { try { return localStorage.getItem('bega-carte-calques') === '1'; } catch (_) { return false; } };
const choisirCalques = v => { panneauCalques(v); try { localStorage.setItem('bega-carte-calques', v ? '1' : ''); } catch (_) {} };
window.calquesBEGA = () => panneauCalques(calquesLus());
$('replier').onclick = () => choisirCalques(false);
$('deplier').onclick = () => choisirCalques(document.body.classList.contains('replie'));
if (!matchMedia('(max-width:640px)').matches) panneauCalques(calquesLus());

/* ── calques SPW sur la carte ──────────────────────────── */
const lid = (t, k) => `trame-${t}-${k}`;
function avant() { // sous le périmètre et les noms, au-dessus du fond
  for (const id of ['perim-large', 'perim-p', 'noms-villes']) if (map.getLayer(id)) return id;
}
function appliquer() {
  if (!map) return;
  const p = projet(), c = p ? conf(p) : null;
  const et = c && etude(c);
  for (const t of TOUTES) for (const [k, , s, ly] of t.src) {
    if (!s) continue; // calculé ou lu dans OpenStreetMap : pas d'image WalOnMap
    const id = lid(t.id, k), r = c && c.trames[t.id], E1 = ET[t.id + '.' + k], on = !!(r && r.on && (r.src?.[k] ?? true)) && !(et && E1 && !E1.img);
    if (!map.getLayer(id)) {
      if (!on) continue;
      if (!map.getSource(id)) map.addSource(id, { type: 'raster', tiles: [SPW(s, ly)], tileSize: 512, minzoom: 9, maxzoom: 20,
        attribution: '© SPW – WalOnMap' });
      map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': 0.7, 'raster-saturation': -0.35, 'raster-fade-duration': 150 } }, avant());
    }
    map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    if (on) map.setPaintProperty(id, 'raster-opacity', k === 'ombrage' ? .3 : r.op ?? 0.7);
  }
  planche(c);
  perimetre();
  dessins(c);
  placerChauds();
  voirPlusTard();
  majLegende();
}

function manque() {
  if (map && !map.getLayer('et-perim')) return true;
  if (map && !map.getLayer('et-d-zone')) return true;
  if (map && PL && !map.getLayer('et-fond')) return true;
  const p = projet(); if (!p || !map) return false; const c = conf(p);
  if ((PL || (etude(c) && TRAMES.some(t => c.trames[t.id]?.on))) && !map.getLayer('et-fond')) return true;
  return TOUTES.some(t => c.trames[t.id]?.on && t.src.some(([k, , sv]) => sv && (c.trames[t.id].src?.[k] ?? true) && !(etude(c) && ET[t.id + '.' + k] && !ET[t.id + '.' + k].img) && !map.getLayer(lid(t.id, k))));
}

/* ── rendu « planche d'étude » (13/12/2026) ─────────────
   Le look des planches des études paysagères (Marche, P127) : fond blanc, bois et bâti en gris très clair, eau pâle,
   routes fines ; chaque trame allumée se dessine dans sa couleur, en vecteur, au-dessus. Les données SPW sont lues en
   GeoJSON (service query) puis peintes ici ; l'eau, les bois, les routes et le bâti viennent d'OpenStreetMap. */
const etude = () => true; // v7 : plus de choix « Données SPW », toujours la planche d'étude
const SPWQ = 'https://geoservices.wallonie.be/arcgis/rest/services/';
// sources régionales relues en vecteur : clé trame.source → service, couches, zoom mini
const ET = { // osm : lu dans OpenStreetMap ; s, l, z : service, couches, zoom mini ; w : filtre SQL ; f : champs lus
  'bleue.hydro': { osm: 1 },
  'bleue.alea': { s: 'EAU/ALEA_INOND', l: [2], z: 12, f: 'CODEALEA', pages: 8 },
  'bleue.zi': { s: 'EAU/ZONES_INONDEES', l: [0], z: 12 },
  'bleue.ruissel': { s: 'EAU/LIDAXES', l: [1], z: 12, f: 'grid_code', pages: 6 },
  'relief.courbes': { s: 'IGN/CONTOURLINES', l: [0, 1, 2], z: 13, f: 'CONTOUR', pages: 10, p: 1 }, 'relief.ombrage': { img: 1 }, 'relief.pentes': { img: 1 },
  'cadastre.parcelles': { s: 'PLAN_REGLEMENT/CADMAP_2025_PARCELLES', l: [0], z: 14, f: 'RADICAL,EXPOSANT,BIS', pages: 8, p: 1 },
  'cadastre.batis': { s: 'PLAN_REGLEMENT/CADMAP_2025_PARCELLES', l: [1], z: 14, pages: 8, p: 1 },
  'verte.foret': { osm: 1 }, 'verte.ouvert': { osm: 1, ia: 1 }, 'verte.berges': { osm: 1 }, 'verte.canopee': { osm: 1, ia: 1 }, 'verte.mineral': { osm: 1, ia: 1 },
  'mobilite.mineral': { osm: 1, ia: 1 }, 'evenement.pelouses': { osm: 1, ia: 1 }, 'accueil.nus': { osm: 1, ia: 1 }, 'saisons.ia': { osm: 1, ia: 1 },
  'verte.pds': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [22], z: 11, w: "AFFECT='R03'" },
  'verte.liaison': { s: 'AMENAGEMENT_TERRITOIRE/L_ECOLO', l: [0], z: 10 },
  'preservation.n2000': { s: 'FAUNE_FLORE/NATURA2000', l: [9, 10], z: 9 },
  'preservation.lit': { osm: 1 },
  'patrimoine.vues': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [15, 16, 17], z: 10 },
  'patrimoine.adesa': { s: 'AMENAGEMENT_TERRITOIRE/ADESA', l: [0, 1], z: 10 },
  'patrimoine.classe': { s: 'AMENAGEMENT_TERRITOIRE/BC_PAT', l: [0, 1, 2], z: 11 },
  'patrimoine.protect': { s: 'AMENAGEMENT_TERRITOIRE/BC_PAT', l: [4], z: 11 },
  'patrimoine.ipic': { s: 'AMENAGEMENT_TERRITOIRE/IPIC', l: [0], z: 12 },
  'mobilite.routes': { osm: 1 }, 'mobilite.pied': { osm: 1 }, 'mobilite.velo': { osm: 1 }, 'mobilite.ponts': { osm: 1 },
  'mobilite.ravel': { s: 'MOBILITE/RAVEL_VELOROUTES', l: [5], z: 9 },
  'nuit.noire': { osm: 1 },
  'nuit.poteaux': { s: 'MOBILITE/RES_ROUTIER_POT_ECL', l: [0], z: 13 },
  'nuit.eclair': { s: 'MOBILITE/ECLAIR_PUB', l: [0], z: 14 },
  'jour.centr': { s: 'AMENAGEMENT_TERRITOIRE/CENTRALITES', l: [0], z: 10 },
  'jour.resto': { s: 'TOURISME/OFFRES_TOURISTIQUES', l: [8], z: 12 },
  'jour.loisirs': { s: 'TOURISME/OFFRES_TOURISTIQUES', l: [9, 10, 11], z: 12 },
  'evenement.loisirs': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [22], z: 11, w: "AFFECT='L01'" },
  'frequentation.heb': { s: 'TOURISME/OFFRES_TOURISTIQUES', l: [1, 3, 4, 5, 7, 13], z: 11 },
  'accueil.dnf': { s: 'FAUNE_FLORE/LIMITES_DNF', l: [0], z: 10 },
  // v5 : tout ce qui est libre et disponible
  'bleue.humide': { osm: 1 }, 'bleue.baignade': { s: 'EAU/BAIGNADE', l: [1, 2], z: 10 }, 'bleue.moulins': { s: 'EAU/MOULINS_HYDRO', l: [0], z: 11 },
  'verte.prairies': { osm: 1 }, 'verte.parcs': { osm: 1 }, 'verte.arbres': { s: 'FAUNE_FLORE/AHREM', l: [0, 1, 3], z: 12 },
  'mobilite.anciennes': { s: 'MOBILITE/LIGNES_SNCB_SNCV_DESAFFECT', l: [0], z: 9 }, 'mobilite.rail': { s: 'MOBILITE/AOT_RESEAUFER', l: [0, 1], z: 9 },
  'mobilite.bus': { osm: 1 }, 'mobilite.parkings': { osm: 1 }, 'mobilite.covoit': { s: 'MOBILITE/AIRES_COVOITURES', l: [0], z: 10 },
  'patrimoine.iche': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [18], z: 10 }, 'patrimoine.exc': { s: 'AMENAGEMENT_TERRITOIRE/PAT_EXC', l: [0, 1, 2], z: 10 }, 'patrimoine.osm': { osm: 1 },
  'jour.office': { s: 'TOURISME/OFFRES_TOURISTIQUES', l: [12], z: 11 }, 'jour.horeca': { osm: 1 }, 'jour.commerces': { osm: 1 }, 'jour.equip': { osm: 1 }, 'jour.jeux': { osm: 1 },
  'nuit.chiro': { img: 1 },
  'evenement.campings': { s: 'AMENAGEMENT_TERRITOIRE/CAMPING', l: [0], z: 10 }, 'evenement.sport': { osm: 1 },
  'preservation.consnat': { s: 'FAUNE_FLORE/CONSNAT', l: [0, 1, 2, 3, 4], z: 10 }, 'preservation.parc': { s: 'FAUNE_FLORE/CONSNAT', l: [5], z: 8 }, 'preservation.osmres': { osm: 1 },
  'frequentation.attrac': { s: 'TOURISME/OFFRES_TOURISTIQUES', l: [11], z: 11 }, 'frequentation.parkings': { osm: 1 },
  'accueil.public': { s: 'AMENAGEMENT_TERRITOIRE/UNIT_SECT_PUBLIC__2023', l: [0], z: 14 }, 'accueil.services': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [22], z: 11, w: "AFFECT='P01'" },
  'saisons.baignade': { s: 'EAU/BAIGNADE', l: [1, 2], z: 10 }, 'saisons.feuillus': { osm: 1 },
  // v6 : WalOnMap d'abord — PICC (le plan topographique wallon) et WALOUS (utilisation du sol 2023, par parcelle)
  'bleue.picc': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [30, 28, 29], z: 13, f: 'NATUR_DESC' },
  'verte.haies': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [15, 14], z: 15, f: 'NATUR_DESC', w: "NATUR_DESC IN ('Haie','Rangée d''arbres','Arbre isolé')" },
  'verte.boisp': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [17], z: 13, f: 'NATUR_DESC', w: "NATUR_DESC IN ('Bosquet','Forêt')" },
  'verte.walous': { s: 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', l: [2], z: 14, f: 'MAJ_NIV3', w: "MAJ_NIV3 IN ('1_1_1','1_2','6_2')" },
  'mobilite.voirie': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [21], z: 13, f: 'NATUR_DESC' },
  'mobilite.ouvrages': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [12], z: 14, f: 'NATUR_DESC' },
  'patrimoine.culte': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [11], z: 13, f: 'NATUR_DESC', w: "NATUR_DESC='Lieu de culte'" },
  'jour.bati': { s: 'TOPOGRAPHIE/PICC_VDIFF', l: [11], z: 14, f: 'NATUR_DESC', w: "NATUR_DESC NOT IN ('Annexe','Habitation','Carport emprise')" },
  'jour.usages': { s: 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', l: [2], z: 14, f: 'MAJ_NIV3', w: "MAJ_NIV3 LIKE '3%'" },
  'evenement.walous': { s: 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', l: [2], z: 13, f: 'MAJ_NIV3', w: "MAJ_NIV3 IN ('3_4_2','3_4_3','3_4_4')" },
  'preservation.naturel': { s: 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', l: [2], z: 13, f: 'MAJ_NIV3', w: "MAJ_NIV3 LIKE '7%'" },
  'accueil.friches': { s: 'SOL_SOUS_SOL/WALOUS_UTILISATION_SOL_2023', l: [2], z: 13, f: 'MAJ_NIV3', w: "MAJ_NIV3 IN ('6_2','6_6_B')" },
};
const VIDE = { type: 'FeatureCollection', features: [] };
const cache = {}; // clé → { bb:[w,s,e,n], z, fc }
const actif = (c, t, k) => !!(c.trames[t]?.on && (c.trames[t].src?.[k] ?? true));
const ROUTES = ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 1.6, ['secondary', 'tertiary'], 1, 0.55];
const MOTIFS = { // motifs des planches : hachures et pointillés, une image par couleur
  'et-hachure': ['h', 'rgba(47,90,69,.75)'], 'et-hachure-r': ['h', 'rgba(176,86,63,.8)'], 'et-points-v': ['p', 'rgba(94,132,86,.95)'] };
function motifs() {
  for (const [id, [k, col]] of Object.entries(MOTIFS)) { if (map.hasImage(id)) continue;
    const n = 8, cv = document.createElement('canvas'); cv.width = cv.height = n * 2; const g = cv.getContext('2d');
    if (k === 'h') { g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); for (let i = -2; i < 4; i++) { g.moveTo(i * n, n * 2); g.lineTo(i * n + n * 2, 0); } g.stroke(); }
    else { g.fillStyle = col; for (const [x, y] of [[4, 4], [12, 12]]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); } }
    map.addImage(id, g.getImageData(0, 0, n * 2, n * 2), { pixelRatio: 2 }); }
}
// largeur en mètres réels (berges de 14 m de part et d'autre = 28 m), à la latitude de la Wallonie
const MPX = m => ['interpolate', ['exponential', 2], ['zoom'], 10, m * 1024 / 100140, 20, m * 1024 * 1024 / 100140];
const VERTS = ['match', ['get', 'class'], ['grass', 'farmland', 'wetland', 'scrub'], true, false];
function couchesPlanche() {
  if (map.getLayer('et-fond')) return;
  if (!map.getSource('et-osm')) map.addSource('et-osm', { type: 'vector', url: 'https://tiles.openfreemap.org/planet' });
  for (const k in ET) if (!ET[k].osm && !ET[k].img && !map.getSource('et-' + k)) map.addSource('et-' + k, { type: 'geojson', data: cache[k]?.fc || VIDE });
  for (const id of ['et-perim-src', 'et-ana-berges']) if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data: VIDE });
  motifs();
  const b = avant(), L = (o) => map.addLayer(o, b), osm = (id, sl, o) => L({ id, source: 'et-osm', 'source-layer': sl, ...o });
  const zw = (w) => ['interpolate', ['linear'], ['zoom'], 10, ['*', w, .6], 14, ['*', w, 1.4], 17, ['*', w, 3]];
  const cls = (...v) => ['match', ['get', 'class'], v, true, false];
  // fond de planche
  L({ id: 'et-fond', type: 'background', paint: { 'background-color': '#ffffff' } });
  // v9 · fonds SPW posés sur le blanc : le plan WalOnMap et l'Atlas des chemins (plans primitifs de 1841)
  for (const [id, sv, ly] of [['et-plan', 'DONNEES_BASE/FDC_SPW'], ['et-atlas', 'PLAN_REGLEMENT/ATLAS_VV_MODIF', 'show:3']]) {
    if (!map.getSource(id)) map.addSource(id, { type: 'raster', tiles: [SPW(sv, ly)], tileSize: 512, minzoom: 8, maxzoom: 20, attribution: '© SPW – WalOnMap' });
    L({ id, type: 'raster', source: id, layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 150 } }); }
  osm('et-bois', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#EAECE6' } });
  osm('et-eau', 'water', { type: 'fill', paint: { 'fill-color': '#CDDCE2' } });
  osm('et-bati', 'building', { type: 'fill', minzoom: 13, paint: { 'fill-color': '#DEDED8' } });
  osm('et-riv', 'waterway', { type: 'line', paint: { 'line-color': '#A9C2C7', 'line-width': zw(['match', ['get', 'class'], 'river', 1.1, 0.35]) } });
  osm('et-routes', 'transportation', { type: 'line', filter: cls('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor'),
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#B9BAB3', 'line-width': zw(ROUTES) } });
  // trame verte · sols ouverts (dans le périmètre) : le périmètre en pointillé vert, puis on repeint par-dessus,
  // dans les couleurs du fond, tout ce qui n'est pas ouvert (bois, eau, bâti, routes) — reste ce qui peut verdir
  L({ id: 'et-t-ouvert', source: 'et-perim-src', type: 'fill', paint: { 'fill-pattern': 'et-points-v' } });
  osm('et-o-bois', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#EAECE6' } });
  osm('et-o-eau', 'water', { type: 'fill', paint: { 'fill-color': '#CDDCE2' } });
  osm('et-o-bati', 'building', { type: 'fill', paint: { 'fill-color': '#DEDED8' } });
  osm('et-o-routes', 'transportation', { type: 'line', filter: cls('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service'),
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#DDDDD7', 'line-width': MPX(8) } });
  // v8 · lecture IA du sol (dans le périmètre) : des mailles pleines, sans liseré entre elles
  for (const g in IAG) if (!map.getSource('et-ia-' + g)) map.addSource('et-ia-' + g, { type: 'geojson', data: VIDE, tolerance: 0, buffer: 4 });
  const IAF = (id, g, paint) => L({ id, source: 'et-ia-' + g, type: 'fill', paint: { 'fill-antialias': false, ...paint } });
  IAF('et-ia-feu', 'feu', { 'fill-color': '#8C9A55', 'fill-opacity': .5 }); IAF('et-ia-res', 'res', { 'fill-color': '#3F5A3B', 'fill-opacity': .55 });
  IAF('et-ia-mineral-m', 'mineral', { 'fill-color': '#7A62A8', 'fill-opacity': .18 }); IAF('et-ia-mineral-v', 'mineral', { 'fill-color': '#8E9089', 'fill-opacity': .32 });
  IAF('et-ia-arbustes', 'arbustes', { 'fill-color': '#5E8456', 'fill-opacity': .25 }); IAF('et-ia-canopee', 'canopee', { 'fill-color': '#5E8456', 'fill-opacity': .5 });
  IAF('et-ia-ouvert', 'ouvert', { 'fill-pattern': 'et-points-v' });
  IAF('et-ia-nus', 'nus', { 'fill-color': '#4C8C8A', 'fill-opacity': .45 }); IAF('et-ia-pelouses', 'pelouses', { 'fill-color': '#C2577E', 'fill-opacity': .35 });
  // v9 · relief : courbes de niveau IGN (équidistance au choix), maîtresses plus fortes et cotées
  L({ id: 'et-t-courbes', source: 'et-relief.courbes', type: 'line', layout: { 'line-join': 'round' }, paint: { 'line-color': '#A08A6C', 'line-width': .5, 'line-opacity': .85 } });
  L({ id: 'et-t-courbes-m', source: 'et-relief.courbes', type: 'line', layout: { 'line-join': 'round' }, paint: { 'line-color': '#8C6E4E', 'line-width': 1.05 } });
  L({ id: 'et-t-courbes-n', source: 'et-relief.courbes', type: 'symbol', minzoom: 15, layout: { 'symbol-placement': 'line', 'symbol-spacing': 320, 'text-field': ['concat', ['to-string', ['get', 'CONTOUR']], ' m'],
    'text-font': ['Noto Sans Regular'], 'text-size': 9.5, 'text-keep-upright': true }, paint: { 'text-color': '#8C6E4E', 'text-halo-color': '#ffffff', 'text-halo-width': 1.6 } });
  // nuit : la trame noire (tout ce qui reste sombre)
  osm('et-t-noire', 'landcover', { type: 'fill', paint: { 'fill-color': '#24323B', 'fill-opacity': .9 } });
  osm('et-t-noire-eau', 'water', { type: 'fill', paint: { 'fill-color': '#24323B', 'fill-opacity': .95 } });
  // bleue
  // aléa : trois teintes pleines (élevé / moyen / faible), l'élevé dessiné au-dessus — jamais de superposition de transparences
  L({ id: 'et-t-alea', source: 'et-bleue.alea', type: 'fill', layout: { 'fill-sort-key': ['coalesce', ['get', 'CODEALEA'], 0] },
    paint: { 'fill-color': ['match', ['get', 'CODEALEA'], 30, '#8BB0C3', 20, '#BBD1DC', '#DCE7ED'], 'fill-opacity': .92, 'fill-antialias': false } });
  osm('et-t-bleue-eau', 'water', { type: 'fill', paint: { 'fill-color': '#3E7C9B', 'fill-opacity': .85 } });
  osm('et-t-bleue', 'waterway', { type: 'line', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#3E7C9B', 'line-width': zw(['match', ['get', 'class'], 'river', 2, 0.6]) } });
  L({ id: 'et-t-zi', source: 'et-bleue.zi', type: 'line', paint: { 'line-color': '#3E7C9B', 'line-width': 1.1 } });
  // ruissellement concentré (LiDAR) : plus la surface collectée en amont est grande, plus le trait est fort
  L({ id: 'et-t-ruissel', source: 'et-bleue.ruissel', type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#3E7C9B', 'line-opacity': .9, 'line-dasharray': [2, 1.4], 'line-width': ['match', ['to-number', ['get', 'grid_code']], 1, .7, 2, 1, 3, 1.4, 4, 1.9, 2.4] } });
  // verte
  osm('et-t-verte', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#5E8456', 'fill-opacity': .55 } });
  L({ id: 'et-t-pds-v', source: 'et-verte.pds', type: 'fill', paint: { 'fill-color': '#5E8456', 'fill-opacity': .22 } });
  L({ id: 'et-t-berges', source: 'et-ana-berges', type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#5E8456', 'line-opacity': .8, 'line-width': MPX(28) } });
  L({ id: 'et-t-liaison', source: 'et-verte.liaison', type: 'line', paint: { 'line-color': '#5E8456', 'line-width': 1.6, 'line-dasharray': [3, 2] } });
  // préservation
  L({ id: 'et-t-n2000', source: 'et-preservation.n2000', type: 'fill', paint: { 'fill-pattern': 'et-hachure' } });
  L({ id: 'et-t-n2000-f', source: 'et-preservation.n2000', type: 'fill', paint: { 'fill-color': '#2F5A45', 'fill-opacity': .14 } });
  L({ id: 'et-t-n2000-l', source: 'et-preservation.n2000', type: 'line', paint: { 'line-color': '#2F5A45', 'line-width': .8 } });
  osm('et-t-lit', 'waterway', { type: 'line', filter: ['==', ['get', 'class'], 'river'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#2F5A45', 'line-width': zw(2.4) } });
  // événementielle, accueil, jour
  L({ id: 'et-t-evt-l', source: 'et-evenement.loisirs', type: 'fill', paint: { 'fill-color': '#C2577E', 'fill-opacity': .35 } });
  L({ id: 'et-t-centr', source: 'et-jour.centr', type: 'fill', paint: { 'fill-color': '#E3B915', 'fill-opacity': .2 } });
  L({ id: 'et-t-dnf', source: 'et-accueil.dnf', type: 'fill', paint: { 'fill-color': '#4C8C8A', 'fill-opacity': .25 } });
  L({ id: 'et-t-dnf-l', source: 'et-accueil.dnf', type: 'line', paint: { 'line-color': '#4C8C8A', 'line-width': .8 } });
  // patrimoine : zones
  L({ id: 'et-t-vues-zf', source: 'et-patrimoine.vues', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#B0563F', 'fill-opacity': .15 } });
  L({ id: 'et-t-vues-z', source: 'et-patrimoine.vues', type: 'line', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'line-color': '#B0563F', 'line-width': .6, 'line-opacity': .6 } });
  L({ id: 'et-t-protect', source: 'et-patrimoine.protect', type: 'fill', paint: { 'fill-pattern': 'et-hachure-r' } });
  L({ id: 'et-t-protect-l', source: 'et-patrimoine.protect', type: 'line', paint: { 'line-color': '#B0563F', 'line-width': .7 } });
  L({ id: 'et-t-adesa-z', source: 'et-patrimoine.adesa', type: 'line', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'line-color': '#B0563F', 'line-width': .9, 'line-dasharray': [4, 2] } });
  L({ id: 'et-t-adesa', source: 'et-patrimoine.adesa', type: 'line', filter: ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false], paint: { 'line-color': '#B0563F', 'line-width': 1.4, 'line-dasharray': [3, 2] } });
  L({ id: 'et-t-classe-f', source: 'et-patrimoine.classe', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#B0563F', 'fill-opacity': .22 } });
  // mobilité
  L({ id: 'et-t-routes', source: 'et-osm', 'source-layer': 'transportation', type: 'line', filter: cls('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor'),
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], '#8E9089', '#B9BAB3'], 'line-width': zw(ROUTES) } });
  osm('et-t-pied', 'transportation', { type: 'line', filter: ['all', cls('path', 'track', 'pedestrian'), ['!=', ['get', 'subclass'], 'cycleway']], layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#7A62A8', 'line-width': zw(1.1) } });
  osm('et-t-velo', 'transportation', { type: 'line', filter: ['==', ['get', 'subclass'], 'cycleway'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#7A62A8', 'line-width': zw(1.8), 'line-dasharray': [2, 1] } });
  L({ id: 'et-t-ravel', source: 'et-mobilite.ravel', type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#7A62A8', 'line-width': zw(2.6) } });
  osm('et-t-pont-c', 'transportation', { type: 'line', filter: ['==', ['get', 'brunnel'], 'bridge'], paint: { 'line-color': '#ffffff', 'line-width': zw(5) } });
  osm('et-t-pont', 'transportation', { type: 'line', filter: ['==', ['get', 'brunnel'], 'bridge'], paint: { 'line-color': ['match', ['get', 'class'], ['path', 'track', 'pedestrian'], '#7A62A8', '#8E9089'], 'line-width': zw(3) } });
  // patrimoine et jour : points
  L({ id: 'et-t-classe', source: 'et-patrimoine.classe', type: 'circle', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], false, true], paint: { 'circle-radius': 3.6, 'circle-color': '#B0563F', 'circle-stroke-color': '#fff', 'circle-stroke-width': .8 } });
  L({ id: 'et-t-ipic', source: 'et-patrimoine.ipic', type: 'circle', paint: { 'circle-radius': 3.2, 'circle-color': '#B0563F', 'circle-stroke-color': '#fff', 'circle-stroke-width': .8 } });
  L({ id: 'et-t-vues', source: 'et-patrimoine.vues', type: 'circle', filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-color': '#B0563F', 'circle-stroke-width': 1.8 } });
  L({ id: 'et-t-heb', source: 'et-frequentation.heb', type: 'circle', paint: { 'circle-radius': 3, 'circle-color': '#C0533A', 'circle-stroke-color': '#fff', 'circle-stroke-width': .8 } });
  L({ id: 'et-t-loisirs', source: 'et-jour.loisirs', type: 'circle', paint: { 'circle-radius': 3.2, 'circle-color': '#fff', 'circle-stroke-color': '#151613', 'circle-stroke-width': 1.3 } });
  L({ id: 'et-t-resto', source: 'et-jour.resto', type: 'circle', paint: { 'circle-radius': 3.6, 'circle-color': '#E3B915', 'circle-stroke-color': '#fff', 'circle-stroke-width': .8 } });
  // ── v5 : OpenStreetMap et données régionales en plus ──
  const sub = (...v) => ['any', ['match', ['get', 'class'], v, true, false], ['match', ['coalesce', ['get', 'subclass'], ''], v, true, false]];
  const pt = (r, fill, stroke, w = 1) => ({ 'circle-radius': r, 'circle-color': fill, 'circle-stroke-color': stroke, 'circle-stroke-width': w });
  osm('et-t-humide', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wetland'], paint: { 'fill-color': '#3E7C9B', 'fill-opacity': .28 } });
  L({ id: 'et-t-baign', source: 'et-bleue.baignade', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#3E7C9B', 'fill-opacity': .4 } });
  L({ id: 'et-t-baign-l', source: 'et-bleue.baignade', type: 'line', filter: ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false], paint: { 'line-color': '#3E7C9B', 'line-width': 2.4, 'line-dasharray': [1, 1.5] } });
  L({ id: 'et-t-moulins', source: 'et-bleue.moulins', type: 'circle', paint: pt(4, '#fff', '#3E7C9B', 1.8) });
  osm('et-t-prairie', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'grass'], paint: { 'fill-color': '#5E8456', 'fill-opacity': .16 } });
  osm('et-t-agri', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'farmland'], paint: { 'fill-color': '#A7B47E', 'fill-opacity': .22 } });
  osm('et-t-parcs', 'landcover', { type: 'fill', filter: sub('park', 'garden', 'allotments', 'village_green', 'recreation_ground', 'orchard'), paint: { 'fill-color': '#5E8456', 'fill-opacity': .35 } });
  osm('et-t-cimet', 'landuse', { type: 'fill', filter: ['==', ['get', 'class'], 'cemetery'], paint: { 'fill-color': '#5E8456', 'fill-opacity': .3 } });
  L({ id: 'et-t-haies', source: 'et-verte.arbres', type: 'line', filter: ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#3F6B3A', 'line-width': 2.2 } });
  L({ id: 'et-t-arbres-z', source: 'et-verte.arbres', type: 'line', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'line-color': '#3F6B3A', 'line-width': 1, 'line-dasharray': [2, 1.5] } });
  L({ id: 'et-t-arbres', source: 'et-verte.arbres', type: 'circle', filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], paint: pt(3.4, '#3F6B3A', '#fff', .8) });
  L({ id: 'et-t-anc', source: 'et-mobilite.anciennes', type: 'line', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#7A62A8', 'line-width': zw(2), 'line-dasharray': [.5, 1.6], 'line-opacity': .9 } });
  osm('et-t-rail', 'transportation', { type: 'line', filter: ['==', ['get', 'class'], 'rail'], paint: { 'line-color': '#55574F', 'line-width': zw(1.4), 'line-dasharray': [4, 1.5] } });
  L({ id: 'et-t-gares', source: 'et-mobilite.rail', type: 'circle', filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], paint: pt(5, '#55574F', '#fff', 1.4) });
  osm('et-t-bus', 'poi', { type: 'circle', minzoom: 13, filter: sub('bus', 'bus_stop'), paint: pt(3, '#fff', '#7A62A8', 1.6) });
  osm('et-t-park', 'poi', { type: 'circle', minzoom: 13, filter: sub('parking'), paint: pt(3.4, '#9A9C95', '#fff', .8) });
  L({ id: 'et-t-covoit', source: 'et-mobilite.covoit', type: 'circle', paint: pt(4.4, '#fff', '#55574F', 1.8) });
  L({ id: 'et-t-iche', source: 'et-patrimoine.iche', type: 'fill', paint: { 'fill-color': '#B0563F', 'fill-opacity': .1 } });
  L({ id: 'et-t-iche-l', source: 'et-patrimoine.iche', type: 'line', paint: { 'line-color': '#B0563F', 'line-width': .8, 'line-dasharray': [1, 1.5] } });
  L({ id: 'et-t-exc', source: 'et-patrimoine.exc', type: 'circle', paint: pt(6, '#B0563F', '#fff', 2) });
  osm('et-t-culte', 'poi', { type: 'circle', minzoom: 12, filter: sub('place_of_worship', 'church', 'chapel', 'wayside_shrine', 'wayside_cross'), paint: pt(3, '#B0563F', '#fff', .8) });
  osm('et-t-chateau', 'poi', { type: 'circle', minzoom: 12, filter: sub('castle', 'monument', 'memorial', 'museum', 'ruins', 'archaeological_site', 'fort'), paint: pt(3.6, '#fff', '#B0563F', 1.8) });
  osm('et-t-pdv', 'poi', { type: 'circle', minzoom: 12, filter: sub('viewpoint'), paint: pt(4.4, '#fff', '#B0563F', 2.2) });
  L({ id: 'et-t-office', source: 'et-jour.office', type: 'circle', paint: pt(4.6, '#fff', '#E3B915', 2.4) });
  osm('et-t-horeca', 'poi', { type: 'circle', minzoom: 13, filter: sub('cafe', 'bar', 'pub', 'beer', 'restaurant', 'fast_food', 'ice_cream', 'biergarten'), paint: pt(2.8, '#E3B915', '#fff', .7) });
  osm('et-t-shop', 'poi', { type: 'circle', minzoom: 13, filter: sub('shop', 'grocery', 'bakery', 'butcher', 'supermarket', 'clothing_store', 'convenience', 'alcohol_shop'), paint: pt(2.6, '#fff', '#C9A400', 1.4) });
  osm('et-t-equip', 'poi', { type: 'circle', minzoom: 12, filter: sub('school', 'college', 'kindergarten', 'town_hall', 'library', 'post', 'hospital', 'pharmacy', 'doctors', 'police', 'fire_station'), paint: pt(3, '#151613', '#fff', .8) });
  osm('et-t-jeux', 'poi', { type: 'circle', minzoom: 12, filter: sub('playground', 'pitch', 'sports', 'sports_centre', 'swimming', 'swimming_pool', 'stadium', 'picnic_site', 'park'), paint: pt(3, '#fff', '#151613', 1.2) });
  L({ id: 'et-t-camping', source: 'et-evenement.campings', type: 'fill', paint: { 'fill-color': '#C2577E', 'fill-opacity': .2 } });
  L({ id: 'et-t-camping-l', source: 'et-evenement.campings', type: 'line', paint: { 'line-color': '#C2577E', 'line-width': 1, 'line-dasharray': [2, 1.5] } });
  osm('et-t-sport', 'landuse', { type: 'fill', filter: ['match', ['get', 'class'], ['pitch', 'stadium', 'playground', 'track', 'recreation_ground', 'theme_park'], true, false], paint: { 'fill-color': '#C2577E', 'fill-opacity': .45 } });
  L({ id: 'et-t-consnat', source: 'et-preservation.consnat', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#2F5A45', 'fill-opacity': .3 } });
  L({ id: 'et-t-consnat-l', source: 'et-preservation.consnat', type: 'line', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'line-color': '#2F5A45', 'line-width': 1.2 } });
  L({ id: 'et-t-cavite', source: 'et-preservation.consnat', type: 'circle', filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], paint: pt(4, '#2F5A45', '#fff', 1.2) });
  L({ id: 'et-t-parcnat', source: 'et-preservation.parc', type: 'line', paint: { 'line-color': '#2F5A45', 'line-width': 2.4, 'line-opacity': .5, 'line-dasharray': [6, 3] } });
  osm('et-t-osmres', 'park', { type: 'line', paint: { 'line-color': '#2F5A45', 'line-width': 1.4, 'line-dasharray': [2, 2] } });
  L({ id: 'et-t-attrac', source: 'et-frequentation.attrac', type: 'circle', paint: pt(4, '#fff', '#C0533A', 2) });
  osm('et-t-fpark', 'poi', { type: 'circle', minzoom: 13, filter: sub('parking'), paint: pt(3.6, '#C0533A', '#fff', .8) });
  L({ id: 'et-t-public', source: 'et-accueil.public', type: 'fill', paint: { 'fill-color': '#4C8C8A', 'fill-opacity': .18 } });
  L({ id: 'et-t-public-l', source: 'et-accueil.public', type: 'line', paint: { 'line-color': '#4C8C8A', 'line-width': .5, 'line-opacity': .7 } });
  L({ id: 'et-t-services', source: 'et-accueil.services', type: 'fill', paint: { 'fill-color': '#4C8C8A', 'fill-opacity': .12 } });
  L({ id: 'et-t-services-l', source: 'et-accueil.services', type: 'line', paint: { 'line-color': '#4C8C8A', 'line-width': 1, 'line-dasharray': [2, 1.5] } });
  L({ id: 'et-t-sbaign', source: 'et-saisons.baignade', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#8C7A5B', 'fill-opacity': .4 } });
  osm('et-t-feuillus', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': ['match', ['coalesce', ['get', 'subclass'], ''], ['forest'], '#3F5A3B', '#8C9A55'], 'fill-opacity': .35 } });
  // ── v6 : WalOnMap (PICC, WALOUS) ──
  const ND = (...v) => ['match', ['get', 'NATUR_DESC'], v, true, false], N3 = (...v) => ['match', ['get', 'MAJ_NIV3'], v, true, false];
  const GL = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false], GP = ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false];
  L({ id: 'et-w-agri', source: 'et-verte.walous', type: 'fill', filter: N3('1_1_1'), paint: { 'fill-color': '#A7B47E', 'fill-opacity': .25 } });
  L({ id: 'et-w-sylvi', source: 'et-verte.walous', type: 'fill', filter: N3('1_2'), paint: { 'fill-color': '#5E8456', 'fill-opacity': .3 } });
  L({ id: 'et-w-friche-v', source: 'et-verte.walous', type: 'fill', filter: N3('6_2'), paint: { 'fill-pattern': 'et-points-v' } });
  L({ id: 'et-w-bois', source: 'et-verte.boisp', type: 'fill', paint: { 'fill-color': '#5E8456', 'fill-opacity': ['match', ['get', 'NATUR_DESC'], 'Forêt', .55, .4] } });
  L({ id: 'et-w-haies', source: 'et-verte.haies', type: 'line', filter: ND('Haie', "Rangée d'arbres"), layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#3F6B3A', 'line-width': ['match', ['get', 'NATUR_DESC'], 'Haie', 2.2, 1.4] } });
  L({ id: 'et-w-arbres', source: 'et-verte.haies', type: 'circle', filter: ND('Arbre isolé'), paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 15, 2, 18, 5], 'circle-color': '#5E8456', 'circle-stroke-color': '#3F6B3A', 'circle-stroke-width': .6 } });
  L({ id: 'et-w-eau', source: 'et-bleue.picc', type: 'fill', filter: GP, paint: { 'fill-color': ['match', ['get', 'NATUR_DESC'], 'Piscine', '#6FB3D2', '#3E7C9B'], 'fill-opacity': .85 } });
  L({ id: 'et-w-berge', source: 'et-bleue.picc', type: 'line', filter: ['all', GL, ND('Berge', "Plan d'eau")], paint: { 'line-color': '#2E6582', 'line-width': 1.2 } });
  L({ id: 'et-w-axe', source: 'et-bleue.picc', type: 'line', filter: ['all', GL, ['!', ND('Berge', "Plan d'eau")]], paint: { 'line-color': '#3E7C9B', 'line-width': 1.6 } });
  L({ id: 'et-w-voirie', source: 'et-mobilite.voirie', type: 'line', filter: ['!', ND('Piste cyclable')], layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': ['match', ['get', 'NATUR_DESC'], 'Nationale', '#8E9089', 'Communale', '#B9BAB3', '#7A62A8'], 'line-width': ['match', ['get', 'NATUR_DESC'], 'Nationale', 3.2, 'Communale', 1.8, 1.4] } });
  L({ id: 'et-w-cycl', source: 'et-mobilite.voirie', type: 'line', filter: ND('Piste cyclable'), paint: { 'line-color': '#7A62A8', 'line-width': 2.4, 'line-dasharray': [2, 1] } });
  L({ id: 'et-w-ouvr', source: 'et-mobilite.ouvrages', type: 'fill', paint: { 'fill-color': '#55574F', 'fill-opacity': .55 } });
  L({ id: 'et-w-culte', source: 'et-patrimoine.culte', type: 'fill', paint: { 'fill-color': '#B0563F', 'fill-opacity': .75 } });
  L({ id: 'et-w-usages', source: 'et-jour.usages', type: 'fill', paint: { 'fill-color': '#E3B915', 'fill-opacity': .16 } });
  L({ id: 'et-w-usages-l', source: 'et-jour.usages', type: 'line', paint: { 'line-color': '#C9A400', 'line-width': .5, 'line-opacity': .6 } });
  L({ id: 'et-w-bati', source: 'et-jour.bati', type: 'fill', paint: { 'fill-color': ['match', ['get', 'NATUR_DESC'], 'Commerce ou service', '#E3B915', 'Culture, sport ou loisir', '#C2577E', 'Lieu de culte', '#B0563F', 'Scolaire', '#7A62A8', 'Administration', '#151613', 'Poste', '#151613', '#8E9089'], 'fill-opacity': .8 } });
  L({ id: 'et-w-evt', source: 'et-evenement.walous', type: 'fill', paint: { 'fill-color': '#C2577E', 'fill-opacity': ['match', ['get', 'MAJ_NIV3'], '3_4_4', .45, .3] } });
  L({ id: 'et-w-nat', source: 'et-preservation.naturel', type: 'fill', paint: { 'fill-color': '#2F5A45', 'fill-opacity': .25 } });
  L({ id: 'et-w-friche', source: 'et-accueil.friches', type: 'fill', paint: { 'fill-color': '#4C8C8A', 'fill-opacity': ['match', ['get', 'MAJ_NIV3'], '6_2', .4, .15] } });
  L({ id: 'et-w-friche-l', source: 'et-accueil.friches', type: 'line', paint: { 'line-color': '#4C8C8A', 'line-width': .8, 'line-dasharray': [2, 1.5] } });
  // nuit : la lumière
  osm('et-t-nuit', 'building', { type: 'fill', minzoom: 12, paint: { 'fill-color': '#E3B915', 'fill-opacity': .45 } });
  L({ id: 'et-t-pot-h', source: 'et-nuit.poteaux', type: 'circle', paint: { 'circle-radius': 9, 'circle-color': '#E3B915', 'circle-opacity': .18, 'circle-blur': 1 } });
  L({ id: 'et-t-pot', source: 'et-nuit.poteaux', type: 'circle', paint: { 'circle-radius': 2.2, 'circle-color': '#F3D466' } });
  L({ id: 'et-t-eclair', source: 'et-nuit.eclair', type: 'circle', paint: { 'circle-radius': 1.6, 'circle-color': '#F3D466', 'circle-blur': .6 } });
  // v9 · cadastre : parcelles en trait fin, numéros de près, bâtiments cadastrés
  L({ id: 'et-t-cbati', source: 'et-cadastre.batis', type: 'fill', paint: { 'fill-color': '#55574F', 'fill-opacity': .14, 'fill-outline-color': '#55574F' } });
  L({ id: 'et-t-parc', source: 'et-cadastre.parcelles', type: 'line', paint: { 'line-color': '#55574F', 'line-opacity': .75, 'line-width': ['interpolate', ['linear'], ['zoom'], 15, .35, 18, .9] } });
  L({ id: 'et-t-parc-n', source: 'et-cadastre.parcelles', type: 'symbol', minzoom: 17, layout: { 'text-field': ['concat', ['to-string', ['coalesce', ['get', 'RADICAL'], '']], ['coalesce', ['get', 'EXPOSANT'], '']],
    'text-font': ['Noto Sans Regular'], 'text-size': 9, 'text-allow-overlap': false }, paint: { 'text-color': '#55574F', 'text-halo-color': '#ffffff', 'text-halo-width': 1.2 } });
}
const OUV = () => false; // v8 : les sols ouverts viennent de la lecture IA (et-ia-ouvert)
const IAV = (t, k) => c => actif(c, t, k) && !!perimGeo(c);
const VIS = { // calque → quand le montrer
  'et-t-ouvert': OUV, 'et-o-bois': OUV, 'et-o-eau': OUV, 'et-o-bati': OUV, 'et-o-routes': OUV,
  'et-t-ruissel': c => actif(c, 'bleue', 'ruissel'), 'et-t-courbes': c => actif(c, 'relief', 'courbes'), 'et-t-courbes-m': c => actif(c, 'relief', 'courbes'), 'et-t-courbes-n': c => actif(c, 'relief', 'courbes'),
  'et-t-parc': c => actif(c, 'cadastre', 'parcelles'), 'et-t-parc-n': c => actif(c, 'cadastre', 'parcelles'), 'et-t-cbati': c => actif(c, 'cadastre', 'batis'),
  'et-ia-ouvert': IAV('verte', 'ouvert'), 'et-ia-canopee': IAV('verte', 'canopee'), 'et-ia-arbustes': IAV('verte', 'canopee'), 'et-ia-mineral-v': IAV('verte', 'mineral'),
  'et-ia-mineral-m': IAV('mobilite', 'mineral'), 'et-ia-pelouses': IAV('evenement', 'pelouses'), 'et-ia-nus': IAV('accueil', 'nus'), 'et-ia-feu': IAV('saisons', 'ia'), 'et-ia-res': IAV('saisons', 'ia'),
  'et-t-noire': c => actif(c, 'nuit', 'noire'), 'et-t-noire-eau': c => actif(c, 'nuit', 'noire'),
  'et-t-alea': c => actif(c, 'bleue', 'alea'), 'et-t-bleue': c => actif(c, 'bleue', 'hydro'), 'et-t-bleue-eau': c => actif(c, 'bleue', 'hydro'), 'et-t-zi': c => actif(c, 'bleue', 'zi'),
  'et-t-verte': c => actif(c, 'verte', 'foret'), 'et-t-pds-v': c => actif(c, 'verte', 'pds'), 'et-t-berges': c => actif(c, 'verte', 'berges'), 'et-t-liaison': c => actif(c, 'verte', 'liaison'),
  'et-t-n2000': c => actif(c, 'preservation', 'n2000'), 'et-t-n2000-f': c => actif(c, 'preservation', 'n2000'), 'et-t-n2000-l': c => actif(c, 'preservation', 'n2000'), 'et-t-lit': c => actif(c, 'preservation', 'lit'),
  'et-t-evt-l': c => actif(c, 'evenement', 'loisirs'), 'et-t-centr': c => actif(c, 'jour', 'centr'), 'et-t-dnf': c => actif(c, 'accueil', 'dnf'), 'et-t-dnf-l': c => actif(c, 'accueil', 'dnf'),
  'et-t-vues': c => actif(c, 'patrimoine', 'vues'), 'et-t-vues-z': c => actif(c, 'patrimoine', 'vues'), 'et-t-vues-zf': c => actif(c, 'patrimoine', 'vues'),
  'et-t-protect': c => actif(c, 'patrimoine', 'protect'), 'et-t-protect-l': c => actif(c, 'patrimoine', 'protect'),
  'et-t-adesa': c => actif(c, 'patrimoine', 'adesa'), 'et-t-adesa-z': c => actif(c, 'patrimoine', 'adesa'),
  'et-t-classe': c => actif(c, 'patrimoine', 'classe'), 'et-t-classe-f': c => actif(c, 'patrimoine', 'classe'), 'et-t-ipic': c => actif(c, 'patrimoine', 'ipic'),
  'et-t-routes': c => actif(c, 'mobilite', 'routes'), 'et-t-pied': c => actif(c, 'mobilite', 'pied'), 'et-t-velo': c => actif(c, 'mobilite', 'velo'), 'et-t-ravel': c => actif(c, 'mobilite', 'ravel'),
  'et-t-pont': c => actif(c, 'mobilite', 'ponts'), 'et-t-pont-c': c => actif(c, 'mobilite', 'ponts'),
  'et-t-heb': c => actif(c, 'frequentation', 'heb'), 'et-t-loisirs': c => actif(c, 'jour', 'loisirs'), 'et-t-resto': c => actif(c, 'jour', 'resto'),
  'et-t-humide': c => actif(c, 'bleue', 'humide'), 'et-t-baign': c => actif(c, 'bleue', 'baignade'), 'et-t-baign-l': c => actif(c, 'bleue', 'baignade'), 'et-t-moulins': c => actif(c, 'bleue', 'moulins'),
  'et-t-prairie': c => actif(c, 'verte', 'prairies'), 'et-t-agri': c => actif(c, 'verte', 'prairies'), 'et-t-parcs': c => actif(c, 'verte', 'parcs'), 'et-t-cimet': c => actif(c, 'verte', 'parcs'),
  'et-t-haies': c => actif(c, 'verte', 'arbres'), 'et-t-arbres': c => actif(c, 'verte', 'arbres'), 'et-t-arbres-z': c => actif(c, 'verte', 'arbres'),
  'et-t-anc': c => actif(c, 'mobilite', 'anciennes'), 'et-t-rail': c => actif(c, 'mobilite', 'rail'), 'et-t-gares': c => actif(c, 'mobilite', 'rail'), 'et-t-bus': c => actif(c, 'mobilite', 'bus'),
  'et-t-park': c => actif(c, 'mobilite', 'parkings'), 'et-t-covoit': c => actif(c, 'mobilite', 'covoit'),
  'et-t-iche': c => actif(c, 'patrimoine', 'iche'), 'et-t-iche-l': c => actif(c, 'patrimoine', 'iche'), 'et-t-exc': c => actif(c, 'patrimoine', 'exc'),
  'et-t-culte': c => actif(c, 'patrimoine', 'osm'), 'et-t-chateau': c => actif(c, 'patrimoine', 'osm'), 'et-t-pdv': c => actif(c, 'patrimoine', 'osm'),
  'et-t-office': c => actif(c, 'jour', 'office'), 'et-t-horeca': c => actif(c, 'jour', 'horeca'), 'et-t-shop': c => actif(c, 'jour', 'commerces'), 'et-t-equip': c => actif(c, 'jour', 'equip'), 'et-t-jeux': c => actif(c, 'jour', 'jeux'),
  'et-t-camping': c => actif(c, 'evenement', 'campings'), 'et-t-camping-l': c => actif(c, 'evenement', 'campings'), 'et-t-sport': c => actif(c, 'evenement', 'sport'),
  'et-t-consnat': c => actif(c, 'preservation', 'consnat'), 'et-t-consnat-l': c => actif(c, 'preservation', 'consnat'), 'et-t-cavite': c => actif(c, 'preservation', 'consnat'),
  'et-t-parcnat': c => actif(c, 'preservation', 'parc'), 'et-t-osmres': c => actif(c, 'preservation', 'osmres'),
  'et-t-attrac': c => actif(c, 'frequentation', 'attrac'), 'et-t-fpark': c => actif(c, 'frequentation', 'parkings'),
  'et-t-public': c => actif(c, 'accueil', 'public'), 'et-t-public-l': c => actif(c, 'accueil', 'public'), 'et-t-services': c => actif(c, 'accueil', 'services'), 'et-t-services-l': c => actif(c, 'accueil', 'services'),
  'et-t-sbaign': c => actif(c, 'saisons', 'baignade'), 'et-t-feuillus': c => actif(c, 'saisons', 'feuillus'),
  'et-w-agri': c => actif(c, 'verte', 'walous'), 'et-w-sylvi': c => actif(c, 'verte', 'walous'), 'et-w-friche-v': c => actif(c, 'verte', 'walous'), 'et-w-bois': c => actif(c, 'verte', 'boisp'),
  'et-w-haies': c => actif(c, 'verte', 'haies'), 'et-w-arbres': c => actif(c, 'verte', 'haies'),
  'et-w-eau': c => actif(c, 'bleue', 'picc'), 'et-w-berge': c => actif(c, 'bleue', 'picc'), 'et-w-axe': c => actif(c, 'bleue', 'picc'),
  'et-w-voirie': c => actif(c, 'mobilite', 'voirie'), 'et-w-cycl': c => actif(c, 'mobilite', 'voirie'), 'et-w-ouvr': c => actif(c, 'mobilite', 'ouvrages'),
  'et-w-culte': c => actif(c, 'patrimoine', 'culte'), 'et-w-usages': c => actif(c, 'jour', 'usages'), 'et-w-usages-l': c => actif(c, 'jour', 'usages'), 'et-w-bati': c => actif(c, 'jour', 'bati'),
  'et-w-evt': c => actif(c, 'evenement', 'walous'), 'et-w-nat': c => actif(c, 'preservation', 'naturel'), 'et-w-friche': c => actif(c, 'accueil', 'friches'), 'et-w-friche-l': c => actif(c, 'accueil', 'friches'),
  'et-t-nuit': c => !!c.trames.nuit?.on, 'et-t-pot': c => actif(c, 'nuit', 'poteaux'), 'et-t-pot-h': c => actif(c, 'nuit', 'poteaux'), 'et-t-eclair': c => actif(c, 'nuit', 'eclair'),
};
const BASE = ['et-fond', 'et-bois', 'et-eau', 'et-bati', 'et-riv', 'et-routes'];
/* Le fond « Planche » s'ajoute aux autres fonds (onglet Fond) — on ne retire rien (13/12) :
   choisi, il pose le fond blanc des planches. v3 (14/12) : dès qu'une trame est allumée en « Planche d'étude »,
   le fond de planche se pose aussi (réglable par projet : c.fondPlanche = false le retire), comme sur les planches de l'Oneux. */
/* v9 : trois fonds BEGA dans la grille des fonds — le Fond blanc en premier (celui des planches), le Plan WalOnMap,
   les fonds de l'app (relief, photo, encre, couleur, aquarelle), et l'Atlas des chemins (1841) à la fin. */
let FX = 'blanc'; try { const x = localStorage.getItem('bega-carto-fondx'); if (x !== null) FX = x; } catch (_) {}
if (FX === 'plan' || FX === 'atlas') FX = 'blanc'; // v10 : le plan et l'atlas ne sont plus des fonds
let PL = !!FX;
const FONDSX = [['blanc', 'Fond blanc', 'linear-gradient(135deg,#fff 0 45%,#EAECE6 45% 70%,#CDDCE2 70%)']];
const FONDXL = ['et-plan', 'et-atlas'];
const CACHES = ['relief', 'photo', 'encre']; // v10 : dans « Fond », seulement blanc, couleur, aquarelle ; relief et photo deviennent des couches
function choisirFondX(v) { FX = v || ''; PL = !!FX; try { localStorage.setItem('bega-carto-fondx', FX); } catch (_) {} marquerFond(); appliquer(); dessinerFond(); }
function fondPlanche(v) { choisirFondX(v ? (FX || 'blanc') : ''); }
function marquerFond() {
  const box = $('fonds'); if (!box) return;
  const B = FONDSX.map(([f, nom, vg]) => { let b = box.querySelector(`[data-x="${f}"]`);
    if (!b) { b = el('button'); b.dataset.f = 'x-' + f; b.dataset.x = f; b.innerHTML = '<i></i><span></span>'; b.firstChild.style.background = vg; b.lastChild.textContent = nom;
      b.onclick = e => { e.stopPropagation(); choisirFondX(f); }; }
    return b; });
  if (box.children[0] !== B[0]) box.prepend(B[0]);
  for (const x of box.children) if (!x.dataset.x) x.hidden = CACHES.includes(x.dataset.f);
  for (const x of box.children) if (x.dataset.x) x.setAttribute('aria-pressed', String(x.dataset.x === FX)); else if (FX) x.setAttribute('aria-pressed', 'false');
  document.body.classList.toggle('fondBlanc', FX === 'blanc');
}
/* ── v10 · couches d'information, comme dans WalOnMap ─────────────
   Au-dessus du fond, sous les trames. L'ordre de la liste est l'ordre d'empilement (la première est au-dessus),
   chacune a sa transparence. Réglage de l'appareil (sur site comme au bureau), pas du projet. */
const COUCHES = { photo: ['Photo aérienne', 'IMAGERIE/ORTHO_LAST', '', '#8A8F7A'], relief: ['Relief LiDAR 50 cm', 'RELIEF/WALLONIE_MNT_2021_2022_HILLSHADE', '', '#9A9C95'],
  atlas: ['Atlas des chemins (1841)', 'PLAN_REGLEMENT/ATLAS_VV_MODIF', 'show:3', '#55574F'], pds: ['Plan de secteur', 'AMENAGEMENT_TERRITOIRE/PDS', '', '#C9B98F'],
  // PASH (plan d'assainissement) : serveur de la SPGE, celui que lit WalOnMap ; régime, égouts, collecteurs, stations. À titre indicatif.
  pash: ['Égouttage (PASH)', 'https://sig.digiteaux.be/digiserver/rest/services/SPGE/WebPASH', 'show:0,1,2,3,5,6', '#004DA8'] };
let CO = { ordre: ['pash', 'pds', 'atlas', 'relief', 'photo'], on: {}, op: { photo: 1, relief: .45, atlas: .85, pds: .55, pash: .85 } };
try { const x = JSON.parse(localStorage.getItem('bega-carto-couches') || 'null'); if (x) CO = { ordre: CO.ordre.filter(k => !(x.ordre || []).includes(k)).concat((x.ordre || []).filter(k => COUCHES[k])), on: x.on || {}, op: { ...CO.op, ...(x.op || {}) } }; } catch (_) {}
try { if (localStorage.getItem('bega-carto-fondx') === 'atlas') CO.on.atlas = true; } catch (_) {}
const gardeCO = () => { try { localStorage.setItem('bega-carto-couches', JSON.stringify(CO)); } catch (_) {} };
const coucheOn = () => CO.ordre.some(k => CO.on[k]);
function poserCouches() {
  const ref = map.getLayer('et-t-ouvert') ? 'et-t-ouvert' : avant();
  for (const k of [...CO.ordre].reverse()) { const id = 'et-c-' + k, [, sv, ly] = COUCHES[k];
    if (!CO.on[k]) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none'); continue; }
    if (!map.getSource(id)) map.addSource(id, { type: 'raster', tiles: [SPW(sv, ly)], tileSize: 512, minzoom: k === 'pash' ? 11 : 7, maxzoom: 20, attribution: k === 'pash' ? '© SPGE – PASH' : '© SPW – WalOnMap' });
    if (!map.getLayer(id)) map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 150 } }, ref);
    map.setLayoutProperty(id, 'visibility', 'visible'); map.setPaintProperty(id, 'raster-opacity', CO.op[k] ?? 1); map.moveLayer(id, ref); }
}
// v13 : on change l'ordre des couches en les glissant (doigt, stylet ou souris), sans flèches
function glisser(box, row, zone, i) {
  zone.style.touchAction = 'none';
  zone.addEventListener('pointerdown', e => {
    if (e.target.closest('.interr') || e.button > 0) return;
    const rows = [...box.querySelectorAll('.couche')], cs = rows.map(r => { const q = r.getBoundingClientRect(); return q.top + q.height / 2; }), h = row.getBoundingClientRect().height, y0 = e.clientY;
    let cible = i, bouge = false; zone.setPointerCapture(e.pointerId);
    const mv = ev => { const dy = ev.clientY - y0; if (!bouge && Math.abs(dy) < 4) return; bouge = true; row.classList.add('glisse'); row.style.transform = `translateY(${dy}px)`;
      const c = cs[i] + dy; cible = rows.filter((r, j) => j !== i && cs[j] < c).length;
      rows.forEach((r, j) => { if (j === i) return; const s = i < cible && j > i && j <= cible ? -h : i > cible && j < i && j >= cible ? h : 0; r.style.transform = s ? `translateY(${s}px)` : ''; }); };
    const fin = () => { zone.removeEventListener('pointermove', mv); zone.removeEventListener('pointerup', fin); zone.removeEventListener('pointercancel', fin);
      if (bouge && cible !== i) { const [k] = CO.ordre.splice(i, 1); CO.ordre.splice(cible, 0, k); gardeCO(); appliquer(); }
      if (bouge) dessinerCouches(); };
    zone.addEventListener('pointermove', mv); zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin);
  });
}
function dessinerFond() {
  const T = $('fondTete'), C2 = $('fondCorps'), S = $('fondSeg'); if (!T || !C2 || !S) return;
  const app = $('fonds'), cour = app && [...app.children].find(x => !x.dataset.x && x.getAttribute('aria-pressed') === 'true')?.dataset.f;
  const nom = FX === 'blanc' ? 'Blanc' : cour === 'aquarelle' ? 'Aquarelle' : cour === 'couleur' ? 'Couleur' : '—';
  T.replaceChildren(blocH('Fond', '', 'fond', dessinerFond)); C2.hidden = PLIS.fond; S.replaceChildren();
  const sg = el('div', 'seg fondSeg');
  for (const [f, n] of [['blanc', 'Blanc'], ['aquarelle', 'Aquarelle'], ['couleur', 'Couleur']]) {
    const x = el('button', '', n); x.setAttribute('aria-pressed', String(f === 'blanc' ? FX === 'blanc' : !FX && cour === f));
    x.onclick = () => { if (f === 'blanc') choisirFondX('blanc'); else app?.querySelector(`[data-f="${f}"]`)?.click(); }; sg.append(x); }
  S.append(sg);
}
function dessinerCouches() {
  const box = $('couches'); if (!box) return; box.replaceChildren();
  const nC = CO.ordre.filter(k => CO.on[k]).length;
  box.append(blocH('Couches', '', 'couches', dessinerCouches));
  if (PLIS.couches) return;
  CO.ordre.forEach((k, i) => {
    const [nom, , , col] = COUCHES[k], w = el('div', 'trame couche'), tl = el('div', 'tl'), ic = el('i');
    ic.style.background = col; ic.style.borderRadius = '3px'; tl.append(ic, el('span', '', nom));
    const b = el('button', 'interr'); b.setAttribute('aria-pressed', String(!!CO.on[k]));
    b.onclick = () => { CO.on[k] = !CO.on[k]; gardeCO(); appliquer(); dessinerCouches(); };
    tl.prepend(el('b', 'grip', '⋮⋮')); tl.append(b); w.append(tl); glisser(box, w, tl, i);
    if (CO.on[k]) { const lr = el('div', 'ligneR td'); lr.append(el('span', '', 'Opacité'));
      const rg = el('input'); rg.type = 'range'; rg.min = 10; rg.max = 100; rg.value = Math.round((CO.op[k] ?? 1) * 100); const v = el('b', 'v', rg.value);
      rg.oninput = () => { CO.op[k] = rg.value / 100; v.textContent = rg.value; if (map?.getLayer('et-c-' + k)) map.setPaintProperty('et-c-' + k, 'raster-opacity', CO.op[k]); };
      rg.onchange = gardeCO; lr.append(rg, v); w.append(lr); }
    box.append(w);
  });

}
// le périmètre du projet, toujours dans le même sens (anti-horaire) pour que les traits légers tombent à l'extérieur
function perimGeo(c) {
  const g = c && c.on !== false && c.zones?.p; if (!g || !g.coordinates?.length) return null;
  let r = null;
  if (g.type === 'MultiPolygon') { let ba = -1; // v15 : Village et Commune arrivent en MultiPolygon — on garde la plus grande partie
    for (const P of g.coordinates) { const R = P && P[0]; if (!R || R.length < 4) continue; let a = 0; for (let i = 0; i < R.length - 1; i++) a += R[i][0] * R[i + 1][1] - R[i + 1][0] * R[i][1];
      if (Math.abs(a) > ba) { ba = Math.abs(a); r = R.slice(); } } }
  else r = g.coordinates[0]?.slice();
  if (!r || r.length < 4) return null;
  let a = 0; for (let i = 0; i < r.length - 1; i++) a += (r[i + 1][0] - r[i][0]) * (r[i + 1][1] + r[i][1]);
  if (a > 0) r.reverse(); // a > 0 = sens horaire
  return { type: 'Polygon', coordinates: [r] };
}
// le périmètre existe mais est éteint : tout ce qui vit dans le périmètre s'éteint avec lui
const perimEteint = c => !!(c && c.zones?.p && c.on === false);
const masqueTrames = c => !!(c && c.portee !== 'partout' && perimEteint(c));
function planche(c) {
  const tr = !!(c && etude(c) && TRAMES.some(t => c.trames[t.id]?.on)), fond = PL;
  if (!fond && !tr && !coucheOn()) { for (const id of [...BASE, ...FONDXL, ...Object.keys(COUCHES).map(k => 'et-c-' + k), ...Object.keys(VIS)]) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none'); return; }
  couchesPlanche();
  c = c || { trames: {}, dessins: [], chauds: [] };
  const nuit = !!c.trames.nuit?.on, P = (id, k, v) => map.getLayer(id) && map.setPaintProperty(id, k, v);
  for (const id of BASE) map.setLayoutProperty(id, 'visibility', FX === 'blanc' || (id === 'et-fond' && fond) ? 'visible' : 'none');
  for (const id of FONDXL) map.setLayoutProperty(id, 'visibility', 'et-' + FX === id ? 'visible' : 'none');
  // équidistance des courbes : 1,25 · 2,5 · 5 · 10 m, maîtresses toutes les 5, 10, 25, 50 m
  const eq = c.trames.relief?.eq || 1.25, M = { 1.25: 5, 2.5: 10, 5: 25, 10: 50 }[eq] || 5, mod = v => ['==', ['%', ['to-number', ['get', 'CONTOUR']], v], 0];
  if (map.getLayer('et-t-courbes')) { map.setFilter('et-t-courbes', ['all', mod(eq), ['!', mod(M)]]); map.setFilter('et-t-courbes-m', mod(M)); map.setFilter('et-t-courbes-n', mod(M)); }
  LEG['relief.courbes'] = [['thin', '#A08A6C', 1, 'Courbes de niveau · tous les ' + String(eq).replace('.', ',') + ' m'], ['line', '#8C6E4E', 1, 'Courbes maîtresses · tous les ' + M + ' m']];
  P('et-fond', 'background-color', nuit ? '#121310' : '#ffffff'); P('et-bois', 'fill-color', nuit ? '#181E1A' : '#EAECE6');
  P('et-eau', 'fill-color', nuit ? '#1E2A30' : '#CDDCE2'); P('et-bati', 'fill-color', nuit ? '#1D1E1B' : '#DEDED8');
  P('et-riv', 'line-color', nuit ? '#2C3A42' : '#A9C2C7'); P('et-routes', 'line-color', nuit ? '#3A3C36' : (c.trames.mobilite?.on ? '#E3E3DF' : '#B9BAB3'));
  P('et-o-bois', 'fill-color', nuit ? '#181E1A' : '#EAECE6'); P('et-o-eau', 'fill-color', nuit ? '#1E2A30' : '#CDDCE2'); P('et-o-bati', 'fill-color', nuit ? '#1D1E1B' : '#DEDED8');
  P('et-o-routes', 'line-color', nuit ? '#2A2B27' : '#DDDDD7');
  const g = perimGeo(c); map.getSource('et-perim-src')?.setData(g ? { type: 'Feature', properties: {}, geometry: g } : VIDE);
  const mq = masqueTrames(c);
  for (const [id, f] of Object.entries(VIS)) map.setLayoutProperty(id, 'visibility', etude(c) && f(c) && !mq ? 'visible' : 'none');
  // v15 : « Trames dans le périmètre » — dehors, un voile léger : on garde la carte, les trames s'effacent
  const gv = perimGeo(c), vo = gv && tr && c.portee !== 'partout';
  if (!map.getSource('et-voile-src')) map.addSource('et-voile-src', { type: 'geojson', data: VIDE });
  if (!map.getLayer('et-voile')) map.addLayer({ id: 'et-voile', type: 'fill', source: 'et-voile-src', paint: { 'fill-color': '#ffffff', 'fill-opacity': .8 } }, avant());
  map.getSource('et-voile-src').setData(vo ? { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], gv.coordinates[0].slice().reverse()] } } : VIDE);
  map.setPaintProperty('et-voile', 'fill-color', FX === 'blanc' ? '#ffffff' : '#F4F2EC'); map.moveLayer('et-voile', avant());
  poserCouches();
  for (const t of TOUTES) for (const [k] of t.src) if (map.getLayer(lid(t.id, k))) map.moveLayer(lid(t.id, k), t.id === 'relief' && map.getLayer('et-t-ouvert') ? 'et-t-ouvert' : avant()); // les images SPW restantes (plan de secteur) au-dessus de la planche ; le relief juste sur le fond
  chargerSPW(c);
  analyser(c);
  if (iaVoulue(c)) { lireIA(c); poserIA(); }
}
/* ── analyses dans le périmètre (v3) : ce que l'Oneux dessinait dans le cœur d'étude ──
   Berges : les cours d'eau et les rives des plans d'eau d'OpenStreetMap, coupés au périmètre, en bande de 14 m.
   (Les sols ouverts se lisent directement dans le périmètre, voir couchesPlanche.) */
function dansPoly([x, y], R) { let o = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [xi, yi] = R[i], [xj, yj] = R[j];
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; }
function couperLigne(L, R) { // garde les morceaux d'une ligne qui sont dans le polygone R
  const out = []; let cur = [];
  const inter = (a, b) => { const pts = []; for (let i = 0; i < R.length - 1; i++) { const p = R[i], q = R[i + 1];
    const d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]); if (!d) continue;
    const t = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d, u = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d;
    if (t > 0 && t < 1 && u >= 0 && u <= 1) pts.push(t); } return pts.sort((x, y) => x - y); };
  for (let i = 0; i < L.length - 1; i++) {
    const a = L[i], b = L[i + 1], ts = [0, ...inter(a, b), 1];
    for (let k = 0; k < ts.length - 1; k++) {
      const p = [a[0] + (b[0] - a[0]) * ts[k], a[1] + (b[1] - a[1]) * ts[k]], q = [a[0] + (b[0] - a[0]) * ts[k + 1], a[1] + (b[1] - a[1]) * ts[k + 1]];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (dansPoly(m, R)) { if (!cur.length) cur.push(p); cur.push(q); } else if (cur.length) { out.push(cur); cur = []; }
    }
  }
  if (cur.length > 1) out.push(cur); return out;
}
let attAna = null;
function analyser(c) {
  clearTimeout(attAna);
  attAna = setTimeout(() => {
    const s = map.getSource('et-ana-berges'); if (!s) return;
    const g = c && actif(c, 'verte', 'berges') && perimGeo(c);
    if (!g || !map.getSource('et-osm')) { s.setData(VIDE); return; }
    const R = g.coordinates[0], lignes = [];
    const prendre = (geo) => { const L = geo.type === 'LineString' ? [geo.coordinates] : geo.type === 'MultiLineString' ? geo.coordinates
      : geo.type === 'Polygon' ? geo.coordinates : geo.type === 'MultiPolygon' ? geo.coordinates.flat() : []; for (const l of L) lignes.push(...couperLigne(l, R)); };
    try {
      for (const f of map.querySourceFeatures('et-osm', { sourceLayer: 'waterway' })) prendre(f.geometry);
      for (const f of map.querySourceFeatures('et-osm', { sourceLayer: 'water' })) prendre(f.geometry);
    } catch (_) {}
    s.setData({ type: 'FeatureCollection', features: lignes.map(l => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } })) });
  }, 350);
}
// lecture des données SPW de la vue (avec une marge), relue seulement quand on sort de la zone déjà lue
async function chargerSPW(c) {
  if (!map || !c || !etude(c)) return;
  const z = map.getZoom(), b = map.getBounds(), w = b.getWest(), s = b.getSouth(), e = b.getEast(), n = b.getNorth(), dx = (e - w) * .5, dy = (n - s) * .5;
  for (const [k, d] of Object.entries(ET)) {
    if (d.osm || d.img) continue;
    const [t, sk] = k.split('.'); if (!actif(c, t, sk)) continue;
    const src = map.getSource('et-' + k); if (!src) continue;
    if (z < d.z) { src.setData(VIDE); continue; }
    const ca = cache[k], pg = d.p && perimGeo(c); // v12 : les sources lourdes ne se lisent que dans le périmètre (s'il y en a un)
    let pb = null; if (pg) { const R = pg.coordinates[0], xs = R.map(q => q[0]), ys = R.map(q => q[1]), mx = (Math.max(...xs) - Math.min(...xs)) * .12, my = (Math.max(...ys) - Math.min(...ys)) * .12;
      pb = [Math.min(...xs) - mx, Math.min(...ys) - my, Math.max(...xs) + mx, Math.max(...ys) + my]; }
    if (pb && ca && ca.pk === pb.join() && Math.abs(ca.z - z) < 3) { src.setData(ca.fc); continue; }
    if (!pb && ca && !ca.pk && ca.bb && ca.bb[0] <= w && ca.bb[1] <= s && ca.bb[2] >= e && ca.bb[3] >= n && Math.abs(ca.z - z) < 2.5) { src.setData(ca.fc); continue; }
    if (ca && ca.charge) continue;
    const bb = pb || [w - dx, s - dy, e + dx, n + dy], off = (360 / (512 * 2 ** z)) * 1.2;
    cache[k] = { ...(ca || {}), charge: true };
    try {
      const page = async (l, o) => fetch(`${SPWQ}${d.s}/MapServer/${l}/query?where=${encodeURIComponent(d.w || '1=1')}&geometry=${bb.map(v => v.toFixed(5)).join(',')}&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=${d.f || ''}&returnGeometry=true&outSR=4326&maxAllowableOffset=${(off * .5).toFixed(7)}&resultOffset=${o}&resultRecordCount=2000&orderByFields=OBJECTID&f=geojson`).then(r => r.json()).catch(() => VIDE);
      const tout = async l => { let F = [], o = 0; for (let i = 0; i < (d.pages || 3); i++) { const x = await page(l, o); const f = (x && x.features) || []; F = F.concat(f); if (f.length < 2000 && !x.exceededTransferLimit) break; o += f.length || 2000; } return { features: F }; };
      const fcs = await Promise.all(d.l.map(tout));
      const fc = { type: 'FeatureCollection', features: fcs.flatMap(x => (x && x.features) || []) };
      cache[k] = { bb, z, fc, pk: pb ? pb.join() : null };
      const s2 = map.getSource('et-' + k); if (s2) s2.setData(fc);
      legendePlusTard();
    } catch (_) { delete cache[k]; }
  }
}

/* ── points chauds : posés à la main, une couleur par trame ── */
const couche = el('div'); couche.id = 'chauds'; couche.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3';
document.body.appendChild(couche);
function chaudsVisibles() {
  const p = projet(); if (!p) return [];
  const c = conf(p);
  return c.chauds.filter(h => c.trames[h.t]?.on);
}
function placerChauds() {
  couche.replaceChildren();
  if (!map) return;
  for (const h of chaudsVisibles()) {
    const pt = map.project([h.lon, h.lat]), t = tr(h.t);
    const d = el('div'); d.style.cssText = `position:absolute;left:${pt.x}px;top:${pt.y}px;transform:translate(-50%,-50%);display:flex;align-items:center;gap:6px;white-space:nowrap`;
    const i = el('i'); i.style.cssText = `width:13px;height:13px;border-radius:50%;background:${t.c};border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.15);flex:none;margin-left:${h.n ? 0 : 0}px`;
    d.append(i);
    if (h.n) { const s = el('span', '', h.n); s.style.cssText = 'font-size:12px;background:rgba(255,255,255,.9);padding:1px 7px;border-radius:6px;transform:translateX(0)'; d.append(s); d.style.transform = 'translate(-7px,-50%)'; }
    couche.append(d);
  }
  const p = projet(); if (!p) return;
  for (const d of visiblesD(conf(p))) { const q = ancre(d); if (!d.n || !q) continue;
    const pt = map.project(q), s = el('span', '', d.n);
    s.style.cssText = `position:absolute;left:${pt.x + 9}px;top:${pt.y}px;transform:translateY(-50%);font-size:12px;background:rgba(255,255,255,.9);padding:1px 7px;border-radius:6px;white-space:nowrap;border-left:3px solid ${colD(d)}`;
    couche.append(s); }
  placerReperes(conf(p));
}
function ancre(d) { // où poser le nom d'un dessin
  if (d.o) return d.o;
  if (!d.g?.length) return null;
  if (d.k === 'trace') return d.g[Math.floor(d.g.length / 2)];
  const n = d.g.length - 1; return [d.g.slice(0, n).reduce((a, x) => a + x[0], 0) / n, d.g.slice(0, n).reduce((a, x) => a + x[1], 0) / n];
}
function attendrePose(t) { choisirOutil(t, 'point'); }


/* ── périmètre au trait des planches (v3) ──────────────────
   Le périmètre du projet (dessiné dans l'onglet Projet, déjà lissé par la carte) se dessine comme le « cœur d'étude »
   des études : un trait fort et deux traits légers de part et d'autre. Le trait pointillé d'origine est caché. */
let sigPerim = null;
function cadrerPerim(g) {
  const R = g.coordinates[0], xs = R.map(q => q[0]), ys = R.map(q => q[1]), pan = $('panneau'), large = innerWidth > 700 && pan && !document.body.classList.contains('replie');
  map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: { top: 60, bottom: 60, right: 60, left: large ? pan.offsetWidth + 50 : 40 }, duration: 900, pitch: map.getPitch() });
}
function marquerProjets() {
  if (!map?.getLayer('projets-pt')) return; const p = projet(), id = p.libre ? '' : p.id;
  map.setPaintProperty('projets-pt', 'circle-color', ['case', ['==', ['get', 'id'], id], '#E3B915', ['match', ['get', 'g'], 'pros', '#ffffff', '#151613']]);
  map.setPaintProperty('projets-pt', 'circle-stroke-color', ['case', ['==', ['get', 'id'], id], '#151613', ['match', ['get', 'g'], 'pros', '#55574F', '#ffffff']]);
  map.setPaintProperty('projets-pt', 'circle-stroke-width', ['case', ['==', ['get', 'id'], id], 2.5, 1.6]);
}
function perimetre() {
  if (!map) return;
  marquerProjets();
  const p = projet(), c = p ? conf(p) : null, g = perimGeo(c);
  const sig = p.id + ':' + (g ? g.coordinates[0].length + ',' + g.coordinates[0][0] : '');
  if (sig !== sigPerim) { const avant = sigPerim; sigPerim = sig; if (g && avant !== null) cadrerPerim(g); }
  if (!map.getSource('et-perim-src')) map.addSource('et-perim-src', { type: 'geojson', data: VIDE });
  map.getSource('et-perim-src').setData(g ? { type: 'Feature', properties: {}, geometry: g } : VIDE);
  if (!map.getLayer('et-perim')) {
    const b = map.getLayer('noms-villes') ? 'noms-villes' : undefined;
    // anneau anti-horaire : à l'écran, la droite du trait est l'intérieur → décalage négatif = à l'extérieur
    for (const [id, off, w, op] of [['et-perim-a', -3.6, .7, .38], ['et-perim-b', -7, .7, .38], ['et-perim', 0, 1.6, 1]])
      map.addLayer({ id, type: 'line', source: 'et-perim-src', layout: { 'line-join': 'round' }, paint: { 'line-color': '#151613', 'line-width': w, 'line-opacity': op, 'line-offset': off } }, b);
  }
  if (map.getLayer('perim-p')) map.setLayoutProperty('perim-p', 'visibility', 'none');
  const nuit = !!(c && c.trames.nuit?.on);
  for (const id of ['et-perim', 'et-perim-a', 'et-perim-b']) map.setPaintProperty(id, 'line-color', nuit ? '#EDEDE8' : '#151613');
}
// tracé en segments : on ne garde que les vrais changements de direction (Douglas-Peucker), des droites nettes
function segmentsNets(P, ferme) {
  if (!P || P.length < 3) return null; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (L < 20) return null; const Q = ferme ? [...P, P[0]] : P, tol = Math.max(6, L / 140), out = [Q[0]];
  (function dp(i, j) { let m = 0, k = -1; const [x1, y1] = Q[i], [x2, y2] = Q[j], D = Math.hypot(x2 - x1, y2 - y1) || 1;
    for (let q = i + 1; q < j; q++) { const d = Math.abs((x2 - x1) * (y1 - Q[q][1]) - (x1 - Q[q][0]) * (y2 - y1)) / D; if (d > m) { m = d; k = q; } }
    if (m > tol) { dp(i, k); out.push(Q[k]); dp(k, j); } })(0, Q.length - 1);
  if (!ferme) out.push(Q[Q.length - 1]);
  return out.length >= (ferme ? 3 : 2) ? out : null;
}
/* v15 · Village et Commune : la limite officielle (SPW) autour du projet, avec trois essais — WalOnMap répond parfois mal */
// sur téléphone, le tiroir se range pour laisser la carte (dessin, projet choisi, limite trouvée)
const rangerTiroir = () => { if (matchMedia('(max-width:640px)').matches) window.tiroirBEGA?.poser('bas'); };
async function spwQ(svc, layer, prm) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(`${SPWQ}${svc}/MapServer/${layer}/query?` + new URLSearchParams({ f: 'json', outSR: '4326', ...prm }));
      if (r.ok) { const j = await r.json(); if (!j.error) return j.features || []; } } catch (_) {}
    await new Promise(r => setTimeout(r, 900 * (i + 1)));
  }
  throw new Error('WalOnMap');
}
async function limite(k) {
  const p = projet(); if (p.libre) return;
  if (p.lat == null || p.lon == null) { toast('Ce projet n’a pas de position : dessine le périmètre.'); return; }
  toast(k === 'village' ? 'Je cherche le village…' : 'Je cherche la commune…');
  const pt = { geometry: p.lon + ',' + p.lat, geometryType: 'esriGeometryPoint', inSR: '4326', spatialRel: 'esriSpatialRelIntersects', maxAllowableOffset: '0.00015' };
  try {
    let F, nom;
    if (k === 'village') { const [s0] = await spwQ('LIMITES/LIMITES_QS_STATBEL', 0, { ...pt, outFields: 'C_NIS6,T_NIS6_FR', returnGeometry: 'false' }); if (!s0) throw 0;
      F = await spwQ('LIMITES/LIMITES_QS_STATBEL', 0, { where: `C_NIS6='${s0.attributes.C_NIS6}'`, outFields: 'C_NIS6', maxAllowableOffset: '0.00015' });
      nom = (s0.attributes.T_NIS6_FR || '').toLowerCase().replace(/(^|[\s-])\p{L}/gu, x => x.toUpperCase()); }
    else { F = await spwQ('LIMITES/LIMITES_ADMINISTRATIVES', 3, { ...pt, outFields: 'NAMEFRE' }); if (!F.length) throw 0; nom = F[0].attributes.NAMEFRE; }
    const co = F.flatMap(f => (f.geometry?.rings || []).map(r => [r])); if (!co.length) throw 0;
    const c = conf(p); c.zones ||= {}; c.noms ||= {}; c.zones.p = { type: 'MultiPolygon', coordinates: co }; c.noms.p = (k === 'village' ? 'Village · ' : 'Commune · ') + nom; c.on = true;
    garder(p); appliquer(); dessinerTrames(); toast(c.noms.p); rangerTiroir();
  } catch (_) { toast('WalOnMap ne répond pas pour le moment. Réessaie dans un instant, ou dessine le périmètre.'); }
}
function toast(t) { const x = $('toast'); if (!x) return; x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => x.hidden = true, 3200); }

/* ── dessins par trame (v3) ─────────────────────────────
   conf.dessins : { id, t (trame), k : 'vue' | 'trace' | 'zone', n (nom),
     vue : o [lon, lat] origine, a cap en degrés, ov ouverture en degrés, r portée en mètres ;
     trace, zone : g [[lon, lat]…] lissé }. Tout part avec le projet (même enregistrement Airtable). */
const R0 = 6371008.8, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
function dest([lon, lat], a, d) {
  const f1 = rad(lat), l1 = rad(lon), b = rad(a), dr = d / R0;
  const f2 = Math.asin(Math.sin(f1) * Math.cos(dr) + Math.cos(f1) * Math.sin(dr) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(dr) * Math.cos(f1), Math.cos(dr) - Math.sin(f1) * Math.sin(f2));
  return [+deg(l2).toFixed(6), +deg(f2).toFixed(6)];
}
function cap([x1, y1], [x2, y2]) {
  const f1 = rad(y1), f2 = rad(y2), dl = rad(x2 - x1);
  return (deg(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl))) + 360) % 360;
}
function dist([x1, y1], [x2, y2]) {
  const a = Math.sin(rad(y2 - y1) / 2) ** 2 + Math.cos(rad(y1)) * Math.cos(rad(y2)) * Math.sin(rad(x2 - x1) / 2) ** 2;
  return 2 * R0 * Math.asin(Math.sqrt(a));
}
function cone(v) {
  const pts = [v.o], n = Math.max(6, Math.round(v.ov / 3));
  for (let i = 0; i <= n; i++) pts.push(dest(v.o, v.a - v.ov / 2 + v.ov * i / n, v.r));
  pts.push(v.o); return pts;
}
// lissage d'un tracé à main levée : simplification (Douglas-Peucker) puis arrondi (Chaikin), en pixels écran
function lisser(P, ferme) {
  if (P.length < 3) return null;
  const tol = 3.5, out = [P[0]];
  (function dp(i, j) { let m = 0, k = -1; const [x1, y1] = P[i], [x2, y2] = P[j], L = Math.hypot(x2 - x1, y2 - y1) || 1;
    for (let q = i + 1; q < j; q++) { const d = Math.abs((x2 - x1) * (y1 - P[q][1]) - (x1 - P[q][0]) * (y2 - y1)) / L; if (d > m) { m = d; k = q; } }
    if (m > tol) { dp(i, k); out.push(P[k]); dp(k, j); } })(0, P.length - 1);
  out.push(P[P.length - 1]);
  let a = out;
  for (let it = 0; it < 3; it++) {
    const b = ferme ? [] : [a[0]], n = a.length;
    for (let i = 0; i < (ferme ? n : n - 1); i++) { const p = a[i], q = a[(i + 1) % n];
      b.push([p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]); }
    if (!ferme) b.push(a[n - 1]); a = b;
  }
  return a;
}
/* v7 · lissage fort (périmètres, tracés, zones) : même un angle droit devient une belle courbe.
   Rééchantillonnage tous les 2 px, moyenne glissante (3 passes) sur un rayon lié à la taille du dessin, aire conservée (fermé). */
// rééchantillonnage régulier, moyenne glissante (3 passes), aire conservée (fermé)
function lisserFort(P, ferme) {
  if (!P || P.length < 3) return null;
  let Q = P.slice(); if (ferme) { const a = Q[0], b = Q[Q.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) Q.push(a); }
  let L = 0; for (let i = 1; i < Q.length; i++) L += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]);
  if (L < 20) return null;
  const n = Math.max(40, Math.min(700, Math.round(L / 2))), s = L / n, R = [Q[0]];
  let acc = 0, j = 1, prev = Q[0];
  for (let k = 1; k < n; k++) { const cible = k * s;
    while (j < Q.length) { const d = Math.hypot(Q[j][0] - prev[0], Q[j][1] - prev[1]);
      if (acc + d >= cible) { const t = (cible - acc) / (d || 1); prev = [prev[0] + (Q[j][0] - prev[0]) * t, prev[1] + (Q[j][1] - prev[1]) * t]; acc = cible; R.push(prev); break; }
      acc += d; prev = Q[j]; j++; } }
  if (!ferme) R.push(Q[Q.length - 1]);
  const m = R.length, rayon = Math.max(10, Math.min(ferme ? 46 : 32, L * (ferme ? .035 : .03))), h = Math.max(2, Math.round(rayon / s));
  const aire = A => { let a = 0; for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const a0 = ferme ? aire(R) : 0;
  let a = R;
  for (let it = 0; it < 3; it++) { const b = [];
    for (let i = 0; i < m; i++) {
      if (!ferme && (i === 0 || i === m - 1)) { b.push(a[i]); continue; }
      const w = ferme ? h : Math.min(h, i, m - 1 - i); let x = 0, y = 0;
      for (let d = -w; d <= w; d++) { const q = a[ferme ? (i + d + m) % m : i + d]; x += q[0]; y += q[1]; }
      b.push([x / (2 * w + 1), y / (2 * w + 1)]); }
    a = b; }
  if (ferme && a0) { const a1 = aire(a); if (a1 && a1 * a0 > 0) { const k = Math.sqrt(a0 / a1); let cx = 0, cy = 0; for (const p of a) { cx += p[0]; cy += p[1]; } cx /= m; cy /= m;
    a = a.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]); } }
  // allègement (Douglas-Peucker 0,3 px) : la courbe reste dense, sans facette visible
  const out = [a[0]];
  (function dp(i, j) { let mx = 0, k = -1; const [x1, y1] = a[i], [x2, y2] = a[j], D = Math.hypot(x2 - x1, y2 - y1) || 1;
    for (let q = i + 1; q < j; q++) { const d = Math.abs((x2 - x1) * (y1 - a[q][1]) - (x1 - a[q][0]) * (y2 - y1)) / D; if (d > mx) { mx = d; k = q; } }
    if (mx > .3) { dp(i, k); out.push(a[k]); dp(k, j); } })(0, a.length - 1);
  out.push(a[a.length - 1]);
  return out;
}
const visiblesD = c => masqueTrames(c) ? [] : c.dessins.filter(d => c.trames[d.t]?.on);
const colD = d => d.c || tr(d.t)?.c || '#151613';
const STYLE0 = { point: 'plein', trace: 'plein', zone: 'leger', vue: '' };
const styleD = d => d.s || STYLE0[d.k] || '';
function geoDessins(c) {
  const F = [];
  for (const d of c ? visiblesD(c) : []) {
    const P = { col: colD(d), id: d.id, s: styleD(d) };
    if (d.k === 'vue') { F.push({ type: 'Feature', properties: { ...P, k: 'cone' }, geometry: { type: 'Polygon', coordinates: [cone(d)] } });
      F.push({ type: 'Feature', properties: { ...P, k: 'axe' }, geometry: { type: 'LineString', coordinates: [d.o, dest(d.o, d.a, d.r)] } });
      F.push({ type: 'Feature', properties: { ...P, k: 'org' }, geometry: { type: 'Point', coordinates: d.o } }); }
    if (d.k === 'point' && d.o) F.push({ type: 'Feature', properties: { ...P, k: 'pt' }, geometry: { type: 'Point', coordinates: d.o } });
    if (d.k === 'trace' && d.g?.length > 1) F.push({ type: 'Feature', properties: { ...P, k: 'trace' }, geometry: { type: 'LineString', coordinates: d.g } });
    if (d.k === 'zone' && d.g?.length > 3) F.push({ type: 'Feature', properties: { ...P, k: 'zone' }, geometry: { type: 'Polygon', coordinates: [d.g] } });
  }
  return { type: 'FeatureCollection', features: F };
}
function dessins(c) {
  if (!map) return;
  if (!map.getSource('et-dessins')) map.addSource('et-dessins', { type: 'geojson', data: VIDE });
  if (!map.getLayer('et-d-zone')) {
    const b = map.getLayer('et-perim-a') ? 'et-perim-a' : avant(), K = k => ['==', ['get', 'k'], k], S = (...v) => ['match', ['get', 's'], v, true, false];
    const A = o => map.addLayer({ source: 'et-dessins', ...o }, b);
    A({ id: 'et-d-zone', type: 'fill', filter: K('zone'), paint: { 'fill-color': ['get', 'col'], 'fill-opacity': ['match', ['get', 's'], 'fort', .6, 'leger', .25, 'points', .14, 'tirets', .08, .2] } });
    A({ id: 'et-d-zone-l', type: 'line', filter: ['all', K('zone'), ['!', S('tirets', 'points')]], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': 1.2 } });
    A({ id: 'et-d-zone-lt', type: 'line', filter: ['all', K('zone'), S('tirets', 'points')], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': 1.4, 'line-dasharray': [3, 2] } });
    A({ id: 'et-d-cone', type: 'fill', filter: K('cone'), paint: { 'fill-color': ['get', 'col'], 'fill-opacity': .1 } });
    A({ id: 'et-d-cone-l', type: 'line', filter: K('cone'), layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': 1.1, 'line-dasharray': [3, 2] } });
    A({ id: 'et-d-axe', type: 'line', filter: K('axe'), paint: { 'line-color': ['get', 'col'], 'line-width': 1.4, 'line-dasharray': [1, 2] } });
    A({ id: 'et-d-trace', type: 'line', filter: ['all', K('trace'), ['!', S('tirets')]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': 2.6 } });
    A({ id: 'et-d-trace-t', type: 'line', filter: ['all', K('trace'), S('tirets')], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': 2.4, 'line-dasharray': [2.5, 1.6] } });
    A({ id: 'et-d-org', type: 'circle', filter: K('org'), paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-color': ['get', 'col'], 'circle-stroke-width': 2 } });
    A({ id: 'et-d-pt', type: 'circle', filter: K('pt'), paint: { 'circle-radius': 5.5, 'circle-color': ['match', ['get', 's'], 'anneau', '#ffffff', ['get', 'col']],
      'circle-stroke-color': ['match', ['get', 's'], 'anneau', ['get', 'col'], '#ffffff'], 'circle-stroke-width': ['match', ['get', 's'], 'anneau', 2.2, 1.4] } });
    if (!map.getSource('et-brouillon')) map.addSource('et-brouillon', { type: 'geojson', data: VIDE });
    map.addLayer({ id: 'et-brouillon', type: 'line', source: 'et-brouillon', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#E3B915', 'line-width': 3 } });
  }
  map.getSource('et-dessins').setData(geoDessins(c));
}
/* Ce qu'on peut dessiner dans chaque trame : les entrées de légende sont prévues d'avance (v3, 14/12).
   [type, style, libellé, couleur si autre que la trame] — style : plein, anneau, tirets, fort, leger, points */
const PRE = {
  bleue: [['zone', 'leger', 'Zone humide'], ['trace', 'plein', 'Berge à ouvrir'], ['point', 'anneau', 'Accès à l’eau']],
  verte: [['zone', 'points', 'Sol ouvert, potentiel vert'], ['trace', 'plein', 'Fauchage tardif'], ['trace', 'tirets', 'Liaison verte à créer']],
  mobilite: [['trace', 'tirets', 'Nouvelle promenade'], ['trace', 'plein', 'Traversée à pied à créer'], ['point', 'anneau', 'Passerelle piétonne']],
  patrimoine: [['vue', '', 'Percée de vue'], ['point', 'anneau', 'Point de vue'], ['zone', 'tirets', 'Ensemble à protéger']],
  jour: [['point', 'plein', 'Lieu animé'], ['zone', 'leger', 'Centralité vécue']],
  nuit: [['trace', 'plein', 'Traversée · lumière basse permanente', '#E3B915'], ['trace', 'tirets', 'Allumé seulement pour l’événement', '#E3B915'], ['zone', 'fort', 'Continuité sombre à garder', '#24323B']],
  evenement: [['zone', 'fort', 'Sol en usage'], ['zone', 'leger', 'Autre sol apte à l’événement'], ['point', 'plein', 'Pancarte d’annonce']],
  preservation: [['zone', 'tirets', 'Milieu à préserver'], ['trace', 'plein', 'Lit préservé']],
  frequentation: [['zone', 'fort', 'Point chaud, saturé'], ['point', 'plein', 'Site très fréquenté'], ['trace', 'tirets', 'Report de fréquentation']],
  accueil: [['zone', 'leger', 'Peut recevoir du public'], ['point', 'anneau', 'Accès public']],
  saisons: [['zone', 'leger', 'Usage d’été'], ['zone', 'tirets', 'Usage d’hiver'], ['point', 'plein', 'Rendez-vous de saison']],
};
const LIBRE = [['point', 'plein', 'Point'], ['vue', '', 'Point de vue et percée'], ['trace', 'plein', 'Tracé'], ['zone', 'leger', 'Zone']];
function swD(k, st, col) { // [type de pastille, couleur, opacité]
  if (k === 'vue') return ['vue', col, 1];
  if (k === 'point') return [st === 'anneau' ? 'ring' : 'dot', col, 1];
  if (k === 'trace') return [st === 'tirets' ? 'dash' : 'line', col, 1];
  return st === 'tirets' ? ['dashfill', col, 1] : st === 'points' ? ['dots', col, 1] : ['fill', col, st === 'fort' ? .6 : .25];
}
function brouillon(coords, ferme) {
  const s = map && map.getSource('et-brouillon'); if (!s) return;
  s.setData(coords && coords.length > 1 ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: ferme ? [...coords, coords[0]] : coords } } : VIDE);
}

/* outils : un seul actif à la fois — { t trame, k 'point' | 'vue' | 'trace' | 'zone', o origine d'une vue en cours } */
let outil = null, ouvertD = null; // ouvertD = dessin dont les réglages sont dépliés
const AIDE = { perim: 'Entoure le périmètre d’un seul geste, au doigt ou au stylet.', repere: 'Touche la carte là où tu plantes le repère.', point: 'Touche la carte pour poser le point.', vue: 'Touche le point de vue, puis l’endroit regardé.', trace: 'Trace d’un seul geste, au stylet ou au doigt.', zone: 'Entoure la zone d’un seul geste.' };
function choisirOutil(t, k, pr = {}) {
  const meme = outil && outil.t === t && outil.k === k && outil.l === pr.l;
  finOutil();
  if (meme) { dessinerTrames(); return; }
  outil = { t, k, s: pr.s, l: pr.l, c: pr.c }; pose = null;
  map.getCanvas().style.cursor = 'crosshair'; document.body.classList.add('dessine');
  if (k === 'trace' || k === 'zone' || k === 'perim') { map.dragPan.disable(); map.dragRotate.disable(); map.touchZoomRotate.disable(); }
  toast(AIDE[k]); dessinerTrames();
}
function finOutil() {
  outil = null; pose = null;
  if (map) { map.dragPan.enable(); map.dragRotate.enable(); map.touchZoomRotate.enable(); map.getCanvas().style.cursor = ''; brouillon(null); }
  document.body.classList.remove('dessine');
}
function ajouterDessin(d) {
  const p = projet(); if (!p) return;
  const c = conf(p); d.id = Date.now().toString(36); d.n = ''; for (const k of ['s', 'l', 'c']) if (!d[k]) delete d[k]; c.dessins.push(d);
  ouvertD = d.id; garder(p); appliquer(); montrer('trames');
  setTimeout(() => { const i = document.querySelector(`#trames [data-d="${d.id}"] input`); i && i.focus(); }, 60);
}
function mainLevee() {
  const cont = map.getCanvasContainer(); let pts = null;
  const xy = e => { const r = cont.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const libre = () => outil && (outil.k === 'trace' || outil.k === 'zone' || outil.k === 'perim');
  cont.addEventListener('pointerdown', e => { if (!libre()) return; e.preventDefault(); e.stopPropagation(); pts = [xy(e)]; cont.setPointerCapture(e.pointerId); }, true);
  cont.addEventListener('pointermove', e => { if (!libre() || !pts) return; e.preventDefault(); e.stopPropagation();
    const q = xy(e), l = pts[pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 3) { pts.push(q); brouillon(pts.map(x => map.unproject(x).toArray()), outil.k !== 'trace'); } }, true);
  cont.addEventListener('pointerup', e => { if (!libre() || !pts) return; e.preventDefault(); e.stopPropagation();
    const ferme = outil.k !== 'trace', L = traceMode() === 'segments' ? segmentsNets(pts, ferme) : lisserFort(pts, ferme); pts = null;
    if (!L || L.length < (ferme ? 4 : 2)) { toast('Trace un peu plus grand.'); brouillon(null); return; }
    const g = L.map(x => map.unproject(x).toArray().map(v => +v.toFixed(6)));
    if (ferme) g.push(g[0]);
    if (outil.k === 'perim') { finOutil(); poserPerim(g); return; }
    const { t, k, s: st, l, c } = outil; finOutil(); ajouterDessin({ t, k, g, s: st, l, c });
  }, true);
}

/* ── légende (v3) : la même à l'écran et sur la sortie ─────
   Chaque source allumée apporte ses entrées, dans le dessin exact de la carte ; les dessins d'une trame aussi. */
const LEG = {
  'bleue.hydro': [['fill', '#3E7C9B', .85, 'Lit des cours d’eau et plans d’eau'], ['line', '#3E7C9B', 1, 'Cours d’eau']],
  'bleue.alea': [['fill', '#8BB0C3', 1, 'Aléa d’inondation élevé'], ['fill', '#BBD1DC', 1, 'Aléa moyen'], ['fill', '#DCE7ED', 1, 'Aléa faible']],
  'bleue.zi': [['thin', '#3E7C9B', 1, 'Zones inondées relevées']],
  'verte.foret': [['fill', '#5E8456', .55, 'Forêts et bosquets']],
  'verte.pds': [['fill', '#5E8456', .22, 'Espaces verts au plan de secteur']],
  'verte.ouvert': [['dots', '#5E8456', 1, 'Sols ouverts, potentiel vert (périmètre)']],
  'verte.berges': [['band', '#5E8456', .8, 'Berges, bande de 14 m (périmètre)']],
  'verte.liaison': [['dash', '#5E8456', 1, 'Liaisons écologiques']],
  'mobilite.routes': [['lineb', '#8E9089', 1, 'Véhicules · nationales, flux principal'], ['line', '#B9BAB3', 1, 'Véhicules · voiries communales']],
  'mobilite.pied': [['thin', '#7A62A8', 1, 'À pied · chemins, sentiers, quais']],
  'mobilite.velo': [['dash', '#7A62A8', 1, 'À vélo · pistes cyclables']],
  'mobilite.ravel': [['lineb', '#7A62A8', 1, 'RAVeL et véloroutes']],
  'mobilite.ponts': [['casing', '#7A62A8', 1, 'Passerelles piétonnes existantes'], ['casing', '#8E9089', 1, 'Ponts routiers']],
  'patrimoine.vues': [['ring', '#B0563F', 1, 'Point de vue remarquable'], ['fill', '#B0563F', .15, 'Intérêt paysager']],
  'patrimoine.adesa': [['dash', '#B0563F', 1, 'Lignes de vue (ADESA)'], ['dashfill', '#B0563F', 1, 'Périmètres d’intérêt paysager (ADESA)']],
  'patrimoine.classe': [['dot', '#B0563F', 1, 'Monuments classés'], ['fill', '#B0563F', .22, 'Sites et ensembles classés']],
  'patrimoine.protect': [['hatch', '#B0563F', 1, 'Zone de protection']],
  'patrimoine.ipic': [['dot', '#B0563F', 1, 'Inventaire du patrimoine']],
  'jour.centr': [['fill', '#E3B915', .2, 'Centralité']],
  'jour.resto': [['dot', '#E3B915', 1, 'Restauration']],
  'jour.loisirs': [['ring', '#151613', 1, 'Loisirs et découvertes']],
  'nuit.noire': [['fill', '#24323B', 1, 'Trame noire · continuités sombres à garder']],
  'nuit.poteaux': [['glow', '#E3B915', 1, 'Lumière des voiries (poteaux)']],
  'nuit.eclair': [['dot', '#F3D466', 1, 'Éclairage public']],
  'evenement.loisirs': [['fill', '#C2577E', .35, 'Zones de loisirs (plan de secteur)']],
  'preservation.n2000': [['hatch', '#2F5A45', 1, 'Natura 2000']],
  'preservation.lit': [['lineb', '#2F5A45', 1, 'Lit de la rivière préservé']],
  'frequentation.heb': [['dot', '#C0533A', 1, 'Hébergements touristiques']],
  'accueil.dnf': [['fill', '#4C8C8A', .25, 'Propriétés publiques (DNF)']],
  'secteur.pds': [['fill', '#C9C6B8', 1, 'Plan de secteur']],
  // v9
  'bleue.ruissel': [['dash', '#3E7C9B', 1, 'Axes de ruissellement · 3 à 20 ha en amont'], ['lineb', '#3E7C9B', 1, 'Axes de ruissellement · plus de 20 ha en amont']],
  'relief.courbes': [['thin', '#A08A6C', 1, 'Courbes de niveau'], ['line', '#8C6E4E', 1, 'Courbes maîtresses']],
  'relief.ombrage': [['fill', '#8E9089', .45, 'Ombrage du relief (LiDAR 2021-2022)']],
  'relief.pentes': [['fill', '#C9A46A', .6, 'Pentes (LiDAR)']],
  'cadastre.parcelles': [['thin', '#55574F', 1, 'Parcelles cadastrales (2025)']],
  'cadastre.batis': [['fill', '#55574F', .2, 'Bâtiments cadastrés']],
  // v5
  'bleue.humide': [['fill', '#3E7C9B', .28, 'Zones humides']],
  'bleue.baignade': [['fill', '#3E7C9B', .4, 'Zones de baignade'], ['dash', '#3E7C9B', 1, 'En amont des zones de baignade']],
  'bleue.moulins': [['ring', '#3E7C9B', 1, 'Sites de moulins']],
  'verte.prairies': [['fill', '#5E8456', .16, 'Prairies et pelouses'], ['fill', '#A7B47E', .22, 'Terres agricoles']],
  'verte.parcs': [['fill', '#5E8456', .35, 'Parcs, jardins, vergers'], ['fill', '#5E8456', .3, 'Cimetières']],
  'verte.arbres': [['dot', '#3F6B3A', 1, 'Arbres remarquables'], ['lineb', '#3F6B3A', 1, 'Haies et alignements remarquables'], ['dashfill', '#3F6B3A', 1, 'Sites d’arbres remarquables']],
  'mobilite.anciennes': [['dash', '#7A62A8', 1, 'Anciennes lignes de chemin de fer et de tram']],
  'mobilite.rail': [['dash', '#55574F', 1, 'Voies ferrées'], ['dot', '#55574F', 1, 'Gares']],
  'mobilite.bus': [['ring', '#7A62A8', 1, 'Arrêts de bus']],
  'mobilite.parkings': [['dot', '#9A9C95', 1, 'Parkings']],
  'mobilite.covoit': [['ring', '#55574F', 1, 'Parkings de covoiturage']],
  'patrimoine.iche': [['dashfill', '#B0563F', 1, 'Intérêt culturel, historique ou esthétique']],
  'patrimoine.exc': [['dot', '#B0563F', 1, 'Patrimoine exceptionnel de Wallonie']],
  'patrimoine.osm': [['dot', '#B0563F', 1, 'Églises, chapelles, croix'], ['ring', '#B0563F', 1, 'Châteaux, monuments, musées, ruines'], ['ring', '#B0563F', 1, 'Points de vue (OSM)']],
  'jour.office': [['ring', '#E3B915', 1, 'Offices du tourisme']],
  'jour.horeca': [['dot', '#E3B915', 1, 'Cafés, bars, restaurants']],
  'jour.commerces': [['ring', '#C9A400', 1, 'Commerces']],
  'jour.equip': [['dot', '#151613', 1, 'Écoles, maison communale, services']],
  'jour.jeux': [['ring', '#151613', 1, 'Aires de jeux, sport, pique-nique']],
  'nuit.chiro': [['fill', '#B58AA8', .6, 'Présence probable de la pipistrelle']],
  'evenement.campings': [['dashfill', '#C2577E', 1, 'Campings']],
  'evenement.sport': [['fill', '#C2577E', .45, 'Terrains de sport et de jeux']],
  'preservation.consnat': [['fill', '#2F5A45', .3, 'Réserves naturelles et zones humides d’intérêt biologique'], ['dot', '#2F5A45', 1, 'Cavités d’intérêt scientifique']],
  'preservation.parc': [['dash', '#2F5A45', 1, 'Parc naturel']],
  'preservation.osmres': [['dash', '#2F5A45', 1, 'Réserves et zones protégées (OSM)']],
  'frequentation.attrac': [['ring', '#C0533A', 1, 'Points d’intérêt touristiques']],
  'frequentation.parkings': [['dot', '#C0533A', 1, 'Parkings (pression de fréquentation)']],
  'accueil.public': [['fill', '#4C8C8A', .18, 'Parcelles publiques']],
  'accueil.services': [['dashfill', '#4C8C8A', 1, 'Zones de services publics (plan de secteur)']],
  'saisons.baignade': [['fill', '#8C7A5B', .4, 'Baignade, en été']],
  'saisons.feuillus': [['fill', '#3F5A3B', .35, 'Forêt (persistant l’hiver)'], ['fill', '#8C9A55', .35, 'Bois (change avec les saisons)']],
  // v6 · WalOnMap
  'bleue.picc': [['fill', '#3E7C9B', .85, 'Plans d’eau (PICC)'], ['fill', '#6FB3D2', .85, 'Piscines (PICC)'], ['thin', '#2E6582', 1, 'Berges (PICC)'], ['line', '#3E7C9B', 1, 'Axes des cours d’eau (PICC)']],
  'verte.haies': [['lineb', '#3F6B3A', 1, 'Haies (PICC)'], ['line', '#3F6B3A', 1, 'Rangées d’arbres (PICC)'], ['dot', '#5E8456', 1, 'Arbres isolés (PICC)']],
  'verte.boisp': [['fill', '#5E8456', .55, 'Forêts (PICC)'], ['fill', '#5E8456', .4, 'Bosquets (PICC)']],
  'verte.walous': [['fill', '#A7B47E', .25, 'Parcelles agricoles (WALOUS)'], ['fill', '#5E8456', .3, 'Parcelles sylvicoles (WALOUS)'], ['dots', '#5E8456', 1, 'Friches, zones abandonnées (WALOUS)']],
  'mobilite.voirie': [['lineb', '#8E9089', 1, 'Nationales (PICC)'], ['line', '#B9BAB3', 1, 'Communales (PICC)'], ['line', '#7A62A8', 1, 'Chemins et sentiers (PICC)'], ['dash', '#7A62A8', 1, 'Pistes cyclables (PICC)']],
  'mobilite.ouvrages': [['fill', '#55574F', .55, 'Ponts et ouvrages d’art (PICC)']],
  'patrimoine.culte': [['fill', '#B0563F', .75, 'Lieux de culte (PICC)']],
  'jour.bati': [['fill', '#E3B915', .8, 'Commerces et services (PICC)'], ['fill', '#C2577E', .8, 'Culture, sport, loisirs (PICC)'], ['fill', '#7A62A8', .8, 'Écoles (PICC)'], ['fill', '#151613', .8, 'Administration, poste (PICC)'], ['fill', '#8E9089', .8, 'Autres bâtiments publics (PICC)']],
  'jour.usages': [['fill', '#E3B915', .16, 'Parcelles de services, commerces, écoles, santé (WALOUS)']],
  'evenement.walous': [['fill', '#C2577E', .45, 'Zones récréatives en plein air (WALOUS)'], ['fill', '#C2577E', .3, 'Sport et loisirs (WALOUS)']],
  'preservation.naturel': [['fill', '#2F5A45', .25, 'Zones naturelles (WALOUS)']],
  'accueil.friches': [['fill', '#4C8C8A', .4, 'Friches, zones abandonnées (WALOUS)'], ['dashfill', '#4C8C8A', 1, 'Usage inconnu, non cadastré (WALOUS)']],
};
const LEGT = { nuit: [['fill', '#E3B915', .45, 'Bâti éclairé (estimation)']] };
const LEGD = { point: 'Point', vue: 'Point de vue et percée', trace: 'Tracé', zone: 'Zone' };
/* La légende ne montre que ce qui existe vraiment dans la vue (14/12) : données lues pour les couches régionales,
   calques effectivement dessinés pour OpenStreetMap. En « Données SPW » (images), tout ce qui est allumé est montré. */
const RQ = { // entrée de légende → calques à interroger [, test sur les propriétés]
  'bleue.hydro': [['et-t-bleue-eau'], ['et-t-bleue']], 'verte.foret': [['et-t-verte']], 'verte.berges': [['et-t-berges']],
  'mobilite.routes': [['et-t-routes', f => ['motorway', 'trunk', 'primary'].includes(f.properties.class)], ['et-t-routes', f => !['motorway', 'trunk', 'primary'].includes(f.properties.class)]],
  'mobilite.pied': [['et-t-pied']], 'mobilite.velo': [['et-t-velo']],
  'mobilite.ponts': [['et-t-pont', f => ['path', 'track', 'pedestrian'].includes(f.properties.class)], ['et-t-pont', f => !['path', 'track', 'pedestrian'].includes(f.properties.class)]],
  'nuit.noire': [['et-t-noire']], 'preservation.lit': [['et-t-lit']],
  'bleue.humide': [['et-t-humide']], 'verte.prairies': [['et-t-prairie'], ['et-t-agri']], 'verte.parcs': [['et-t-parcs'], ['et-t-cimet']],
  'mobilite.bus': [['et-t-bus']], 'mobilite.parkings': [['et-t-park']], 'patrimoine.osm': [['et-t-culte'], ['et-t-chateau'], ['et-t-pdv']],
  'jour.horeca': [['et-t-horeca']], 'jour.commerces': [['et-t-shop']], 'jour.equip': [['et-t-equip']], 'jour.jeux': [['et-t-jeux']],
  'evenement.sport': [['et-t-sport']], 'preservation.osmres': [['et-t-osmres']], 'frequentation.parkings': [['et-t-fpark']],
  'saisons.feuillus': [['et-t-feuillus', f => f.properties.subclass === 'forest'], ['et-t-feuillus', f => f.properties.subclass !== 'forest']],
};
const POLY = g => /Polygon/.test(g?.type || ''), LIGNE = g => /LineString/.test(g?.type || '');
const SPWT = { // entrée de légende d'une source régionale → test sur ses objets
  'bleue.alea': [f => f.properties.CODEALEA === 30, f => f.properties.CODEALEA === 20, f => ![20, 30].includes(f.properties.CODEALEA)],
  'patrimoine.vues': [f => !POLY(f.geometry), f => POLY(f.geometry)], 'patrimoine.classe': [f => !POLY(f.geometry), f => POLY(f.geometry)],
  'patrimoine.adesa': [f => LIGNE(f.geometry), f => POLY(f.geometry)],
  'bleue.baignade': [f => POLY(f.geometry), f => LIGNE(f.geometry)], 'verte.arbres': [f => !POLY(f.geometry) && !LIGNE(f.geometry), f => LIGNE(f.geometry), f => POLY(f.geometry)],
  'mobilite.rail': [() => false, f => !POLY(f.geometry) && !LIGNE(f.geometry)], 'preservation.consnat': [f => POLY(f.geometry), f => !POLY(f.geometry)],
  'bleue.picc': [f => POLY(f.geometry) && f.properties.NATUR_DESC !== 'Piscine', f => f.properties.NATUR_DESC === 'Piscine', f => LIGNE(f.geometry) && ['Berge', "Plan d'eau"].includes(f.properties.NATUR_DESC), f => LIGNE(f.geometry) && !['Berge', "Plan d'eau"].includes(f.properties.NATUR_DESC)],
  'verte.haies': [f => f.properties.NATUR_DESC === 'Haie', f => f.properties.NATUR_DESC === "Rangée d'arbres", f => f.properties.NATUR_DESC === 'Arbre isolé'],
  'verte.boisp': [f => f.properties.NATUR_DESC === 'Forêt', f => f.properties.NATUR_DESC === 'Bosquet'],
  'verte.walous': [f => f.properties.MAJ_NIV3 === '1_1_1', f => f.properties.MAJ_NIV3 === '1_2', f => f.properties.MAJ_NIV3 === '6_2'],
  'mobilite.voirie': [f => f.properties.NATUR_DESC === 'Nationale', f => f.properties.NATUR_DESC === 'Communale', f => /Chemin/.test(f.properties.NATUR_DESC || ''), f => f.properties.NATUR_DESC === 'Piste cyclable'],
  'jour.bati': [f => f.properties.NATUR_DESC === 'Commerce ou service', f => f.properties.NATUR_DESC === 'Culture, sport ou loisir', f => f.properties.NATUR_DESC === 'Scolaire',
    f => ['Administration', 'Poste'].includes(f.properties.NATUR_DESC), f => !['Commerce ou service', 'Culture, sport ou loisir', 'Scolaire', 'Administration', 'Poste', 'Lieu de culte'].includes(f.properties.NATUR_DESC)],
  'evenement.walous': [f => f.properties.MAJ_NIV3 === '3_4_4', f => f.properties.MAJ_NIV3 !== '3_4_4'],
  'accueil.friches': [f => f.properties.MAJ_NIV3 === '6_2', f => f.properties.MAJ_NIV3 !== '6_2'],
  'bleue.ruissel': [f => +f.properties.grid_code <= 2, f => +f.properties.grid_code > 2],
};
/* ── v8 · lecture IA du sol, dans le périmètre seulement ─────────────────
   WALOUS 2023 (SPW) : l'occupation du sol détectée par intelligence artificielle sur les orthophotos wallonnes, au demi-mètre.
   L'image est lue sur l'emprise du périmètre, classée pixel par pixel, coupée au périmètre, puis redessinée en vecteur
   (mailles de 1,5 m) dans les couleurs des planches : sols ouverts, arbres, sols minéraux, grandes pelouses, sols nus,
   feuillus et résineux. Les surfaces et les parts du périmètre s'affichent dans la légende et dans l'onglet Calques. */
const OCS = SPWQ + 'SOL_SOUS_SOL/WAL_OCS_IA__2023/MapServer/export';
const OCSK = [[255, 255, 155, 'cult'], [233, 255, 190, 'herbe'], [0, 50, 0, 'resH'], [40, 200, 40, 'feuH'], [0, 120, 0, 'resB'], [183, 232, 176, 'feuB'],
  [208, 208, 208, 'nu'], [36, 97, 247, 'eau'], [138, 138, 138, 'mineral'], [78, 78, 78, 'rail'], [202, 15, 15, 'bati']];
const IAG = { ouvert: ['herbe', 'cult', 'nu'], canopee: ['feuH', 'resH'], arbustes: ['feuB', 'resB'], mineral: ['mineral', 'rail'], pelouses: null, nus: ['nu'], feu: ['feuH', 'feuB'], res: ['resH', 'resB'] };
const IAK = ['verte.ouvert', 'verte.canopee', 'verte.mineral', 'mobilite.mineral', 'evenement.pelouses', 'accueil.nus', 'saisons.ia'];
let IA = null; // { sig, etat: 'charge' | 'ok' | 'erreur', m2: { classe: m² }, tot, fc: { groupe: FeatureCollection } }
const RT = 6378137, mxL = lo => RT * lo * Math.PI / 180, myL = la => RT * Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
const lonX = x => +(x / RT * 180 / Math.PI).toFixed(6), latY = y => +((2 * Math.atan(Math.exp(y / RT)) - Math.PI / 2) * 180 / Math.PI).toFixed(6);
const iaVoulue = c => !!(c && perimGeo(c) && (PL || TRAMES.some(t => c.trames[t.id]?.on)));
function poserIA() {
  for (const g in IAG) map.getSource('et-ia-' + g)?.setData(IA?.etat === 'ok' ? IA.fc[g] : VIDE);
}
// contours d'une grille binaire : anneaux suivant les bords des mailles, arrondis (Chaikin), trous rattachés à leur contour
function contours(ok, CW, CH, minC) {
  const E = [], sortie = new Map(), V = (x, y) => y * (CW + 1) + x;
  const plein = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && ok(y * CW + x);
  const bord = (a, b) => { const k = E.length; E.push([a, b]); const l = sortie.get(a); if (l) l.push(k); else sortie.set(a, [k]); };
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { if (!plein(x, y)) continue;
    if (!plein(x, y - 1)) bord(V(x, y), V(x + 1, y)); if (!plein(x + 1, y)) bord(V(x + 1, y), V(x + 1, y + 1));
    if (!plein(x, y + 1)) bord(V(x + 1, y + 1), V(x, y + 1)); if (!plein(x - 1, y)) bord(V(x, y + 1), V(x, y)); }
  const pris = new Uint8Array(E.length), anneaux = [];
  for (let s = 0; s < E.length; s++) { if (pris[s]) continue;
    const R = []; let e = s;
    while (true) { pris[e] = 1; const a = E[e][0]; R.push([a % (CW + 1), (a - a % (CW + 1)) / (CW + 1)]);
      const l = sortie.get(E[e][1]); let n = -1; if (l) for (const k of l) if (!pris[k]) { n = k; break; }
      if (n < 0) break; e = n; }
    if (R.length < 4) continue;
    // on ne garde que les coins
    const C = R.filter((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0; });
    let A = 0; for (let i = 0; i < C.length; i++) { const p = C[i], q = C[(i + 1) % C.length]; A += p[0] * q[1] - q[0] * p[1]; } A /= 2;
    if (Math.abs(A) < minC || C.length < 4) continue;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of C) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    anneaux.push({ C, A, bb: [x0, y0, x1, y1] }); }
  const dans = (p, C) => { let o = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) { const [xi, yi] = C[i], [xj, yj] = C[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) o = !o; } return o; };
  const ext = anneaux.filter(r => r.A > 0).sort((a, b) => a.A - b.A), polys = new Map(ext.map(r => [r, [r.C]]));
  for (const h of anneaux) { if (h.A > 0) continue; const p = [h.C[0][0] + .5, h.C[0][1] + .5 * Math.sign(1)];
    const q = [(h.C[0][0] + h.C[1][0]) / 2, (h.C[0][1] + h.C[1][1]) / 2]; // milieu d'un bord du trou
    for (const r of ext) { if (q[0] < r.bb[0] || q[0] > r.bb[2] || q[1] < r.bb[1] || q[1] > r.bb[3]) continue;
      if (dans([q[0] + 1e-3, q[1] + 1e-3], r.C) || dans([q[0] - 1e-3, q[1] - 1e-3], r.C)) { polys.get(r).push(h.C); break; } } }
  const doux = C => { let a = C.map((p, i) => { const q = C[(i + 1) % C.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); // les marches d'escalier deviennent des diagonales
    for (let it = 0; it < 2; it++) { const b = []; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length];
    b.push([p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]); } a = b; } return a; };
  return [...polys.values()].map(P => P.map(doux));
}
async function lireIA(c) {
  const g = perimGeo(c); if (!g) { IA = null; return; }
  const sig = JSON.stringify(g.coordinates); if (IA && IA.sig === sig && IA.etat !== 'erreur') return;
  const ia = IA = { sig, etat: 'charge' };
  try {
    const R = g.coordinates[0].map(([lo, la]) => [mxL(lo), myL(la)]);
    let x0 = Math.min(...R.map(p => p[0])), x1 = Math.max(...R.map(p => p[0])), y0 = Math.min(...R.map(p => p[1])), y1 = Math.max(...R.map(p => p[1]));
    const pad = Math.max(x1 - x0, y1 - y0) * .02; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    const cos = Math.cos(latY((y0 + y1) / 2) * Math.PI / 180);
    const res = Math.max(.5 / cos, Math.max(x1 - x0, y1 - y0) / 2000); // un demi-mètre au sol, 2 000 px au plus
    const W = Math.ceil((x1 - x0) / res), H = Math.ceil((y1 - y0) / res); x1 = x0 + W * res; y0 = y1 - H * res;
    const r = await fetch(`${OCS}?bbox=${x0},${y0},${x1},${y1}&bboxSR=3857&imageSR=3857&size=${W},${H}&format=png32&transparent=true&dpi=96&f=image`);
    if (!r.ok) throw new Error('OCS ' + r.status);
    const bm = await createImageBitmap(await r.blob());
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d', { willReadFrequently: true });
    k.drawImage(bm, 0, 0); const px = k.getImageData(0, 0, W, H).data;
    k.clearRect(0, 0, W, H); k.fillStyle = '#000'; k.beginPath(); R.forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo']((x - x0) / res, (y1 - y) / res)); k.closePath(); k.fill();
    const mk = k.getImageData(0, 0, W, H).data;
    const code = new Map(OCSK.map((q, i) => [(q[0] << 16) | (q[1] << 8) | q[2], i + 1]));
    const cl = i => { const q = i * 4; return px[q + 3] < 128 ? 0 : (code.get((px[q] << 16) | (px[q + 1] << 8) | px[q + 2]) || 0); };
    const a1 = (res * cos) ** 2, n1 = new Float64Array(OCSK.length + 1); let tot = 0;
    for (let i = 0, n = W * H; i < n; i++) if (mk[i * 4 + 3] >= 128) { tot++; n1[cl(i)]++; }
    const m2 = {}; OCSK.forEach((q, i) => { if (n1[i + 1]) m2[q[3]] = n1[i + 1] * a1; });
    // la grille de mailles (~1,5 m), lue au centre de chaque maille
    const s = Math.max(1, Math.round(1.5 / (res * cos))), CW = Math.floor(W / s), CH = Math.floor(H / s), G = new Uint8Array(CW * CH);
    for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) { const i = (cy * s + (s >> 1)) * W + cx * s + (s >> 1); if (mk[i * 4 + 3] >= 128) G[cy * CW + cx] = cl(i); }
    const id = nm => OCSK.findIndex(q => q[3] === nm) + 1;
    // grandes pelouses : couvert herbacé permanent d'un seul tenant, sans les jardins reliés par un fil d'herbe
    // (ouverture morphologique de ~4 m : on érode, on garde les grandes plages, on regonfle dans l'herbe)
    const he = id('herbe'), am = (s * res * cos) ** 2, rr = Math.max(1, Math.round(4 / (s * res * cos)));
    const filtre = (A, tous) => { const B = new Uint8Array(A.length), T = new Uint8Array(A.length), N = 2 * rr + 1; // tous : min (érosion) ; sinon max (dilatation)
      for (let y = 0; y < CH; y++) { let n = 0; for (let x = -rr; x < CW; x++) { const e = x + rr, o = x - rr - 1;
        if (e < CW) n += A[y * CW + e]; if (o >= 0) n -= A[y * CW + o]; if (x >= 0) T[y * CW + x] = tous ? +(n === Math.min(N, Math.min(x + rr, CW - 1) - Math.max(x - rr, 0) + 1) && n > 0) : +(n > 0); } }
      for (let x = 0; x < CW; x++) { let n = 0; for (let y = -rr; y < CH; y++) { const e = y + rr, o = y - rr - 1;
        if (e < CH) n += T[e * CW + x]; if (o >= 0) n -= T[o * CW + x]; if (y >= 0) B[y * CW + x] = tous ? +(n === Math.min(y + rr, CH - 1) - Math.max(y - rr, 0) + 1 && n > 0) : +(n > 0); } }
      return B; };
    const H0 = new Uint8Array(G.length); for (let i = 0; i < G.length; i++) H0[i] = +(G[i] === he);
    const Er = filtre(H0, true), garde0 = new Uint8Array(G.length), vu = new Uint8Array(G.length), pile = [];
    for (let i = 0; i < G.length; i++) { if (!Er[i] || vu[i]) continue;
      const comp = []; vu[i] = 1; pile.push(i);
      while (pile.length) { const j = pile.pop(); comp.push(j); const x = j % CW, y = (j - x) / CW;
        for (const v of [x > 0 ? j - 1 : -1, x < CW - 1 ? j + 1 : -1, y > 0 ? j - CW : -1, y < CH - 1 ? j + CW : -1]) if (v >= 0 && !vu[v] && Er[v]) { vu[v] = 1; pile.push(v); } }
      if (comp.length * am >= 500) for (const j of comp) garde0[j] = 1; }
    const Di = filtre(garde0, false), garde = new Uint8Array(G.length); for (let i = 0; i < G.length; i++) garde[i] = +(Di[i] && H0[i]);
    // vectorisation : les contours des mailles, arrondis, trous compris
    const X = gx => lonX(x0 + gx * s * res), Y = gy => latY(y1 - gy * s * res);
    const vecto = ok => ({ type: 'FeatureCollection', features: contours(ok, CW, CH, 2).map(P => ({ type: 'Feature', properties: {},
      geometry: { type: 'Polygon', coordinates: P.map(r => { const q = r.map(([gx, gy]) => [X(gx), Y(gy)]); q.push(q[0]); return q; }) } })) });
    const fc = {};
    for (const [gr, L] of Object.entries(IAG)) { if (!L) { fc[gr] = vecto(i => garde[i] === 1); continue; } const S = new Set(L.map(id)); fc[gr] = vecto(i => S.has(G[i])); }
    let pel = 0; for (let i = 0; i < garde.length; i++) pel += garde[i]; m2.pelouses = pel * am;
    Object.assign(ia, { etat: 'ok', m2, tot: tot * a1, fc });
  } catch (e) { console.warn('lecture IA', e); ia.etat = 'erreur'; }
  if (IA !== ia) return;
  legendeIA(); poserIA(); majLegende(); if (onglet === 'trames' && !outil) dessinerTrames();
}
// surfaces lisibles : « 3,4 ha · 28 % » ou « 640 m² · 2 % »
function surf(m) { if (!IA?.tot) return ''; const pc = Math.round(100 * m / IA.tot);
  return (m >= 1000 ? (m / 10000).toFixed(m >= 100000 ? 0 : 1).replace('.', ',') + ' ha' : Math.round(m / 10) * 10 + ' m²') + ' · ' + (pc < 1 ? '< 1' : pc) + ' %'; }
const somme = (...k) => k.reduce((a, x) => a + (IA?.m2?.[x] || 0), 0);
function legendeIA() {
  const E = (ty, col, op, txt, m) => m > 0 ? [[ty, col, op, txt + ' · ' + surf(m)]] : [];
  LEG['verte.ouvert'] = E('dots', '#5E8456', 1, 'Sols ouverts, potentiel vert', somme('herbe', 'cult', 'nu'));
  LEG['verte.canopee'] = [...E('fill', '#5E8456', .5, 'Arbres de plus de 3 m', somme('feuH', 'resH')), ...E('fill', '#5E8456', .25, 'Arbustes et jeunes arbres', somme('feuB', 'resB'))];
  LEG['verte.mineral'] = E('fill', '#8E9089', .32, 'Sols minéraux, à désimperméabiliser', somme('mineral'));
  LEG['mobilite.mineral'] = E('fill', '#7A62A8', .18, 'Surfaces minérales (voiries, places, parkings)', somme('mineral', 'rail'));
  LEG['evenement.pelouses'] = E('fill', '#C2577E', .35, 'Grandes pelouses d’un seul tenant, accueil possible', somme('pelouses'));
  LEG['accueil.nus'] = E('fill', '#4C8C8A', .45, 'Sols nus (terre, chantier, friche)', somme('nu'));
  LEG['saisons.ia'] = [...E('fill', '#8C9A55', .5, 'Feuillus, changent avec les saisons', somme('feuH', 'feuB')), ...E('fill', '#3F5A3B', .55, 'Résineux, persistants', somme('resH', 'resB'))];
}
// le sol du périmètre en une barre : ce qui est ouvert, planté, minéral, bâti, en eau
function barreIA() {
  const w = el('div', 'solIA');
  if (!IA || IA.etat === 'charge') { w.append(el('small', '', 'Lecture du sol par IA…')); return w; }
  if (IA.etat === 'erreur') { w.append(el('small', '', 'Lecture IA du sol indisponible pour le moment.')); return w; }
  const G = [['Ouvert', '#A9C48E', somme('herbe', 'cult', 'nu')], ['Arbres', '#5E8456', somme('feuH', 'resH', 'feuB', 'resB')], ['Minéral', '#9A9C95', somme('mineral', 'rail')],
    ['Bâti', '#55574F', somme('bati')], ['Eau', '#3E7C9B', somme('eau')]].filter(x => x[2] > 0);
  const b = el('div', 'barre'); for (const [n, col, m] of G) { const i = el('i'); i.style.background = col; i.style.flex = String(m); i.title = n + ' · ' + surf(m); b.append(i); }
  const t = el('div', 'mots'); for (const [n, col, m] of G) { const s = el('span'); const d = el('i'); d.style.background = col; s.append(d, n + ' ' + Math.max(1, Math.round(100 * m / IA.tot)) + ' %'); t.append(s); }
  w.append(el('div', 'k', 'Le sol du périmètre · lu par IA'), b, t, el('small', '', (IA.tot / 10000).toFixed(1).replace('.', ',') + ' ha dans le périmètre'));
  return w;
}
function rendu(ids, test) { try { const L = ids.filter(id => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') !== 'none'); if (!L.length) return false;
  const F = map.queryRenderedFeatures({ layers: L }); return test ? F.some(test) : F.length > 0; } catch (_) { return true; } }
function existe(c, key, i) {
  if (!etude(c) || !map) return true;
  if (IAK.includes(key)) return IA?.etat === 'ok' && !!perimGeo(c);
  if (key === 'mobilite.rail' && i === 0) return rendu(['et-t-rail']);
  if (RQ[key]) { const [id, test] = RQ[key][i] || RQ[key][0]; return rendu([id], test); }
  const d = ET[key]; if (!d || d.osm || d.img) return true;
  const fc = cache[key]?.fc; if (!fc?.features?.length) return false;
  const tests = SPWT[key]; return tests ? fc.features.some(tests[i] || (() => true)) : true;
}
let attLeg = null; const legendePlusTard = () => { clearTimeout(attLeg); attLeg = setTimeout(majLegende, 250); };
function donneesLegende(c) {
  const G = [];
  if (c && c.zones?.p && c.on !== false) G.push({ titre: '', items: [['perim', '#151613', 1, c.noms?.p && c.noms.p !== 'Dessin' ? 'Périmètre · ' + c.noms.p : 'Périmètre d’étude']] });
  const CL = { photo: ['fill', '#8A8F7A', .5], relief: ['fill', '#9A9C95', .45], atlas: ['thin', '#55574F', 1], pds: ['fill', '#C9B98F', .6] };
  const PASH = [['fill', '#FFDCDC', 1, 'Égouttage · régime collectif'], ['fill', '#CBCBCB', 1, 'Régime autonome'], ['fill', '#FFDCB4', 1, 'Régime transitoire'], ['thin', '#004DA8', 1, 'Égout ou collecteur existant'], ['thin', '#E69800', 1, 'À l’étude'], ['dot', '#005CE6', 1, 'Station d’épuration']];
  const cou = CO.ordre.filter(k => CO.on[k]).flatMap(k => k === 'pash' ? PASH : [[...CL[k], COUCHES[k][0]]]);
  if (!c) { if (cou.length) G.push({ titre: 'Couches', c: '#9A9C95', items: cou }); return G; }
  for (const t of masqueTrames(c) ? [] : TOUTES) {
    const r = c.trames[t.id]; if (!r?.on) continue;
    const it = (LEGT[t.id] || []).filter(() => !etude(c) || rendu(['et-t-nuit']));
    for (const [k] of t.src) if (r.src?.[k] ?? true) (LEG[t.id + '.' + k] || []).forEach((x, i) => { if (existe(c, t.id + '.' + k, i)) it.push(x); });
    const grp = new Map();
    for (const d of c.dessins.filter(d => d.t === t.id)) { const key = d.k + '|' + styleD(d) + '|' + (d.l || '') + '|' + colD(d); if (!grp.has(key)) grp.set(key, []); grp.get(key).push(d); }
    for (const L of grp.values()) { const d = L[0], [ty, cc, o] = swD(d.k, styleD(d), colD(d));
      it.push([ty, cc, o, d.l || (L.length === 1 && d.n ? d.n : LEGD[d.k])]); }
    if (c.chauds.some(h => h.t === t.id)) it.push(['dot', t.c, 1, 'Point']);
    if (it.length) G.push({ titre: t.nom, c: t.c, items: it });
  }
  if (persOn(c) && reperes(c).length) G.push({ titre: 'Perspective', c: '#F5C800', items: [['carton', '#F5C800', 1, 'Repère'], ...(c.trames.perspective.voit ? [['fill', '#F5C800', .5, 'Ce qu’on voit']] : [])] });
  if (cou.length) G.push({ titre: 'Couches', c: '#9A9C95', items: cou });
  return G;
}
function swatch(type, col, op) { // 24 × 14, même dessin à l'écran et sur la sortie
  const S = b => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="14" viewBox="0 0 24 14">${b}</svg>`;
  switch (type) {
    case 'fill': return S(`<rect x="1" y="2" width="22" height="10" rx="1.5" fill="${col}" fill-opacity="${op}"${op < .3 ? ` stroke="${col}" stroke-opacity=".45" stroke-width=".6"` : ''}/>`);
    case 'line': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`);
    case 'dash': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="${col}" stroke-width="2" stroke-dasharray="4 2.5"/>`);
    case 'carton': return S(`<rect x="8" y="1" width="14" height="7" rx=".6" fill="#F5C800"/><line x1="8.6" y1="8" x2="8.6" y2="12" stroke="#151613" stroke-width="1.2"/><circle cx="8.6" cy="12" r="1.7" fill="#151613"/>`);
    case 'dot': return S(`<circle cx="12" cy="7" r="4.2" fill="${col}" stroke="#fff" stroke-width="1.2"/>`);
    case 'ring': return S(`<circle cx="12" cy="7" r="4" fill="#fff" stroke="${col}" stroke-width="1.6"/>`);
    case 'hatch': return S(`<defs><pattern id="h" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="4" stroke="${col}" stroke-width="1.2"/></pattern></defs><rect x="1" y="2" width="22" height="10" fill="url(#h)" stroke="${col}" stroke-width=".8"/>`);
    case 'dashfill': return S(`<rect x="1.5" y="2.5" width="21" height="9" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-width="1" stroke-dasharray="3 1.6"/>`);
    case 'perim': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="#151613" stroke-width="1.6"/><line x1="1" y1="2.6" x2="23" y2="2.6" stroke="#151613" stroke-opacity=".32" stroke-width=".8"/><line x1="1" y1="11.4" x2="23" y2="11.4" stroke="#151613" stroke-opacity=".32" stroke-width=".8"/>`);
    case 'thin': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`);
    case 'lineb': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="${col}" stroke-width="3.6" stroke-linecap="round"/>`);
    case 'band': return S(`<rect x="1" y="4" width="22" height="6" rx="3" fill="${col}" fill-opacity="${op}"/>`);
    case 'casing': return S(`<line x1="1" y1="7" x2="23" y2="7" stroke="#D9DAD5" stroke-width="7"/><line x1="1" y1="7" x2="23" y2="7" stroke="#fff" stroke-width="5"/><line x1="1" y1="7" x2="23" y2="7" stroke="${col}" stroke-width="2.6"/>`);
    case 'glow': return S(`<circle cx="12" cy="7" r="6" fill="${col}" fill-opacity=".25"/><circle cx="12" cy="7" r="2.4" fill="${col}"/>`);
    case 'dots': return S(`<rect x="1" y="2" width="22" height="10" fill="none" stroke="${col}" stroke-opacity=".35" stroke-width=".6"/>${[[4, 5], [10, 5], [16, 5], [7, 9], [13, 9], [19, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${col}"/>`).join('')}`);
    case 'vue': return S(`<path d="M4 9 L22 2 L22 13 Z" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="1" stroke-dasharray="2.4 1.6"/><circle cx="4" cy="9" r="3" fill="#fff" stroke="${col}" stroke-width="1.6"/>`);
  }
  return S('');
}
const leg = el('div', 'verre'); leg.id = 'legende';
const legCss = el('style'); legCss.textContent = `
#legende{position:fixed;z-index:4;right:14px;top:calc(14px + var(--safe-t));width:236px;max-height:min(52vh,520px);display:flex;flex-direction:column;border-radius:16px;overflow:hidden;font-size:12px}
#legende .lh{display:flex;align-items:center;gap:8px;border:0;background:none;padding:10px 12px;cursor:pointer;text-align:left;width:100%}
#legende .lh b{flex:1;font-weight:500;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#77776f}
#legende .lh svg{width:14px;height:14px;stroke:#77776f;fill:none;stroke-width:1.7;transition:transform .2s}
#legende.ferme .lh svg{transform:rotate(-90deg)}#legende.ferme .lb{display:none}
#legende .lb{overflow:auto;padding:0 12px 10px}
#legende .lg{margin:2px 0 8px}#legende .lt{display:flex;align-items:center;gap:7px;font-weight:500;font-size:12px;margin:6px 0 3px}
#legende .lt i{width:9px;height:9px;border-radius:50%;flex:none}
#legende .li{display:flex;align-items:center;gap:8px;line-height:1.3;margin:3px 0}#legende .li svg{flex:none}
#legende .ls{font-size:10.5px;color:#77776f;border-top:1px solid #e2e2dc;padding-top:6px;margin-top:4px}
@media (max-width:640px){#legende{width:200px;right:8px;top:calc(8px + var(--safe-t));max-height:40vh}}
.dessin{border-left:2px solid var(--line);padding:2px 0 2px 8px;margin:6px 0}
.dessin .dl{display:flex;align-items:center;gap:6px}
.dessin .dl svg{flex:none}
.dessin input[type=text]{flex:1;min-width:0;width:0;border:0;border-bottom:1px solid var(--line);background:none;padding:4px 2px;font-size:12.5px;-webkit-user-select:text;user-select:text;outline:none}
.dessin .dl button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:15px;padding:2px 6px}
.dessin .ligneR span{min-width:66px}.dessin .ligneR .v{min-width:50px;white-space:nowrap}

.outilsT{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.outilsT .mini{padding:5px 9px 5px 6px;font-size:12px;display:flex;align-items:center;gap:6px;text-align:left}
.outilsT .mini svg{flex:none}
.autreD{margin-top:6px}.autreD summary{cursor:pointer;color:var(--muted);font-size:12px;list-style:none}.autreD summary::-webkit-details-marker{display:none}
.autreD summary::before{content:'+ '}
.perimT{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:2px 0 12px;padding:9px 0;border-bottom:1px solid var(--line)}
.perimT>span{flex:1 1 150px;font-size:13px}.perimT span span{font-size:13px}.perimT small{display:block;color:var(--muted);font-size:11.5px}`;
document.head.append(legCss); document.body.append(leg); leg.hidden = true;
let legFerme = false; try { legFerme = localStorage.getItem('bega-carte-legende') === 'ferme' || (matchMedia('(max-width:640px)').matches && localStorage.getItem('bega-carte-legende') !== 'ouvert'); } catch (_) {}
function majLegende() {
  const p = projet(), G = donneesLegende(p ? conf(p) : null);
  leg.hidden = !G.length; if (!G.length) return;
  leg.classList.toggle('ferme', legFerme);
  leg.innerHTML = `<button class="lh" type="button"><b>Légende</b><svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg></button><div class="lb">${G.map(g =>
    `<div class="lg">${g.titre ? `<div class="lt"><i style="background:${g.c}"></i>${g.titre}</div>` : ''}${g.items.map(([ty, c, o, l]) =>
      `<div class="li">${swatch(ty, c, o)}<span></span></div>`).join('')}</div>`).join('')}<div class="ls">SPW · WalOnMap (PICC, WALOUS…) · OpenStreetMap en complément · relevés BEGA</div></div>`;
  // libellés en texte (jamais en HTML : un nom de point peut contenir n'importe quoi)
  const spans = leg.querySelectorAll('.li span'); let i = 0; for (const g of G) for (const it of g.items) spans[i++].textContent = it[3];
  leg.querySelector('.lh').onclick = () => { legFerme = !legFerme; try { localStorage.setItem('bega-carte-legende', legFerme ? 'ferme' : 'ouvert'); } catch (_) {} leg.classList.toggle('ferme', legFerme); };
}
async function imageSwatch(ty, c, o) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(swatch(ty, c, o)); await im.decode(); return im; }

/* ── onglet Trames ─────────────────────────────────────── */
function dessinerTrames() {
  const box = $('trames'); box.replaceChildren();
  const p = projet();
  const c = conf(p);
  const ligne = t => {
    const r = c.trames[t.id] || {}, n = c.chauds.filter(h => h.t === t.id).length;
    const w = el('div', 'trame'), tl = el('div', 'tl'), i = el('i');
    i.style.background = t.c; tl.append(i, el('span', '', t.nom));
    if (n) tl.append(el('small', '', n + ' pt' + (n > 1 ? 's' : '')));
    const b = el('button', 'interr'); b.setAttribute('aria-pressed', String(!!r.on)); b.title = r.on ? 'Éteindre' : 'Allumer';
    b.onclick = () => { c.trames[t.id] = { ...r, on: !r.on }; if (!r.on && t.id === 'relief' && !r.src) c.trames.relief.src = { pentes: false }; if (!r.on && pose) pose = null; garder(p); if (!r.on && FX !== 'blanc' && !c.trames.perspective?.on) choisirFondX('blanc'); else appliquer(); dessinerTrames(); };
    tl.append(b); w.append(tl);
    if (r.on) {
      const d = el('div', 'td');
      if (t.src.length) {
        if (t.src.length > 1) {
          const pu = el('div', 'puces');
          for (const [k, nom] of t.src) {
            const x = el('button', 'puce', nom); x.setAttribute('aria-pressed', String(r.src?.[k] ?? true)); if (c.portee === 'partout' && (ET[t.id + '.' + k]?.p || ET[t.id + '.' + k]?.ia)) x.append(el('small', 'pm', 'périmètre'));
            x.onclick = () => { r.src = { ...(r.src || {}), [k]: !(r.src?.[k] ?? true) }; c.trames[t.id] = r; garder(p); appliquer(); dessinerTrames(); };
            pu.append(x);
          }
          d.append(pu);
        }
        if (t.id === 'relief' && actif(c, 'relief', 'courbes')) { // équidistance des courbes
          const sg = el('div', 'seg'); sg.style.margin = '2px 0 6px';
          for (const v of [1.25, 2.5, 5, 10]) { const x = el('button', '', String(v).replace('.', ',') + ' m'); x.setAttribute('aria-pressed', String((r.eq || 1.25) === v));
            x.onclick = () => { r.eq = v; c.trames.relief = r; garder(p); appliquer(); dessinerTrames(); }; sg.append(x); }
          d.append(sg, el('p', 'astuce', 'Courbes IGN : 1,25 m au plus fin, visibles dès qu’on zoome sur le village.')); }
        if (!etude(c) || t.filtre) { // l'opacité ne règle que les images WalOnMap (« Données SPW » et plan de secteur)
          const lr = el('div', 'ligneR'); lr.append(el('span', '', 'Opacité'));
          const rg = el('input'); rg.type = 'range'; rg.min = 10; rg.max = 100; rg.value = Math.round((r.op ?? 0.7) * 100);
          const v = el('b', 'v', rg.value);
          rg.oninput = () => { r.op = rg.value / 100; v.textContent = rg.value; c.trames[t.id] = r; appliquer(); };
          rg.onchange = () => garder(p);
          lr.append(rg, v); d.append(lr);
        }
        if (t.src.some(([, , sv]) => !sv) && !perimGeo(c) && etude(c)) d.append(el('p', 'astuce', 'Les lectures IA et les berges se font dans le périmètre : dessine-le d’abord.'));
      } else d.append(el('p', 'astuce', 'Pas de donnée régionale : elle se dessine sur place.'));
      if (!t.filtre) {
        for (const h of c.chauds.filter(h => h.t === t.id)) {
          const ch = el('div', 'chaud'), ii = el('i'); ii.style.cssText = `width:9px;height:9px;border-radius:50%;background:${t.c};flex:none`;
          const inp = el('input'); inp.value = h.n || ''; inp.placeholder = 'Nommer ce point';
          inp.onchange = () => { h.n = inp.value.trim(); garder(p); placerChauds(); };
          const vo = el('button', '', '◎'); vo.title = 'Centrer'; vo.onclick = () => map.flyTo({ center: [h.lon, h.lat], zoom: Math.max(map.getZoom(), 16) });
          const x = el('button', '', '×'); x.title = 'Retirer'; x.onclick = () => { c.chauds.splice(c.chauds.indexOf(h), 1); garder(p); placerChauds(); dessinerTrames(); };
          ch.append(ii, inp, vo, x); d.append(ch);
        }
        for (const x of c.dessins.filter(x => x.t === t.id)) d.append(ligneDessin(p, c, t, x));
        const chip = ([k, st, l, cc]) => { const lp = PRE[t.id]?.some(x => x[2] === l) ? l : undefined, on = outil && outil.t === t.id && outil.k === k && outil.l === lp;
          const b = el('button', 'mini outil'); b.setAttribute('aria-pressed', String(!!on));
          const [ty, col, o] = swD(k, st, cc || t.c); b.insertAdjacentHTML('afterbegin', swatch(ty, col, o)); b.append(el('span', '', on ? 'Annuler' : l));
          b.onclick = () => choisirOutil(t.id, k, { s: st, l: lp, c: cc }); return b; };
        const ot = el('div', 'outilsT'); for (const x of PRE[t.id] || []) ot.append(chip(x)); d.append(ot);
        const au = el('details', 'autreD'); au.append(el('summary', '', 'Autre dessin'));
        const o2 = el('div', 'outilsT'); for (const x of LIBRE) o2.append(chip(x)); au.append(o2);
        if (outil && outil.t === t.id && !PRE[t.id]?.some(x => x[2] === outil.l)) au.open = true;
        d.append(au);
      }
      w.append(d);
    }
    return w;
  };
  // les trames se déroulent ou se replient
  const nOn = TRAMES.filter(t => c.trames[t.id]?.on).length + (c.trames.perspective?.on ? 1 : 0);
  box.append(blocH('Trames', '', 'trames', dessinerTrames));
  if (!PLIS.trames) for (const t of TRAMES) box.append(ligne(t));
  dessinerPerim(p, c); dessinerPersp(p, c); dessinerReglProj(p, c);
}

/* ── v19 · Projet, Périmètre, Perspective : notre code, plus rien d'emprunté au panneau de l'app ──
   L'app ne fournit plus que ses données (bega-carto-projets) et son API (ouvrir, fermer, conf, garder). */

/* Projet : une liste — aucun projet, ou celui qu'on choisit */
let projListe = null; // 31/12 : le menu ne s'ouvre qu'au toucher
function listeProjets() {
  let L = []; try { L = JSON.parse(localStorage.getItem('bega-carto-projets') || '[]'); } catch (_) {}
  const rang = x => x.g === 'cours' ? 0 : 1;
  return L.filter(x => x && (x.g === 'cours' || x.g === 'pros'))
    .sort((a, b) => rang(a) - rang(b) || String(b.code || '').localeCompare(String(a.code || ''), 'fr', { numeric: true }));
}
const nomProjet = x => (x.code ? x.code + ' · ' : '') + (x.nom || '');
function dessinerProjet() {
  const T = $('projTete'); if (!T) return;
  const p = projet(), ouverte = projListe === true;
  const b = el('button', 'projH'); b.setAttribute('aria-expanded', String(ouverte)); b.append(el('b', '', p.libre ? 'Choisir un projet' : nomProjet(p)));
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16"><path d="m3.500 6 4.500 4.500L12.500 6"/></svg>');
  b.onclick = () => { projListe = !ouverte; dessinerProjet(); };
  T.replaceChildren(b); if (!ouverte) return;
  const pop = el('div', 'projPop'), q = el('input'), L = el('div', 'projListe'), net = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  q.type = 'search'; q.placeholder = 'Chercher un projet'; q.setAttribute('aria-label', 'Chercher un projet');
  const choix = (x, n, on, f) => { const k = el('button', 'projItem' + (on ? ' on' : '')); if (x) k.append(el('i', 'pt ' + x.g)); k.append(el('span', '', n)); k.onclick = f; L.append(k); };
  const remplir = () => {
    L.replaceChildren(); const m = net(q.value).split(/\s+/).filter(Boolean), A_ = listeProjets().filter(x => m.every(w => net(nomProjet(x)).includes(w)));
    if (!m.length && !p.libre) choix(null, 'Aucun projet', false, () => { projListe = false; A.fermer(); });
    for (const [g, n] of [['cours', 'En cours'], ['pros', 'Prospects']]) { const G = A_.filter(x => x.g === g); if (!G.length) continue; L.append(el('div', 'projG', n));
      for (const x of G) choix(x, nomProjet(x), x.id === p.id, () => { projListe = false; if (x.id !== p.id) { A.ouvrir(x.id); rangerTiroir(); } dessinerProjet(); }); }
    if (!A_.length) L.append(el('div', 'projG', 'Aucun projet ne correspond'));
  };
  q.oninput = remplir; q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { projListe = false; dessinerProjet(); } if (e.key === 'Enter') L.querySelector('.projItem')?.click(); };
  remplir(); pop.append(q, L); T.append(pop); if (matchMedia('(pointer:fine)').matches) q.focus();
}
addEventListener('pointerdown', e => { if (projListe && !e.target.closest('#projBar')) { projListe = false; dessinerProjet(); } }, true);

/* Périmètre : Village, Commune ou Dessiner ; l'afficher ou l'effacer ; où se lisent les trames */
let effacerArme = false;
function poserPerim(g) {
  const p = projet(); if (p.libre) return; const c = conf(p);
  c.zones ||= {}; c.noms ||= {}; c.zones.p = { type: 'Polygon', coordinates: [g] }; c.noms.p = 'Dessin'; c.on = true;
  garder(p); appliquer(); dessinerTrames(); toast('Périmètre dessiné.');
}
function dessinerPerim(p, c) {
  const S = $('perimS'), N = $('perimNous'); if (!S || !N) return;
  S.hidden = !!p.libre; N.replaceChildren(); if (p.libre) return;
  $('perimTete')?.replaceChildren(blocH('Périmètre', '', 'perim', () => dessinerPerim(projet(), conf(projet()))));
  N.hidden = !!PLIS.perim; if (PLIS.perim) return;
  const nm = (c.noms?.p || '').toLowerCase(), qs = el('div', 'seg');
  for (const [k, n] of [['village', 'Village'], ['commune', 'Commune'], ['dessin', 'Dessiner']]) {
    const b = el('button', '', n); b.setAttribute('aria-pressed', String(k === 'dessin' ? outil?.k === 'perim' : nm.startsWith(k)));
    b.onclick = () => { if (k !== 'dessin') return limite(k); choisirOutil(null, 'perim'); rangerTiroir(); };
    qs.append(b); }
  N.append(qs);
  const ligne = (nom, opts, val, f) => { const lp = el('div', 'ligneP'), sg = el('div', 'seg'); lp.append(el('span', '', nom));
    for (const [v, n] of opts) { const b = el('button', '', n); b.setAttribute('aria-pressed', String(val === v)); b.onclick = () => f(v); sg.append(b); } lp.append(sg); N.append(lp); };
  if (c.zones?.p) {
    const on = c.on !== false, lp = el('div', 'ligneP perimEtat'), t = el('button', 'interr'), x = el('button', 'lien' + (effacerArme ? ' arme' : ''), effacerArme ? 'Effacer ?' : 'Effacer');
    lp.append(el('span', '', nm.startsWith('village') || nm.startsWith('commune') ? c.noms.p : 'Dessiné à la main'), x, t);
    t.title = on ? 'Masquer le périmètre' : 'Afficher le périmètre'; t.setAttribute('aria-pressed', String(on));
    t.onclick = () => { c.on = !on; garder(p); appliquer(); dessinerTrames(); };
    x.onclick = () => { if (!effacerArme) { effacerArme = true; dessinerPerim(p, c); setTimeout(() => { if (effacerArme) { effacerArme = false; dessinerPerim(projet(), conf(projet())); } }, 3000); return; }
      effacerArme = false; delete c.zones.p; delete c.noms.p; c.on = false; garder(p); appliquer(); dessinerTrames(); toast('Périmètre effacé.'); };
    N.append(lp);
  } else N.append(el('p', 'astuce', 'Village ou Commune : la limite officielle autour du projet. Dessiner : entoure-le d’un seul geste sur la carte.'));
  ligne('Dessin à la main', [['arrondi', 'Courbe'], ['segments', 'Droit']], traceMode(), v => { try { localStorage.setItem('bega-carto-trace', v); } catch (_) {} dessinerPerim(p, c); });
  if (c.zones?.p) ligne('Trames', [['perimetre', 'Dans le périmètre'], ['partout', 'Partout']], c.portee === 'partout' ? 'partout' : 'perimetre',
    v => { if (v === 'partout') c.portee = 'partout'; else delete c.portee; garder(p); appliquer(); dessinerTrames(); });
  if (perimGeo(c)) N.append(barreIA());
}

/* Réglages du projet : le fond 3D (Aquarelle, Couleur) autour du périmètre — voile et calques de l'app */
const CALQ = [['relief', 'Relief'], ['photo', 'Photo'], ['vegetation', 'Forêts, champs'], ['eau', 'Eau'], ['routes', 'Routes'], ['bati', 'Bâti'], ['ombres', 'Ombres'], ['noms', 'Noms']];
function dessinerReglProj(p, c) {
  const R = $('reglProj'); if (!R) return; R.replaceChildren(); if (p.libre || !c.zones?.p) return;
  R.append(el('h4', '', 'Autour du périmètre'), el('p', 'astuce', 'Fonds Aquarelle et Couleur : ce qui se montre dans la zone (—, Zone, Tout).'));
  const lv = el('div', 'ligneR'), v = el('input'), vb = el('b', 'v'); v.type = 'range'; v.min = 0; v.max = 100; v.value = Math.round((c.voile ?? .8) * 100); vb.textContent = v.value;
  v.oninput = () => { c.voile = v.value / 100; vb.textContent = v.value; C.appliquerCalques?.(c); }; v.onchange = () => garder(p);
  lv.append(el('span', '', 'Voile'), v, vb); R.append(lv);
  const box = el('div', 'calques'), opts = [['cache', '—'], ['p', 'Zone'], ...(c.zones.large ? [['large', 'Large']] : []), ['partout', 'Tout']];
  for (const [k, n] of CALQ) {
    const row = el('div', 'calque'), sg = el('div', 'seg mini4'), cur = c.calques?.[k] || (k === 'noms' ? 'partout' : 'p');
    for (const [o, on] of opts) { const b = el('button', '', on); b.setAttribute('aria-pressed', String(cur === o)); b.onclick = () => { (c.calques ||= {})[k] = o; garder(p); dessinerReglProj(p, c); }; sg.append(b); }
    row.append(el('span', '', n), sg); box.append(row);
  }
  R.append(box);
}

/* ── Perspective : des repères plantés comme des cartons jaunes, la carte en 3D, et ce qu'on voit depuis eux ──
   conf.reperes : [{ id, lon, lat, n }] — part avec le projet (même enregistrement Airtable que le périmètre). */
const POINTS = ['points-halo', 'points-pt', 'points-nom', 'points-sel']; // les points Tour à Tour de l'app, montrés avec la Perspective
const persOn = c => !!(c && c.trames.perspective?.on && !masqueTrames(c));
const reperes = c => (c.reperes ||= []);
let reperSel = null;
function placerReperes(c) {
  if (!persOn(c)) return;
  reperes(c).forEach((r, i) => {
    const q = map.project([r.lon, r.lat]), d = el('div', 'carton' + (r.id === reperSel ? ' sel' : ''));
    d.dataset.r = r.id; d.style.transform = `translate(${q.x}px,${q.y}px)`; d.append(el('b', '', r.n || 'Repère ' + (i + 1)), el('i'));
    couche.append(d);
  });
}
function ajouterRepere(lon, lat) {
  const p = projet(), c = conf(p), r = { id: Date.now().toString(36), lon: +lon.toFixed(6), lat: +lat.toFixed(6), n: '' };
  c.trames.perspective = { ...(c.trames.perspective || {}), on: true }; reperes(c).push(r); reperSel = r.id;
  garder(p); appliquer(); dessinerTrames(); nommerRepere(r.id);
}
const nommerRepere = id => matchMedia('(max-width:640px)').matches || setTimeout(() => { const i = document.querySelector(`#perspCorps [data-r="${id}"] input`); if (i) { i.focus(); i.select(); } }, 60);
function glisserReperes() { // un carton se déplace au doigt ; touché sans bouger, il se sélectionne
  couche.addEventListener('pointerdown', e => {
    const d = e.target.closest('.carton'); if (!d || outil) return;
    e.preventDefault(); e.stopPropagation();
    const p = projet(), c = conf(p), r = reperes(c).find(x => x.id === d.dataset.r); if (!r) return;
    const x0 = e.clientX, y0 = e.clientY, R = map.getCanvasContainer().getBoundingClientRect(); let bouge = false;
    d.setPointerCapture(e.pointerId);
    const mv = ev => { if (!bouge && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; bouge = true; d.classList.add('glisse');
      const x = ev.clientX - R.left, y = ev.clientY - R.top, ll = map.unproject([x, y]); r.lon = +ll.lng.toFixed(6); r.lat = +ll.lat.toFixed(6);
      d.style.transform = `translate(${x}px,${y}px)`; };
    const fin = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', fin); d.removeEventListener('pointercancel', fin);
      if (bouge) garder(p); else reperSel = reperSel === r.id ? null : r.id;
      placerChauds(); voirPlusTard(); dessinerTrames(); if (!bouge && reperSel && e.pointerType === 'mouse') nommerRepere(r.id); };
    d.addEventListener('pointermove', mv); d.addEventListener('pointerup', fin); d.addEventListener('pointercancel', fin);
  }, true);
}
function dessinerPersp(p, c) {
  const S = $('perspS'), T = $('perspTete'), H = $('perspCorps'); if (!S || !T || !H) return;
  S.hidden = PLIS.trames; T.replaceChildren(); H.replaceChildren(); if (S.hidden) return;
  const r = c.trames.perspective || {}, w = el('div', 'trame'), tl = el('div', 'tl'), i = el('i'); i.style.background = '#F5C800';
  tl.append(i, el('span', '', 'Perspective'), el('small', '', 'repères, 3D'));
  const b = el('button', 'interr'); b.setAttribute('aria-pressed', String(!!r.on));
  b.onclick = () => { c.trames.perspective = { ...r, on: !r.on }; garder(p);
    if (!r.on) { // la perspective se lit en 3D sur l'aquarelle
      if (FX) $('fonds')?.querySelector('[data-f="aquarelle"]')?.click();
      if (map.getPitch() < 25) map.easeTo({ pitch: 55, duration: 900 });
    } else { if (map.getPitch() > 5) map.easeTo({ pitch: 0, duration: 700 }); if (TRAMES.some(t => c.trames[t.id]?.on)) choisirFondX('blanc'); }
    appliquer(); dessinerTrames(); };
  tl.append(b); w.append(tl); T.append(w);
  for (const id of POINTS) if (map?.getLayer(id)) map.setLayoutProperty(id, 'visibility', r.on ? 'visible' : 'none');
  H.hidden = !r.on; if (!r.on) return;
  const outils = el('div', 'seg perspOutils'), plus = el('button', '', '+ Repère'), ici = el('button', '', 'Ici'), voit = el('button', '', 'Ce qu’on voit');
  plus.setAttribute('aria-pressed', String(outil?.k === 'repere')); voit.setAttribute('aria-pressed', String(!!r.voit));
  plus.onclick = () => { choisirOutil(null, 'repere'); rangerTiroir(); };
  ici.onclick = () => { if (!navigator.geolocation) return toast('Pas de GPS sur cet appareil.'); toast('Je cherche où tu es…');
    navigator.geolocation.getCurrentPosition(g => { ajouterRepere(g.coords.longitude, g.coords.latitude); map.easeTo({ center: [g.coords.longitude, g.coords.latitude], zoom: Math.max(map.getZoom(), 15) }); },
      () => toast('Position introuvable (GPS refusé ?).'), { enableHighAccuracy: true, timeout: 15000 }); };
  voit.onclick = () => { c.trames.perspective.voit = !r.voit; garder(p); voirPlusTard(); majLegende(); dessinerTrames(); };
  outils.append(plus, ici, voit); H.append(outils);
  const L = reperes(c);
  if (!L.length) { H.append(el('p', 'astuce', '« + Repère » puis touche la carte : un carton jaune se plante. Il se déplace au doigt. « Ici » le plante là où tu es.')); return; }
  if (r.voit && VU.km2 != null) H.append(el('p', 'astuce', `Depuis ${L.length > 1 ? 'tes repères' : 'ce repère'}, on voit ≈ ${VU.km2.toLocaleString('fr-BE', { maximumFractionDigits: 1 })} km² (dans un rayon de 3 km).`));
  L.forEach((x, k) => {
    const row = el('div', 'repere' + (x.id === reperSel ? ' sel' : '')), n = el('b', 'num', String(k + 1)), inp = el('input'), go = el('button', 'lien', 'Voir'), del = el('button', '', '×');
    row.dataset.r = x.id; inp.type = 'text'; inp.value = x.n || ''; inp.placeholder = 'Repère ' + (k + 1);
    inp.onchange = () => { x.n = inp.value.trim(); garder(p); placerChauds(); };
    inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
    go.onclick = () => { reperSel = x.id; map.flyTo({ center: [x.lon, x.lat], zoom: Math.max(map.getZoom(), 15.5), pitch: Math.max(map.getPitch(), 55), duration: 900 }); placerChauds(); dessinerTrames(); };
    del.title = 'Retirer'; del.onclick = () => { L.splice(L.indexOf(x), 1); if (reperSel === x.id) reperSel = null; garder(p); appliquer(); dessinerTrames(); };
    row.append(n, inp, go, del); H.append(row);
  });
}

/* Ce qu'on voit : ligne de vue sur le relief (tuiles Terrarium, ~12 m), rayon de 3 km, œil à 1,7 m — calculé ici, en une fraction de seconde */
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/', PORTEE = 3000, ZD = 13;
const VU = { sig: '', img: null, km2: null }, tuilesDEM = new Map();
function tuileDEM(x, y) {
  const k = x + '/' + y;
  if (!tuilesDEM.has(k)) {
    tuilesDEM.set(k, new Promise((ok, ko) => { const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, 256, 256).data, h = new Float32Array(65536); for (let i = 0; i < 65536; i++) h[i] = d[4 * i] * 256 + d[4 * i + 1] + d[4 * i + 2] / 256 - 32768; ok(h); };
      im.onerror = () => { tuilesDEM.delete(k); ko(new Error('dem')); }; im.src = `${DEM}${ZD}/${x}/${y}.png`; }));
    if (tuilesDEM.size > 64) tuilesDEM.delete(tuilesDEM.keys().next().value);
  }
  return tuilesDEM.get(k);
}
let attVoir = null; const voirPlusTard = () => { clearTimeout(attVoir); attVoir = setTimeout(voir, 120); };
async function voir() {
  if (!map) return;
  const p = projet(), c = conf(p), L = reperes(c), on = persOn(c) && c.trames.perspective.voit && L.length > 0;
  const montrer = v => { if (map.getLayer('et-voit')) map.setLayoutProperty('et-voit', 'visibility', v ? 'visible' : 'none'); };
  if (!on) { montrer(false); return; }
  const sig = L.map(r => r.lon + ',' + r.lat).join(';');
  if (sig !== VU.sig) {
    const N = 256 * 2 ** ZD, px = lo => (lo + 180) / 360 * N, py = la => { const s = Math.sin(la * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N; };
    const mpp = la => 40075016.7 * Math.cos(la * Math.PI / 180) / N, rp = Math.ceil(PORTEE / mpp(L[0].lat));
    const X = L.map(r => px(r.lon)), Y = L.map(r => py(r.lat));
    const tx0 = Math.floor((Math.min(...X) - rp) / 256), tx1 = Math.floor((Math.max(...X) + rp) / 256), ty0 = Math.floor((Math.min(...Y) - rp) / 256), ty1 = Math.floor((Math.max(...Y) + rp) / 256);
    if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) > 36) { toast('Repères trop éloignés les uns des autres pour « Ce qu’on voit ».'); montrer(false); return; }
    const W = (tx1 - tx0 + 1) * 256, H = (ty1 - ty0 + 1) * 256, E = new Float32Array(W * H), ox = tx0 * 256, oy = ty0 * 256;
    try { await Promise.all([...Array(tx1 - tx0 + 1)].flatMap((_, a) => [...Array(ty1 - ty0 + 1)].map((_, b) => tuileDEM(tx0 + a, ty0 + b).then(h => {
      for (let j = 0; j < 256; j++) E.set(h.subarray(j * 256, j * 256 + 256), (b * 256 + j) * W + a * 256); })))); }
    catch (_) { toast('Relief indisponible pour le moment (réseau ?).'); montrer(false); return; }
    if (sig !== reperes(conf(projet())).map(r => r.lon + ',' + r.lat).join(';')) return; // les repères ont bougé entre-temps
    const V = new Uint8Array(W * H), k = 0.87 / (2 * 6371000); // courbure de la Terre et réfraction
    L.forEach((r, i) => {
      const cx = X[i] - ox, cy = Y[i] - oy, m = mpp(r.lat), h0 = E[(cy | 0) * W + (cx | 0)] + 1.7, nR = Math.ceil(2 * Math.PI * rp);
      V[(cy | 0) * W + (cx | 0)] = 1;
      for (let a = 0; a < nR; a++) { const th = a / nR * 2 * Math.PI, dx = Math.cos(th), dy = Math.sin(th); let mx = -Infinity;
        for (let s = 1; s <= rp; s++) { const ix = (cx + dx * s) | 0, iy = (cy + dy * s) | 0; if (ix < 0 || iy < 0 || ix >= W || iy >= H) break;
          const d = s * m, t = (E[iy * W + ix] - d * d * k - h0) / d; if (t >= mx) { mx = t; V[iy * W + ix] = 1; } } }
    });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H); let n = 0;
    for (let i = 0; i < V.length; i++) if (V[i]) { n++; im.data[4 * i] = 245; im.data[4 * i + 1] = 200; im.data[4 * i + 2] = 0; im.data[4 * i + 3] = 100; }
    g.putImageData(im, 0, 0);
    const lon = x => x / N * 360 - 180, lat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / N))) * 180 / Math.PI;
    VU.sig = sig; VU.km2 = n * mpp(L[0].lat) ** 2 / 1e6;
    VU.img = { url: cv.toDataURL(), coordinates: [[lon(ox), lat(oy)], [lon(ox + W), lat(oy)], [lon(ox + W), lat(oy + H)], [lon(ox), lat(oy + H)]] };
    dessinerTrames();
  }
  const src = map.getSource('et-voit');
  if (!src) map.addSource('et-voit', { type: 'image', ...VU.img }); else if (src.url !== VU.img.url) src.updateImage(VU.img);
  if (!map.getLayer('et-voit')) map.addLayer({ id: 'et-voit', type: 'raster', source: 'et-voit', paint: { 'raster-opacity': .9, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, avant());
  montrer(true);
}

function ligneDessin(p, c, t, x) {
  const w = el('div', 'dessin'); w.dataset.d = x.id;
  const l = el('div', 'dl'), [ty, col, o] = swD(x.k, styleD(x), colD(x)); l.insertAdjacentHTML('afterbegin', swatch(ty, col, o));
  const inp = el('input'); inp.type = 'text'; inp.value = x.n || ''; inp.placeholder = x.l ? x.l + ' · nommer' : { point: 'Nommer ce point', vue: 'Nommer ce point de vue', trace: 'Nommer ce tracé', zone: 'Nommer cette zone' }[x.k];
  inp.onchange = () => { x.n = inp.value.trim(); garder(p); placerChauds(); majLegende(); };
  l.append(inp);
  if (x.k === 'vue') { const r = el('button', '', ouvertD === x.id ? '⌃' : '⌄'); r.title = 'Régler la percée'; r.onclick = () => { ouvertD = ouvertD === x.id ? null : x.id; dessinerTrames(); }; l.append(r); }
  const vo = el('button', '', '◎'); vo.title = 'Centrer';
  vo.onclick = () => { if (x.o) map.flyTo({ center: x.o, zoom: Math.max(map.getZoom(), 15) });
    else { const xs = x.g.map(v => v[0]), ys = x.g.map(v => v[1]); map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 80, maxZoom: 17 }); } };
  const rm = el('button', '', '×'); rm.title = 'Retirer'; rm.onclick = () => { c.dessins.splice(c.dessins.indexOf(x), 1); garder(p); appliquer(); dessinerTrames(); };
  l.append(vo, rm); w.append(l);
  if (x.k === 'vue' && ouvertD === x.id) {
    for (const [k, n, mi, ma, st, u] of [['a', 'Direction', 0, 359, 1, '°'], ['ov', 'Ouverture', 10, 160, 1, '°'], ['r', 'Portée', 20, 3000, 10, ' m']]) {
      const lr = el('div', 'ligneR'); lr.append(el('span', '', n));
      const rg = el('input'); rg.type = 'range'; rg.min = mi; rg.max = ma; rg.step = st; rg.value = x[k];
      const v = el('b', 'v', x[k] + u);
      rg.oninput = () => { x[k] = +rg.value; v.textContent = x[k] + u; dessins(c); };
      rg.onchange = () => garder(p);
      lr.append(rg, v); w.append(lr);
    }
  }
  return w;
}

/* ── onglet Imprimer ───────────────────────────────────── */
const FMT = { A4: [297, 210], A3: [420, 297] };
let impr = { f: 'A3', o: 'paysage', titre: '', leg: true };
try { Object.assign(impr, JSON.parse(localStorage.getItem('bega-carte-impr') || '{}')); } catch (_) {}
let derniere = null;
function dessinerImpr() {
  const box = $('impr'); box.replaceChildren();
  const p = projet();
  const seg = (k, opts) => { const s = el('div', 'seg'); for (const [v, n] of opts) { const b = el('button', '', n); b.setAttribute('aria-pressed', String(impr[k] === v)); b.onclick = () => { impr[k] = v; sauver(); dessinerImpr(); }; s.append(b); } return s; };
  box.append(el('h4', '', 'Format'), seg('f', [['A4', 'A4'], ['A3', 'A3']]), el('div', 'sep'), seg('o', [['paysage', 'Paysage'], ['portrait', 'Portrait']]));
  box.append(el('h4', '', 'Titre'));
  const ti = el('input', 'champ'); ti.placeholder = p ? (p.code ? p.code + ' · ' : '') + p.nom : 'Titre de la carte'; ti.value = impr.titre || '';
  ti.onchange = () => { impr.titre = ti.value.trim(); sauver(); }; box.append(ti);
  const lg = el('div', 'ohp'); lg.append(el('h4', '', 'Légende des trames'));
  const sw = el('button', 'interr'); sw.setAttribute('aria-pressed', String(impr.leg)); sw.onclick = () => { impr.leg = !impr.leg; sauver(); dessinerImpr(); };
  lg.append(sw); box.append(lg);
  box.append(el('p', 'astuce', 'La sortie reprend exactement ce que montre la carte (cadrage, fond, trames, points), en haute définition.'));
  const bt = el('div', 'btns'), go = el('button', 'btn go', 'Préparer');
  go.onclick = async () => { go.disabled = true; go.textContent = 'Préparation…'; try { derniere = await composer(); dessinerImpr(); } catch (e) { console.error(e); go.textContent = 'Échec, réessaie'; } go.disabled = false; };
  bt.append(go); box.append(bt);
  if (derniere) {
    const im = el('img'); im.id = 'apercu'; im.src = derniere.url; box.append(im);
    const b2 = el('div', 'btns');
    const pr = el('button', 'btn go', 'Imprimer'); pr.onclick = () => imprimer(derniere);
    const dl = el('a', 'btn', 'Image'); dl.href = derniere.url; dl.download = derniere.nom + '.png'; dl.style.textDecoration = 'none';
    b2.append(pr, dl); box.append(b2);
  }
}
function sauver() { try { localStorage.setItem('bega-carte-impr', JSON.stringify(impr)); } catch (_) {} }

async function capture(ratio) {
  const pr = map.getPixelRatio ? map.getPixelRatio() : devicePixelRatio;
  if (map.setPixelRatio) map.setPixelRatio(Math.min(3, Math.max(2, pr)));
  await new Promise(ok => { const t = setTimeout(ok, 8000); map.once('idle', () => { clearTimeout(t); ok(); }); map.triggerRepaint(); });
  const url = await new Promise(ok => { map.once('render', () => ok(map.getCanvas().toDataURL('image/png'))); map.triggerRepaint(); });
  const k = map.getCanvas().width / map.getCanvas().clientWidth;
  const img = new Image(); img.src = url; await img.decode();
  if (map.setPixelRatio) map.setPixelRatio(pr);
  return { img, k };
}
async function composer() {
  const p = projet();
  const [W0, H0] = FMT[impr.f], [Wmm, Hmm] = impr.o === 'paysage' ? [W0, H0] : [H0, W0];
  const { img, k } = await capture();
  const PX = 7; // px par mm (≈ 180 dpi)
  const W = Wmm * PX, H = Hmm * PX, m = 10 * PX, bandeau = 22 * PX;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  // la carte : recadrée au centre, au ratio du cadre
  const fw = W - 2 * m, fh = H - 2 * m - bandeau, rr = fw / fh;
  let sw = img.width, sh = sw / rr; if (sh > img.height) { sh = img.height; sw = sh * rr; }
  const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2, sc = fw / sw;
  g.drawImage(img, sx, sy, sw, sh, m, m, fw, fh);
  // points chauds, redessinés net
  g.save(); g.beginPath(); g.rect(m, m, fw, fh); g.clip();
  for (const h of chaudsVisibles()) {
    const q = map.project([h.lon, h.lat]), x = m + (q.x * k - sx) * sc, y = m + (q.y * k - sy) * sc, t = tr(h.t), r = 2.2 * PX;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = t.c; g.fill(); g.lineWidth = .7 * PX; g.strokeStyle = '#fff'; g.stroke();
    if (h.n) { g.font = `500 ${3.2 * PX}px Poppins, sans-serif`; const tw = g.measureText(h.n).width;
      g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(x + r + PX, y - 2.6 * PX, tw + 2.4 * PX, 5.2 * PX);
      g.fillStyle = '#1a1a1a'; g.textBaseline = 'middle'; g.fillText(h.n, x + r + 2.2 * PX, y + .1 * PX); }
  }
  if (p && persOn(conf(p))) reperes(conf(p)).forEach((r, i) => { const q = map.project([r.lon, r.lat]), x = m + (q.x * k - sx) * sc, y = m + (q.y * k - sy) * sc, n = r.n || 'Repère ' + (i + 1);
    g.font = `600 ${3.2 * PX}px Poppins, sans-serif`; const tw = g.measureText(n).width, hb = 5.6 * PX, yb = y - 5.5 * PX - hb;
    g.fillStyle = '#151613'; g.fillRect(x - .3 * PX, yb + hb, .6 * PX, 5.5 * PX); g.beginPath(); g.arc(x, y, .9 * PX, 0, 7); g.fill();
    g.fillStyle = '#F5C800'; g.fillRect(x - tw / 2 - 1.8 * PX, yb, tw + 3.6 * PX, hb);
    g.fillStyle = '#151613'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(n, x, yb + hb / 2 + .1 * PX); g.textAlign = 'left'; });
  for (const d of p ? visiblesD(conf(p)) : []) { const q0 = ancre(d); if (!d.n || !q0) continue;
    const q = map.project(q0), x = m + (q.x * k - sx) * sc + 2.6 * PX, y = m + (q.y * k - sy) * sc;
    g.font = `500 ${3.2 * PX}px Poppins, sans-serif`; const tw = g.measureText(d.n).width;
    g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(x, y - 2.6 * PX, tw + 3 * PX, 5.2 * PX);
    g.fillStyle = colD(d); g.fillRect(x, y - 2.6 * PX, .7 * PX, 5.2 * PX);
    g.fillStyle = '#1a1a1a'; g.textBaseline = 'middle'; g.fillText(d.n, x + 1.8 * PX, y + .1 * PX); }
  g.restore();
  g.strokeStyle = '#d9dad5'; g.lineWidth = .3 * PX; g.strokeRect(m, m, fw, fh);
  // bandeau : titre à gauche, légende au centre, BEGA à droite — fond blanc, rien de plein
  const yb = H - m - bandeau + 7 * PX;
  const titre = impr.titre || (p ? (p.code ? p.code + ' · ' : '') + p.nom : 'Carte');
  g.fillStyle = '#151613'; g.textBaseline = 'alphabetic';
  g.font = `500 ${5.2 * PX}px Poppins, sans-serif`; g.fillText(titre, m, yb + 2 * PX);
  const date = new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' });
  g.fillStyle = '#6B6D66'; g.font = `400 ${3 * PX}px Poppins, sans-serif`;
  g.fillText([p?.lieu, date, 'Données SPW · WalOnMap, OpenStreetMap'].filter(Boolean).join('  ·  '), m, yb + 8 * PX);
  if (impr.leg) await boiteLegende(g, p ? conf(p) : null, m, m + fh, fh, PX);
  g.font = `600 ${7 * PX}px Poppins, sans-serif`; g.fillStyle = '#151613';
  const bw = g.measureText('BEGA').width, bx = W - m - bw - 3.4 * PX;
  g.fillText('BEGA', bx, yb + 4 * PX);
  g.beginPath(); g.arc(W - m - 1.3 * PX, yb + 3.2 * PX, 1.3 * PX, 0, 7); g.fillStyle = '#E3B915'; g.fill();
  const nom = (p?.code ? p.code + '_' : '') + 'Carte_' + impr.f + '_' + new Date().toISOString().slice(0, 10);
  return { url: cv.toDataURL('image/png'), nom: nom.replace(/[^\w.-]+/g, '_'), f: impr.f, o: impr.o };
}
// la légende de la sortie : une boîte blanche dans le coin bas gauche de la carte, comme sur les planches d'étude
async function boiteLegende(g, c, x0, ybas, fh, PX) {
  const G = donneesLegende(c); if (!G.length) return;
  const lh = 5 * PX, pad = 4 * PX, sw = [7 * PX, 4.1 * PX], fs = 3 * PX, col = 62 * PX;
  const lignes = []; for (const gr of G) { if (gr.titre) lignes.push({ titre: gr.titre, c: gr.c }); for (const it of gr.items) lignes.push({ it }); }
  const max = Math.max(4, Math.floor((fh * .62 - 2 * pad - 9 * PX) / lh)), nc = Math.ceil(lignes.length / max), parCol = Math.ceil(lignes.length / nc);
  g.font = `400 ${fs}px Poppins, sans-serif`;
  const larg = Math.min(col, Math.max(...lignes.map(l => g.measureText(l.titre || l.it[3]).width)) + sw[0] + 3 * PX);
  const W = nc * larg + (nc - 1) * 5 * PX + 2 * pad, H = parCol * lh + 2 * pad + 13 * PX;
  const x = x0 + 4 * PX, y = ybas - 4 * PX - H;
  g.fillStyle = '#ffffff'; g.fillRect(x, y, W, H); g.strokeStyle = '#D9DAD5'; g.lineWidth = .3 * PX; g.strokeRect(x, y, W, H);
  g.fillStyle = '#151613'; g.textBaseline = 'middle'; g.font = `500 ${3.2 * PX}px Poppins, sans-serif`; g.fillText('Légende', x + pad, y + pad + 1.6 * PX);
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i], cx = x + pad + Math.floor(i / parCol) * (larg + 5 * PX), cy = y + pad + 8 * PX + (i % parCol) * lh + lh / 2;
    if (l.titre) { g.beginPath(); g.arc(cx + 1.4 * PX, cy, 1.4 * PX, 0, 7); g.fillStyle = l.c; g.fill();
      g.fillStyle = '#151613'; g.font = `500 ${fs}px Poppins, sans-serif`; g.fillText(l.titre, cx + 4 * PX, cy); continue; }
    const [ty, cc, o, lab] = l.it, im = await imageSwatch(ty, cc, o);
    g.drawImage(im, cx, cy - sw[1] / 2, sw[0], sw[1]);
    g.fillStyle = '#151613'; g.font = `400 ${fs}px Poppins, sans-serif`; g.fillText(lab, cx + sw[0] + 2.5 * PX, cy);
  }
  g.fillStyle = '#6B6D66'; g.font = `400 ${2.5 * PX}px Poppins, sans-serif`;
  g.fillText('SPW · WalOnMap (PICC, WALOUS…) · OpenStreetMap en complément · relevés BEGA', x + pad, y + H - pad - .6 * PX);
  g.textBaseline = 'alphabetic';
}
function imprimer(d) {
  const fr = el('iframe'); fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(fr);
  const doc = fr.contentDocument;
  doc.open(); doc.write(`<!doctype html><title>${d.nom}</title><style>@page{size:${d.f} ${d.o === 'paysage' ? 'landscape' : 'portrait'};margin:0}html,body{margin:0}img{width:100%;height:100vh;object-fit:contain;display:block}</style><img src="${d.url}">`); doc.close();
  fr.contentWindow.onafterprint = () => setTimeout(() => fr.remove(), 500);
  doc.querySelector('img').decode().then(() => fr.contentWindow.print());
}

/* ── démarrage : attendre la carte ─────────────────────── */
(function attendre() {
  if (!window.carteBEGA || !window.BEGAcarto) return setTimeout(attendre, 200);
  C = window.carteBEGA; A = window.BEGAcarto; map = C.map;
  map.on('move', placerChauds); mainLevee(); glisserReperes();
  map.on('mousemove', e => { if (outil && outil.k === 'vue' && outil.o) brouillon([outil.o, e.lngLat.toArray()]); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && outil) { finOutil(); dessinerTrames(); } }); map.on('resize', placerChauds); map.on('moveend', () => { const p = projet(); if (p) { chargerSPW(conf(p)); analyser(conf(p)); } });
  map.on('sourcedata', e => { if (e.sourceId === 'et-osm' && e.isSourceLoaded) { const p = projet(); if (p) analyser(conf(p)); } });
  map.on('idle', legendePlusTard);
  // un changement de fond peut effacer les calques ajoutés : on les remet, seulement s'il en manque
  map.on('styledata', () => { if (manque()) setTimeout(appliquer, 0); });
  map.on('click', e => {
    if (outil && outil.k === 'vue') {
      const q = [+e.lngLat.lng.toFixed(6), +e.lngLat.lat.toFixed(6)];
      if (!outil.o) { outil.o = q; toast('Touche maintenant l’endroit regardé.'); return; }
      const { o, t, l, c } = outil; finOutil();
      ajouterDessin({ t, k: 'vue', o, l, c, a: Math.round(cap(o, q)), ov: 40, r: Math.min(3000, Math.max(20, Math.round(dist(o, q) / 10) * 10)) });
      return;
    }
    if (outil && outil.k === 'repere') { finOutil(); ajouterRepere(e.lngLat.lng, e.lngLat.lat); return; }
    if (outil && outil.k === 'point') {
      const { t, s: st, l, c } = outil; finOutil();
      ajouterDessin({ t, k: 'point', o: [+e.lngLat.lng.toFixed(6), +e.lngLat.lat.toFixed(6)], s: st, l, c });
      return;
    }
    if (!pose) return;
    const p = projet(); if (!p) return;
    conf(p).chauds.push({ id: Date.now().toString(36), t: pose, lon: +e.lngLat.lng.toFixed(6), lat: +e.lngLat.lat.toFixed(6), n: '' });
    finOutil();
    garder(p); appliquer(); montrer('trames');
    setTimeout(() => { const ins = [...document.querySelectorAll('#trames .chaud input')]; const last = ins[ins.length - 1]; last && last.focus(); }, 50);
  });
  // le projet ouvert change (liste, carte, enregistrement) : un seul signal, le rendu de l'app dans #ouvert
  let dernier, att = 0;
  const sync = () => { cancelAnimationFrame(att); att = requestAnimationFrame(() => {
    const p = projet(); if (p.id !== dernier) { dernier = p.id; projListe = null; reperSel = null; finOutil(); ouvertD = null; }
    appliquer(); if (!outil) dessinerTrames(); dessinerProjet(); if (imprOuvert) dessinerImpr(); }); };
  new MutationObserver(sync).observe($('ouvert'), { childList: true, attributes: true, attributeFilter: ['hidden'] });
  const fb = $('fonds');
  if (fb) { fb.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.dataset.x) { FX = ''; PL = false; try { localStorage.setItem('bega-carto-fondx', ''); } catch (_) {} setTimeout(() => { marquerFond(); appliquer(); dessinerFond(); }, 60); } }, true);
    new MutationObserver(() => { if (!fb.querySelector('[data-x="blanc"]')) marquerFond(); }).observe(fb, { childList: true }); marquerFond(); setTimeout(marquerFond, 800); }
  appliquer();
  montrer('trames');
})();
// onglet visible avant que la carte soit prête
montrer('trames');
})();
