/* Machinerie — comment tourne BEGA (17 déc. 2026, demandé par Benjamin : « c'est ça que je fais, c'est comme ça que j'ai structuré la chose »).
   Source unique : Airtable › Mode d'emploi, ligne Ordre = 21, colonne Gabarit (le JSON de la machinerie).
   Copie de secours hors Airtable : kDrive › Le Système › 01_Outils › _skills Claude › MACHINERIE BEGA (.json, .html, .pdf).
   Lecture seule : on ne modifie rien d'ici, Claude met la source à jour quand la machinerie change. */
(()=>{const B=window.BEGA;
const T="tblhaLiBHMIw8k60H",F={ordre:"fldZp8FaKeBPbmrIy",json:"fld3YeuOPnHlQfsP0"};
const esc=B.esc;
const SECTIONS=[["parcours","Parcours"],["registre","Ce qui tourne"],["rythme","Journée"],["donnees","Données"],["kdrive","kDrive"],["sauvegardes","Sauvegardes"],["code","Code et liens"],["chantier","À brancher"],["video","Vidéo"]];
const S={s:"parcours",f:"Tout",v:"Tout",vraie:0};
const KIND={auto:["Tourne tout seul","#E3B915"],gen:["Généré par Claude","#151613"],main:["Décision humaine","#8E8E93"],off:["Pas encore branché","#C7C7CC"]};

function css(){if(document.getElementById("css-mach"))return;const s=document.createElement("style");s.id="css-mach";s.textContent=`
.mach-sub{color:#8E8E93;font-size:14px;margin:4px 0 0}
.mach-chips{display:flex;gap:8px;overflow-x:auto;margin:0 0 20px;padding-bottom:2px;scrollbar-width:none}.mach-chips::-webkit-scrollbar{display:none}
.mach-chips .chip{flex:none;min-height:38px;padding:7px 14px}
.mach-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#6b6b70;margin:0 0 16px}
.mach-leg i,.mach-it i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:1px;flex:none}
.mach-it i.off{background:transparent!important;border:1px solid #C7C7CC}
.mach-col{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x proximity}
.mach-st{flex:0 0 250px;scroll-snap-align:start;border:1px solid rgba(21,22,19,.1);border-radius:14px;background:#fff;padding:14px}
.mach-st h3{margin:0;font-size:15px;font-weight:600}.mach-st small{color:#8E8E93;font-size:12px}
.mach-st ol{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px;counter-reset:n}
.mach-it{display:flex;gap:2px;font-size:13.5px;line-height:1.35}.mach-it b{font-weight:500}.mach-it span{display:block;color:#8E8E93;font-size:12px;margin-top:2px}
.mach-n{font-size:11px;color:#8E8E93;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
.mach-tr{margin-top:22px}.mach-tr h4,.mach-h{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#8E8E93;font-weight:500;margin:0 0 10px}
.mach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.mach-card{border:1px solid rgba(21,22,19,.1);border-radius:12px;background:#fff;padding:12px 14px;font-size:13.5px;line-height:1.4}
.mach-card b{display:block;font-weight:600;font-size:14px;margin-bottom:2px}.mach-card span{color:#6b6b70}
.mach-card.cle{border-color:#E3B915;box-shadow:inset 3px 0 0 #E3B915}
.mach-tb{border:1px solid rgba(21,22,19,.1);border-radius:12px;background:#fff;overflow:hidden}
.mach-r{display:grid;grid-template-columns:minmax(150px,1.1fr) 110px minmax(120px,.9fr) minmax(200px,2fr) minmax(120px,1fr);gap:12px;padding:11px 14px;border-top:1px solid rgba(21,22,19,.07);font-size:13.5px;align-items:start}
.mach-r:first-child{border-top:0}.mach-r.h{font-size:11.5px;color:#8E8E93;text-transform:uppercase;letter-spacing:.05em;padding-top:9px;padding-bottom:9px}
.mach-r .qui{font-size:12px;border-radius:999px;padding:2px 9px;background:rgba(21,22,19,.06);justify-self:start}
.mach-r.eteint{color:#8E8E93}.mach-r .nm{font-weight:500}.mach-r .nm em{font-style:normal;font-size:11px;color:#8E8E93;margin-left:6px;border:1px solid #C7C7CC;border-radius:999px;padding:0 6px}
@media(max-width:820px){.mach-r{grid-template-columns:1fr;gap:3px}.mach-r.h{display:none}.mach-r .qui{margin:2px 0}}
.mach-day{position:relative;border:1px solid rgba(21,22,19,.1);border-radius:14px;background:#fff;padding:18px 16px 14px}
.mach-axis{position:relative;height:20px;border-bottom:1px solid rgba(21,22,19,.15);margin-bottom:10px}
.mach-axis span{position:absolute;font-size:11px;color:#8E8E93;transform:translateX(-50%)}
.mach-row{position:relative;height:30px}
.mach-row .bar{position:absolute;top:8px;height:12px;border-radius:6px;background:#E3B915;min-width:8px}
.mach-row .bar.sv{background:#151613}
.mach-row .lb{position:absolute;top:5px;font-size:12.5px;white-space:nowrap}
@media(max-width:820px){.mach-row{height:auto;padding:16px 0 6px}.mach-row .bar{top:3px;height:8px}.mach-row .lb{position:static;white-space:normal;line-height:1.35}}
.mach-tree{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.mach-tree ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}
.mach-tree li{font-size:13px;line-height:1.4;padding-left:12px;border-left:1px solid rgba(21,22,19,.12)}.mach-tree li b{font-weight:500;display:block}.mach-tree li span{color:#6b6b70}
.mach-foot{margin-top:26px;font-size:12.5px;color:#8E8E93;line-height:1.5}
.mach-foot a{color:inherit}

.vd{max-width:1240px}.vd h2{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-weight:500;font-size:30px;line-height:1.15;margin:0 0 6px}
.vd-une{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-size:clamp(28px,4vw,42px);line-height:1.12;margin:6px 0 18px;max-width:20em}
.vd-nav{display:flex;flex-wrap:wrap;gap:4px 20px;margin:0 0 8px}.vd-nav button{border:0;font-size:15.5px;font-weight:500;padding:8px 0;min-height:40px;border-bottom:1.5px solid #E3B915;background:none}
.vd section{padding-top:44px;scroll-margin-top:12px}.vd-p{color:#6b6b70;font-size:15px;line-height:1.45;margin:0 0 16px;max-width:46em}
.vd-bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.vd-bar .chip{min-height:38px;padding:7px 14px}
.vd-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:#6b6b70;margin:0 0 6px}.vd-leg i{display:inline-block;width:18px;height:6px;border-radius:3px;margin-right:6px;vertical-align:2px}
.vd-r{border:0;display:grid;grid-template-columns:196px minmax(0,1fr);gap:22px;padding:18px 0;border-top:.5px solid rgba(29,29,31,.18);width:100%;text-align:left;align-items:start;background:none;cursor:pointer;color:inherit;font:inherit}
.vd-n b{display:block;font-size:16.5px;font-weight:600;line-height:1.25}.vd-n span{display:block;font-size:13.5px;color:#6b6b70;margin-top:3px;line-height:1.35}
.vd-n em{font-style:normal;font-size:13px;font-weight:600;display:inline-block;margin-top:8px;padding:3px 10px;border-radius:999px;border:1px solid rgba(29,29,31,.25)}.vd-n em.g{background:#E3B915;border-color:#E3B915}.vd-n em.l{color:#8E8E93;font-weight:500}
.vd-f{display:flex;gap:2px}.vd-i{flex:1 1 0;min-width:0;aspect-ratio:190/339;background-color:#F2F2F4;background-repeat:no-repeat;background-size:402.1% auto;border-radius:3px}
.vd-s{display:flex;gap:2px;margin-top:6px}.vd-g{min-width:0;font-size:12.5px;line-height:1.3;color:#3a3a3c}.vd-g i{display:block;height:6px;border-radius:3px;margin-bottom:5px}.vd-g span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vd-vide{font-size:14px;color:#6b6b70;padding:14px 0}
.vd-o{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.vd-c{flex:1 1 104px;min-width:96px;max-width:190px;font-size:13px;line-height:1.35}.vd-c .vd-i{border-radius:6px;display:block;width:100%}.vd-c .x{display:grid;place-items:center;color:#8E8E93;font-size:13px}
.vd-c i{display:block;height:6px;border-radius:3px;margin:7px 0 6px}.vd-c b{display:block;font-weight:600}.vd-c small{color:#6b6b70;font-size:12.5px;display:block}
.vd-t{width:100%;border-collapse:collapse;font-size:15px}.vd-t th{text-align:left;font-weight:500;color:#6b6b70;font-size:13.5px;padding:8px 14px 8px 0}.vd-t td{padding:14px 14px 14px 0;border-top:.5px solid rgba(29,29,31,.18);vertical-align:top;line-height:1.4}.vd-t td:first-child{font-weight:600;font-size:16.5px;white-space:nowrap}
.vd-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:26px 30px}.vd-3 h3{font-size:17px;margin:0 0 8px;font-weight:600}.vd-3 p{font-size:15px;line-height:1.45;margin:0 0 8px}.vd-3 p.k{padding-left:12px;border-left:2px solid #E3B915}.vd-3 a{font-size:13px;color:#6b6b70}
.vd-l{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:20px 34px}.vd-l b{display:block;font-size:16px;font-weight:600;margin-bottom:3px}.vd-l span{font-size:15px;line-height:1.45;color:#3a3a3c}
.vd-pl{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:14px 0}.vd-pl small{display:block;text-align:center;font-size:12px;color:#6b6b70;padding-top:3px}
.vd-d{list-style:none;padding:0;margin:0 0 14px}.vd-d li{display:grid;grid-template-columns:76px 104px 1fr;gap:10px;padding:8px 0;border-top:.5px solid rgba(29,29,31,.14);font-size:15px}.vd-d li span:first-child{color:#6b6b70}.vd-d i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px}
@media(max-width:760px){.vd-r{grid-template-columns:1fr;gap:12px}.vd-f .vd-i:nth-child(even){display:none}.vd-pl{grid-template-columns:repeat(4,1fr)}.vd-t,.vd-t tbody,.vd-t tr,.vd-t td{display:block}.vd-t thead{display:none}.vd-t tr{border-top:.5px solid rgba(29,29,31,.18);padding:14px 0}.vd-t td{border:0;padding:2px 0;overflow-wrap:anywhere}.vd-d li{grid-template-columns:64px 1fr}.vd-d li span:last-child{grid-column:2}.vd-n em{margin-top:6px}}
`;document.head.appendChild(s)}

const dot=k=>`<i class="${k==="off"?"off":""}" style="background:${(KIND[k]||KIND.gen)[1]}"></i>`;
const hh=h=>{const H=Math.floor(h),m=Math.round((h-H)*60);return H+" h"+(m?" "+String(m).padStart(2,"0"):"")};
const lien=u=>/^https?:/.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//,""))}</a>`:esc(u);

function parcours(D){
 const leg=`<div class="mach-leg">${(D.legende||[]).map(([k,t])=>`<span>${dot(k)}${esc(t)}</span>`).join("")}</div>`;
 const col=`<div class="mach-col">${(D.colonne||[]).map((c,i)=>`<section class="mach-st"><div class="mach-n">${String(i+1).padStart(2,"0")}</div><h3>${esc(c.n)}</h3><small>${esc(c.w||"")}</small>
  <ol>${(c.i||[]).map(([k,t,d])=>`<li class="mach-it">${dot(k)}<div><b>${esc(t)}</b>${d?`<span>${esc(d)}</span>`:""}</div></li>`).join("")}</ol></section>`).join("")}</div>`;
 const tr=`<div class="mach-tr"><h4>Tout au long du dossier</h4><div class="mach-grid">${(D.transversal||[]).map(([k,t,d])=>`<div class="mach-card mach-it">${dot(k)}<div><b>${esc(t)}</b><span>${esc(d)}</span></div></div>`).join("")}</div></div>`;
 const co=`<div class="mach-tr"><h4>Qui fait quoi</h4><div class="mach-grid">${(D.couches||[]).map(([n,r,d,c])=>`<div class="mach-card${c?" cle":""}"><b>${esc(n)}</b><span>${esc(r)} · ${esc(d)}</span></div>`).join("")}</div></div>`;
 return leg+col+tr+co}

function registre(D){
 const L=D.registre||[],qui=["Tout","Claude","Airtable","Make"];
 const f=S.f==="Tout"?L:L.filter(r=>String(r[1]).includes(S.f));
 const nb=q=>q==="Tout"?L.length:L.filter(r=>String(r[1]).includes(q)).length;
 return `<div class="mach-chips" data-f>${qui.map(q=>`<button class="chip" data-q="${q}" aria-pressed="${S.f===q}">${q} ${nb(q)}</button>`).join("")}</div>
 <div class="mach-tb"><div class="mach-r h"><div>Automatisme</div><div>Porté par</div><div>Quand</div><div>Ce qu'il fait</div><div>Écrit dans</div></div>
 ${f.map(([n,q,w,d,o,a])=>`<div class="mach-r${a?"":" eteint"}"><div class="nm">${esc(n)}${a?"":"<em>éteint</em>"}</div><div><span class="qui">${esc(q)}</span></div><div>${esc(w)}</div><div>${esc(d)}</div><div>${esc(o)}</div></div>`).join("")}</div>`}

function rythme(D){
 const L=(D.rythme||[]).slice().sort((a,b)=>a[1]-b[1]),x=h=>(h/24*100).toFixed(2)+"%";
 const ax=[0,3,6,9,12,15,18,21,24].map(h=>`<span style="left:${x(h)}">${h} h</span>`).join("");
 return `<div class="mach-day"><div class="mach-axis">${ax}</div>${L.map(([n,h,d,k])=>{const left=h/24*100,droite=left>62;
  return `<div class="mach-row"><div class="bar${k==="sv"?" sv":""}" style="left:${x(h)};width:${x(d)}"></div><div class="lb" style="${droite?`right:${(100-left+1).toFixed(2)}%`:`left:calc(${x(h+d)} + 8px)`}">${esc(hh(h))} · ${esc(n)}</div></div>`}).join("")}</div>
 <p class="mach-sub" style="margin-top:12px">Tout le reste se déclenche quand on touche une case ou qu'on parle à Claude : pas de passage toutes les heures.</p>`}

function donnees(D){return `<div class="mach-tree">${(D.donnees||[]).map(([g,L])=>`<div class="mach-card"><b>${esc(g)}</b><ul>${L.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join("")}</ul></div>`).join("")}</div>`}
function kdrive(D){return `<div class="mach-tree">${(D.kdrive||[]).map(([n,r,L])=>`<div class="mach-card"><b>${esc(n)}</b><span>${esc(r)}</span><ul>${L.map(([t,d])=>`<li><b>${esc(t)}</b>${d?`<span>${esc(d)}</span>`:""}</li>`).join("")}</ul></div>`).join("")}</div>`}
function paires(L,cle){return `<div class="mach-grid">${(L||[]).map(([t,d],i)=>`<div class="mach-card${cle&&i===0?" cle":""}"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>`}
function code(D){return paires(D.code)+`<div class="mach-tr"><h4>Liens</h4><div class="mach-grid">${(D.liens||[]).map(([t,u])=>`<div class="mach-card"><b>${esc(t)}</b><span>${lien(u)}</span></div>`).join("")}</div></div>`}
function chantier(D){return `<h4 class="mach-h">À brancher</h4>${paires(D.a_brancher)}<div class="mach-tr"><h4>Simplifications</h4>${paires(D.usine_a_gaz)}</div>`}

/* ---------- Vidéo (26 déc. 2026, demandé par Benjamin) : Airtable › Vidéos (films faits, formats à sortir, ailleurs) + Textes › « Vidéo · avis » et « Vidéo · contenus ».
   La planche d'images clés = 16 vignettes en 4 × 4 (764 × 1500 px, vignette 190 × 339, pas 191 × 375) : on y découpe chaque image, rien n'est recopié. ---------- */
const V={nom:"fldcZU35YFUAGilq5",nature:"fldLUuq3i3a8OYUr4",type:"fldiZxqQbYS8RPkc8",statut:"fldW2UMn8uvlnxixx",ordre:"fldacQuvtX2G5YSVO",duree:"fldGL9WzHpX9cwv9A",dec:"fldRve0FwILqmb4NK",img:"fld74lv0INgEXx9DU",plus:"fldfHi8eYeiE3JggQ",moins:"fldHmYK1a0pz4lsGA",verdict:"fldl6XUm0hV9jelCz",vues:"fldCdorvSzMlPLQiJ",role:"fldCmgnoUcH4bz92g",rythme:"fldOkGFOQ4H658Inq",qui:"fld9i2ZrsDvnFXFvz",fichier:"fldgV86wgy6HiMkYN"};
const TXT={nom:"fldNBCpvbWDpol1ko",texte:"fldmH61ugvCO0TdNo"};
const FAM={"Ouverture":"#E3B915","Titre":"#B9B9BE","Lieu":"#7FA37A","Voix":"#C9825B","Texte":"#8F8FA3","Schéma":"#6C97AE","Projet":"#A98D6B","Phrase forte":"#C79A12","Logo":"#3A3A3C"};
let VD=null;
const vD=d=>!d?"":d<90?d+" s":Math.floor(d/60)+" min"+(d%60?" "+String(d%60).padStart(2,"0"):"");
const vDec=r=>String(r[V.dec]||"").split("\n").map(l=>{const p=l.split("|").map(x=>x.trim()),m=(p[0]||"").match(/^(\d+)\s*-\s*(\d+)$/);return m&&p[1]?{a:+m[1],b:+m[2],f:p[1],t:p[2]||"",ex:p[3]||""}:null}).filter(Boolean);
const vImg=r=>{const a=(r[V.img]||[])[0];return a?a.url:""};
const vVig=(url,i,cl)=>{const c=i%4,l=Math.floor(i/4);return `<span class="vd-i${cl||""}" style="background-image:url('${esc(url)}');background-position:${(c*191/574*100).toFixed(2)}% ${(l*375/1161*100).toFixed(2)}%"></span>`};
const vEx=x=>{const m=x.match(/^(.*?)\s+(\d+)$/);if(!m)return "";const f=VD.films.find(r=>String(r[V.nom]).toLowerCase().startsWith(m[1].toLowerCase()));if(!f||!vImg(f))return "";return vVig(vImg(f),Math.max(0,Math.min(15,Math.floor(+m[2]/f[V.duree]*16))))};
const vPar=t=>String(t||"").split("\n").filter(Boolean);
async function videoCharger(){const [L,TX]=await Promise.all([B.lire("tblVJHDPAUomnmfqn",{},{frais:1}),B.lire(B.T.textes,{},{frais:1})]),R=L.map(r=>({id:r.id,...r.fields})).filter(r=>r[V.nom]).sort((a,b)=>(a[V.ordre]||99)-(b[V.ordre]||99)),de=n=>R.filter(r=>r[V.nature]===n),tx=n=>TX.find(x=>x.fields[TXT.nom]===n);
 VD={films:de("Film fait"),formats:de("Format à sortir"),ailleurs:de("Ailleurs"),avis:tx("Vidéo · avis"),cont:tx("Vidéo · contenus"),futur:tx("Réacteur futur")};const rr=tx("Vidéo · recette");RC=rLire(rr&&rr.fields[TXT.texte])}
function vAvis(){const o={une:"",s:[]};let g=null;String(VD.avis&&VD.avis.fields[TXT.texte]||"").split("\n").forEach(l=>{l=l.trim();if(/^#\s/.test(l))o.une=l.slice(2);else if(/^##\s/.test(l)){g={t:l.slice(3),i:[]};o.s.push(g)}else if(/^-\s/.test(l)&&g){const s=l.slice(2),k=s.indexOf(" : ");g.i.push(k>0?[s.slice(0,k),s.slice(k+3)]:[s,""])}});return o}
const vMaj=t=>t?t[0].toUpperCase()+t.slice(1):t;
const vListe=g=>g?`<ul class="vd-l">${g.i.map(([k,d])=>`<li><b>${esc(k)}</b><span>${esc(vMaj(d))}</span></li>`).join("")}</ul>`:"";
function vFilm(r,max){const D=vDec(r),d=r[V.duree]||0,u=vImg(r),part=S.vraie&&d?Math.max(.14,d/max):1,n=S.vraie?Math.max(3,Math.round(16*part)):16,vd=r[V.verdict]||"";
 return `<button class="vd-r" data-v="${r.id}"><div class="vd-n"><b>${esc(r[V.nom])}</b><span>${[vD(d),r[V.type]].filter(Boolean).map(esc).join(" · ")}</span><span>${esc(r[V.statut]||"")}${r[V.vues]?" · "+Number(r[V.vues]).toLocaleString("fr-BE")+" vues":""}</span>${vd?`<em class="${vd==="On garde"?"g":vd==="On laisse"?"l":""}">${esc(vd)}</em>`:""}</div>
 <div style="width:${(part*100).toFixed(1)}%">${u?`<div class="vd-f">${Array.from({length:n},(_,i)=>vVig(u,n===16?i:Math.round(i*15/(n-1)))).join("")}</div>`:`<div class="vd-vide">${esc(r[V.fichier]||"Pas d'image")}</div>`}
 ${D.length?`<div class="vd-s">${D.map(x=>`<div class="vd-g" style="flex:${x.b-x.a} 1 0" title="${esc(x.a+"-"+x.b+" s · "+x.f+" · "+x.t)}"><i style="background:${FAM[x.f]||"#ccc"}"></i><span>${esc(x.f)}</span></div>`).join("")}</div>`:""}</div></button>`}
function vFormat(r){return `<div class="vd-r" style="cursor:default"><div class="vd-n"><b>${esc(r[V.nom])}</b><span>${[vD(r[V.duree]),r[V.type]].filter(Boolean).map(esc).join(" · ")}</span><span>${esc(r[V.rythme]||"")}</span></div>
 <div class="vd-o">${vDec(r).map(x=>`<div class="vd-c">${(x.ex&&vEx(x.ex))||'<span class="vd-i x">À tourner</span>'}<i style="background:${FAM[x.f]||"#ccc"}"></i><b>${esc(x.f)}</b><small>${r[V.duree]>=200?esc(vD(x.a)||"0")+" à "+esc(vD(x.b)):x.a+" à "+x.b+" s"}</small>${esc(x.t)}</div>`).join("")}</div></div>`}
/* ---------- La recette (28 déc. 2026, demandé par Benjamin) : du croquis au film, en schéma. Source : Airtable › Textes › « Vidéo · recette ». ---------- */
let RC=null;const RS={i:0,m:"b",films:1,anim:3,autres:0,t:0};
const JL="#FFD400";
function rLire(t){const o={t:"",e:[],tips:[],f:[],c:{}};let g="";String(t||"").split("\n").forEach(l=>{l=l.trim();if(/^#\s/.test(l)){o.t=l.slice(2);return}if(/^##\s/.test(l)){g=l.slice(3).toLowerCase();return}if(!/^-\s/.test(l))return;const s=l.slice(2),p=s.split("|").map(x=>x.trim()),k=s.indexOf(" : ");
 if(g==="étapes"&&p.length>=8)o.e.push({t:p[0],qui:p[1],quoi:p[2],h:p[3],b:+p[4]||0,p:+p[5]||0,stop:p[6],tip:p[7]});
 else if(g==="gagner du temps"&&k>0)o.tips.push([s.slice(0,k),s.slice(k+3)]);
 else if(g==="forfaits"&&p.length>=5)o.f.push({n:p[0],m:+p[1],a:+p[2],c:+p[3],x:p[4]});
 else if(g==="calcul"&&k>0)o.c[s.slice(0,k)]=s.slice(k+3)});return o.e.length?o:null}
const rNb=n=>Math.round(n).toLocaleString("fr-BE"),rEu=c=>{const e=c*(+RC.c["euro par crédit"]||.0005);return e?e.toLocaleString("fr-BE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €":"0 €"};
const rArbre=(x,y,r)=>`<g class="ar"><path d="M${x} ${y}V${y-r*1.7}"/><circle cx="${x}" cy="${y-r*1.9}" r="${r}"/></g>`,rGens=(x,y)=>`<g><circle cx="${x}" cy="${y-9}" r="1.9"/><path d="M${x} ${y-7}v4.5l-1.6 2.5M${x} ${y-2.5}l1.6 2.5"/></g>`;
const rScene=()=>`<svg class="rc-svg" viewBox="0 0 340 215" role="img" aria-label="Le quai en coupe, qui se transforme à chaque étape">
 <rect class="ciel" width="340" height="215"/><path class="eau" d="M0 166H118L112 215H0Z"/><path class="sol" d="M118 166L140 158 158 146 182 134H340V215H112Z"/>
 <g class="tr"><path d="M0 166H118L140 158 158 146 182 134H340"/><path d="M286 134V74L308 56 330 74V134M296 86h8M296 104h8M314 86h8M314 104h8"/><path d="M0 118C30 104 46 92 66 86L70 66H82V58H92V66H104V86C130 96 150 112 182 118" class="fin"/></g>
 <g class="k k1"><path class="j" d="M112 170C128 150 150 152 164 140S205 126 272 130"/><g class="drone"><path d="M196 26h28M204 26v6h12v-6M192 23h10M218 23h10"/><path class="pt" d="M205 34L150 128M215 34L268 126"/></g></g>
 <g class="k k2"><path class="ap" d="M118 166L140 158 158 146 182 134 178 126 152 138 134 150 112 158Z"/><path class="ap" d="M182 134H276V127H182Z"/><path class="cote" d="M182 148H276M182 144v8M276 144v8"/><text x="229" y="162">4 m + terrasses</text></g>
 <g class="k k3">${rArbre(226,134,9)}${rArbre(198,134,13)}${rArbre(126,163,7)}<path class="bois" d="M146 128H184M156 129L166 141M170 129L166 141"/><path class="ros" d="M100 168v-10M105 168v-13M110 167v-9M95 168v-8"/></g>
 <g class="k k4"><g class="neige">${[[30,30],[62,52],[96,24],[132,48],[168,22],[238,44],[262,20],[300,34],[46,84],[118,78],[224,84],[258,70]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="1.8" style="animation-delay:${-i*.37}s"/>`).join("")}</g><g class="nuit"><circle cx="300" cy="95" r="4"/><circle cx="300" cy="80" r="3"/><circle cx="240" cy="122" r="3"/><circle cx="206" cy="122" r="3"/></g></g>
 <g class="k k5 tr gens"><g class="g1">${rGens(196,134)}</g><g class="g2">${rGens(262,134)}</g><g class="g3">${rGens(166,128)}</g></g>
 <g class="k k6"><path class="cadre" d="M0 0H92V215H0ZM212 0H340V215H212Z"/><rect class="cd" x="92" y="4" width="120" height="207" rx="4"/><text class="ti" x="102" y="28">Et si le rempart</text><text class="ti" x="102" y="41">devenait la rive ?</text><circle cx="201" cy="16" r="4" fill="${JL}"/><rect class="av" x="102" y="199" height="3" width="100" rx="1.5"/></g>
 <g class="k k7">${Array.from({length:23},(_,i)=>{const h=6+Math.abs(Math.sin(i*1.35))*20;return `<rect class="on" x="${102+i*4.35}" y="${180-h/2}" width="2.2" height="${h}" rx="1.1" style="animation-delay:${-i*.11}s"/>`}).join("")}</g>
 <g class="k k8"><rect class="tel" x="87" y="-3" width="130" height="221" rx="15"/><g class="coeur"><circle cx="201" cy="112" r="8"/><path d="M197.5 112l2.6 2.8 4.6-5.4"/></g></g></svg>`;
function rCss(){if(document.getElementById("css-rec"))return;const s=document.createElement("style");s.id="css-rec";s.textContent=`
.rc-top{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:14px 0 16px}.rc-seg{display:inline-flex;background:rgba(118,118,128,.12);border-radius:999px;padding:3px}.rc-seg button{border:0;background:none;border-radius:999px;min-height:36px;padding:6px 15px;font:inherit;font-size:14px;font-weight:500;color:inherit;cursor:pointer}.rc-seg button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)}
.rc-tot{margin-left:auto;font-size:14px;color:#6b6b70}.rc-tot b{font-size:22px;font-weight:600;color:#1D1D1F;margin-right:6px;font-variant-numeric:tabular-nums}
.rc-rail{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));position:relative;margin:0 0 18px}.rc-rail:before,.rc-rail:after{content:"";position:absolute;top:15px;left:6.25%;height:2px;background:rgba(29,29,31,.14);width:87.5%}.rc-rail:after{background:${JL};width:calc(87.5%*var(--p,0));transition:width .55s ease}
.rc-n{border:0;background:none;font:inherit;color:#6b6b70;cursor:pointer;padding:0 2px 6px;display:grid;justify-items:center;gap:7px;position:relative;z-index:1;text-align:center}.rc-n i{width:32px;height:32px;border-radius:50%;background:#fff;border:1.5px solid rgba(29,29,31,.22);display:grid;place-items:center;font-style:normal;font-size:13.5px;font-weight:600;transition:all .3s}.rc-n span{font-size:13px;line-height:1.25}.rc-n small{font-size:12px;color:#6b6b70;font-variant-numeric:tabular-nums}
.rc-n.fait i{background:${JL};border-color:${JL};color:#151613}.rc-n[aria-current=step]{color:#1D1D1F}.rc-n[aria-current=step] i{background:#151613;border-color:#151613;color:#fff}.rc-n[aria-current=step] span{font-weight:600}
.rc-pan{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:center;border:1px solid rgba(21,22,19,.1);border-radius:14px;background:#fff;padding:18px;overflow:hidden}
.rc-svg{width:100%;height:auto;display:block;border-radius:8px}.rc-svg .ciel{fill:#fff;transition:fill .8s}.rc-svg .eau,.rc-svg .sol{fill:#fff;transition:fill .8s}.rc-svg .tr path,.rc-svg .tr circle{fill:none;stroke:#151613;stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}.rc-svg .tr .fin{stroke-width:.7;opacity:.55}.rc-svg text{font:500 8px Poppins,system-ui,sans-serif;fill:#151613;text-anchor:middle}
.rc-svg .k{opacity:0;transition:opacity .6s}.rc-svg .j{fill:none;stroke:${JL};stroke-width:4;stroke-linecap:round;stroke-dasharray:240;stroke-dashoffset:240}.rc-svg .drone path{fill:none;stroke:#151613;stroke-width:1.2;stroke-linecap:round}.rc-svg .drone .pt{stroke-dasharray:2 4;opacity:.5}
.rc-svg .ap{fill:${JL};opacity:.75}.rc-svg .cote{stroke:#151613;stroke-width:.8;fill:none}.rc-svg .ar path{stroke:#5b5245;stroke-width:1.4}.rc-svg .ar circle{fill:#7D9270;transition:fill .8s}.rc-svg .bois{fill:none;stroke:#A9794B;stroke-width:2.4;stroke-linecap:round}.rc-svg .ros{stroke:#6A8060;stroke-width:1.2}
.rc-svg .neige circle{fill:#fff;stroke:#9FB0B4;stroke-width:.5}.rc-svg .nuit circle{fill:${JL}}.rc-svg .cadre{fill:rgba(244,244,242,.86)}.rc-svg .cd{fill:none;stroke:#151613;stroke-width:1}.rc-svg .ti{text-anchor:start;font-size:9.5px;font-weight:600}.rc-svg .av{fill:${JL}}.rc-svg .on{fill:#151613;transform-box:fill-box;transform-origin:center}.rc-svg .tel{fill:none;stroke:#151613;stroke-width:4}.rc-svg .coeur circle{fill:${JL}}.rc-svg .coeur path{fill:none;stroke:#151613;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.rc-svg[data-e="1"] .k1,.rc-svg[data-e="2"] .k2,.rc-svg[data-e="2"] .k1 .drone{opacity:1}.rc-svg[data-e="1"] .j{animation:rcj 1.6s ease forwards}
.rc-svg:is([data-e="3"],[data-e="4"],[data-e="5"],[data-e="6"],[data-e="7"],[data-e="8"]) .k3{opacity:1}.rc-svg:is([data-e="3"],[data-e="5"],[data-e="6"],[data-e="7"],[data-e="8"]) .eau{fill:#BFD5DC}.rc-svg:is([data-e="3"],[data-e="5"],[data-e="6"],[data-e="7"],[data-e="8"]) .sol{fill:#F0EDE4}
.rc-svg[data-e="4"] .k4{opacity:1}.rc-svg[data-e="4"] .ciel{animation:rcc 7s infinite}.rc-svg[data-e="4"] .eau{animation:rce 7s infinite}.rc-svg[data-e="4"] .sol{animation:rcs 7s infinite}.rc-svg[data-e="4"] .ar circle{animation:rca 7s infinite}.rc-svg[data-e="4"] .neige{animation:rch 7s infinite}.rc-svg[data-e="4"] .nuit{animation:rcn 7s infinite}.rc-svg[data-e="4"] .neige circle{animation:rcf 2.6s linear infinite}
.rc-svg:is([data-e="5"],[data-e="6"],[data-e="7"],[data-e="8"]) .k5{opacity:1}.rc-svg .g1{animation:rcg1 6s ease-in-out infinite alternate}.rc-svg .g2{animation:rcg2 7s ease-in-out infinite alternate}.rc-svg .g3{animation:rcg3 5s ease-in-out infinite alternate}
.rc-svg:is([data-e="6"],[data-e="7"],[data-e="8"]) .k6{opacity:1}.rc-svg[data-e="6"] .av{animation:rcv 4s linear infinite}.rc-svg[data-e="7"] .k7{opacity:1}.rc-svg[data-e="7"] .on{animation:rco 1s ease-in-out infinite alternate}.rc-svg[data-e="8"] .k8{opacity:1}.rc-svg[data-e="8"] .cadre{fill:#fff}
@keyframes rcj{to{stroke-dashoffset:0}}@keyframes rcc{0%,45%{fill:#EEF2F3}55%,95%{fill:#8C9DB0}}@keyframes rce{0%,45%{fill:#D5DFE2}55%,95%{fill:#54687C}}@keyframes rcs{0%,45%{fill:#fff}55%,95%{fill:#C9CBC6}}@keyframes rca{0%,45%{fill:#E6EAEA}55%,95%{fill:#4D6553}}@keyframes rch{0%,45%{opacity:1}55%,95%{opacity:0}}@keyframes rcn{0%,45%{opacity:0}55%,95%{opacity:1}}@keyframes rcf{from{transform:translateY(-14px)}to{transform:translateY(24px)}}@keyframes rcg1{to{transform:translateX(38px)}}@keyframes rcg2{to{transform:translateX(-40px)}}@keyframes rcg3{to{transform:translateX(12px)}}@keyframes rcv{from{width:0}to{width:100px}}@keyframes rco{from{transform:scaleY(.35)}}
.rc-d .q{display:inline-block;font-size:13px;font-weight:600;border-radius:999px;padding:3px 11px;background:rgba(21,22,19,.07)}.rc-d h3{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-weight:500;font-size:30px;line-height:1.1;margin:10px 0 8px}.rc-d p{font-size:15.5px;line-height:1.45;margin:0 0 12px}.rc-d .m{font-size:14px;color:#6b6b70;margin-bottom:12px}.rc-d .m b{color:#1D1D1F;font-weight:600}.rc-d .tip{padding-left:12px;border-left:3px solid ${JL}}.rc-d .st{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:600;margin:0}.rc-d .st:before{content:"";width:11px;height:11px;border:2px solid #151613;border-radius:3px;flex:none}
.rc-av{display:flex;gap:8px;margin-top:16px}.rc-av .chip{min-height:40px;padding:8px 15px}.rc-av .chip:disabled{opacity:.35}
.rc-calc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0 14px}.rc-calc>div{border:1px solid rgba(21,22,19,.1);border-radius:12px;background:#fff;padding:12px 14px;font-size:14px;color:#6b6b70}.rc-calc .st2{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px}.rc-calc .st2 b{color:#1D1D1F;font-size:19px;font-weight:600;text-align:center}.rc-calc .st2 button{width:40px;height:40px;border-radius:50%;border:0;background:rgba(118,118,128,.14);font-size:20px;line-height:1;cursor:pointer;color:inherit;flex:none}.rc-calc .st2 button:disabled{opacity:.35}
.rc-fo{display:grid;gap:0}.rc-fl{display:grid;grid-template-columns:150px minmax(0,1fr) 150px;gap:16px;align-items:center;padding:13px 0;border-top:.5px solid rgba(29,29,31,.18);font-size:15px}.rc-fl b{font-weight:600;display:block}.rc-fl small{font-size:13px;color:#6b6b70;display:block}.rc-fl .bar{height:12px;border-radius:6px;background:rgba(118,118,128,.14);position:relative;overflow:hidden}.rc-fl .bar i{position:absolute;inset:0 auto 0 0;background:#151613;border-radius:6px;transition:width .4s}.rc-fl.ok .bar i{background:${JL}}.rc-fl.ko{color:#8E8E93}.rc-fl .r{text-align:right}
.rc-say{font-size:16px;line-height:1.45;margin:0 0 10px;max-width:46em}
@media(max-width:760px){.rc-pan{grid-template-columns:1fr;gap:16px;padding:12px}.rc-rail{grid-template-columns:repeat(8,1fr)}.rc-n span,.rc-n small{display:none}.rc-n{min-height:44px}.rc-calc{grid-template-columns:1fr}.rc-fl{grid-template-columns:1fr auto}.rc-fl .bar{grid-column:1/-1;grid-row:2}.rc-tot{margin-left:0;width:100%}}
@media(prefers-reduced-motion:reduce){.rc-svg *{animation:none!important;transition:none!important}.rc-svg .j{stroke-dashoffset:0}}
`;document.head.appendChild(s)}
function rVue(){if(!RC)return "";rCss();const pr=(vAvis().s.find(x=>x.t.toLowerCase().startsWith("du croquis"))||{i:[]}).i,no=["Où on en est","Première amélioration","Le chantier"].map(k=>pr.find(x=>x[0].startsWith(k))).filter(Boolean);return `<section id="vd-recette" style="padding-top:20px"><h2>${esc(RC.t)}</h2>${no.length?`<p class="vd-p" style="margin:8px 0 0">${no.map(([k,d])=>`<b style="color:#1D1D1F;font-weight:600">${esc(k.replace(/\s*\(.*\)$/,""))} :</b> ${esc(d)}`).join("<br>")}</p>`:""}
 <div class="rc-top"><div class="rc-seg"><button data-rm="b">Bouillon</button><button data-rm="p">Le prochain</button></div><button class="chip" data-rj style="min-height:38px;padding:7px 15px"></button><div class="rc-tot"></div></div>
 <div class="rc-rail">${RC.e.map((x,i)=>`<button class="rc-n" data-ri="${i}" aria-label="Étape ${i+1}, ${esc(x.t)}"><i>${i+1}</i><span>${esc(x.t)}</span><small></small></button>`).join("")}</div>
 <div class="rc-pan">${rScene()}<div class="rc-d" aria-live="polite"></div></div>
 <h3 style="margin:34px 0 0;font-size:19px">Gagner du temps</h3><ul class="vd-l">${RC.tips.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(vMaj(b))}</span></li>`).join("")}</ul>
 <h3 style="margin:38px 0 0;font-size:19px">Quel forfait Magnific ?</h3><div class="rc-calc"></div><p class="rc-say"></p><div class="rc-fo"></div><p class="vd-p" style="font-size:13.5px;margin-top:12px">Relevé du ${esc(RC.c["relevé"]||"")}, en dollars. Le calcul compte autant d'essais d'images qu'à Bouillon.</p></section>`}
function rLier(el){const z=el.querySelector("#vd-recette");if(!z)return;const q=s=>z.querySelector(s),stop=()=>{clearInterval(RS.t);RS.t=0};stop();
 const etape=()=>{const x=RC.e[RS.i],k=RS.m,n=RC.e.length,tot=RC.e.reduce((a,e)=>a+e[k],0);
  z.querySelectorAll("[data-rm]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.rm===k));
  z.querySelectorAll(".rc-n").forEach((b,i)=>{b.classList.toggle("fait",i<RS.i);i===RS.i?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current");b.querySelector("small").textContent=rEu(RC.e[i][k])});
  q(".rc-rail").style.setProperty("--p",RS.i/(n-1));q(".rc-svg").dataset.e=RS.i+1;q(".rc-tot").innerHTML=`<b>${rEu(tot)}</b>${rNb(tot)} crédits Magnific`;q("[data-rj]").textContent=RS.t?"Pause":"Dérouler";
  q(".rc-d").innerHTML=`<span class="q">${esc(x.qui)}</span><h3>${esc(x.t)}</h3><p>${esc(x.quoi)}</p><div class="m">${k==="b"?`<b>${esc(x.h)}</b><br>`:""}${x[k]?`<b>${rEu(x[k])}</b> · ${rNb(x[k])} crédits`:"Rien à payer dans Magnific"}</div><p class="tip">${esc(x.tip)}</p>${x.stop?`<p class="st">Arrêt : ${esc(x.stop[0].toLowerCase()+x.stop.slice(1))}</p>`:""}<div class="rc-av"><button class="chip" data-rp ${RS.i?"":"disabled"}>Avant</button><button class="chip" data-rs ${RS.i<n-1?"":"disabled"}>Suivant</button></div>`;
  q("[data-rp]").onclick=()=>{stop();RS.i--;etape()};q("[data-rs]").onclick=()=>{stop();RS.i++;etape()}};
 z.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{RS.m=b.dataset.rm;etape()});z.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>{stop();RS.i=+b.dataset.ri;etape()});
 q("[data-rj]").onclick=()=>{if(RS.t){stop();etape();return}if(RS.i===RC.e.length-1)RS.i=0;RS.t=setInterval(()=>{if(!z.isConnected)return stop();if(RS.i>=RC.e.length-1)stop();else RS.i++;etape()},4500);etape()};
 const AU=[["Aucun",0],["Deux fois moins",.5],["Au rythme actuel",1]];
 const calc=()=>{const c=RC.c,A=+c.animation||0,un=RC.e.reduce((a,e)=>a+e.p,0)-3*A+RS.anim*A,an=12*(RS.films*un+AU[RS.autres][1]*(+c["autres par mois"]||0));
  const pas=(k,t,v,mi,ma)=>`<div>${t}<div class="st2"><button data-rk="${k}" data-d="-1" aria-label="Moins" ${RS[k]<=mi?"disabled":""}>−</button><b>${v}</b><button data-rk="${k}" data-d="1" aria-label="Plus" ${RS[k]>=ma?"disabled":""}>+</button></div></div>`;
  q(".rc-calc").innerHTML=pas("films","Films par mois",RS.films,0,4)+pas("anim","Plans animés par film",RS.anim,0,6)+pas("autres","Rendus et autres images",AU[RS.autres][0],0,2);
  const juste=RC.f.find(f=>f.c<an&&f.c>=an*.9),ok=juste||RC.f.find(f=>f.c>=an);
  q(".rc-say").innerHTML=`<b>${rEu(un)} par film</b>, et ${rNb(an)} crédits sur l'année. ${juste?`Le forfait <b>${esc(ok.n)}</b> suffit presque : il manque ${rNb(an-ok.c)} crédits, à acheter en recharge ou à économiser.`:ok?`Le forfait <b>${esc(ok.n)}</b> suffit.`:"Aucun forfait ne suffit : il faut acheter des recharges."}`;
  q(".rc-fo").innerHTML=RC.f.map(f=>{const p=Math.min(100,an/f.c*100);return `<div class="rc-fl ${f===ok?"ok":f.c<an?"ko":""}"><div><b>${esc(f.n)}</b><small>${esc(f.x)}</small></div><div class="bar"><i style="width:${p.toFixed(1)}%"></i></div><div class="r"><b>${rNb(f.a)} $ par an</b><small>${rNb(f.c)} crédits · ou ${f.m} $ par mois</small></div></div>`}).join("");
  z.querySelectorAll("[data-rk]").forEach(b=>b.onclick=()=>{RS[b.dataset.rk]+=+b.dataset.d;const s=`[data-rk="${b.dataset.rk}"][data-d="${b.dataset.d}"]`;calc();const nb=q(s);if(nb&&!nb.disabled)nb.focus()})};
 etape();calc()}

function video(){if(!VD)return `<div class="sk" style="height:420px;border-radius:14px"></div>`;const A=vAvis(),g=k=>A.s.find(x=>x.t.toLowerCase().startsWith(k)),F=VD.films.filter(r=>S.v==="Tout"||r[V.verdict]===S.v),max=Math.max(...VD.films.map(r=>r[V.duree]||0));
 const vu=new Set();VD.films.concat(VD.formats).forEach(r=>vDec(r).forEach(x=>vu.add(x.f)));
 const leg=`<div class="vd-leg">${Object.keys(FAM).filter(k=>vu.has(k)).map(k=>`<span><i style="background:${FAM[k]}"></i>${k}</span>`).join("")}</div>`;
 const src=t=>{const m=t.match(/^Source\s*:\s*(\S+)/);return m?`<a href="${esc(m[1])}" target="_blank" rel="noopener">Source</a>`:`<p class="k">${esc(t)}</p>`};
 return `<div class="vd"><p class="vd-une">${esc(A.une)}</p>
 <nav class="vd-nav">${[...(RC?[["recette","La recette"]]:[]),["films","Nos films"],["autres","Les autres"],["ideal","L'idéal BEGA"],["recap","Le tableau"],["pro","Seul ou avec un pro"],["cont","Tous les contenus"]].map(([k,t])=>`<button data-vn="${k}">${t}</button>`).join("")}</nav>
 ${rVue()}
 <section id="vd-films"><h2>Nos films, l'un sous l'autre</h2>${vListe(g("ce que les films"))}
  <div class="vd-bar" style="margin-top:26px">${["Tout","On garde","On retravaille","On laisse"].map(q=>`<button class="chip" data-vf="${q}" aria-pressed="${S.v===q}">${q} ${q==="Tout"?VD.films.length:VD.films.filter(r=>r[V.verdict]===q).length}</button>`).join("")}<button class="chip" data-vr aria-pressed="${!!S.vraie}">À la vraie durée</button></div>${leg}${F.map(r=>vFilm(r,max)).join("")}</section>
 <section id="vd-autres"><h2>Ce que font les autres</h2><div class="vd-3" style="margin-top:14px">${VD.ailleurs.map(r=>`<div><h3>${esc(r[V.nom])}</h3>${vPar(r[V.plus]).map(t=>`<p>${esc(t)}</p>`).join("")}${vPar(r[V.moins]).map(t=>`<p style="color:#6b6b70">${esc(t)}</p>`).join("")}${vPar(r[V.role]).map(src).join("")}</div>`).join("")}</div></section>
 <section id="vd-ideal"><h2>L'idéal BEGA</h2><p class="vd-p">Les images viennent de nos films, pour donner l'idée. Tous s'ouvrent et se ferment de la même façon.</p>${leg}${VD.formats.map(vFormat).join("")}
  ${g("la trame")?`<h3 style="margin:30px 0 0;font-size:19px">${esc(g("la trame").t)}</h3>${vListe(g("la trame"))}`:""}</section>
 <section id="vd-recap"><h2>Les vidéos à sortir</h2><table class="vd-t"><thead><tr><th>Format</th><th>Durée</th><th>À quoi ça sert</th><th>Rythme</th><th>Qui filme</th></tr></thead><tbody>${VD.formats.map(r=>`<tr><td>${esc(r[V.nom])}</td><td style="white-space:nowrap">${esc(vD(r[V.duree]))}</td><td>${vPar(r[V.role]).map(esc).join("<br>")}</td><td>${esc(r[V.rythme]||"")}</td><td>${r[V.qui]==="Claude"?"Claude la monte, à partir de tes plans":esc(r[V.qui]||"")}</td></tr>`).join("")}</tbody></table>
  ${g("les quatre prochains")?`<h3 style="margin:34px 0 0;font-size:19px">${esc(g("les quatre prochains").t)}</h3>${vListe(g("les quatre prochains"))}`:""}</section>
 <section id="vd-pro"><h2>Seul ou avec un pro ?</h2>${vListe(g("seul"))}${g("le matériel")?`<h3 style="margin:34px 0 0;font-size:19px">${esc(g("le matériel").t)}</h3>${vListe(g("le matériel"))}`:""}</section>
 <section id="vd-cont"></section></div>`}
function vFiche(id){const r=VD.films.find(x=>x.id===id);if(!r)return;const u=vImg(r),d=r[V.duree]||0;
 B.sheet(`<div class="meta">${[r[V.type],vD(d),r[V.statut],r[V.vues]?Number(r[V.vues]).toLocaleString("fr-BE")+" vues":""].filter(Boolean).map(esc).join(" · ")}</div><h2>${esc(r[V.nom])}</h2>
 ${u?`<div class="vd-pl">${Array.from({length:16},(_,i)=>`<div style="display:flex;flex-direction:column">${vVig(u,i)}<small>${Math.round((i+.5)*d/16)} s</small></div>`).join("")}</div>`:""}
 <ul class="vd-d">${vDec(r).map(x=>`<li><span>${x.a} à ${x.b} s</span><span><i style="background:${FAM[x.f]||"#ccc"}"></i>${esc(x.f)}</span><span>${esc(x.t)}</span></li>`).join("")}</ul>
 <h3>Ce qui tient</h3>${vPar(r[V.plus]).map(t=>`<p>${esc(t)}</p>`).join("")}<h3>Ce qui coince</h3>${vPar(r[V.moins]).map(t=>`<p>${esc(t)}</p>`).join("")}
 ${r[V.fichier]?`<p class="meta" style="margin-top:14px;overflow-wrap:anywhere">${esc(r[V.fichier])}</p>`:""}`)}
function videoLier(el,re){rLier(el);
 el.querySelectorAll("[data-vn]").forEach(b=>b.onclick=()=>el.querySelector("#vd-"+b.dataset.vn).scrollIntoView({behavior:"smooth"}));
 el.querySelectorAll("[data-vf]").forEach(b=>b.onclick=()=>{S.v=b.dataset.vf;re()});const v=el.querySelector("[data-vr]");if(v)v.onclick=()=>{S.vraie=!S.vraie;re()};
 el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>vFiche(b.dataset.v));
 const z=el.querySelector("#vd-cont");if(z&&VD&&B.contenus)B.contenus(z,VD.futur,VD.cont,async()=>{await videoCharger();re()})}

B.page("machinerie",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>Machinerie</h1></div><div class="sk" style="height:420px;border-radius:14px"></div>`;
 const recs=await B.lire(T,{filterByFormula:"{Ordre}=21","fields[]":[F.ordre,F.json]},{frais:1});
 let D=null;try{D=JSON.parse((recs[0]&&recs[0].fields[F.json])||"")}catch(_){}
 if(!D){el.innerHTML=`<div class="ph"><h1>Machinerie</h1></div><p class="mach-sub">La source n'est pas lisible (Mode d'emploi, ligne 21). La copie de secours est dans kDrive › Le Système › 01_Outils › _skills Claude › MACHINERIE BEGA.</p>`;return}
 const R={parcours,registre,rythme,donnees,kdrive,sauvegardes:D=>paires(D.sauvegardes,1),code,chantier,video};
 if(S.s==="video"||B.machVideo){B.machVideo=0;S.s="video";await videoCharger()}
 const o=D.ou_la_retrouver||{};
 function dessiner(){
  el.innerHTML=`<div class="ph"><div><h1>Machinerie</h1><p class="mach-sub">Comment tourne BEGA · état au ${esc(D.etat_au||"")}</p></div></div>
  <div class="mach-chips" data-s>${SECTIONS.map(([k,t])=>`<button class="chip" data-k="${k}" aria-pressed="${S.s===k}">${t}</button>`).join("")}</div>
  <div class="mach-body">${R[S.s](D)}</div>
  <div class="mach-foot">Si l'app ou Claude tombe : ${esc(o.kdrive||"kDrive › Le Système › 01_Outils › _skills Claude")} · page ${lien(o.page||"")}.<br>${S.s==="video"?"La vidéo se range dans Airtable : la table Vidéos, une ligne par film.":"Lecture seule. Pour changer quelque chose, dis-le à Claude : il met la source à jour (Mode d'emploi, ligne 21) et la copie kDrive."}</div>`;
  el.querySelectorAll("[data-s] .chip").forEach(b=>b.onclick=()=>{S.s=b.dataset.k;dessiner();const c=el.querySelector("[data-s] [aria-pressed=true]");if(c)c.scrollIntoView({inline:"center",block:"nearest"})});
  if(S.s==="video"){if(!VD){videoCharger().then(()=>{if(S.s==="video")dessiner()}).catch(()=>{el.querySelector(".mach-body").innerHTML='<p class="mach-sub">Pas pu charger les vidéos. Réessaie dans un instant.</p>'});return}const y=()=>{const h=scrollY;dessiner();scrollTo(0,h)};videoLier(el,y)}
  el.querySelectorAll("[data-f] .chip").forEach(b=>b.onclick=()=>{S.f=b.dataset.q;dessiner()});
 }
 B.ouvrirVideo=()=>{S.s="video";dessiner();B.go("machinerie")};
 dessiner();
}});
})();
