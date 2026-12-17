/* Machinerie — comment tourne BEGA (17 déc. 2026, demandé par Benjamin : « c'est ça que je fais, c'est comme ça que j'ai structuré la chose »).
   Source unique : Airtable › Mode d'emploi, ligne Ordre = 21, colonne Gabarit (le JSON de la machinerie).
   Copie de secours hors Airtable : kDrive › Le Système › 01_Outils › _skills Claude › MACHINERIE BEGA (.json, .html, .pdf).
   Lecture seule : on ne modifie rien d'ici, Claude met la source à jour quand la machinerie change. */
(()=>{const B=window.BEGA;
const T="tblhaLiBHMIw8k60H",F={ordre:"fldZp8FaKeBPbmrIy",json:"fld3YeuOPnHlQfsP0"};
const esc=B.esc;
const SECTIONS=[["parcours","Parcours"],["registre","Ce qui tourne"],["rythme","Journée"],["donnees","Données"],["kdrive","kDrive"],["sauvegardes","Sauvegardes"],["code","Code et liens"],["chantier","À brancher"]];
const S={s:"parcours",f:"Tout"};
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
.mach-tree{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.mach-tree ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}
.mach-tree li{font-size:13px;line-height:1.4;padding-left:12px;border-left:1px solid rgba(21,22,19,.12)}.mach-tree li b{font-weight:500;display:block}.mach-tree li span{color:#6b6b70}
.mach-foot{margin-top:26px;font-size:12.5px;color:#8E8E93;line-height:1.5}
.mach-foot a{color:inherit}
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

B.page("machinerie",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>Machinerie</h1></div><div class="sk" style="height:420px;border-radius:14px"></div>`;
 const recs=await B.lire(T,{filterByFormula:"{Ordre}=21","fields[]":[F.ordre,F.json]},{frais:1});
 let D=null;try{D=JSON.parse((recs[0]&&recs[0].fields[F.json])||"")}catch(_){}
 if(!D){el.innerHTML=`<div class="ph"><h1>Machinerie</h1></div><p class="mach-sub">La source n'est pas lisible (Mode d'emploi, ligne 21). La copie de secours est dans kDrive › Le Système › 01_Outils › _skills Claude › MACHINERIE BEGA.</p>`;return}
 const R={parcours,registre,rythme,donnees,kdrive,sauvegardes:D=>paires(D.sauvegardes,1),code,chantier};
 const o=D.ou_la_retrouver||{};
 function dessiner(){
  el.innerHTML=`<div class="ph"><div><h1>Machinerie</h1><p class="mach-sub">Comment tourne BEGA · état au ${esc(D.etat_au||"")}</p></div></div>
  <div class="mach-chips" data-s>${SECTIONS.map(([k,t])=>`<button class="chip" data-k="${k}" aria-pressed="${S.s===k}">${t}</button>`).join("")}</div>
  <div class="mach-body">${R[S.s](D)}</div>
  <div class="mach-foot">Si l'app ou Claude tombe : ${esc(o.kdrive||"kDrive › Le Système › 01_Outils › _skills Claude")} · page ${lien(o.page||"")}.<br>Lecture seule. Pour changer quelque chose, dis-le à Claude : il met la source à jour (Mode d'emploi, ligne 21) et la copie kDrive.</div>`;
  el.querySelectorAll("[data-s] .chip").forEach(b=>b.onclick=()=>{S.s=b.dataset.k;dessiner();const c=el.querySelector("[data-s] [aria-pressed=true]");if(c)c.scrollIntoView({inline:"center",block:"nearest"})});
  el.querySelectorAll("[data-f] .chip").forEach(b=>b.onclick=()=>{S.f=b.dataset.q;dessiner()});
 }
 dessiner();
}});
})();
