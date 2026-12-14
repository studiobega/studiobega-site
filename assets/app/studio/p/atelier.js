/* Atelier esquisse (13/12/2026) — préparer l'esquisse d'un projet dans l'app, sans relancer un design ailleurs.
   1. Croquis en triptyque : on dessine au stylet (ou au doigt / à la souris), l'app lit chaque trait
      (rond → zone, trait droit → ligne, contour anguleux → polygone, pointillé → regard, flèche) et le redessine
      toujours avec le même style BEGA. Le panneau suivant reprend le précédent en gris : seule l'évolution est en noir et jaune.
   2. Pages libres (2) : moodboard maison, on pose ses photos et quelques mots, on les dispose comme on veut.
      C'est la page brute : elle ne touche pas au gabarit.
   3. Brouillon / Publication : le brouillon s'enregistre (appareil + kDrive › Le Système/01_Outils/esquisse/_atelier/CODE_brouillon.json).
      Publier écrit un fichier daté CODE_esquisse_AAAAMMJJ-HHMM (.json + .svg) qui n'est jamais remplacé (règle : généré à l'instant T). */
(()=>{const B=window.BEGA,E=B.esc;
const need=()=>window.BEGAgab?Promise.resolve():(window.chargerScript?window.chargerScript("docoffres"):new Promise((ok,ko)=>{const s=document.createElement("script");s.src="p/documents.js?v="+((document.querySelector('script[src*="p/atelier.js"]')||{}).src||"").split("v=")[1];s.onload=ok;s.onerror=ko;document.head.appendChild(s)}));
const W=600,H=420,INK="#151613",GR="#B9BAB4",Y="#E3B915",HATCH="#6B6D66";
const css=`<style>
.at-wrap{max-width:1240px}.at-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}
.at-tools{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.at-tools .sep{width:1px;height:22px;background:var(--sep);margin:0 4px}
.at-tri{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:900px){.at-tri{grid-template-columns:1fr}}
.at-pan{background:#fff;border:.5px solid var(--sep);border-radius:var(--r);padding:10px;position:relative}.at-pan.on{box-shadow:0 0 0 2px var(--y)}
.at-pan h4{margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);font-weight:600}
.at-pan svg{width:100%;height:auto;display:block;touch-action:none;background:#fff;border-radius:6px;cursor:crosshair;outline:.5px solid rgba(0,0,0,.06)}
.at-pan [contenteditable]{font-family:'Bodoni Moda',Didot,serif;font-style:italic;font-size:16px;margin:8px 2px 0;outline:none;min-height:1.3em}
.at-pan [contenteditable]:empty:before{content:attr(data-ph);color:var(--mut)}
.at-board{position:relative;width:100%;aspect-ratio:1.414/1;background:#fff;border:.5px solid var(--sep);border-radius:var(--r);overflow:hidden;touch-action:none}
.at-it{position:absolute;cursor:move;user-select:none}.at-it img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;border-radius:2px}
.at-it.txt{font-family:'Bodoni Moda',Didot,serif;font-style:italic;font-size:22px;line-height:1.2;color:var(--ink);padding:2px}
.at-it.sel{outline:1.5px solid var(--y)}.at-it .h{position:absolute;right:-7px;bottom:-7px;width:14px;height:14px;border-radius:50%;background:var(--y);cursor:nwse-resize}
.at-it .x{position:absolute;right:-9px;top:-9px;width:20px;height:20px;border-radius:50%;background:#fff;border:.5px solid var(--sep);font-size:12px;line-height:18px;text-align:center;cursor:pointer;display:none}.at-it.sel .x{display:block}
.at-pages{display:grid;grid-template-columns:1fr;gap:14px}.at-etat{font-size:12.5px;color:var(--mut)}
</style>`;
/* ---------- lecture des traits ---------- */
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const len=P=>P.reduce((s,p,i)=>i?s+dist(p,P[i-1]):0,0);
function rdp(P,eps){if(P.length<3)return P;let dm=0,ix=0;const a=P[0],b=P[P.length-1],L=dist(a,b)||1;
 for(let i=1;i<P.length-1;i++){const d=Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/L;if(d>dm){dm=d;ix=i}}
 return dm>eps?rdp(P.slice(0,ix+1),eps).slice(0,-1).concat(rdp(P.slice(ix),eps)):[a,b]}
function lire(P,outil){const L=len(P);if(L<6)return{t:"pt",p:P[0]};
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),ferme=dist(P[0],P[P.length-1])<Math.max(18,L*.16);
 if(outil==="regard")return{t:"regard",p:rdp(P,4)};
 if(outil==="fleche"){const s=rdp(P,L*.04);return{t:"fleche",p:s.length>3?[s[0],s[s.length-1]]:s}}
 if(outil==="main")return{t:"main",p:rdp(P,1.2)};
 const ch=dist(P[0],P[P.length-1]);if(!ferme&&ch/L>.92)return{t:"ligne",p:[P[0],P[P.length-1]]};
 if(ferme){const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
  const err=P.reduce((s,p)=>s+Math.abs(Math.hypot((p[0]-cx)/(rx||1),(p[1]-cy)/(ry||1))-1),0)/P.length;
  const poly=rdp(P,Math.max(6,L*.03));
  if(poly.length>=4&&poly.length<=9&&err>.09)return{t:"poly",p:poly.slice(0,-1)};
  if(err<.22)return{t:"zone",cx,cy,rx,ry}}
 const s=rdp(P,Math.max(5,L*.025));if(s.length<=4&&!ferme)return{t:"brisee",p:s};
 return{t:"main",p:rdp(P,1.2)}}
/* ---------- dessin BEGA ---------- */
const pts=p=>p.map(q=>q[0].toFixed(1)+","+q[1].toFixed(1)).join(" ");
function lisse(p){if(p.length<3)return"M"+pts(p);let d=`M${p[0][0]},${p[0][1]}`;for(let i=1;i<p.length-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];d+=` Q${p[i][0]},${p[i][1]} ${m[0].toFixed(1)},${m[1].toFixed(1)}`}const l=p[p.length-1];return d+` L${l[0]},${l[1]}`}
function forme(f,herite){const c=herite?GR:INK,acc=herite?"#E9E9E5":Y,o=herite?' opacity=".9"':"";
 switch(f.t){
  case"zone":return `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" fill="${acc}" fill-opacity="${herite?.5:.35}" stroke="${c}" stroke-width="1.3"${o}/>`;
  case"poly":return `<polygon points="${pts(f.p)}" fill="url(#hach${herite?"G":""})" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"${o}/>`;
  case"ligne":case"brisee":return `<polyline points="${pts(f.p)}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
  case"regard":return `<path d="${lisse(f.p)}" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round"${o}/>`;
  case"fleche":{const[a,b]=f.p,an=Math.atan2(b[1]-a[1],b[0]-a[0]),k=11,p1=[b[0]-k*Math.cos(an-.45),b[1]-k*Math.sin(an-.45)],p2=[b[0]-k*Math.cos(an+.45),b[1]-k*Math.sin(an+.45)];
   return `<g stroke="${herite?GR:INK}" stroke-width="1.8" stroke-linecap="round" fill="none"${o}><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><polyline points="${pts([p1,b,p2])}"/></g>`}
  case"pt":return `<circle cx="${f.p[0]}" cy="${f.p[1]}" r="4" fill="${herite?GR:Y}" stroke="${c}" stroke-width="1"/>`;
  case"texte":return `<text x="${f.x}" y="${f.y}" font-family="Poppins,Helvetica,sans-serif" font-size="11" letter-spacing="1.4" fill="${herite?GR:INK}">${E(f.s)}</text>`;
  default:return `<path d="${lisse(f.p)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"${o}/>`}}
const DEFS=`<defs><pattern id="hach" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${HATCH}" stroke-width=".8"/></pattern><pattern id="hachG" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#D3D4CF" stroke-width=".8"/></pattern></defs>`;
function svgPanneau(pan,avant){return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}<rect width="${W}" height="${H}" fill="#fff"/>${(pan.fond?`<image href="${pan.fond}" x="0" y="0" width="${W}" height="${H}" opacity=".35" preserveAspectRatio="xMidYMid slice"/>`:"")}${avant.map(f=>forme(f,1)).join("")}${pan.f.map(f=>forme(f,0)).join("")}<g class="live"></g></svg>`}
/* un panneau = ce qu'il hérite (tout ce qui précède) + ses propres traits */
const herite=(D,i)=>D.tri.slice(0,i).flatMap(p=>p.f);
function svgTriptyque(D){const g=24,w=W*3+g*4,h=H+110;let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}<rect width="${w}" height="${h}" fill="#fff"/>`;
 D.tri.forEach((p,i)=>{const x=g+i*(W+g);s+=`<g transform="translate(${x},${g})"><rect width="${W}" height="${H}" fill="none" stroke="#D9DAD5" stroke-width=".5"/>${herite(D,i).map(f=>forme(f,1)).join("")}${p.f.map(f=>forme(f,0)).join("")}
  <text x="0" y="${H+28}" font-family="Poppins,Helvetica,sans-serif" font-size="11" letter-spacing="2" fill="#6B6D66">${i+1} · ${E((p.titre||"").toUpperCase())}</text><text x="0" y="${H+56}" font-family="'Bodoni Moda',Didot,serif" font-style="italic" font-size="19" fill="${INK}">${E(p.legende||"")}</text></g>`});
 return s+`</svg>`}
/* ---------- état ---------- */
const vide=()=>({v:1,tri:[{titre:"Le lieu",legende:"",f:[]},{titre:"L'intention",legende:"",f:[]},{titre:"Le projet",legende:"",f:[]}],pages:[{it:[]},{it:[]}],maj:null});
const LK=c=>"bega_atelier_"+(c||"libre");
let stylet=false,D=vide(),X=null,act=0,outil="auto",pile=[],sale=false,vue="croquis";
function charger(){try{const j=JSON.parse(localStorage.getItem(LK(X&&X.code))||"null");D=j&&j.tri?j:vide()}catch(_){D=vide()}pile=[];sale=false}
function garderLocal(){D.maj=new Date().toISOString();try{localStorage.setItem(LK(X&&X.code),JSON.stringify(D))}catch(_){/* photos trop lourdes pour l'appareil : le kDrive garde tout */}sale=true;etat()}
let elEtat=null;const etat=t=>{if(elEtat)elEtat.textContent=t||(sale?"modifié · pas encore enregistré dans le kDrive":D.maj?"enregistré "+new Date(D.maj).toLocaleString("fr-BE",{dateStyle:"short",timeStyle:"short"}):"")};
const nomF=()=>(X&&X.code?X.code.replace(/[^\w.-]+/g,"_"):"SANS-PROJET");
async function ecrire(chemin,texte){const G=window.BEGAgab;const r=await (await G.kd({op:"ecrire",chemin:G.enc("esquisse/_atelier/"+chemin),data:G.b64(texte)})).json();if(!(r.ok>=200&&r.ok<300))throw"écriture refusée ("+r.ok+")"}
async function brouillon(){etat("enregistrement…");try{D.maj=new Date().toISOString();await ecrire(nomF()+"_brouillon.json",JSON.stringify(Object.assign({projet:X&&{code:X.code,titre:X.titre}},D)));sale=false;garderLocal();sale=false;etat();B.toast("Brouillon enregistré")}catch(e){etat();B.toast("Pas enregistré dans le kDrive : "+e+" · le brouillon reste sur cet appareil")}}
async function publier(){if(!X){B.toast("Choisis d'abord le projet");return}if(!confirm(`Publier l'esquisse de ${X.code} ? Un fichier daté est créé ; il ne sera plus jamais modifié.`))return;
 const st=new Date().toISOString().slice(0,16).replace(/[-:T]/g,"").replace(/^(\d{8})/,"$1-"),base=nomF()+"_esquisse_"+st;etat("publication…");
 try{await ecrire(base+".json",JSON.stringify(Object.assign({projet:{code:X.code,titre:X.titre},publie:new Date().toISOString()},D)));await ecrire(base+".svg",svgTriptyque(D));await brouillon();B.toast("Publié : "+base+" (json + svg) · ce fichier ne bougera plus")}
 catch(e){etat();B.toast("Publication refusée : "+e)}}
/* ---------- croquis ---------- */
function croquis(box){const T=[["auto","Auto"],["regard","Regard ┈"],["fleche","Flèche"],["main","Main levée"],["texte","Mot"]];
 box.innerHTML=`<div class="at-tools"><div class="seg" role="group" aria-label="Outil">${T.map(([k,n])=>`<button data-o="${k}" aria-pressed="${k===outil}">${n}</button>`).join("")}</div><span class="sep"></span>
  <button class="chip" data-a="annuler">Annuler</button><button class="chip" data-a="vider">Vider le panneau</button><button class="chip" data-a="fond">Fond (plan Archicad, photo)</button><button class="chip" data-a="svg">Télécharger le triptyque</button><input type="file" accept="image/*,application/pdf" hidden></div>
  <p class="meta" style="margin:0 0 10px">Dessine : un rond devient une zone, un trait droit une ligne, un contour à angles un volume hachuré. Chaque panneau reprend le précédent en gris : seul ce qui évolue est en noir et jaune.</p>
  <div class="at-tri">${D.tri.map((p,i)=>`<div class="at-pan${i===act?" on":""}" data-i="${i}"><h4>${i+1} · ${E(p.titre)}</h4>${svgPanneau(p,herite(D,i))}<div contenteditable="plaintext-only" data-l="${i}" data-ph="Légende, une phrase">${E(p.legende||"")}</div></div>`).join("")}</div>`;
 const file=box.querySelector("input[type=file]");
 box.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{outil=b.dataset.o;box.querySelectorAll("[data-o]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)))});
 box.querySelector('[data-a="annuler"]').onclick=()=>{const u=pile.pop();if(!u)return;D.tri[u].f.pop();garderLocal();croquis(box)};
 box.querySelector('[data-a="vider"]').onclick=()=>{if(!D.tri[act].f.length||!confirm("Vider le panneau "+(act+1)+" ?"))return;D.tri[act].f=[];garderLocal();croquis(box)};
 box.querySelector('[data-a="svg"]').onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([svgTriptyque(D)],{type:"image/svg+xml"}));a.download=nomF()+"_triptyque.svg";a.click()};
 box.querySelector('[data-a="fond"]').onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files[0];file.value="";if(!f)return;if(/pdf/.test(f.type)){B.toast("Exporte la vue Archicad en PNG/JPG pour l'instant : la lecture des PDF arrive");return}D.tri[act].fond=await reduire(f,1400);garderLocal();croquis(box)};
 box.querySelectorAll("[data-l]").forEach(d=>d.oninput=()=>{D.tri[+d.dataset.l].legende=d.textContent.trim();garderLocal()});
 box.querySelectorAll(".at-pan").forEach(pan=>{const i=+pan.dataset.i,svg=pan.querySelector("svg"),live=svg.querySelector(".live");let P=null,id=null;
  pan.addEventListener("pointerdown",()=>{if(act!==i){act=i;box.querySelectorAll(".at-pan").forEach(x=>x.classList.toggle("on",+x.dataset.i===i))}},true);
  const loc=e=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  svg.addEventListener("pointerdown",e=>{if(e.pointerType==="pen")stylet=true;if(stylet&&e.pointerType==="touch")return;/* la paume ne dessine pas */
   if(outil==="texte"){const s=prompt("Mot (en capitales espacées)");if(s){D.tri[i].f.push(Object.assign({t:"texte",s:s.toUpperCase()},(([x,y])=>({x,y}))(loc(e))));pile.push(i);garderLocal();croquis(box)}return}
   e.preventDefault();svg.setPointerCapture(e.pointerId);id=e.pointerId;P=[loc(e)]});
  svg.addEventListener("pointermove",e=>{if(e.pointerId!==id||!P)return;(e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(c=>P.push(loc(c)));live.innerHTML=`<polyline points="${pts(P)}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`});
  const fin=e=>{if(e.pointerId!==id||!P)return;id=null;const f=lire(P,outil);P=null;live.innerHTML="";D.tri[i].f.push(f);pile.push(i);garderLocal();
croquis(box)};
  svg.addEventListener("pointerup",fin);svg.addEventListener("pointercancel",fin)})}
/* ---------- pages libres (moodboard) ---------- */
function reduire(f,max){return new Promise(ok=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.82));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(f)})}
function pages(box){box.innerHTML=`<p class="meta" style="margin:0 0 10px">Deux pages brutes : pose tes photos, glisse-les, agrandis-les par le rond jaune, ajoute un mot. Elles accompagnent l'esquisse sans toucher au gabarit.</p><div class="at-pages">${D.pages.map((p,n)=>`<div><div class="at-tools"><b style="margin-right:6px">Page ${n+1}</b><button class="chip" data-ph="${n}">Photos</button><button class="chip" data-tx="${n}">Texte</button><input type="file" accept="image/*" multiple hidden data-f="${n}"></div><div class="at-board" data-b="${n}"></div></div>`).join("")}</div>`;
 D.pages.forEach((p,n)=>{const bd=box.querySelector(`[data-b="${n}"]`),inp=box.querySelector(`[data-f="${n}"]`);
  const rendre=()=>{bd.innerHTML=p.it.map((it,k)=>`<div class="at-it${it.t==="txt"?" txt":""}" data-k="${k}" style="left:${it.x}%;top:${it.y}%;width:${it.w}%;${it.t==="img"?`height:${it.h}%`:""}">${it.t==="img"?`<img src="${it.src}" alt="">`:`<div contenteditable="plaintext-only">${E(it.s)}</div>`}<span class="x">×</span><span class="h"></span></div>`).join("");brancher()};
  const brancher=()=>bd.querySelectorAll(".at-it").forEach(d=>{const it=p.it[+d.dataset.k];
   d.querySelector(".x").onclick=ev=>{ev.stopPropagation();p.it.splice(+d.dataset.k,1);garderLocal();rendre()};
   const ce=d.querySelector("[contenteditable]");if(ce)ce.oninput=()=>{it.s=ce.textContent;garderLocal()};
   d.onpointerdown=ev=>{if(ev.target.classList.contains("x")||(ce&&document.activeElement===ce))return;bd.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel"));d.classList.add("sel");
    const R=bd.getBoundingClientRect(),taille=ev.target.classList.contains("h"),x0=ev.clientX,y0=ev.clientY,a={...it};d.setPointerCapture(ev.pointerId);ev.preventDefault();
    d.onpointermove=m=>{const dx=(m.clientX-x0)/R.width*100,dy=(m.clientY-y0)/R.height*100;if(taille){it.w=Math.max(6,a.w+dx);if(it.t==="img")it.h=Math.max(6,a.h+dy)}else{it.x=a.x+dx;it.y=a.y+dy}
     d.style.left=it.x+"%";d.style.top=it.y+"%";d.style.width=it.w+"%";if(it.t==="img")d.style.height=it.h+"%"};
    d.onpointerup=()=>{d.onpointermove=null;garderLocal()}}});
  box.querySelector(`[data-ph="${n}"]`).onclick=()=>inp.click();
  inp.onchange=async()=>{const L=[...inp.files];inp.value="";for(const[k,f]of L.entries()){const src=await reduire(f,1600);p.it.push({t:"img",src,x:4+(p.it.length%4)*24,y:6+Math.floor(p.it.length/4)%3*30,w:22,h:26})}garderLocal();rendre()};
  box.querySelector(`[data-tx="${n}"]`).onclick=()=>{p.it.push({t:"txt",s:"Un mot",x:6,y:80,w:40});garderLocal();rendre()};
  rendre()})}
/* ---------- montage : page seule ou directement dans les pages de l'esquisse (14/12) ---------- */
async function monter(el,vueInit,dansEsq){if(vueInit)vue=vueInit;
 el.innerHTML=`${css}<div class="at-wrap">${dansEsq?"":`<div class="ph"><div><h1>Atelier esquisse</h1><p class="sub"></p></div></div>`}<div id="at-pj"></div>
  <div class="at-top">${dansEsq?`<span class="meta at-sub"></span>`:`<div class="seg" role="group" aria-label="Vue"><button data-v="croquis">Croquis · triptyque</button><button data-v="pages">Pages libres</button></div>`}<span style="flex:1"></span><span class="at-etat"></span><button class="chip" id="at-br">Enregistrer le brouillon</button><button class="chip go" id="at-pu">Publier</button></div>
  <div id="at-body"></div>
  <p class="meta" style="margin-top:14px">Brouillon et publications : kDrive › Le Système/01_Outils/esquisse/_atelier. Une publication est datée et ne se modifie plus.</p></div>`;
 elEtat=el.querySelector(".at-etat");const body=el.querySelector("#at-body"),sub=el.querySelector(".sub,.at-sub");
 const montrer=k=>{vue=k;el.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===k)));(k==="pages"?pages:croquis)(body)};
 el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>montrer(b.dataset.v));
 el.querySelector("#at-br").onclick=brouillon;el.querySelector("#at-pu").onclick=publier;
 body.innerHTML=`<p class="meta">Chargement…</p>`;
 try{await need()}catch(_){body.innerHTML=`<p class="meta">Impossible de charger les gabarits.</p>`;return}
 window.BEGAgab.projetBarre(el.querySelector("#at-pj"),async x=>{X=x;charger();
  if(X){try{const r=await window.BEGAgab.kd({op:"lire",chemin:window.BEGAgab.enc("esquisse/_atelier/"+nomF()+"_brouillon.json")});if(r.ok){const j=await r.json();if(j&&j.tri&&(!D.maj||(j.maj&&j.maj>D.maj))){D=j;delete D.projet}}}catch(_){}}
  if(sub)sub.textContent=X?`${X.code} · ${X.titre}`:"Choisis un projet en haut : le brouillon se range à son nom.";act=0;etat();if(el.isConnected)montrer(vue)})}
window.BEGAatelier={monter:(el,v)=>monter(el,v,true)};
B.page("atelier",{charger:async el=>monter(el,null,false)});
})();
