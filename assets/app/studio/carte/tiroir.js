/* Carte BEGA · iPhone et localisation (12/12/2026)
   1. Sur téléphone, le panneau devient un tiroir : on le glisse vers le bas pour le ranger (il ne reste que la
      poignée et les onglets), vers le haut pour le déployer. Toucher la poignée ou un onglet l'ouvre aussi.
      La fiche d'un point se ferme de la même façon, en la glissant vers le bas.
   2. Bouton « me localiser » (flèche) : lancé tout seul à l'ouverture ; centre la carte sur la position et la suit ; toucher à nouveau = recentrer,
      ou arrêter si la carte est déjà centrée. */
(() => {
const $ = id => document.getElementById(id);
const mq = matchMedia('(max-width:640px)');
const P = $('panneau'), nav = $('onglets'), B = document.body;
const lire = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

/* ── 1. tiroir ─────────────────────────────────────────── */
const poignee = document.createElement('div');
poignee.id = 'poignee'; poignee.setAttribute('aria-label', 'Glisser pour ouvrir ou ranger'); poignee.innerHTML = '<i></i>';
P.prepend(poignee);

let etat = lire('bega-carte-tiroir', 'bas');
const visible = () => nav.offsetTop + nav.offsetHeight + 8;            // ce qui dépasse quand c'est rangé
const course = () => Math.max(0, P.offsetHeight - visible());           // distance entre ouvert et rangé
function mesurer() {
  if (!mq.matches) { B.style.removeProperty('--tir'); return; }
  B.style.setProperty('--tir', (etat === 'bas' ? visible() : P.offsetHeight) + 'px');
  P.style.setProperty('--rang', course() + 'px');
}
function poser(e) {
  etat = e; ecrire('bega-carte-tiroir', e);
  B.classList.toggle('tiroir-bas', mq.matches && e === 'bas');
  mesurer();
}
window.tiroirBEGA = { poser, etat: () => etat }; // v4 : la carte range le tiroir quand on dessine ou qu'on choisit un projet
function mode() {
  if (mq.matches) B.classList.remove('replie'); else if (window.calquesBEGA) window.calquesBEGA(); // plié / déplié (iPhone Duo), debout / couché
  poser(etat);
}
mq.addEventListener ? mq.addEventListener('change', mode) : mq.addListener(mode);
addEventListener('resize', mesurer);
if (window.ResizeObserver) new ResizeObserver(mesurer).observe(P);

// glisser (poignée, onglets, ou le contenu quand il est déjà en haut de sa liste)
let g = null, avaler = false;
P.addEventListener('touchstart', e => {
  if (!mq.matches || e.touches.length !== 1) return;
  const zone = e.target.closest('.onglet');
  if (zone && (etat === 'bas' || zone.scrollTop > 0)) return;
  if (e.target.closest('input,select,textarea')) return;
  g = { y0: e.touches[0].clientY, t0: Date.now(), base: etat === 'bas' ? course() : 0, contenu: !!zone, on: false, tr: 0 };
}, { passive: true });
P.addEventListener('touchmove', e => {
  if (!g) return;
  const dy = e.touches[0].clientY - g.y0;
  if (!g.on) {
    if (Math.abs(dy) < 7) return;
    if (g.contenu && dy < 0) { g = null; return; }                     // vers le haut dans le contenu = défiler
    g.on = true; P.style.transition = 'none';
  }
  e.preventDefault();
  g.tr = Math.min(course(), Math.max(0, g.base + dy));
  P.style.transform = `translateY(${g.tr}px)`;
}, { passive: false });
P.addEventListener('touchend', () => {
  if (!g) return;
  const fait = g; g = null;
  if (!fait.on) return;
  const v = (fait.tr - fait.base) / Math.max(1, Date.now() - fait.t0); // px/ms
  P.style.transition = ''; P.style.transform = '';
  poser(v > .35 ? 'bas' : v < -.35 ? 'haut' : fait.tr > course() / 2 ? 'bas' : 'haut');
  avaler = true; setTimeout(() => { avaler = false; }, 350);
});
P.addEventListener('touchcancel', () => { if (g && g.on) { P.style.transition = ''; P.style.transform = ''; } g = null; });
P.addEventListener('click', e => { if (avaler) { e.stopPropagation(); e.preventDefault(); avaler = false; } }, true);

poignee.addEventListener('click', () => poser(etat === 'bas' ? 'haut' : 'bas'));
nav.addEventListener('click', e => { if (mq.matches && etat === 'bas' && e.target.closest('[data-o], .titreO')) poser('haut'); });

// poser un point chaud : on range le tiroir pour libérer la carte
new MutationObserver(() => { if (mq.matches && B.classList.contains('dessine') && etat === 'haut') poser('bas'); })
  .observe(B, { attributes: true, attributeFilter: ['class'] });

// la fiche d'un point : glisser vers le bas = fermer
const F = $('fiche');
if (F) {
  const p2 = document.createElement('div'); p2.className = 'poignee2'; p2.innerHTML = '<i></i>'; F.prepend(p2);
  let f = null;
  F.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('input,button')) return;
    f = { y0: e.touches[0].clientY, t0: Date.now(), dy: 0 };
  }, { passive: true });
  F.addEventListener('touchmove', e => {
    if (!f) return;
    f.dy = Math.max(0, e.touches[0].clientY - f.y0);
    if (f.dy < 6) return;
    e.preventDefault(); F.style.transition = 'none'; F.style.transform = `translateX(-50%) translateY(${f.dy}px)`;
  }, { passive: false });
  F.addEventListener('touchend', () => {
    if (!f) return;
    const { dy, t0 } = f; f = null;
    F.style.transition = ''; F.style.transform = '';
    if (dy > 70 || dy / Math.max(1, Date.now() - t0) > .4) $('fFermer').click();
  });
}

/* ── 2. me localiser ───────────────────────────────────── */
const btn = document.createElement('button');
btn.id = 'moi'; btn.className = 'verre'; btn.title = 'Me localiser'; btn.setAttribute('aria-label', 'Me localiser');
btn.setAttribute('aria-pressed', 'false');
btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20.5 3.5 3.8 10.6l7 2.6 2.6 7z"/></svg>';
$('app').appendChild(btn);

let map = null, suivi = null, pos = null, point = null;
function toast(t) {
  const el = $('toast'); if (!el) return;
  el.textContent = t; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { el.hidden = true; }, 4500);
}
function placer() {
  if (!map || !pos || !point) return;
  const p = map.project([pos.lon, pos.lat]);
  const mpp = 78271.517 * Math.cos(pos.lat * Math.PI / 180) / Math.pow(2, map.getZoom()); // mètres par pixel (tuiles 512)
  const r = Math.min(400, Math.max(0, pos.acc / mpp));
  point.style.transform = `translate(${p.x}px,${p.y}px)`;
  point.style.setProperty('--r', r + 'px');
}
function arreter() {
  if (suivi != null) navigator.geolocation.clearWatch(suivi);
  suivi = null; pos = null; btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('cherche');
  if (point) { point.remove(); point = null; }
}
function centrer() { if (map && pos) map.easeTo({ center: [pos.lon, pos.lat], zoom: Math.max(map.getZoom(), 15), duration: 900 }); }
btn.onclick = () => {
  if (!map) return;
  if (!('geolocation' in navigator)) return toast('Localisation indisponible sur cet appareil');
  if (suivi != null) {
    if (!pos) return;
    const c = map.project([pos.lon, pos.lat]), m = map.getCanvas();
    const auCentre = Math.hypot(c.x - m.clientWidth / 2, c.y - m.clientHeight / 2) < 30;
    return auCentre ? arreter() : centrer();
  }
  btn.setAttribute('aria-pressed', 'true'); btn.classList.add('cherche');
  let premier = true;
  suivi = navigator.geolocation.watchPosition(g => {
    pos = { lon: g.coords.longitude, lat: g.coords.latitude, acc: g.coords.accuracy || 0 };
    btn.classList.remove('cherche');
    if (!point) { point = document.createElement('div'); point.className = 'moiPt'; point.innerHTML = '<s></s><i></i>'; map.getCanvasContainer().appendChild(point); }
    placer();
    if (premier) { premier = false; centrer(); }
  }, err => {
    arreter();
    toast(err.code === 1 ? 'Localisation refusée — autorise-la pour studiobega.be dans les réglages du téléphone' : 'Position introuvable pour le moment');
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
};

(function attendre() {
  if (!window.carteBEGA || !window.carteBEGA.map) return setTimeout(attendre, 200);
  map = window.carteBEGA.map;
  map.on('move', placer); map.on('resize', placer);
  mode();
  // 13/12 : à l'ouverture, la carte se pose d'elle-même là où est l'appareil (chez un client, sur un terrain)
  if ('geolocation' in navigator) setTimeout(() => { if (suivi == null) btn.onclick(); }, 400);
})();
mode();
})();
