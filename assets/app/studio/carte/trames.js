/* Carte BEGA · panneau, trames et impression (11/12/2026)
   La carte (app.js) reste le moteur : fonds, relief, projets, périmètres, veille.
   Ce fichier ajoute : les onglets du panneau unique (Projet · Trames · Fond · Imprimer), les trames d'un projet
   (données ouvertes SPW + points chauds posés à la main) et la sortie A4/A3.
   Tout ce qui est réglé par projet va dans conf (conf.trames, conf.chauds) : il part dans Airtable avec le périmètre
   (même enregistrement, via BEGAcarto.garder). Rien d'autre n'est stocké ailleurs. */
(() => {
const $ = id => document.getElementById(id);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const SPW = (s, ly) => `https://geoservices.wallonie.be/arcgis/rest/services/${s}/MapServer/export?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=512,512&format=png32&transparent=true${ly ? '&layers=' + ly : ''}&f=image`;

/* Les trames, dans l'ordre de la méthode : d'abord ce que la Région publie, ensuite ce qui se relève sur place.
   src = couches SPW (WalOnMap) ; une trame sans src se construit uniquement avec des points chauds. */
const TRAMES = [
  { id: 'bleue', nom: 'Bleue', c: '#3E7C9B', src: [['alea', 'Aléa inondation', 'EAU/ALEA_INOND'], ['hydro', 'Cours d’eau', 'EAU/RES_HYDRO_WAL']] },
  { id: 'verte', nom: 'Verte', c: '#5E8456', src: [['foret', 'Forêts', 'FORET/MASQUES_FORESTIERS'], ['liaison', 'Liaisons écologiques', 'AMENAGEMENT_TERRITOIRE/L_ECOLO']] },
  { id: 'preservation', nom: 'Préservation', c: '#2F5A45', src: [['n2000', 'Natura 2000', 'FAUNE_FLORE/NATURA2000']] },
  { id: 'patrimoine', nom: 'Patrimoine & vues', c: '#B0563F', src: [['vues', 'Vues remarquables', 'AMENAGEMENT_TERRITOIRE/PDS', 'show:15,17'], ['classe', 'Biens classés', 'AMENAGEMENT_TERRITOIRE/BC_PAT'], ['ipic', 'Inventaire', 'AMENAGEMENT_TERRITOIRE/IPIC']] },
  { id: 'mobilite', nom: 'Mobilité', c: '#7A62A8', src: [['routes', 'Routes régionales', 'MOBILITE/RES_ROUTIER_REGIONAL'], ['ravel', 'RAVeL', 'MOBILITE/RAVEL_VELOROUTES']] },
  { id: 'jour', nom: 'Jour', c: '#E3B915', src: [] },
  { id: 'nuit', nom: 'Nuit', c: '#2F3A56', src: [['eclair', 'Éclairage public', 'MOBILITE/ECLAIR_PUB']] },
  { id: 'evenement', nom: 'Événementielle', c: '#C2577E', src: [] },
];
const FILTRE = { id: 'secteur', nom: 'Plan de secteur', c: '#77776f', src: [['pds', 'Plan de secteur', 'AMENAGEMENT_TERRITOIRE/PDS']], filtre: true };
const TOUTES = [...TRAMES, FILTRE];
const tr = id => TOUTES.find(t => t.id === id);

let C = null, A = null, map = null, pose = null; // pose = id de la trame qui attend un clic sur la carte
const projet = () => A && A.ouvert();
const conf = p => { const c = A.conf(p); c.trames ||= {}; c.chauds ||= []; return c; };
const garder = p => A.garder(p);

/* ── onglets ───────────────────────────────────────────── */
let onglet = 'projet';
function montrer(o) {
  onglet = o;
  document.querySelectorAll('#onglets [data-o]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === o)));
  document.querySelectorAll('#panneau .onglet').forEach(d => d.hidden = d.dataset.o !== o);
  if (o === 'trames') dessinerTrames();
  if (o === 'imprimer') dessinerImpr();
  try { localStorage.setItem('bega-carte-onglet', o); } catch (_) {}
}
document.querySelectorAll('#onglets [data-o]').forEach(b => b.onclick = () => montrer(b.dataset.o));
$('replier').onclick = () => { document.body.classList.add('replie'); $('deplier').hidden = false; };
$('deplier').onclick = () => { document.body.classList.remove('replie'); $('deplier').hidden = true; };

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
    const id = lid(t.id, k), r = c && c.trames[t.id], on = !!(r && r.on && (r.src?.[k] ?? true)) && !(et && ET[t.id + '.' + k]);
    if (!map.getLayer(id)) {
      if (!on) continue;
      if (!map.getSource(id)) map.addSource(id, { type: 'raster', tiles: [SPW(s, ly)], tileSize: 512, minzoom: 9, maxzoom: 20,
        attribution: '© SPW – WalOnMap' });
      map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': 0.7, 'raster-saturation': -0.35, 'raster-fade-duration': 150 } }, avant());
    }
    map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    if (on) map.setPaintProperty(id, 'raster-opacity', r.op ?? 0.7);
  }
  planche(c);
  placerChauds();
}

function manque() {
  if (map && PL && !map.getLayer('et-fond')) return true;
  const p = projet(); if (!p || !map) return false; const c = conf(p);
  if ((PL || (etude(c) && TRAMES.some(t => c.trames[t.id]?.on))) && !map.getLayer('et-fond')) return true;
  return TOUTES.some(t => c.trames[t.id]?.on && t.src.some(([k]) => (c.trames[t.id].src?.[k] ?? true) && !(etude(c) && ET[t.id + '.' + k]) && !map.getLayer(lid(t.id, k))));
}

/* ── rendu « planche d'étude » (13/12/2026) ─────────────
   Le look des planches des études paysagères (Marche, P127) : fond blanc, bois et bâti en gris très clair, eau pâle,
   routes fines ; chaque trame allumée se dessine dans sa couleur, en vecteur, au-dessus. Les données SPW sont lues en
   GeoJSON (service query) puis peintes ici ; l'eau, les bois, les routes et le bâti viennent d'OpenStreetMap.
   « Données SPW » (c.rendu = 'brut') remet les images WalOnMap telles quelles. */
const etude = c => (c.rendu || 'etude') !== 'brut';
const SPWQ = 'https://geoservices.wallonie.be/arcgis/rest/services/';
// sources régionales relues en vecteur : clé trame.source → service, couches, zoom mini
const ET = {
  'bleue.hydro': { osm: 1 },
  'bleue.alea': { s: 'EAU/ALEA_INOND', l: [2], z: 12 },
  'verte.foret': { osm: 1 },
  'verte.liaison': { s: 'AMENAGEMENT_TERRITOIRE/L_ECOLO', l: [0], z: 10 },
  'preservation.n2000': { s: 'FAUNE_FLORE/NATURA2000', l: [9, 10], z: 9 },
  'patrimoine.vues': { s: 'AMENAGEMENT_TERRITOIRE/PDS', l: [15, 17], z: 10 },
  'patrimoine.classe': { s: 'AMENAGEMENT_TERRITOIRE/BC_PAT', l: [0, 1, 2], z: 11 },
  'patrimoine.ipic': { s: 'AMENAGEMENT_TERRITOIRE/IPIC', l: [0], z: 12 },
  'mobilite.routes': { osm: 1 },
  'mobilite.ravel': { s: 'MOBILITE/RAVEL_VELOROUTES', l: [5], z: 9 },
  'nuit.eclair': { s: 'MOBILITE/ECLAIR_PUB', l: [0], z: 14 },
};
const VIDE = { type: 'FeatureCollection', features: [] };
const cache = {}; // clé → { bb:[w,s,e,n], z, fc }
const actif = (c, t, k) => !!(c.trames[t]?.on && (c.trames[t].src?.[k] ?? true));
function hachure() {
  if (map.hasImage('et-hachure')) return;
  const n = 8, cv = document.createElement('canvas'); cv.width = cv.height = n * 2; const g = cv.getContext('2d');
  g.strokeStyle = 'rgba(47,90,69,.75)'; g.lineWidth = 1.2; g.beginPath();
  for (let i = -2; i < 4; i++) { g.moveTo(i * n, n * 2); g.lineTo(i * n + n * 2, 0); } g.stroke();
  map.addImage('et-hachure', g.getImageData(0, 0, n * 2, n * 2), { pixelRatio: 2 });
}
const ROUTES = ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 1.6, ['secondary', 'tertiary'], 1, 0.55];
function couchesPlanche() {
  if (map.getLayer('et-fond')) return;
  if (!map.getSource('et-osm')) map.addSource('et-osm', { type: 'vector', url: 'https://tiles.openfreemap.org/planet' });
  for (const k in ET) if (!ET[k].osm && !map.getSource('et-' + k)) map.addSource('et-' + k, { type: 'geojson', data: cache[k]?.fc || VIDE });
  hachure();
  const b = avant(), L = (o) => map.addLayer(o, b), osm = (id, sl, o) => L({ id, source: 'et-osm', 'source-layer': sl, ...o });
  const zw = (w) => ['interpolate', ['linear'], ['zoom'], 10, ['*', w, .6], 14, ['*', w, 1.4], 17, ['*', w, 3]];
  // fond de planche
  L({ id: 'et-fond', type: 'background', paint: { 'background-color': '#ffffff' } });
  osm('et-bois', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#EAECE6' } });
  osm('et-eau', 'water', { type: 'fill', paint: { 'fill-color': '#CDDCE2' } });
  osm('et-bati', 'building', { type: 'fill', minzoom: 13, paint: { 'fill-color': '#DEDED8' } });
  osm('et-riv', 'waterway', { type: 'line', paint: { 'line-color': '#A9C2C7', 'line-width': zw(['match', ['get', 'class'], 'river', 1.1, 0.35]) } });
  osm('et-routes', 'transportation', { type: 'line', filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor'], true, false],
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#B9BAB3', 'line-width': zw(ROUTES) } });
  // trames en couleur
  osm('et-t-verte', 'landcover', { type: 'fill', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#5E8456', 'fill-opacity': .62 } });
  L({ id: 'et-t-alea', source: 'et-bleue.alea', type: 'fill', paint: { 'fill-color': '#3E7C9B', 'fill-opacity': .16 } });
  osm('et-t-bleue-eau', 'water', { type: 'fill', paint: { 'fill-color': '#3E7C9B', 'fill-opacity': .45 } });
  osm('et-t-bleue', 'waterway', { type: 'line', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#3E7C9B', 'line-width': zw(['match', ['get', 'class'], 'river', 2, 0.6]) } });
  L({ id: 'et-t-n2000', source: 'et-preservation.n2000', type: 'fill', paint: { 'fill-pattern': 'et-hachure' } });
  L({ id: 'et-t-n2000-f', source: 'et-preservation.n2000', type: 'fill', paint: { 'fill-color': '#2F5A45', 'fill-opacity': .14 } });
  L({ id: 'et-t-n2000-l', source: 'et-preservation.n2000', type: 'line', paint: { 'line-color': '#2F5A45', 'line-width': .8 } });
  L({ id: 'et-t-liaison', source: 'et-verte.liaison', type: 'line', paint: { 'line-color': '#5E8456', 'line-width': 1.6, 'line-dasharray': [3, 2] } });
  L({ id: 'et-t-routes', source: 'et-osm', 'source-layer': 'transportation', type: 'line', filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'], true, false],
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#8E9089', 'line-width': zw(ROUTES) } });
  L({ id: 'et-t-ravel', source: 'et-mobilite.ravel', type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#7A62A8', 'line-width': zw(2.6) } });
  L({ id: 'et-t-vues-z', source: 'et-patrimoine.vues', type: 'line', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'line-color': '#B0563F', 'line-width': .9, 'line-dasharray': [4, 2] } });
  L({ id: 'et-t-vues-zf', source: 'et-patrimoine.vues', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#B0563F', 'fill-opacity': .08 } });
  L({ id: 'et-t-classe-f', source: 'et-patrimoine.classe', type: 'fill', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false], paint: { 'fill-color': '#B0563F', 'fill-opacity': .22 } });
  L({ id: 'et-t-classe', source: 'et-patrimoine.classe', type: 'circle', filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], false, true], paint: { 'circle-radius': 3.4, 'circle-color': '#B0563F', 'circle-stroke-color': '#fff', 'circle-stroke-width': .8 } });
  L({ id: 'et-t-ipic', source: 'et-patrimoine.ipic', type: 'circle', paint: { 'circle-radius': 2.6, 'circle-color': '#fff', 'circle-stroke-color': '#B0563F', 'circle-stroke-width': 1 } });
  L({ id: 'et-t-vues', source: 'et-patrimoine.vues', type: 'circle', filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], paint: { 'circle-radius': 4.6, 'circle-color': '#B0563F', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1 } });
  // nuit : fond sombre, le bâti devient lumière
  osm('et-t-nuit-halo', 'building', { type: 'line', minzoom: 12, paint: { 'line-color': '#E3B915', 'line-width': 6, 'line-blur': 6, 'line-opacity': .35 } });
  osm('et-t-nuit', 'building', { type: 'fill', minzoom: 12, paint: { 'fill-color': '#E3B915', 'fill-opacity': .8 } });
  L({ id: 'et-t-eclair', source: 'et-nuit.eclair', type: 'circle', paint: { 'circle-radius': 1.6, 'circle-color': '#F3D466', 'circle-blur': .6 } });
}
const VIS = { // calque → quand le montrer
  'et-t-verte': c => actif(c, 'verte', 'foret'), 'et-t-liaison': c => actif(c, 'verte', 'liaison'),
  'et-t-bleue': c => actif(c, 'bleue', 'hydro'), 'et-t-bleue-eau': c => actif(c, 'bleue', 'hydro'), 'et-t-alea': c => actif(c, 'bleue', 'alea'),
  'et-t-n2000': c => actif(c, 'preservation', 'n2000'), 'et-t-n2000-f': c => actif(c, 'preservation', 'n2000'), 'et-t-n2000-l': c => actif(c, 'preservation', 'n2000'),
  'et-t-routes': c => actif(c, 'mobilite', 'routes'), 'et-t-ravel': c => actif(c, 'mobilite', 'ravel'),
  'et-t-vues': c => actif(c, 'patrimoine', 'vues'), 'et-t-vues-z': c => actif(c, 'patrimoine', 'vues'), 'et-t-vues-zf': c => actif(c, 'patrimoine', 'vues'),
  'et-t-classe': c => actif(c, 'patrimoine', 'classe'), 'et-t-classe-f': c => actif(c, 'patrimoine', 'classe'), 'et-t-ipic': c => actif(c, 'patrimoine', 'ipic'),
  'et-t-nuit': c => !!c.trames.nuit?.on, 'et-t-nuit-halo': c => !!c.trames.nuit?.on, 'et-t-eclair': c => actif(c, 'nuit', 'eclair'),
};
const BASE = ['et-fond', 'et-bois', 'et-eau', 'et-bati', 'et-riv', 'et-routes'];
/* Le fond « Planche » s'ajoute aux autres fonds (onglet Fond) — on ne retire rien (13/12) :
   choisi, il pose le fond blanc des planches ; sur les autres fonds, les trames gardent leurs couleurs de planche. */
let PL = false; try { PL = localStorage.getItem('bega-carto-planche') === '1'; } catch (_) {}
function fondPlanche(v) { PL = v; try { localStorage.setItem('bega-carto-planche', v ? '1' : ''); } catch (_) {} marquerFond(); appliquer(); }
function marquerFond() {
  const box = $('fonds'); if (!box) return;
  let b = box.querySelector('[data-f="planche"]');
  if (!b) { b = el('button'); b.dataset.f = 'planche'; b.innerHTML = '<i></i><span>Planche</span>';
    b.firstChild.style.background = 'linear-gradient(135deg,#fff 0 45%,#EAECE6 45% 70%,#CDDCE2 70%)'; b.onclick = e => { e.stopPropagation(); fondPlanche(true); }; box.append(b); }
  b.setAttribute('aria-pressed', String(PL));
  if (PL) for (const x of box.children) if (x !== b) x.setAttribute('aria-pressed', 'false');
}
function planche(c) {
  const tr = !!(c && etude(c) && TRAMES.some(t => c.trames[t.id]?.on));
  if (!PL && !tr) { for (const id of [...BASE, ...Object.keys(VIS)]) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none'); return; }
  couchesPlanche();
  c = c || { trames: {} };
  const nuit = !!c.trames.nuit?.on, P = (id, k, v) => map.getLayer(id) && map.setPaintProperty(id, k, v);
  for (const id of BASE) map.setLayoutProperty(id, 'visibility', PL ? 'visible' : 'none');
  P('et-fond', 'background-color', nuit ? '#121310' : '#ffffff'); P('et-bois', 'fill-color', nuit ? '#181E1A' : '#EAECE6');
  P('et-eau', 'fill-color', nuit ? '#1E2A30' : '#CDDCE2'); P('et-bati', 'fill-color', nuit ? '#1D1E1B' : '#DEDED8');
  P('et-riv', 'line-color', nuit ? '#2C3A42' : '#A9C2C7'); P('et-routes', 'line-color', nuit ? '#3A3C36' : (c.trames.mobilite?.on ? '#E3E3DF' : '#B9BAB3'));
  for (const [id, f] of Object.entries(VIS)) map.setLayoutProperty(id, 'visibility', etude(c) && f(c) ? 'visible' : 'none');
  for (const t of TOUTES) for (const [k] of t.src) if (map.getLayer(lid(t.id, k))) map.moveLayer(lid(t.id, k), avant()); // les images SPW restantes (plan de secteur) au-dessus de la planche
  chargerSPW(c);
}
// lecture des données SPW de la vue (avec une marge), relue seulement quand on sort de la zone déjà lue
async function chargerSPW(c) {
  if (!map || !c || !etude(c)) return;
  const z = map.getZoom(), b = map.getBounds(), w = b.getWest(), s = b.getSouth(), e = b.getEast(), n = b.getNorth(), dx = (e - w) * .5, dy = (n - s) * .5;
  for (const [k, d] of Object.entries(ET)) {
    if (d.osm) continue;
    const [t, sk] = k.split('.'); if (!actif(c, t, sk)) continue;
    const src = map.getSource('et-' + k); if (!src) continue;
    if (z < d.z) { src.setData(VIDE); continue; }
    const ca = cache[k];
    if (ca && ca.bb[0] <= w && ca.bb[1] <= s && ca.bb[2] >= e && ca.bb[3] >= n && Math.abs(ca.z - z) < 2.5) { src.setData(ca.fc); continue; }
    if (ca && ca.charge) continue;
    const bb = [w - dx, s - dy, e + dx, n + dy], off = (360 / (512 * 2 ** z)) * 1.2;
    cache[k] = { ...(ca || {}), charge: true };
    try {
      const fcs = await Promise.all(d.l.map(l => fetch(`${SPWQ}${d.s}/MapServer/${l}/query?where=1%3D1&geometry=${bb.map(v => v.toFixed(5)).join(',')}&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=&returnGeometry=true&outSR=4326&maxAllowableOffset=${off.toFixed(7)}&resultRecordCount=2000&f=geojson`).then(r => r.json()).catch(() => VIDE)));
      const fc = { type: 'FeatureCollection', features: fcs.flatMap(x => (x && x.features) || []) };
      cache[k] = { bb, z, fc };
      const s2 = map.getSource('et-' + k); if (s2) s2.setData(fc);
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
}
function attendrePose(t) {
  pose = pose === t ? null : t;
  map.getCanvas().style.cursor = pose ? 'crosshair' : '';
  document.body.classList.toggle('dessine', !!pose);
  dessinerTrames();
}

/* ── onglet Trames ─────────────────────────────────────── */
function dessinerTrames() {
  const box = $('trames'); box.replaceChildren();
  const p = projet();
  if (!p) { box.append(el('p', 'vide', 'Ouvre un projet dans l’onglet Projet : ses trames s’affichent ici et se gardent avec lui.')); return; }
  const c = conf(p);
  box.append(el('h4', '', (p.code ? p.code + ' · ' : '') + p.nom));
  const sg = el('div', 'seg'); sg.style.marginBottom = '10px';
  for (const [v, n] of [['etude', 'Planche d’étude'], ['brut', 'Données SPW']]) { const b = el('button', '', n); b.setAttribute('aria-pressed', String((c.rendu || 'etude') === v));
    b.onclick = () => { c.rendu = v; garder(p); appliquer(); dessinerTrames(); }; sg.append(b); }
  box.append(sg);
  const ligne = t => {
    const r = c.trames[t.id] || {}, n = c.chauds.filter(h => h.t === t.id).length;
    const w = el('div', 'trame'), tl = el('div', 'tl'), i = el('i');
    i.style.background = t.c; tl.append(i, el('span', '', t.nom));
    if (n) tl.append(el('small', '', n + ' pt' + (n > 1 ? 's' : '')));
    const b = el('button', 'interr'); b.setAttribute('aria-pressed', String(!!r.on)); b.title = r.on ? 'Éteindre' : 'Allumer';
    b.onclick = () => { c.trames[t.id] = { ...r, on: !r.on }; if (!r.on && pose) pose = null; garder(p); appliquer(); dessinerTrames(); };
    tl.append(b); w.append(tl);
    if (r.on) {
      const d = el('div', 'td');
      if (t.src.length) {
        if (t.src.length > 1) {
          const pu = el('div', 'puces');
          for (const [k, nom] of t.src) {
            const x = el('button', 'puce', nom); x.setAttribute('aria-pressed', String(r.src?.[k] ?? true));
            x.onclick = () => { r.src = { ...(r.src || {}), [k]: !(r.src?.[k] ?? true) }; c.trames[t.id] = r; garder(p); appliquer(); dessinerTrames(); };
            pu.append(x);
          }
          d.append(pu);
        }
        const lr = el('div', 'ligneR'); lr.append(el('span', '', 'Opacité'));
        const rg = el('input'); rg.type = 'range'; rg.min = 10; rg.max = 100; rg.value = Math.round((r.op ?? 0.7) * 100);
        const v = el('b', 'v', rg.value);
        rg.oninput = () => { r.op = rg.value / 100; v.textContent = rg.value; c.trames[t.id] = r; appliquer(); };
        rg.onchange = () => garder(p);
        lr.append(rg, v); d.append(lr);
      } else d.append(el('p', 'astuce', 'Pas de donnée régionale : elle se relève sur place, en points chauds.'));
      if (!t.filtre) {
        for (const h of c.chauds.filter(h => h.t === t.id)) {
          const ch = el('div', 'chaud'), ii = el('i'); ii.style.cssText = `width:9px;height:9px;border-radius:50%;background:${t.c};flex:none`;
          const inp = el('input'); inp.value = h.n || ''; inp.placeholder = 'Nommer ce point';
          inp.onchange = () => { h.n = inp.value.trim(); garder(p); placerChauds(); };
          const vo = el('button', '', '◎'); vo.title = 'Centrer'; vo.onclick = () => map.flyTo({ center: [h.lon, h.lat], zoom: Math.max(map.getZoom(), 16) });
          const x = el('button', '', '×'); x.title = 'Retirer'; x.onclick = () => { c.chauds.splice(c.chauds.indexOf(h), 1); garder(p); placerChauds(); dessinerTrames(); };
          ch.append(ii, inp, vo, x); d.append(ch);
        }
        const add = el('button', 'mini' + (pose === t.id ? '' : ''), pose === t.id ? 'Touche la carte… (annuler)' : '+ Point chaud');
        add.setAttribute('aria-pressed', String(pose === t.id)); add.style.marginTop = '6px';
        add.onclick = () => attendrePose(t.id); d.append(add);
      }
      w.append(d);
    }
    return w;
  };
  for (const t of TRAMES) box.append(ligne(t));
  box.append(el('div', 'sep'), el('h4', '', 'Filtre'), ligne(FILTRE));
  box.append(el('p', 'astuce', 'Données : SPW, géoservices WalOnMap. Les points chauds et les réglages se gardent avec le projet.'));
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
  if (impr.leg && p) {
    const c = conf(p), on = TOUTES.filter(t => c.trames[t.id]?.on);
    let x = m + Math.max(fw * .42, g.measureText(titre).width + 20 * PX), y = yb - 1 * PX;
    g.font = `400 ${3 * PX}px Poppins, sans-serif`;
    for (const t of on) {
      const lab = t.nom, tw = g.measureText(lab).width + 8 * PX;
      if (x + tw > W - m - 40 * PX) { x = m + Math.max(fw * .42, 0); y += 5 * PX; }
      g.beginPath(); g.arc(x + 1.5 * PX, y - 1 * PX, 1.5 * PX, 0, 7); g.fillStyle = t.c; g.fill();
      g.fillStyle = '#151613'; g.fillText(lab, x + 4.5 * PX, y); x += tw;
    }
  }
  g.font = `600 ${7 * PX}px Poppins, sans-serif`; g.fillStyle = '#151613';
  const bw = g.measureText('BEGA').width, bx = W - m - bw - 3.4 * PX;
  g.fillText('BEGA', bx, yb + 4 * PX);
  g.beginPath(); g.arc(W - m - 1.3 * PX, yb + 3.2 * PX, 1.3 * PX, 0, 7); g.fillStyle = '#E3B915'; g.fill();
  const nom = (p?.code ? p.code + '_' : '') + 'Carte_' + impr.f + '_' + new Date().toISOString().slice(0, 10);
  return { url: cv.toDataURL('image/png'), nom: nom.replace(/[^\w.-]+/g, '_'), f: impr.f, o: impr.o };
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
  map.on('move', placerChauds); map.on('resize', placerChauds); map.on('moveend', () => { const p = projet(); if (p) chargerSPW(conf(p)); });
  // un changement de fond peut effacer les calques ajoutés : on les remet, seulement s'il en manque
  map.on('styledata', () => { if (manque()) setTimeout(appliquer, 0); });
  map.on('click', e => {
    if (!pose) return;
    const p = projet(); if (!p) return;
    conf(p).chauds.push({ id: Date.now().toString(36), t: pose, lon: +e.lngLat.lng.toFixed(6), lat: +e.lngLat.lat.toFixed(6), n: '' });
    const t = pose; pose = null; map.getCanvas().style.cursor = ''; document.body.classList.remove('dessine');
    garder(p); placerChauds(); montrer('trames');
    setTimeout(() => { const ins = [...document.querySelectorAll('#trames .chaud input')]; const last = ins[ins.length - 1]; last && last.focus(); }, 50);
  });
  // le projet ouvert change (liste, carte) : les trames suivent
  let dernier = null;
  new MutationObserver(() => { const p = projet(), id = p ? p.id : null; if (id !== dernier) { dernier = id; pose = null; appliquer(); if (onglet === 'trames') dessinerTrames(); if (onglet === 'imprimer') dessinerImpr(); } })
    .observe($('ouvert'), { childList: true });
  const fb = $('fonds');
  if (fb) { fb.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && b.dataset.f !== 'planche' && PL) { PL = false; try { localStorage.setItem('bega-carto-planche', ''); } catch (_) {} setTimeout(() => { marquerFond(); appliquer(); }, 50); } }, true);
    new MutationObserver(() => { if (!fb.querySelector('[data-f="planche"]')) marquerFond(); }).observe(fb, { childList: true }); marquerFond(); }
  appliquer();
  let o = 'projet'; try { o = localStorage.getItem('bega-carte-onglet') || 'projet'; } catch (_) {}
  montrer(o);
})();
// onglet visible avant que la carte soit prête
montrer('projet');
})();
