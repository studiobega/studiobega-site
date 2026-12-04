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
const KC=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",benjamin:"#C9784A",heloise:"#5E7F9A",alerte:"#C2410C",neutre:"#C8CBC2",tva:"#8E6FA6"},B.COUL||{});
const HB=4,JOURS_VUS=150,RED=KC.alerte;
// Les blocs prennent la couleur de la personne (palette commune B.COUL) ; le nom du dossier est écrit en clair dans chaque bloc.
const PH_COURT={"Permis d'urbanisme":"Permis","Dossier d'exécution":"Exécution","Suivi de chantier":"Chantier"};
const QUI={B:{nom:"Benjamin",c:KC.benjamin},H:{nom:"Héloïse",c:KC.heloise}};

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

const S={vue:"planning",nbSem:4,dec:0,choisi:null,tire:null};
try{const o=JSON.parse(localStorage.getItem("bega_planif")||"{}");if(o.nbSem)S.nbSem=o.nbSem}catch(_){}
let EL=null,ET=[],PROJ={},TIP=null;

function css(){if(document.getElementById("css-planification"))return;const s=document.createElement("style");s.id="css-planification";s.textContent=`
#p-planification .card{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:none}
#p-planification .ph{align-items:center}
#p-planification .pf-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#p-planification .seg button{min-height:36px}
#p-planification .seg button.alerte{color:${RED}}
#p-planification .pf-chart{padding:14px 16px 8px;margin-top:26px}
#p-planification .pf-chart h3{margin:0;font-size:14px;font-weight:600;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
#p-planification .pf-chart h3 span{font-weight:500;font-size:12.5px;color:var(--mut);display:inline-flex;align-items:center;gap:5px}
#p-planification .pf-chart svg{width:100%;height:auto;display:block;margin-top:6px;overflow:visible}
#p-planification .pf-chart .wk{cursor:default}
#p-planification .pf-chart .wk:hover .hl{opacity:1}
#p-planification .pf-late{margin-top:18px;font-size:13.5px;color:var(--ink)}
#p-planification .pf-late b{color:${RED};font-weight:600}
#p-planification .pf-lk{border:0;background:none;padding:0;font:inherit;color:var(--mut);text-decoration:underline;cursor:pointer}
#p-planification.pf-foc .pf-blk:not(.on){opacity:.3}
#p-planification .pf-sel{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px;position:sticky;top:8px;z-index:12}
#p-planification .pf-sel .btn{min-height:42px;box-shadow:none;border:1px solid rgba(21,22,19,.12)}
#p-planification .pf-wk{margin-top:22px}#p-planification .pf-wk.first{margin-top:0}
#p-planification .pf-wh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}
#p-planification .pf-wh h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}
#p-planification .pf-j{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-variant-numeric:tabular-nums}
#p-planification .pf-j i{position:relative;display:inline-block;width:64px;height:6px;border-radius:3px;background:rgba(21,22,19,.07);overflow:hidden}
#p-planification .pf-j i u{position:absolute;inset:0 auto 0 0;border-radius:3px}
#p-planification .pf-gc{padding:0;overflow:hidden;isolation:isolate}
#p-planification .pf-sc{overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
#p-planification .pf-g{display:grid;min-width:660px}
#p-planification .pf-hd{font-size:12px;text-align:center;padding:7px 2px 5px;border-left:1px solid var(--line);color:var(--mut);font-weight:500;background:#fff}
#p-planification .pf-hd.auj{color:var(--ink);font-weight:700;box-shadow:inset 0 -2px 0 var(--y)}
#p-planification .pf-hd small{display:flex;justify-content:space-around;font-size:10px;color:var(--faint);font-weight:400}
#p-planification .pf-who{position:sticky;left:0;z-index:3;display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:13.5px;font-weight:600;border-top:1px solid var(--line);background:#fff}
#p-planification .pf-who i{width:4px;height:24px;border-radius:2px;flex:none}
#p-planification .pf-who .ini{display:none}
#p-planification .pf-c{min-height:56px;padding:3px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--line);transition:background .15s;background:#fff}
#p-planification .pf-c.am{border-left:1px solid var(--line)}#p-planification .pf-c.pm{border-left:1px dashed rgba(21,22,19,.06)}
#p-planification .pf-c.cible{background:rgba(251,241,199,.65)!important;cursor:pointer}
#p-planification .pf-c.dessus{background:#FBE9A6!important;outline:2px dashed var(--y);outline-offset:-3px}
#p-planification .pf-c.sur{background:rgba(194,65,12,.06)!important}
#p-planification .pf-blk{border:0;text-align:left;width:100%;border-radius:8px;padding:5px 7px;min-height:44px;font:inherit;cursor:grab;transition:opacity .2s;user-select:none;-webkit-user-select:none;background:color-mix(in srgb,var(--bc) 13%,#fff);box-shadow:inset 3px 0 0 var(--bc)}
#p-planification .pf-blk{container-type:inline-size}
#p-planification .pf-blk b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:12.5px;font-weight:600;overflow:hidden;line-height:1.25;color:var(--ink);word-break:break-word}
@container (max-width:118px){#p-planification .pf-blk .hh{display:none}}
#p-planification .pf-blk small{display:block;font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}
#p-planification .pf-blk[aria-pressed=true]{box-shadow:inset 3px 0 0 var(--bc),0 0 0 2px var(--ink)}
#p-planification .pf-blk.sur{box-shadow:inset 3px 0 0 var(--bc),0 0 0 1px ${RED}}
#p-planification .pf-blk.tire{opacity:.35}
#p-planification .pf-note{font-size:12.5px;color:var(--mut);margin-top:12px}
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
#p-planification .pf-h input[type=range]{width:100%;min-height:40px;accent-color:${KC.heloise}}
.pf-tip{position:fixed;z-index:50;pointer-events:none;background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:0 4px 16px rgba(20,22,18,.08);padding:9px 12px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s;max-width:260px}
.pf-tip.on{opacity:1}.pf-tip b{display:block;font-size:13.5px}
#p-planification .pf-pile{display:flex;flex-direction:column;gap:12px}#p-planification .pf-band.cur{border:1px solid rgba(21,22,19,.2)}#p-planification .pf-wkn{text-align:left;padding-left:12px;color:var(--ink);font-weight:600;font-size:12.5px;display:flex;align-items:center}#p-planification .pf-nav button{min-width:44px}#p-planification .pf-nav button:disabled{opacity:.35}
#p-planification .pf-wkh{font-weight:600;color:var(--ink);text-align:left;padding-left:10px;border-bottom:1px solid var(--line)}
#p-planification .pf-hd.passe{color:#B9BCB3}#p-planification .pf-hd.lun,#p-planification .pf-c.lun{border-left:2px solid rgba(21,22,19,.18)}
#p-planification .pf-c.passe{background:repeating-linear-gradient(135deg,#F4F4F1 0 6px,#EDEDE9 6px 12px)}
#p-planification .pf-dic{padding:16px!important;margin-bottom:14px}#p-planification .pf-dic textarea{width:100%;box-sizing:border-box;margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:15px}
#p-planification .pf-dl{list-style:none;padding:0;margin:12px 0 0}#p-planification .pf-dl li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}#p-planification .pf-dl span{color:var(--mut)}
@media (max-width:640px){#p-planification .pf-hd small,#p-planification .pf-blk small{display:none}#p-planification .pf-blk{padding:4px 3px;min-height:30px}#p-planification .pf-blk b{font-size:9.5px;-webkit-line-clamp:1;word-break:break-all}#p-planification .pf-wkn{font-size:10.5px;padding-left:6px}#p-planification .pf-hd{font-size:10.5px}#p-planification .pf-who .nm{display:none}#p-planification .pf-who .ini{display:inline}#p-planification .pf-g{--pf-who:46px!important}#p-planification .pf-who{padding:6px 6px;gap:5px}
}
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
 const couleurs={};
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
   blocs.push({cle:e.id+"|"+k,recId:e.id,qui:q,index:i,code:e.code,nom:e.nom,phase:e.phase,debut:depart,fin:e.fin,slot,deplace:dep,couleur:QUI[q].c,heures:e.heures})}}));
 const parSlot={};blocs.forEach(b=>{(parSlot[b.qui+b.slot]=parSlot[b.qui+b.slot]||[]).push(b)});
 const joursVus=ouvrables(auj,finVue),m={},ordre=[];
 joursVus.forEach(j=>{const l=lundi(j);if(!m[l]){m[l]=[];ordre.push(l)}m[l].push(j)});
 const semaines=ordre.map(l=>{const jours=m[l],h={B:0,H:0};jours.forEach(j=>["AM","PM"].forEach(d=>{h.B+=(parSlot["B"+j+"|"+d]||[]).length*HB;h.H+=(parSlot["H"+j+"|"+d]||[]).length*HB}));return{lundi:l,jours,h,cap:jours.length*8}});
 return{auj,finVue,blocs,parSlot,enRetard,semaines,couleurs}}

/* ---------- dessin ---------- */
let K=null;
function draw(){css();const el=EL;K=calc();const{blocs,enRetard,semaines,auj}=K;
 const sansHeures=ET.filter(e=>e.heures===null).length;
 const vis=semaines.slice(0,S.nbSem);
 let h=`<div class="ph"><h1>Planning</h1><div class="pf-bar"><div class="seg" role="tablist" aria-label="Vue">${[["planning","Planning"],["heures","Heures par étape"+(sansHeures?" ("+sansHeures+" à renseigner)":"")]].map(([k,l])=>`<button data-vue="${k}" aria-pressed="${S.vue===k}" class="${k==="heures"&&sansHeures?"alerte":""}">${l}</button>`).join("")}</div>
 ${S.vue==="planning"?`<div class="seg" role="group" aria-label="Semaines affichées">${[2,4,8].map(n=>`<button data-sem="${n}" aria-pressed="${S.nbSem===n}">${n} sem.</button>`).join("")}</div>
 <div class="seg pf-nav" role="group" aria-label="Se déplacer"><button data-dec="-1" aria-label="Semaine précédente"${S.dec<=0?" disabled":""}>‹</button><button data-dec="0" aria-pressed="${S.dec===0}">Cette semaine</button><button data-dec="1" aria-label="Semaine suivante">›</button></div>`:""}</div></div>`;
 if(S.vue==="planning"){
  const bc=blocs.find(b=>b.cle===S.choisi);
  if(bc)h+=`<div class="card pf-sel"><div style="font-size:14px"><b>${B.esc(bc.nom||bc.code)} · ${B.esc(bc.phase)} · ${QUI[bc.qui].nom}</b><div class="meta">Touche une demi-journée en jaune, entre le ${dateCourte(bc.debut)} et le ${dateCourte(bc.fin).replace(/\.$/,"")}. Chez l'autre = lui confier 4 h.</div></div>
  <div class="row" style="margin:0">${bc.deplace?`<button class="btn" data-auto>Remettre en automatique</button>`:""}<button class="btn" data-annul>Annuler</button></div></div>`;
  if(!blocs.length)h+=`<div class="card empty">Aucune étape engagée n'a à la fois des heures et des dates. Renseigne-les dans « Heures par étape » et dans « Planning projet ».</div>`;
  else h+=ligneTemps(S.nbSem,auj);
  if(enRetard.length)h+=`<div class="pf-late"><b>Échéance dépassée, à replanifier</b> · ${enRetard.map(e=>B.esc((e.nom||e.code)+" "+e.phase)).join(", ")} · <button class="pf-lk" data-go="planning">ouvrir le planning projet</button></div>`;
  h+=`<p class="pf-note">Glisser un bloc = le déplacer entre ses dates · le poser chez l'autre = lui confier 4 h</p>`;
 }else h+=dictee()+heures();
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
// le planning tient dans la largeur de la fenêtre : une bande par semaine, empilées vers le bas (2, 4 ou 8), Benjamin et Héloïse sur une ligne chacun ; jours passés hachurés
function ligneTemps(nb,auj){const l0=jour(lundi(auj)),we=[0,6].includes(new Date().getDay());l0.setDate(l0.getDate()+(S.dec+(we?1:0))*7);
 let h=`<div class="pf-pile">`;
 for(let w=0;w<nb;w++){const d=new Date(l0);d.setDate(d.getDate()+w*7);const f=new Date(d);f.setDate(f.getDate()+4);const jours=ouvrables(iso(d),iso(f));
  const cols=`var(--pf-who,116px) repeat(${jours.length*2},minmax(0,1fr))`;
  h+=`<section class="card pf-gc pf-band${iso(d)===lundi(auj)?" cur":""}"><div class="pf-g" style="grid-template-columns:${cols};min-width:0">
  <div class="pf-hd pf-wkn" style="border-left:0">${iso(d)===lundi(auj)||(we&&w===0&&S.dec===0)?(we?"Semaine qui vient":"Cette semaine"):"Sem. du "+d.toLocaleDateString("fr-BE",{day:"numeric",month:"short"})}</div>`;
  jours.forEach(j=>{h+=`<div class="pf-hd${j===auj?" auj":""}${j<auj?" passe":""}" style="grid-column:span 2">${jour(j).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"})}<small><span>matin</span><span>ap.-m.</span></small></div>`});
  ["B","H"].forEach(q=>{h+=`<div class="pf-who"><i style="background:${QUI[q].c}"></i><span class="nm">${QUI[q].nom}</span><span class="ini">${q}</span></div>`;
   jours.forEach(j=>["AM","PM"].forEach(dm=>{h+=j<auj?`<div class="pf-c passe ${dm==="AM"?"am":"pm"}"></div>`:cellule(j,dm,q)}))});
  h+=`</div></section>`}
 return h+`</div>`}
function semaine(s,auj,first){
 const cols=`var(--pf-who,116px) repeat(${s.jours.length*2},minmax(0,1fr))`;
 const jg=(v,c)=>`<span class="pf-j"><i><u style="width:${Math.min(100,v/s.cap*100)}%;background:${v>s.cap?RED:c}"></u></i><b style="font-weight:600;color:${v>s.cap?RED:"inherit"}">${v} h</b></span>`;
 let h=`<section class="pf-wk${first?" first":""}"><div class="pf-wh"><h2>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</h2><div style="display:flex;gap:14px;flex-wrap:wrap"><span class="pf-j" style="color:${QUI.B.c}">Benjamin</span>${jg(s.h.B,QUI.B.c)}<span class="pf-j" style="color:${QUI.H.c}">Héloïse</span>${jg(s.h.H,QUI.H.c)}</div></div>
 <div class="card pf-gc"><div class="pf-sc"><div class="pf-g" style="grid-template-columns:${cols};min-width:${window.innerWidth<640?46+s.jours.length*210:Math.min(660,80+s.jours.length*132)}px"><div class="pf-hd" style="border-left:0;position:sticky;left:0;z-index:3"></div>`;
 s.jours.forEach(j=>{h+=`<div class="pf-hd${j===auj?" auj":""}" style="grid-column:span 2">${jour(j).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"})}<small><span>matin</span><span>ap.-m.</span></small></div>`});
 ["B","H"].forEach(q=>{h+=`<div class="pf-who"><i style="background:${QUI[q].c}"></i><span class="nm">${QUI[q].nom}</span><span class="ini">${q}</span></div>`;
  s.jours.forEach(j=>["AM","PM"].forEach(d=>{h+=cellule(j,d,q)}))});
 return h+`</div></div></div></section>`}
function cellule(j,demi,q){const slot=j+"|"+demi,liste=K.parSlot[q+slot]||[],sur=liste.length>1;
 return `<div class="pf-c ${demi==="AM"?"am":"pm"}${sur?" sur":""}" data-slot="${slot}" data-q="${q}">${liste.map(b=>{
  const actif=S.choisi===b.cle||S.tire===b.cle;
  return `<button class="pf-blk${sur?" sur":""}" draggable="true" data-cle="${b.cle}" data-code="${B.esc(b.code)}" aria-pressed="${actif}" style="--bc:${b.couleur}" title="${B.esc((b.nom||b.code)+" · "+b.code+" · "+b.phase+" · "+QUI[b.qui].nom+" · "+(demi==="AM"?"matin":"après-midi")+(b.deplace?" · placé à la main":"")+" · bloc de "+HB+" h"+(b.heures?" sur "+b.heures+" h pour l'étape":"")+" · à faire entre le "+dateCourte(b.debut)+" et le "+dateCourte(b.fin))}"><b>${B.esc(b.nom||b.code)}${b.deplace?`<span aria-hidden="true" style="color:${b.couleur}"> ●</span>`:""}</b><small>${B.esc(PH_COURT[b.phase]||b.phase||"")}<span class="hh">${b.phase?" · ":""}${HB} h</span></small></button>`}).join("")}</div>`}
// dicter les heures : on parle (micro du clavier de la tablette), Claude répartit, on vérifie, on applique tout d'un coup
function dictee(){return `<div class="card pf-dic"><b>Compléter à la voix</b><div class="meta">Touche le champ, puis le micro du clavier. Par exemple : « Evens avant-projet 40 heures, moitié Héloïse ; Monfort exécution 24 heures, tout Benjamin ».</div>
 <textarea id="pf-dt" rows="3" placeholder="Dis les étapes, les heures et qui les fait"></textarea><div class="row"><button class="btn y" id="pf-dgo">Proposer avec Claude</button></div><div id="pf-dres"></div></div>`}
async function dicter(){const t=EL.querySelector("#pf-dt").value.trim();if(!t){B.toast("Dis ou écris d'abord les heures");return}
 const b=EL.querySelector("#pf-dgo");b.disabled=true;b.textContent="Claude répartit…";
 const liste=ET.map(e=>`${e.id} | ${e.nom||e.dossier||e.code} | ${e.code} | ${e.phase||e.libelle} | heures actuelles : ${e.heures==null?"vide":e.heures} | part Héloïse : ${e.part} %`).join("\n");
 const P=`Voici les étapes engagées du studio (id | dossier | code | phase | heures | part Héloïse) :\n${liste}\n\nBenjamin a dicté :\n« ${t} »\n\nPour chaque étape qu'il cite, donne les heures totales et la part d'Héloïse en % (0 = tout Benjamin, 100 = tout Héloïse, 50 = moitié). Si la part n'est pas dite, garde l'actuelle. Ignore ce qui ne correspond à aucune étape. Réponds uniquement en JSON : [{"id":"rec…","heures":40,"part":50}]`;
 try{const r=await B.ia(P),j=JSON.parse((r.match(/\[[\s\S]*\]/)||["[]"])[0]).filter(x=>ET.find(e=>e.id===x.id));
  const out=EL.querySelector("#pf-dres");
  if(!j.length){out.innerHTML='<div class="meta">Claude n\'a reconnu aucune étape. Redis avec le nom du dossier et la phase.</div>'}
  else{out.innerHTML=`<ul class="pf-dl">${j.map(x=>{const e=ET.find(y=>y.id===x.id);return `<li><b>${B.esc(e.nom||e.code)} · ${B.esc(e.phase||e.libelle)}</b> <span>${e.heures==null?"—":e.heures+" h"} → <b>${x.heures} h</b> · Héloïse ${x.part==null?e.part:x.part} %</span></li>`}).join("")}</ul><div class="row"><button class="btn y" id="pf-dok">Appliquer les ${j.length} étape${j.length>1?"s":""}</button></div>`;
   EL.querySelector("#pf-dok").onclick=async()=>{let n=0;for(const x of j){const e=ET.find(y=>y.id===x.id);const ch={},pv={};
     if(typeof x.heures==="number"){ch[F.heures]=Math.max(0,Math.round(x.heures));pv[F.heures]=e.raw.heures}
     if(typeof x.part==="number"){ch[F.part]=Math.min(100,Math.max(0,Math.round(x.part)));pv[F.part]=e.raw.part}
     if(!Object.keys(ch).length)continue;try{await B.ecrire(TE,e.id,ch,{prev:pv,silence:true,label:"Heures dictées"});n++}catch(_){}}
    if(n>1)B.grouper(n,n+" étapes complétées à la voix");B.toast(n+" étape"+(n>1?"s":"")+" complétée"+(n>1?"s":""),true);await lireTout(true);draw()}}}
 catch(_){B.toast("Claude ne répond pas, réessaie")}b.disabled=false;b.textContent="Proposer avec Claude"}
function heures(){
 if(!ET.length)return`<div class="card empty">Aucune étape engagée dans l'Échéancier.</div>`;
 return ET.map(e=>{let al=null;if(e.heures===null)al="Heures à renseigner";else if(e.heures>0&&(!e.debut||!e.fin))al="Dates manquantes dans « Planning projet »";
  const titre=(e.nom?e.nom+" · "+e.code:e.dossier||e.code)+" · "+(e.phase||e.libelle);
  const sous=e.debut&&e.fin?"Du "+dateCourte(e.debut)+" au "+dateCourte(e.fin):e.libelle;
  return `<div class="card pf-h" data-rec="${e.id}"><div class="t"><div><b>${B.esc(titre)}</b><small class="${al?"al":""}">${B.esc(al||sous)}</small></div></div>
  <div style="display:flex;align-items:center;gap:8px"><label for="h-${e.id}">Heures</label><input id="h-${e.id}" type="number" min="0" step="1" inputmode="numeric" class="${e.heures===null?"vide":""}" value="${e.heures===null?"":e.heures}" data-h="${e.id}"></div>
  <div class="pt"><div class="l"><span style="color:${QUI.B.c}">Benjamin <b data-pb>${100-e.part}</b> %</span><span style="color:${QUI.H.c}">Héloïse <b data-ph>${e.part}</b> %</span></div>
  <input type="range" min="0" max="100" step="5" value="${e.part}" data-p="${e.id}" aria-label="Part Héloïse" style="background:none"></div></div>`}).join("")}

/* ---------- interactions ---------- */
function bind(){const el=EL;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{S.vue=b.dataset.vue;S.choisi=null;draw()});
 el.querySelectorAll("[data-sem]").forEach(b=>b.onclick=()=>{S.nbSem=+b.dataset.sem;try{localStorage.setItem("bega_planif",JSON.stringify({nbSem:S.nbSem}))}catch(_){}draw()});
 el.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const v=+b.dataset.dec;S.dec=v===0?0:Math.max(0,Math.min(12,S.dec+v));draw()});
 // glisser vers la gauche/droite (trackpad ou doigt) = semaine suivante/précédente, sans barre de défilement
 const pile=el.querySelector(".pf-pile");if(pile){let acc=0,t0=0,x0=null;const pas=v=>{const n=Math.max(0,Math.min(12,S.dec+v));if(n!==S.dec){S.dec=n;draw()}};
  pile.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();acc+=e.deltaX;const now=Date.now();if(now-t0>450&&Math.abs(acc)>60){t0=now;pas(acc>0?1:-1);acc=0}},{passive:false});
  pile.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
  pile.addEventListener("touchend",e=>{if(x0==null||S.tire)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70)pas(dx<0?1:-1)},{passive:true})}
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
 const dg=el.querySelector("#pf-dgo");if(dg)dg.onclick=dicter;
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
 EL.querySelectorAll(".pf-c[data-slot]").forEach(c=>{const j=c.dataset.slot.slice(0,10),q=c.dataset.q;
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
 if(!ET.length)el.innerHTML=`<div class="ph"><h1>Planning</h1></div><div class="sk" style="height:260px"></div><div class="sk" style="height:170px;margin-top:16px"></div>`;
 await lireTout(true);S.choisi=null;S.tire=null;draw()}});
})();
