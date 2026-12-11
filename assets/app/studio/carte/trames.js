/* Carte BEGA · panneau, trames et impression (11/12/2026)
   La carte (app.js) reste le moteur : fonds, relief, projets, périmètres, veille.
   Ce fichier ajoute : les onglets du panneau unique (Projet · Trames · Fond · Imprimer), les trames d'un projet
   (données ouvertes SPW + points chauds posés à la main) et la sortie A4/A3.
   Tout ce qui est réglé par projet va dans conf (conf.trames, conf.chauds) : il part dans Airtable avec le périmètre
   (même enregistrement, via BEGAcarto.garder). Rien d'autre n'est stocké ailleurs. */
(() => {
const $ = id => document.getElementById(id);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const SPW = s => `https://geoservices.wallonie.be/arcgis/rest/services/${s}/MapServer/export?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=512,512&format=png32&transparent=true&f=image`;

/* Les trames, dans l'ordre de la méthode : d'abord ce que la Région publie, ensuite ce qui se relève sur place.
   src = couches SPW (WalOnMap) ; une trame sans src se construit uniquement avec des points chauds. */
const TRAMES = [
  { id: 'bleue', nom: 'Bleue', c: '#4C7FA8', src: [['alea', 'Aléa inondation', 'EAU/ALEA_INOND'], ['hydro', 'Cours d’eau', 'EAU/RES_HYDRO_WAL']] },
  { id: 'verte', nom: 'Verte', c: '#5C8A58', src: [['foret', 'Forêts', 'FORET/MASQUES_FORESTIERS'], ['liaison', 'Liaisons écologiques', 'AMENAGEMENT_TERRITOIRE/L_ECOLO']] },
  { id: 'preservation', nom: 'Préservation', c: '#8B70A8', src: [['n2000', 'Natura 2000', 'FAUNE_FLORE/NATURA2000']] },
  { id: 'patrimoine', nom: 'Patrimoine & vues', c: '#B0894A', src: [['classe', 'Biens classés', 'AMENAGEMENT_TERRITOIRE/BC_PAT'], ['ipic', 'Inventaire', 'AMENAGEMENT_TERRITOIRE/IPIC']] },
  { id: 'mobilite', nom: 'Mobilité', c: '#C46A4A', src: [['routes', 'Routes régionales', 'MOBILITE/RES_ROUTIER_REGIONAL'], ['ravel', 'RAVeL', 'MOBILITE/RAVEL_VELOROUTES']] },
  { id: 'jour', nom: 'Jour', c: '#D9A900', src: [] },
  { id: 'nuit', nom: 'Nuit', c: '#2F3A56', src: [['eclair', 'Éclairage public', 'MOBILITE/ECLAIR_PUB']] },
  { id: 'evenement', nom: 'Événementielle', c: '#C9568A', src: [] },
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
  for (const t of TOUTES) for (const [k, , s] of t.src) {
    const id = lid(t.id, k), r = c && c.trames[t.id], on = !!(r && r.on && (r.src?.[k] ?? true));
    if (!map.getLayer(id)) {
      if (!on) continue;
      if (!map.getSource(id)) map.addSource(id, { type: 'raster', tiles: [SPW(s)], tileSize: 512, minzoom: 9, maxzoom: 20,
        attribution: '© SPW – WalOnMap' });
      map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': 0.7, 'raster-saturation': -0.35, 'raster-fade-duration': 150 } }, avant());
    }
    map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    if (on) map.setPaintProperty(id, 'raster-opacity', r.op ?? 0.7);
  }
  placerChauds();
}

function manque() {
  const p = projet(); if (!p || !map) return false; const c = conf(p);
  return TOUTES.some(t => c.trames[t.id]?.on && t.src.some(([k]) => (c.trames[t.id].src?.[k] ?? true) && !map.getLayer(lid(t.id, k))));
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
  map.on('move', placerChauds); map.on('resize', placerChauds);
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
  appliquer();
  let o = 'projet'; try { o = localStorage.getItem('bega-carte-onglet') || 'projet'; } catch (_) {}
  montrer(o);
})();
// onglet visible avant que la carte soit prête
montrer('projet');
})();
