/* Planification — portée de l'interface Airtable (planification.tsx, kDrive 52249).
   Qui travaille sur quoi, demi-journée par demi-journée, sur les deux mois qui viennent (62 jours).
   Lit l'Échéancier (étapes Engagé / À facturer) : Heures prévues, Part Héloïse (%), Étape · Début / Fin, Charge · blocs déplacés.
   Placement (règle du TSX) : l'étape qui finit le plus tôt passe d'abord, ses demi-journées de 4 h se suivent dès la
   première demi-journée libre ; un bloc placé à la main reste où il est. Poser un bloc chez l'autre = lui confier 4 h
   (la Part Héloïse bouge par pas de 5 %). Toutes les écritures passent par B.ecrire (annulables). */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={libelle:"fldrNinhECDGM0KHT",projet:"fldNGhqrruUTWZql9",dossier:"flduIC2BQskYPUH5n",phase:"fldu2O54lh2K2Orf1",statut:"fldOEtsAuyBwFTPdX",
 debut:"fldYwKp31C38VRtDX",fin:"fldHQLP0nTNqlW1U7",heures:"fldRBRu2sOzxBKgQ9",part:"fldCBsSVKGbSYbpyP",blocs:"fldTq2l9WE6aOp1Jo"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",photos:"fldBkgAi6Se1YqZ3l",arch:"fldmQtcCQmkKWqvzy",gest:"fldCjECgaoGG9zx9W"};
const HB=4,JOURS_VUS=62,RED="#C2410C";
// Une couleur par dossier (palette commune des pages BEGA) ; la personne se lit par la ligne : Benjamin (orange) en haut, Héloïse (bleu) en bas.
const PALETTE=["#5B7DB1","#6BA368","#C9734D","#8E6C9E","#3E9C9A","#C97B95","#7A8FA6","#8A9A5B","#9C8FC9","#5FA8C9","#6D9DC5","#6F8F87","#A0616A","#5E9C76","#9AA5C9","#D08C6B","#7B6FA8","#4C9FA8","#A3A85F","#C27FB0"];
const QUI={B:{nom:"Benjamin",c:"#C9784A",fond:"rgba(240,195,165,.16)",g:["#F0C3A5","#C9784A"]},H:{nom:"Héloïse",c:"#5E7F9A",fond:"rgba(201,214,230,.26)",g:["#C9D6E6","#5E7F9A"]}};

const jour=s=>new Date(s+"T12:00:00");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function ouvrables(debut,fin){const out=[];if(!debut||!fin||debut>fin)return out;const d=jour(debut),f=jour(fin);let g=0;
 while(d.getTime()<=f.getTime()&&g<800){const w=d.getDay();if(w!==0&&w!==6)out.push(iso(d));d.setDate(d.getDate()+1);g++}return out}
function lundi(s){const d=jour(s),w=d.getDay();d.setDate(d.getDate()-(w===0?6:w-1));return iso(d)}
const dateCourte=s=>jour(s).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric",month:"short"});
function lireDeplaces(b){if(!b)return{};try{const o=JSON.parse(b);return o&&typeof o==="object"?o:{}}catch(_){return{}}}
function nomDossier(dossier,code){const i=dossier.indexOf("_");const brut=i>=0?dossier.slice(i+1):dossier===code?"":dossier;
 return brut.toLowerCase().replace(/(^|[\s(\-'])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase()).trim()}
const str=v=>Array.isArray(v)?v.map(x=>x&&typeof x==="object"?(x.name||""):x).filter(x=>x!=null&&x!=="").join(", "):B.sel(v)||"";

const S={vue:"planning",nbSem:4,choisi:null,tire:null};
try{const o=JSON.parse(localStorage.getItem("bega_planif")||"{}");if(o.nbSem)S.nbSem=o.nbSem}catch(_){}
let EL=null,ET=[],PROJ={},TIP=null;

function css(){if(document.getElementById("css-planification"))return;const s=document.createElement("style");s.id="css-planification";s.textContent=`
#p-planification .pf-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 16px}
#p-planification .pf-bar .sp{flex:1}
#p-planification .seg button{min-height:36px}
#p-planification .seg button.alerte{color:${RED}}
#p-planification .kpi .vg span{display:grid;place-items:center;width:100%;height:100%;font-size:16px;color:var(--ink);font-weight:500}
#p-planification .pf-chart{padding:14px 16px 8px;margin-bottom:16px}
#p-planification .pf-chart h3{margin:0;font-size:14px;font-weight:600;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
#p-planification .pf-chart h3 span{font-weight:500;font-size:12.5px;color:var(--mut);display:inline-flex;align-items:center;gap:5px}
#p-planification .pf-chart svg{width:100%;height:auto;display:block;margin-top:6px;overflow:visible}
#p-planification .pf-chart .wk{cursor:default}
#p-planification .pf-chart .wk:hover .hl{opacity:1}
#p-planification .pf-late{display:flex;gap:12px;align-items:flex-start;background:linear-gradient(160deg,rgba(253,231,220,.92),rgba(255,255,255,.86));margin-bottom:16px}
#p-planification .pf-late b{color:${RED}}
#p-planification .pf-leg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 16px}
#p-planification .pf-lc{display:inline-flex;align-items:center;gap:7px;border-radius:999px;padding:3px 11px 3px 3px;font-size:13px;background:rgba(255,255,255,.8);box-shadow:var(--sh);transition:opacity .2s;min-height:34px}
#p-planification .pf-lc .vg{border-radius:50%!important}
#p-planification .pf-lc .h{font-variant-numeric:tabular-nums;font-size:12px}
#p-planification.pf-foc .pf-lc:not(.on),#p-planification.pf-foc .pf-blk:not(.on){opacity:.3}
#p-planification .pf-sel{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px;position:sticky;top:8px;z-index:12;box-shadow:var(--sh2)}
#p-planification .pf-sel .btn{min-height:42px}
#p-planification .pf-wk{margin-top:18px}
#p-planification .pf-wh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}
#p-planification .pf-wh h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}
#p-planification .pf-j{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-variant-numeric:tabular-nums}
#p-planification .pf-j i{position:relative;display:inline-block;width:64px;height:6px;border-radius:3px;background:rgba(21,22,19,.07);overflow:hidden}
#p-planification .pf-j i u{position:absolute;inset:0 auto 0 0;border-radius:3px}
#p-planification .pf-gc{padding:0;overflow:hidden}
#p-planification .pf-sc{overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
#p-planification .pf-g{display:grid;min-width:660px}
#p-planification .pf-hd{font-size:12px;text-align:center;padding:7px 2px 5px;border-left:1px solid var(--line);color:var(--mut);font-weight:500;background:rgba(250,250,247,.7)}
#p-planification .pf-hd.auj{color:var(--ink);font-weight:700;box-shadow:inset 0 -2px 0 var(--y)}
#p-planification .pf-hd small{display:flex;justify-content:space-around;font-size:9.5px;color:var(--faint);font-weight:400}
#p-planification .pf-who{position:sticky;left:0;z-index:3;display:flex;align-items:center;gap:8px;padding:6px 8px;font-size:13.5px;font-weight:600;border-top:1px solid var(--line);background:rgba(252,252,250,.97)}
#p-planification .pf-c{min-height:52px;padding:3px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--line);transition:background .15s}
#p-planification .pf-c.am{border-left:1px solid var(--line)}#p-planification .pf-c.pm{border-left:1px dashed rgba(21,22,19,.05)}
#p-planification .pf-c.cible{background:rgba(251,241,199,.65)!important;cursor:pointer}
#p-planification .pf-c.dessus{background:#FBE9A6!important;outline:2px dashed var(--y);outline-offset:-3px}
#p-planification .pf-c.sur{background:rgba(253,231,220,.7)!important}
#p-planification .pf-blk{border:0;text-align:left;width:100%;border-radius:8px;padding:4px 6px;min-height:40px;font:inherit;cursor:grab;transition:transform .15s,box-shadow .15s,opacity .2s;user-select:none;-webkit-user-select:none}
#p-planification .pf-blk:hover{transform:translateY(-1px);box-shadow:0 3px 10px rgba(20,22,18,.12)}
#p-planification .pf-blk b{display:block;font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
#p-planification .pf-blk small{display:block;font-size:10px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
#p-planification .pf-blk[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink)}
#p-planification .pf-blk.sur{box-shadow:0 0 0 1px ${RED}}
#p-planification .pf-blk.tire{opacity:.35}
#p-planification .pf-note{font-size:13px;color:var(--mut);margin-top:18px}
#p-planification .pf-h{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;padding:12px 16px;margin-bottom:8px}
#p-planification .pf-h .t{flex:1 1 260px;display:flex;gap:12px;align-items:center}
#p-planification .pf-h .t b{display:block;font-size:14.5px;line-height:1.3}
#p-planification .pf-h .t small{display:block;font-size:13px;color:var(--mut)}
#p-planification .pf-h .t small.al{color:${RED};font-weight:600}
#p-planification .pf-h label{font-size:13px;color:var(--mut)}
#p-planification .pf-h input[type=number]{width:84px;min-height:44px;border:1px solid var(--line);border-radius:11px;padding:8px 10px;background:#fff;font-size:16px}
#p-planification .pf-h input[type=number].vide{border-color:${RED}}
#p-planification .pf-h .pt{flex:0 1 280px;min-width:220px}
#p-planification .pf-h .pt .l{display:flex;justify-content:space-between;font-size:13px;font-variant-numeric:tabular-nums}
#p-planification .pf-h input[type=range]{width:100%;min-height:40px;accent-color:#5E7F9A}
.pf-tip{position:fixed;z-index:50;pointer-events:none;background:rgba(255,255,255,.95);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-radius:14px;box-shadow:var(--sh2);padding:9px 12px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s;max-width:260px}
.pf-tip.on{opacity:1}.pf-tip b{display:block;font-size:13.5px}
@media (max-width:640px){#p-planification .kpis{grid-template-columns:1fr 1fr;gap:9px}#p-planification .kpi{padding:10px 12px;gap:9px}#p-planification .kpi b{font-size:19px}#p-planification .kpi .vg{--s:30px!important}
 #p-planification .pf-who .nm{display:none}#p-planification .pf-g{--pf-who:46px!important}#p-planification .pf-who{padding:6px 4px;justify-content:center}}
`;document.head.appendChild(s)}

/* ---------- données ---------- */
async function lireTout(frais){const o={frais:frais?1:0};
 const [recs,projs]=await Promise.all([
  B.lire(TE,{filterByFormula:`OR({${F.statut}}='Engagé',{${F.statut}}='À facturer')`,"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o).catch(()=>[])]);
 PROJ={};projs.forEach(r=>{const f=r.fields,ph=f[P.photos];PROJ[r.id]={code:str(f[P.code]),arch:!!f[P.arch],
  photo:ph&&ph[0]?((ph[0].thumbnails&&(ph[0].thumbnails.large||ph[0].thumbnails.small)||{}).url||ph[0].url):""}});
 const out=[];
 recs.forEach(r=>{const f=r.fields,st=B.sel(f[F.statut]);if(st!=="Engagé"&&st!=="À facturer")return;
  const lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const pr=PROJ[pid]||{};
  if(pr.arch)return; // dossier archivé : plus compté (règle BEGA du 24 nov. 2026)
  const code=pr.code||"",dossier=str(f[F.dossier])||code,h=f[F.heures],p=f[F.part];
  out.push({id:r.id,pid,code,dossier,nom:nomDossier(dossier||"",code),libelle:String(f[F.libelle]||""),phase:B.sel(f[F.phase]),
   debut:String(f[F.debut]||"").slice(0,10),fin:String(f[F.fin]||"").slice(0,10),heures:typeof h==="number"?h:null,
   part:typeof p==="number"?Math.min(100,Math.max(0,p)):0,deplaces:lireDeplaces(String(f[F.blocs]||"")),
   raw:{heures:typeof h==="number"?h:null,part:typeof p==="number"?p:null,blocs:f[F.blocs]||null},photo:pr.photo||""})});
 out.sort((a,b)=>(a.fin||"9999").localeCompare(b.fin||"9999")||a.code.localeCompare(b.code));
 ET=out;
}

/* ---------- placement (identique au TSX) ---------- */
function calc(){
 const auj=iso(new Date()),dv=new Date();dv.setDate(dv.getDate()+JOURS_VUS);const finVue=iso(dv);
 const codes=[...new Set(ET.map(e=>e.code))].sort();const couleurs={};codes.forEach((c,i)=>couleurs[c]=PALETTE[i%PALETTE.length]);
 const occ={},blocs=[],enRetard=[],prepa=[];
 ET.forEach(e=>{if(!e.heures||!e.debut||!e.fin)return;if(e.fin<auj){enRetard.push(e);return}
  const depart=e.debut>auj?e.debut:auj,jours=ouvrables(depart,e.fin);if(!jours.length)return;
  const slots=[];jours.forEach(j=>{slots.push(j+"|AM");slots.push(j+"|PM")});
  const hH=e.heures*e.part/100;prepa.push({e,depart,slots,parts:[["B",e.heures-hH],["H",hH]]})});
 // 1) d'abord les blocs placés à la main
 prepa.forEach(({e,slots,parts})=>parts.forEach(([q,h])=>{const n=Math.ceil(h/HB-.001);for(let i=0;i<n;i++){const f=e.deplaces[q+i];if(f&&slots.indexOf(f)>=0)occ[q+f]=(occ[q+f]||0)+1}}));
 // 2) puis le reste, en suivant
 prepa.forEach(({e,depart,slots,parts})=>parts.forEach(([q,h])=>{const n=Math.ceil(h/HB-.001);let cur=0;
  for(let i=0;i<n;i++){const k=q+i;let slot="",dep=false;const force=e.deplaces[k];
   if(force&&slots.indexOf(force)>=0){slot=force;dep=true}
   else{let t=-1;for(let x=cur;x<slots.length;x++)if(!occ[q+slots[x]]){t=x;break}
    if(t<0){let best=slots.length-1;for(let x=0;x<slots.length;x++)if((occ[q+slots[x]]||0)<(occ[q+slots[best]]||0))best=x;t=best}else cur=t+1;
    slot=slots[t]||"";occ[q+slot]=(occ[q+slot]||0)+1}
   blocs.push({cle:e.id+"|"+k,recId:e.id,qui:q,index:i,code:e.code,nom:e.nom,phase:e.phase,debut:depart,fin:e.fin,slot,deplace:dep,couleur:couleurs[e.code]||"#8C8F86",photo:e.photo})}}));
 const parSlot={};blocs.forEach(b=>{(parSlot[b.qui+b.slot]=parSlot[b.qui+b.slot]||[]).push(b)});
 const joursVus=ouvrables(auj,finVue),m={},ordre=[];
 joursVus.forEach(j=>{const l=lundi(j);if(!m[l]){m[l]=[];ordre.push(l)}m[l].push(j)});
 const semaines=ordre.map(l=>{const jours=m[l],h={B:0,H:0};jours.forEach(j=>["AM","PM"].forEach(d=>{h.B+=(parSlot["B"+j+"|"+d]||[]).length*HB;h.H+=(parSlot["H"+j+"|"+d]||[]).length*HB}));return{lundi:l,jours,h,cap:jours.length*8}});
 return{auj,finVue,blocs,parSlot,enRetard,semaines,couleurs}}

/* ---------- dessin ---------- */
let K=null;
function draw(){css();const el=EL;K=calc();const{blocs,enRetard,semaines,auj}=K;
 const sansHeures=ET.filter(e=>e.heures===null).length;
 const vis=semaines.slice(0,S.nbSem),der=vis[vis.length-1],lim=der?der.jours[der.jours.length-1]:K.finVue;
 const hB=vis.reduce((t,s)=>t+s.h.B,0),hH=vis.reduce((t,s)=>t+s.h.H,0),cap=vis.reduce((t,s)=>t+s.cap,0);
 const kpi=(v,o,b,l)=>`<div class="kpi">${B.vig(v,o)}<div><b>${b}</b><span>${l}</span></div></div>`;
 let h=`<div class="ph"><div><h1>Planification</h1><div class="sub">Qui travaille sur quoi, demi-journée par demi-journée</div></div></div>
 <div class="kpis">${kpi("contact",{taille:38,degrade:QUI.B.g,texte:"B"},hB+" h",`Benjamin · ${cap?Math.round(hB/cap*100):0} % de ${cap} h`)}
 ${kpi("contact",{taille:38,degrade:QUI.H.g,texte:"H"},hH+" h",`Héloïse · ${cap?Math.round(hH/cap*100):0} % de ${cap} h`)}
 ${kpi("grille",{taille:38},new Set(blocs.filter(b=>b.slot.slice(0,10)<=lim).map(b=>b.code)).size,"dossiers sur la période")}
 ${sansHeures?kpi("alerte",{taille:38},sansHeures,"étape"+(sansHeures>1?"s":"")+" sans heures"):kpi("check",{taille:38},"0","étape sans heures")}
 ${enRetard.length?kpi("alerte",{taille:38},enRetard.length,"échéance"+(enRetard.length>1?"s":"")+" dépassée"+(enRetard.length>1?"s":"")):""}</div>
 <div class="pf-bar"><div class="seg" role="tablist" aria-label="Vue">${[["planning","Planning"],["heures","Heures par étape"+(sansHeures?" ("+sansHeures+" à renseigner)":"")]].map(([k,l])=>`<button data-vue="${k}" aria-pressed="${S.vue===k}" class="${k==="heures"&&sansHeures?"alerte":""}">${l}</button>`).join("")}</div>
 <span class="sp"></span>${S.vue==="planning"?`<div class="seg" role="group" aria-label="Semaines affichées">${[2,4,8].map(n=>`<button data-sem="${n}" aria-pressed="${S.nbSem===n}">${n} sem.</button>`).join("")}</div>`:""}</div>`;
 if(S.vue==="planning"){
  h+=chart(semaines);
  if(enRetard.length)h+=`<div class="card pf-late">${B.vig("alerte",{taille:36})}<div><b>Échéance dépassée, à replanifier dans « Planning projet »</b><div class="meta" style="color:var(--ink)">${enRetard.map(e=>B.esc((e.nom||e.code)+" ("+e.code+") "+e.phase)).join(", ")}</div><button class="chip" data-go="planning" style="margin-top:8px">Ouvrir le planning projet →</button></div></div>`;
  // dossiers visibles sur la période, avec leurs heures par personne
  const lg={};blocs.forEach(b=>{if(b.slot.slice(0,10)>lim)return;const x=lg[b.code]||(lg[b.code]={code:b.code,nom:b.nom,couleur:b.couleur,photo:b.photo,B:0,H:0});x[b.qui]+=HB});
  const leg=Object.values(lg).sort((a,b)=>b.B+b.H-(a.B+a.H));
  if(leg.length)h+=`<div class="pf-leg">${leg.map(d=>`<span class="pf-lc" data-code="${B.esc(d.code)}" title="${B.esc((d.nom||d.code)+" · Benjamin "+d.B+" h · Héloïse "+d.H+" h")}">${d.photo?B.vig("projet",{taille:28,img:d.photo}):`<span class="vg" style="--s:28px;background:${d.couleur}"></span>`}<span class="dot" style="background:${d.couleur}"></span><b style="font-weight:600">${B.esc(d.nom||d.code)}</b><span class="h">${d.B?`<span style="color:${QUI.B.c}">B ${d.B}</span>`:""}${d.B&&d.H?" · ":""}${d.H?`<span style="color:${QUI.H.c}">H ${d.H}</span>`:""}</span></span>`).join("")}</div>`;
  const bc=blocs.find(b=>b.cle===S.choisi);
  if(bc)h+=`<div class="card pf-sel"><div style="display:flex;gap:10px;align-items:center">${bc.photo?B.vig("projet",{taille:36,img:bc.photo}):`<span class="vg" style="--s:36px;background:${bc.couleur}"></span>`}<div style="font-size:14px"><b>${B.esc(bc.nom||bc.code)} · ${B.esc(bc.phase)} · ${QUI[bc.qui].nom}</b><div class="meta">Touche une demi-journée en jaune, entre le ${dateCourte(bc.debut)} et le ${dateCourte(bc.fin).replace(/\.$/,"")}. Chez l'autre = lui confier 4 h.</div></div></div>
  <div class="row" style="margin:0">${bc.deplace?`<button class="btn" data-auto>Remettre en automatique</button>`:""}<button class="btn" data-annul>Annuler</button></div></div>`;
  if(!blocs.length)h+=`<div class="card empty">Aucune étape engagée n'a à la fois des heures et des dates. Renseigne-les dans « Heures par étape » et dans « Planning projet ».</div>`;
  else vis.forEach(s=>{h+=semaine(s,auj)});
  h+=`<p class="pf-note">Un bloc = une demi-journée de ${HB} h, une couleur par dossier. Les étapes qui finissent le plus tôt sont placées d'abord, d'affilée. ● = placé à la main · fond rouge = deux blocs sur la même demi-journée · jauge = heures de la semaine sur 8 h par jour. Glisser un bloc (ou le toucher puis toucher une case jaune) = le déplacer entre ses dates.</p>`;
 }else h+=heures();
 el.innerHTML=h;bind();
}
// Graphique : heures prévues par semaine, Benjamin et Héloïse, contre la capacité (8 h/jour ouvrable).
function chart(sem){if(!sem.length)return"";
 const nar=window.innerWidth<640,W=nar?380:760,H=nar?170:150,pl=34,pb=24,pt=10,n=sem.length,cw=(W-pl)/n,max=Math.max(40,...sem.map(s=>Math.max(s.cap,s.h.B,s.h.H)))*1.08,y=v=>pt+(H-pt-pb)*(1-v/max);
 let g="";[0,20,40].concat(max>70?[60]:[]).forEach(v=>{if(v>max)return;g+=`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(21,22,19,.07)"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="10" fill="#A3A59E">${v} h</text>`});
 sem.forEach((s,i)=>{const x0=pl+i*cw,bw=Math.min(18,cw*.3),on=i<S.nbSem;
  const bar=(q,dx)=>{const v=s.h[q],c=v>s.cap?RED:QUI[q].c;return `<rect x="${x0+cw/2+dx}" y="${y(v)}" width="${bw}" height="${Math.max(0,y(0)-y(v))}" rx="4" fill="${c}" opacity="${on?1:.35}"/>`};
  g+=`<g class="wk" data-w="${i}"><rect class="hl" x="${x0+2}" y="${pt}" width="${cw-4}" height="${H-pt-pb}" rx="8" fill="rgba(21,22,19,.04)" opacity="0"/>
  <line x1="${x0+cw*.15}" x2="${x0+cw*.85}" y1="${y(s.cap)}" y2="${y(s.cap)}" stroke="#151613" stroke-width="1" stroke-dasharray="3 3" opacity=".35"/>
  ${bar("B",-bw-1)}${bar("H",1)}<text x="${x0+cw/2}" y="${H-7}" text-anchor="middle" font-size="10.5" fill="${on?"#151613":"#A3A59E"}">${jour(s.lundi).getDate()}${nar?"/"+(jour(s.lundi).getMonth()+1):" "+B.Ms[jour(s.lundi).getMonth()]}</text>
  <rect x="${x0}" y="0" width="${cw}" height="${H}" fill="transparent"/></g>`});
 return `<div class="card pf-chart"><h3>Charge par semaine <span><i class="dot" style="background:${QUI.B.c}"></i>Benjamin</span><span><i class="dot" style="background:${QUI.H.c}"></i>Héloïse</span><span><svg width="18" height="6"><line x1="0" x2="18" y1="3" y2="3" stroke="#151613" stroke-dasharray="3 3" opacity=".5"/></svg>capacité</span></h3>
 <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Heures prévues par semaine">${g}</svg></div>`}
function semaine(s,auj){
 const cols=`var(--pf-who,116px) repeat(${s.jours.length*2},minmax(0,1fr))`;
 const jg=(v,c)=>`<span class="pf-j"><i><u style="width:${Math.min(100,v/s.cap*100)}%;background:${v>s.cap?RED:c}"></u></i><b style="font-weight:600;color:${v>s.cap?RED:"inherit"}">${v} h</b></span>`;
 let h=`<section class="pf-wk"><div class="pf-wh"><h2>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</h2><div style="display:flex;gap:14px;flex-wrap:wrap"><span class="pf-j" style="color:${QUI.B.c}">Benjamin</span>${jg(s.h.B,QUI.B.c)}<span class="pf-j" style="color:${QUI.H.c}">Héloïse</span>${jg(s.h.H,QUI.H.c)}</div></div>
 <div class="card pf-gc"><div class="pf-sc"><div class="pf-g" style="grid-template-columns:${cols};min-width:${Math.min(660,80+s.jours.length*132)}px"><div class="pf-hd" style="border-left:0;position:sticky;left:0;z-index:3;background:rgba(250,250,247,.97)"></div>`;
 s.jours.forEach(j=>{h+=`<div class="pf-hd${j===auj?" auj":""}" style="grid-column:span 2">${jour(j).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"})}<small><span>matin</span><span>ap.-m.</span></small></div>`});
 ["B","H"].forEach(q=>{h+=`<div class="pf-who" style="background:linear-gradient(90deg,rgba(252,252,250,.98),rgba(252,252,250,.94))">${B.vig("contact",{taille:26,degrade:QUI[q].g,texte:q})}<span class="nm">${QUI[q].nom}</span></div>`;
  s.jours.forEach(j=>["AM","PM"].forEach(d=>{h+=cellule(j,d,q)}))});
 return h+`</div></div></div></section>`}
function cellule(j,demi,q){const slot=j+"|"+demi,liste=K.parSlot[q+slot]||[],sur=liste.length>1;
 return `<div class="pf-c ${demi==="AM"?"am":"pm"}${sur?" sur":""}" data-slot="${slot}" data-q="${q}" style="background:${QUI[q].fond}">${liste.map(b=>{
  const actif=S.choisi===b.cle||S.tire===b.cle;
  return `<button class="pf-blk${sur?" sur":""}" draggable="true" data-cle="${b.cle}" data-code="${B.esc(b.code)}" aria-pressed="${actif}" style="background:${b.couleur}24;box-shadow:inset 3px 0 0 ${b.couleur}${actif?",0 0 0 2px #151613":""}" title="${B.esc((b.nom||b.code)+" · "+b.code+" · "+b.phase+" · "+QUI[b.qui].nom+" · "+(demi==="AM"?"matin":"après-midi")+(b.deplace?" · placé à la main":"")+" · à faire entre le "+dateCourte(b.debut)+" et le "+dateCourte(b.fin))}"><b>${B.esc(b.nom||b.code)}${b.deplace?`<span aria-hidden="true" style="color:${b.couleur}"> ●</span>`:""}</b><small>${B.esc(b.phase||b.code)}</small></button>`}).join("")}</div>`}
function heures(){
 if(!ET.length)return`<div class="card empty">Aucune étape engagée dans l'Échéancier.</div>`;
 return ET.map(e=>{let al=null;if(e.heures===null)al="Heures à renseigner";else if(e.heures>0&&(!e.debut||!e.fin))al="Dates manquantes dans « Planning projet »";
  const titre=(e.nom?e.nom+" · "+e.code:e.dossier||e.code)+" · "+(e.phase||e.libelle);
  const sous=e.debut&&e.fin?"Du "+dateCourte(e.debut)+" au "+dateCourte(e.fin):e.libelle;
  return `<div class="card pf-h" data-rec="${e.id}"><div class="t">${e.photo?B.vig("projet",{taille:40,img:e.photo}):B.vig("projet",{taille:40,texte:(e.code||"").replace(/_.*/,"").slice(0,5)||"·"})}<div><b>${B.esc(titre)}</b><small class="${al?"al":""}">${B.esc(al||sous)}</small></div></div>
  <div style="display:flex;align-items:center;gap:8px"><label for="h-${e.id}">Heures</label><input id="h-${e.id}" type="number" min="0" step="1" inputmode="numeric" class="${e.heures===null?"vide":""}" value="${e.heures===null?"":e.heures}" data-h="${e.id}"></div>
  <div class="pt"><div class="l"><span style="color:${QUI.B.c}">Benjamin <b data-pb>${100-e.part}</b> %</span><span style="color:${QUI.H.c}">Héloïse <b data-ph>${e.part}</b> %</span></div>
  <input type="range" min="0" max="100" step="5" value="${e.part}" data-p="${e.id}" aria-label="Part Héloïse" style="background:none"></div></div>`}).join("")}

/* ---------- interactions ---------- */
function bind(){const el=EL;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{S.vue=b.dataset.vue;S.choisi=null;draw()});
 el.querySelectorAll("[data-sem]").forEach(b=>b.onclick=()=>{S.nbSem=+b.dataset.sem;try{localStorage.setItem("bega_planif",JSON.stringify({nbSem:S.nbSem}))}catch(_){}draw()});
 el.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>B.go(b.dataset.go));
 const an=el.querySelector("[data-annul]");if(an)an.onclick=()=>{S.choisi=null;draw()};
 const au=el.querySelector("[data-auto]");if(au)au.onclick=()=>{const b=K.blocs.find(x=>x.cle===S.choisi);if(b)deplacer(b,null)};
 // survol d'un dossier : les autres s'estompent
 const foc=code=>{el.classList.toggle("pf-foc",!!code);el.querySelectorAll("[data-code]").forEach(x=>x.classList.toggle("on",x.dataset.code===code))};
 el.querySelectorAll("[data-code]").forEach(x=>{x.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")foc(x.dataset.code)});x.addEventListener("pointerleave",()=>foc(null))});
 // graphique : infobulle par semaine
 el.querySelectorAll(".pf-chart .wk").forEach(g=>{const s=K.semaines[+g.dataset.w];
  g.addEventListener("mousemove",e=>tip(`<b>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</b><span style="color:${QUI.B.c}">Benjamin</span> ${s.h.B} h · <span style="color:${QUI.H.c}">Héloïse</span> ${s.h.H} h<br><span style="color:var(--mut)">capacité ${s.cap} h chacun (${s.jours.length} j ouvrables)</span>`,e));
  g.addEventListener("mouseleave",()=>tip(null));
  g.addEventListener("click",e=>tip(`<b>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</b>Benjamin ${s.h.B} h · Héloïse ${s.h.H} h · capacité ${s.cap} h`,e,true))});
 // blocs
 el.querySelectorAll(".pf-blk").forEach(x=>{const cle=x.dataset.cle;
  x.onclick=e=>{e.stopPropagation();S.choisi=S.choisi===cle?null:cle;draw();if(S.choisi){const c=EL.querySelector(".pf-sel");if(c)c.scrollIntoView({block:"nearest",behavior:"smooth"})}};
  x.addEventListener("dragstart",e=>{e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",cle)}catch(_){}S.tire=cle;S.choisi=null;x.classList.add("tire");marquer()});
  x.addEventListener("dragend",()=>{S.tire=null;x.classList.remove("tire");marquer()})});
 el.querySelectorAll(".pf-c").forEach(c=>{
  c.addEventListener("dragover",e=>{if(!c.classList.contains("cible"))return;e.preventDefault();c.classList.add("dessus")});
  c.addEventListener("dragleave",()=>c.classList.remove("dessus"));
  c.addEventListener("drop",e=>{e.preventDefault();c.classList.remove("dessus");if(c.classList.contains("cible"))poser(c.dataset.slot,c.dataset.q)});
  c.addEventListener("click",()=>{if(S.choisi&&c.classList.contains("cible"))poser(c.dataset.slot,c.dataset.q)})});
 marquer();
 // heures par étape
 el.querySelectorAll("[data-h]").forEach(inp=>inp.addEventListener("change",()=>{const e=ET.find(x=>x.id===inp.dataset.h);if(!e)return;
  const n=inp.value===""?null:Math.max(0,Math.round(Number(inp.value)));if(n!==null&&isNaN(n))return;if(n===e.heures)return;
  ecrire(e,{[F.heures]:n},{[F.heures]:e.raw.heures},"Heures · "+(e.nom||e.code)+" "+(e.phase||"")+" : "+(n===null?"vidé":n+" h"))}));
 el.querySelectorAll("[data-p]").forEach(inp=>{const card=inp.closest(".pf-h");
  inp.addEventListener("input",()=>{card.querySelector("[data-ph]").textContent=inp.value;card.querySelector("[data-pb]").textContent=100-inp.value});
  inp.addEventListener("change",()=>{const e=ET.find(x=>x.id===inp.dataset.p);if(!e)return;const v=+inp.value;if(v===e.part)return;
   ecrire(e,{[F.part]:v},{[F.part]:e.raw.part},"Part Héloïse · "+(e.nom||e.code)+" "+(e.phase||"")+" : "+v+" %")})});
}
// Les demi-journées où le bloc choisi (ou tiré) peut atterrir s'allument en jaune.
function marquer(){const b=K.blocs.find(x=>x.cle===(S.tire||S.choisi));
 EL.querySelectorAll(".pf-c").forEach(c=>{const j=c.dataset.slot.slice(0,10),q=c.dataset.q;
  c.classList.toggle("cible",!!b&&j>=b.debut&&j<=b.fin&&!(b.qui===q&&b.slot===c.dataset.slot))})}
function poser(slot,q){const b=K.blocs.find(x=>x.cle===(S.tire||S.choisi));if(!b)return;S.tire=null;deplacer(b,slot,q)}
function tip(html,e,tap){if(!TIP){TIP=document.createElement("div");TIP.className="pf-tip";document.body.appendChild(TIP)}
 if(!html){TIP.classList.remove("on");return}TIP.innerHTML=html;TIP.style.left=Math.min(e.clientX+14,window.innerWidth-270)+"px";TIP.style.top=(e.clientY+14)+"px";TIP.classList.add("on");
 if(tap){clearTimeout(TIP.t);TIP.t=setTimeout(()=>TIP.classList.remove("on"),2500)}}

// Déplacer un bloc : même personne = on note la demi-journée ; autre personne = la part Héloïse bouge d'un bloc (4 h) et le bloc atterrit là.
function deplacer(b,slot,versQui){const e=ET.find(x=>x.id===b.recId);if(!e)return;
 const suite=Object.assign({},e.deplaces),ch={},prev={[F.blocs]:e.raw.blocs};let label;
 const quand=slot?dateCourte(slot.slice(0,10))+(slot.endsWith("AM")?" matin":" après-midi"):"";
 if(versQui&&versQui!==b.qui&&slot&&e.heures){
  const hH=e.heures*e.part/100,nouveau=Math.min(e.heures,Math.max(0,hH+(versQui==="H"?HB:-HB)));
  const part=Math.round(nouveau/e.heures*100/5)*5;ch[F.part]=part;prev[F.part]=e.raw.part;
  const nH=Math.ceil(e.heures*part/100/HB-.001),nB=Math.ceil((e.heures-e.heures*part/100)/HB-.001);
  // les blocs placés à la main dont le numéro n'existe plus sont oubliés
  Object.keys(suite).forEach(k=>{const n=Number(k.slice(1));if((k[0]==="H"&&n>=nH)||(k[0]==="B"&&n>=nB))delete suite[k]});
  suite[versQui+((versQui==="H"?nH:nB)-1)]=slot;
  label=`4 h confiées à ${QUI[versQui].nom} · ${e.nom||e.code} ${e.phase} (${quand})`;
 }else{const k=b.qui+b.index;if(slot)suite[k]=slot;else delete suite[k];
  label=slot?`Bloc ${e.nom||e.code} ${e.phase} → ${quand}`:`Bloc ${e.nom||e.code} ${e.phase} remis en automatique`}
 ch[F.blocs]=Object.keys(suite).length?JSON.stringify(suite):"";
 S.choisi=null;ecrire(e,ch,prev,label)}
async function ecrire(e,champs,prev,label){
 // affichage tout de suite, enregistrement ensuite (annulable)
 if(F.blocs in champs)e.deplaces=lireDeplaces(champs[F.blocs]);if(F.part in champs)e.part=champs[F.part];if(F.heures in champs)e.heures=champs[F.heures];
 draw();
 try{await B.ecrire(TE,e.id,champs,{label,prev})}catch(_){B.toast("La modification n'a pas été enregistrée. Réessaie dans un instant.")}
 try{await lireTout(true)}catch(_){}draw()}

B.page("planification",{charger:async(el)=>{EL=el;css();
 if(!ET.length)el.innerHTML=`<div class="ph"><div><h1>Planification</h1><div class="sub">Qui travaille sur quoi, demi-journée par demi-journée</div></div></div><div class="kpis">${'<div class="kpi sk" style="height:66px"></div>'.repeat(4)}</div><div class="card sk" style="height:170px;margin-bottom:16px"></div><div class="card sk" style="height:260px"></div>`;
 await lireTout(true);S.choisi=null;S.tire=null;draw()}});
})();
