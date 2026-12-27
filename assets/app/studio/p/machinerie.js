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
 VD={films:de("Film fait"),formats:de("Format à sortir"),ailleurs:de("Ailleurs"),avis:tx("Vidéo · avis"),cont:tx("Vidéo · contenus"),futur:tx("Réacteur futur")}}
function vAvis(){const o={une:"",s:[]};let g=null;String(VD.avis&&VD.avis.fields[TXT.texte]||"").split("\n").forEach(l=>{l=l.trim();if(/^#\s/.test(l))o.une=l.slice(2);else if(/^##\s/.test(l)){g={t:l.slice(3),i:[]};o.s.push(g)}else if(/^-\s/.test(l)&&g){const s=l.slice(2),k=s.indexOf(" : ");g.i.push(k>0?[s.slice(0,k),s.slice(k+3)]:[s,""])}});return o}
const vMaj=t=>t?t[0].toUpperCase()+t.slice(1):t;
const vListe=g=>g?`<ul class="vd-l">${g.i.map(([k,d])=>`<li><b>${esc(k)}</b><span>${esc(vMaj(d))}</span></li>`).join("")}</ul>`:"";
function vFilm(r,max){const D=vDec(r),d=r[V.duree]||0,u=vImg(r),part=S.vraie&&d?Math.max(.14,d/max):1,n=S.vraie?Math.max(3,Math.round(16*part)):16,vd=r[V.verdict]||"";
 return `<button class="vd-r" data-v="${r.id}"><div class="vd-n"><b>${esc(r[V.nom])}</b><span>${[vD(d),r[V.type]].filter(Boolean).map(esc).join(" · ")}</span><span>${esc(r[V.statut]||"")}${r[V.vues]?" · "+Number(r[V.vues]).toLocaleString("fr-BE")+" vues":""}</span>${vd?`<em class="${vd==="On garde"?"g":vd==="On laisse"?"l":""}">${esc(vd)}</em>`:""}</div>
 <div style="width:${(part*100).toFixed(1)}%">${u?`<div class="vd-f">${Array.from({length:n},(_,i)=>vVig(u,n===16?i:Math.round(i*15/(n-1)))).join("")}</div>`:`<div class="vd-vide">${esc(r[V.fichier]||"Pas d'image")}</div>`}
 ${D.length?`<div class="vd-s">${D.map(x=>`<div class="vd-g" style="flex:${x.b-x.a} 1 0" title="${esc(x.a+"-"+x.b+" s · "+x.f+" · "+x.t)}"><i style="background:${FAM[x.f]||"#ccc"}"></i><span>${esc(x.f)}</span></div>`).join("")}</div>`:""}</div></button>`}
function vFormat(r){return `<div class="vd-r" style="cursor:default"><div class="vd-n"><b>${esc(r[V.nom])}</b><span>${[vD(r[V.duree]),r[V.type]].filter(Boolean).map(esc).join(" · ")}</span><span>${esc(r[V.rythme]||"")}</span></div>
 <div class="vd-o">${vDec(r).map(x=>`<div class="vd-c">${(x.ex&&vEx(x.ex))||'<span class="vd-i x">À tourner</span>'}<i style="background:${FAM[x.f]||"#ccc"}"></i><b>${esc(x.f)}</b><small>${r[V.duree]>=200?esc(vD(x.a)||"0")+" à "+esc(vD(x.b)):x.a+" à "+x.b+" s"}</small>${esc(x.t)}</div>`).join("")}</div></div>`}
function video(){if(!VD)return `<div class="sk" style="height:420px;border-radius:14px"></div>`;const A=vAvis(),g=k=>A.s.find(x=>x.t.toLowerCase().startsWith(k)),F=VD.films.filter(r=>S.v==="Tout"||r[V.verdict]===S.v),max=Math.max(...VD.films.map(r=>r[V.duree]||0));
 const vu=new Set();VD.films.concat(VD.formats).forEach(r=>vDec(r).forEach(x=>vu.add(x.f)));
 const leg=`<div class="vd-leg">${Object.keys(FAM).filter(k=>vu.has(k)).map(k=>`<span><i style="background:${FAM[k]}"></i>${k}</span>`).join("")}</div>`;
 const src=t=>{const m=t.match(/^Source\s*:\s*(\S+)/);return m?`<a href="${esc(m[1])}" target="_blank" rel="noopener">Source</a>`:`<p class="k">${esc(t)}</p>`};
 return `<div class="vd"><p class="vd-une">${esc(A.une)}</p>
 <nav class="vd-nav">${[["films","Nos films"],["autres","Les autres"],["ideal","L'idéal BEGA"],["recap","Le tableau"],["pro","Seul ou avec un pro"],["cont","Tous les contenus"]].map(([k,t])=>`<button data-vn="${k}">${t}</button>`).join("")}</nav>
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
function videoLier(el,re){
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
