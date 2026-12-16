/* Planning projet — porté de l'interface Airtable (planning_projet.tsx, kDrive 52246).
   Gantt de tous les dossiers lu dans l'Échéancier : étapes chaînées par « Dépend de », couleur selon statut financier
   et place par rapport à aujourd'hui, état du dossier déduit des faits (même logique que le Daily).
   Glisser une étape la décale et décale du même pas toutes celles qui en dépendent (sauf facturées/payées) ;
   bord droit = allonger. Sur iPhone : le Gantt défile au doigt, appui long sur une étape = la glisser, toucher = la fiche.
   La date de facture (Date prévue, lue par Finances) suit la fin de l'étape, décalage de facture compris, tant que rien n'est facturé.
   Chaque écriture passe par B.ecrire ; un déplacement en chaîne s'annule d'un seul coup (B.grouper). */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={label:"fldrNinhECDGM0KHT",group:"flduIC2BQskYPUH5n",start:"fldYwKp31C38VRtDX",end:"fldHQLP0nTNqlW1U7",status:"fldOEtsAuyBwFTPdX",amount:"fld0QWi6revjgpkrL",dep:"fldE1jQOM5mLY9KQS",projet:"fldNGhqrruUTWZql9",date:"fldBzltthHgeZYkhO",decal:"fld9LveUHJruGNP7D",num:"fldPQp2KhodaevwsZ"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",suivi:"fldU0dvyoiviStlW6",photos:"fldBkgAi6Se1YqZ3l",gest:"fldCjECgaoGG9zx9W",arch:"fldmQtcCQmkKWqvzy",site:"fldstrWEqDYt1clsy"};
const DAY=864e5,MONTHS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const KC=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",benjamin:"#C9784A",heloise:"#5E7F9A",alerte:"#C2410C",neutre:"#C8CBC2",tva:"#8E6FA6"},B.COUL||{});
const C={y:KC.engage,ink:"#151613",red:KC.alerte,green:KC.facture,mauve:KC.tva,lilac:"#B8A3CB",dark:"#8A2A12",grey:"#A3A59E",ben:KC.benjamin,helo:KC.heloise};
const WORDS=[{w:"En cours",c:C.green},{w:"En attente",c:C.mauve},{w:"En retard",c:C.red},{w:"Litige",c:C.dark},{w:"Terminé",c:C.grey}];
const colorOf=w=>(WORDS.find(x=>x.w===w)||WORDS[5]).c;
const TABS=[["engage","En cours"],["offres","Potentiels"],["tout","Tout"]];
const ZOOMS=[["a","Année",1.6],["t","Trimestre",3],["m","Mois",6]];
const ROW=38;

const toDay=v=>{if(typeof v!=="string"||v.length<10)return null;const y=+v.slice(0,4),m=+v.slice(5,7),d=+v.slice(8,10);if(!y||!m||!d)return null;return Math.round(Date.UTC(y,m-1,d)/DAY)};
const toIso=d=>new Date(d*DAY).toISOString().slice(0,10);
const fmt=d=>{const x=new Date(d*DAY);return x.getUTCDate()+" "+MONTHS[x.getUTCMonth()]+" "+String(x.getUTCFullYear()).slice(2)};
const str=v=>Array.isArray(v)?v.map(x=>x&&typeof x==="object"?(x.name||""):x).filter(x=>x!=null&&x!=="").join(", "):B.sel(v)||"";
// Date de facture voulue pour une étape qui finit le jour e (même règle que la tâche de nuit) ; null = facture déjà partie, on n'y touche pas.
const factureAu=(st,e)=>!st.num&&["Potentiel","Engagé","À facturer"].includes(st.status)?e+st.decal:null;
const done=st=>st==="Facturé"||st==="Payé"||st==="Réalisé";
// Couleur d'une étape : selon son statut financier ET sa place par rapport à aujourd'hui (règle du TSX).
function stepStyle(st,s,e,today){
 if(done(st))return{bg:"#ECECE8",fg:"#7A7C75",bd:"1px solid #E0E0DA",k:"fait"};
 if(st==="Potentiel")return{bg:"#fff",fg:"#55574F",bd:"1.5px dashed "+KC.potentiel,k:"offre"};
 if(st==="À facturer")return{bg:C.y,fg:C.ink,bd:"1px solid "+C.y,k:"afact"};
 if(s<=today&&today<=e)return{bg:C.green,fg:"#fff",bd:"1px solid "+C.green,k:"encours"};
 if(e<today)return{bg:"#FDE7DC",fg:C.red,bd:"1.5px solid "+C.red,k:"depasse"};
 return{bg:"#EEE5F4",fg:"#6c4f86",bd:"1px solid #D9C8E3",k:"avenir"};
}

/* ---------- état de la page (garde l'onglet, l'échelle, les dossiers repliés entre deux visites) ---------- */
function quiLu(){try{const u=JSON.parse(localStorage.getItem("bega_daily_ui")||"{}");return ["h","b"].includes(u.qui)?u.qui:"a"}catch(_){return "a"}}
function quiMet(v){try{const u=JSON.parse(localStorage.getItem("bega_daily_ui")||"{}");u.qui=v;localStorage.setItem("bega_daily_ui",JSON.stringify(u))}catch(_){}}
const S={tab:"engage",zoom:"a",only:null,closed:{},drag:null,pending:{},first:true};
try{const o=JSON.parse(localStorage.getItem("bega_planning")||"{}");if(o.tab)S.tab=o.tab;if(o.zoom)S.zoom=o.zoom;if(o.closed)S.closed=o.closed}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_planning",JSON.stringify({tab:S.tab,zoom:S.zoom,closed:S.closed}))}catch(_){}};
let D=null,EL=null,TIP=null;

function css(){if(document.getElementById("css-planning"))return;const s=document.createElement("style");s.id="css-planning";s.textContent=`
#p-planning .card{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:none}
#p-planning .pl-kpis{grid-template-columns:repeat(2,minmax(0,1fr));max-width:640px}
#p-planning .pl-hc{gap:4px!important;padding:0 8px 7px!important}
#p-planning .pl-ic{height:28px;min-width:28px;padding:0 8px;border:1px solid rgba(21,22,19,.1);border-radius:999px;background:#fff;display:inline-grid;place-items:center;font:inherit;font-size:12px;font-weight:600;color:var(--ink);cursor:pointer}
#p-planning .pl-ic svg{width:16px;height:16px;fill:none;stroke:var(--ink);stroke-width:1.4}
#p-planning .pl-ic:hover{background:var(--fill2,#f4f4f1)}
#p-planning .pl-tdot{width:8px;height:8px;border-radius:50%;background:var(--y);box-shadow:0 0 0 3px rgba(227,185,21,.22)}
#p-planning .pl-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}
#p-planning .pl-bar .sp{flex:1}
#p-planning .seg button{min-height:36px}
#p-planning .pl-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#p-planning .pl-chip{border:1px solid rgba(21,22,19,.08);background:rgba(255,255,255,.75);border-radius:999px;padding:6px 12px;font-size:13.5px;font-weight:500;display:inline-flex;align-items:center;gap:7px;min-height:36px;transition:all .2s}
#p-planning .pl-chip[aria-pressed=true]{color:#fff}
#p-planning .pl-chip .n{opacity:.65;font-variant-numeric:tabular-nums}
#p-planning .pl-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:var(--mut);margin:0 0 14px;align-items:center}
#p-planning .pl-leg i{display:inline-block;width:20px;height:10px;border-radius:5px;margin-right:6px;vertical-align:-1px}
#p-planning .pl-leg .gs{width:10px;border-radius:50%}
#p-planning .pl-card{padding:0;overflow:hidden;isolation:isolate}
#p-planning .pl-scroll{position:relative;overflow:auto;max-height:calc(100vh - 220px);min-height:340px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:thin}
#p-planning .pl-in{position:relative}
#p-planning .pl-r{display:flex}
#p-planning .pl-l{position:sticky;left:0;z-index:20;flex:none;display:flex;align-items:center;gap:8px;border-right:1px solid var(--line);border-bottom:1px solid rgba(21,22,19,.05);background:rgba(252,252,250,.97)}
#p-planning .pl-t{position:relative;flex:none;border-bottom:1px solid rgba(21,22,19,.05)}
#p-planning .pl-head{position:sticky;top:0;z-index:30;height:50px;background:#fff}
#p-planning .pl-head .pl-l{z-index:40;align-items:flex-end;padding:0 12px 8px;font-size:12.5px;font-weight:600;color:var(--mut);background:#fff}
#p-planning .pl-m{position:absolute;top:0;bottom:0;border-left:1px solid rgba(21,22,19,.05)}
#p-planning .pl-m.y0{border-left:1px solid rgba(21,22,19,.25)}
#p-planning .pl-m .yr{position:absolute;left:7px;top:5px;font-weight:700;font-size:13px}
#p-planning .pl-m .mo{position:absolute;left:7px;bottom:6px;font-size:12px;color:var(--mut);white-space:nowrap}
#p-planning .pl-grid{position:absolute;top:0;bottom:0;border-left:1px solid rgba(21,22,19,.035);pointer-events:none}
#p-planning .pl-today{position:absolute;top:0;bottom:0;width:2px;background:var(--y);z-index:7;pointer-events:none;box-shadow:0 0 0 3px rgba(227,185,21,.15)}
#p-planning .pl-today b{position:absolute;top:3px;left:50%;transform:translateX(-50%);background:var(--y);color:var(--ink);font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:999px;white-space:nowrap}
#p-planning .pl-g .pl-l{background:rgba(246,246,242,.98);height:50px}
#p-planning .pl-g .pl-t{height:50px;background:rgba(21,22,19,.018)}
#p-planning .pl-gb{display:flex;align-items:center;gap:9px;width:100%;height:100%;border:0;background:none;text-align:left;padding:0 10px 0 8px}
#p-planning .pl-gb .ar{width:12px;font-size:11px;color:var(--mut);flex:none;transition:transform .2s}
#p-planning .pl-gb[aria-expanded=true] .ar{transform:rotate(90deg)}
#p-planning .pl-gb .nm{flex:1;min-width:0;font-weight:600;font-size:14px;line-height:1.15;overflow:hidden}
#p-planning .pl-gb .nm>span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planning .pl-gb .nm small{display:block;font-variant-numeric:tabular-nums;font-weight:500;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planning .pl-gb .tot{font-size:12.5px;color:var(--mut);font-variant-numeric:tabular-nums;flex:none}
#p-planning .pl-gb .gd{width:10px;height:10px;border-radius:50%;flex:none}
#p-planning .pl-sum{position:absolute;top:22px;height:6px;border-radius:3px;opacity:.38}
#p-planning .pl-mini{position:absolute;top:19px;height:12px;border-radius:4px}
#p-planning .pl-why{position:absolute;top:16px;font-size:11.5px;white-space:nowrap;pointer-events:none;font-weight:500}
#p-planning .pl-s .pl-l{padding:0 12px 0 34px;height:${ROW}px;background:rgba(255,255,255,.97);font-size:13.5px}
#p-planning .pl-s .pl-l .lb{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planning .pl-s .pl-l .am{font-size:12.5px;color:var(--mut);font-variant-numeric:tabular-nums}
#p-planning .pl-s .pl-t{height:${ROW}px}
#p-planning .pl-b{position:absolute;top:8px;height:${ROW-16}px;border-radius:999px;display:flex;align-items:center;font-size:12px;font-weight:600;z-index:6;cursor:grab;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:box-shadow .2s,transform .15s;box-shadow:0 1px 2px rgba(20,22,18,.08)}
#p-planning .pl-b:hover{box-shadow:0 3px 10px rgba(20,22,18,.16)}
#p-planning .pl-b:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
#p-planning .pl-b .tx{padding:0 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
#p-planning .pl-b .hd{position:absolute;right:0;top:0;bottom:0;width:10px;cursor:ew-resize;touch-action:none}
#p-planning .pl-b.drag{cursor:grabbing;box-shadow:0 6px 18px rgba(20,22,18,.28);transform:scale(1.04);z-index:9}
#p-planning .pl-b.carry{box-shadow:0 2px 8px rgba(20,22,18,.2)}
#p-planning .pl-b.armed{animation:plp .3s}
@keyframes plp{50%{transform:scale(1.08)}}
#p-planning .pl-out{position:absolute;top:11px;font-size:12px;white-space:nowrap;pointer-events:none;z-index:6;color:#34362f;background:rgba(255,255,255,.8);border-radius:6px;padding:0 4px}
#p-planning .pl-links{position:absolute;top:0;pointer-events:none;z-index:5}
#p-planning .pl-dragging .pl-links{opacity:.25}
#p-planning .pl-err{background:#FDE7DC;color:var(--red);border-radius:14px;padding:10px 14px;margin:0 0 12px;font-size:14px}
.pl-tip{position:fixed;z-index:50;pointer-events:none;width:244px;background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:0 4px 16px rgba(20,22,18,.08);padding:10px 12px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s}
.pl-tip.on{opacity:1}
.pl-tip b{display:block;font-size:13.5px}
.pl-tip .r{display:flex;justify-content:space-between;gap:8px}.pl-tip .r span:first-child{color:var(--mut)}
.pl-sh .r2{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:14.5px}
.pl-sh .r2 span:first-child{color:var(--mut)}
.pl-sh .acts{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:16px}
.pl-sh .acts .btn{justify-content:center;min-height:44px}
.pl-sh .dts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}
@media (max-width:640px){#p-planning .pl-gb{gap:6px;padding:0 6px 0 4px}#p-planning .pl-s .pl-l{padding:0 8px 0 14px;font-size:13px}#p-planning .pl-kpis{gap:8px}#p-planning .kpi{padding:10px 12px}#p-planning .kpi b{font-size:17px}#p-planning .kpi span{font-size:12px}#p-planning .pl-leg{font-size:12px;gap:4px 12px}#p-planning .pl-gb .nm{font-size:13px}#p-planning .pl-scroll{max-height:calc(100vh - 250px)}#p-planning .pl-bar .seg button{padding:6px 10px}}
`;document.head.appendChild(s)}

/* ---------- données ---------- */
async function lireTout(frais){
 const o={frais:frais?1:0};
 const [recs,projs,taches]=await Promise.all([
  B.lire(TE,{filterByFormula:`{${F.start}}!=''`,"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o).catch(()=>[]),
  B.lire("tbloVXzfGfWUXzs1s",{filterByFormula:"NOT({fldhCQKDuj3Wt8FOC})","fields[]":["fldaKecye4WvUyMWs","fldnMIofUvLenDhLW","fldvmpGdCvCplx92p"]},o).catch(()=>[])]);
 const proj={};projs.forEach(r=>{const f=r.fields,ph=f[P.photos];
  proj[r.id]={code:str(f[P.code]),nom:String(f[P.nom]||f[P.site]||"").split("\n")[0],statut:B.sel(f[P.statut]),suivi:B.sel(f[P.suivi]),gest:B.sel(f[P.gest]),arch:!!f[P.arch],
   photo:ph&&ph[0]?((ph[0].thumbnails&&(ph[0].thumbnails.large||ph[0].thumbnails.small)||{}).url||ph[0].url):""}});
 // qui travaille sur quel dossier : les tâches ouvertes (À faire) + le gestionnaire
 Object.values(proj).forEach(p=>{p.qui={h:/h[ée]lo/i.test(p.gest),b:/benj/i.test(p.gest)}});
 taches.forEach(r=>{const f=r.fields;(f.fldaKecye4WvUyMWs||[]).forEach(d=>{const id=typeof d==="string"?d:d.id,p=proj[id];if(!p)return;if(f.fldnMIofUvLenDhLW)p.qui.b=true;if(f.fldvmpGdCvCplx92p)p.qui.h=true})});
 const info={},kids={};
 recs.forEach(r=>{const f=r.fields,s0=toDay(f[F.start]);if(s0===null)return;
  const e0=toDay(f[F.end]);const full=String(f[F.label]||"");const parts=full.split(" – ");
  const lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";
  const deps=(Array.isArray(f[F.dep])?f[F.dep]:[]).map(x=>typeof x==="string"?x:x&&x.id).filter(Boolean);
  const a=f[F.amount];
  info[r.id]={id:r.id,label:parts.length>2?parts.slice(2).join(" – "):full,full,group:str(f[F.group])||parts[0]||"Sans dossier",pid,
   s:s0,e:Math.max(e0==null?s0:e0,s0),status:B.sel(f[F.status]),amount:typeof a==="number"?a:0,deps,
   decal:typeof f[F.decal]==="number"?f[F.decal]:0,num:String(f[F.num]||"").trim(),fact:toDay(f[F.date]),raw:{s:f[F.start]||null,e:f[F.end]||null,d:f[F.date]||null}};
  deps.forEach(d=>{(kids[d]=kids[d]||[]).push(r.id)})});
 // Dossiers archivés : plus visibles ni comptés (règle BEGA du 24 nov. 2026).
 Object.keys(info).forEach(id=>{const p=proj[info[id].pid];if(p&&p.arch)delete info[id]});
 D={info,kids,proj,today:toDay(B.iso())};
}
// Les étapes qui suivent une étape (directement ou en chaîne). Une étape déjà facturée ou payée ne bouge plus.
function followersOf(id){const out=[],seen={[id]:1},q=[id];
 while(q.length){const cur=q.shift();(D.kids[cur]||[]).forEach(k=>{if(seen[k])return;seen[k]=1;const i=D.info[k];if(!i)return;if(i.status==="Facturé"||i.status==="Payé")return;out.push(k);q.push(k)})}
 return out}

/* ---------- calculs de vue ---------- */
function vue(){
 const today=D.today,all=Object.values(D.info);
 const pend=id=>S.pending[id];
 const steps=all.filter(st=>S.tab==="engage"?(st.status==="Engagé"||st.status==="À facturer"):S.tab==="offres"?st.status==="Potentiel":true)
  .map(st=>{const p=pend(st.id);return p?Object.assign({},st,{s:p.s,e:Math.max(p.e,p.s)}):st});
 // État de chaque dossier, déduit des faits : toutes les étapes du dossier comptent, quel que soit l'onglet.
 const by={};all.forEach(st=>{const g=by[st.group]||(by[st.group]={pid:st.pid,ph:[]});if(!g.pid)g.pid=st.pid;g.ph.push(st)});
 const etats={};
 Object.keys(by).forEach(g=>{const ph=by[g].ph.slice().sort((a,b)=>a.s-b.s);const pr=D.proj[by[g].pid]||{statut:"",suivi:""};let r;
  if(pr.statut==="Litige"||pr.suivi==="Litige")r={w:"Litige",why:"litige"};
  else if(pr.suivi==="En attente")r={w:"En attente",why:"réponse du client attendue"};
  else{const now=ph.find(x=>x.s<=today&&today<=x.e);
   if(now)r={w:"En cours",why:now.label+" → "+fmt(now.e)};
   else if(pr.statut==="Offre en cours")r={w:"En attente",why:"offre envoyée"};
   else{const late=ph.filter(x=>x.e<today&&!done(x.status)&&x.status!=="Potentiel");
    if(late.length){const l=late[late.length-1];r={w:"En retard",why:l.label+" prévu au "+fmt(l.e)}}
    else{const nx=ph.find(x=>x.s>today);if(nx){const started=ph.some(x=>x.e<today);r={w:"En attente",why:nx.label+(started?" reprend le ":" démarre le ")+fmt(nx.s)}}
     else r={w:"Terminé",why:"tout est passé"}}}}
  etats[g]=r});
 const m=new Map();steps.forEach(st=>{if(!m.has(st.group))m.set(st.group,[]);m.get(st.group).push(st)});
 const groups=[...m.entries()].map(([name,list])=>{list.sort((a,b)=>a.s-b.s||a.e-b.e);
  return{name,list,pid:(list.find(x=>x.pid)||{}).pid||"",min:Math.min(...list.map(x=>x.s)),max:Math.max(...list.map(x=>x.e)),total:list.reduce((t,x)=>t+x.amount,0),et:etats[name]||{w:"Terminé",why:""}}})
  .sort((a,b)=>a.name.localeCompare(b.name,"fr",{numeric:true}));
 const counts={};groups.forEach(g=>counts[g.et.w]=(counts[g.et.w]||0)+1);
 const qui=quiLu();
 const parQui=qui==="a"?groups:groups.filter(g=>{const p=D.proj[g.pid];return p&&p.qui&&p.qui[qui]});
 const visible=parQui;
 let lo=today-30,hi=today+180;steps.forEach(s=>{if(s.s<lo)lo=s.s;if(s.e>hi)hi=s.e});
 const a=new Date(lo*DAY),b=new Date(hi*DAY);
 const start=Math.round(Date.UTC(a.getUTCFullYear(),a.getUTCMonth(),1)/DAY),end=Math.round(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+2,1)/DAY);
 const months=[];let y=a.getUTCFullYear(),mo=a.getUTCMonth();
 for(;;){const d0=Math.round(Date.UTC(y,mo,1)/DAY);if(d0>=end)break;const d1=Math.round(Date.UTC(y,mo+1,1)/DAY);months.push({day:d0,len:d1-d0,label:MONTHS[mo],year:y,first:mo===0||!months.length});mo++;if(mo>11){mo=0;y++}}
 return{steps,groups,visible,counts,range:{start,end,months},etats}
}

/* ---------- dessin ---------- */
let V=null,PX=1.6,LEFT=300,NARROW=false,AVAIL=0;
function draw(){
 const el=EL;css();
 const sc0=el.querySelector(".pl-scroll"),keep=sc0&&!S.first?{l:sc0.scrollLeft,t:sc0.scrollTop}:null;
 NARROW=window.innerWidth<640;LEFT=NARROW?148:300;
 V=vue();const{visible,counts,range}=V,today=D.today;
 // Le Gantt occupe toute la largeur disponible : l'échelle choisie est un minimum, on l'étire si la fenêtre est plus large.
 const avail=Math.max(0,(el.clientWidth||window.innerWidth)-LEFT-2);
 PX=Math.max((ZOOMS.find(z=>z[0]===S.zoom)||ZOOMS[0])[2],avail/Math.max(1,range.end-range.start));AVAIL=el.clientWidth;
 const width=(range.end-range.start)*PX;
 // € prévus sur l'exercice en cours (1er oct. → 30 sept.) : étapes des dossiers affichés qui se terminent dans l'exercice
 const now=new Date(),y0=now.getMonth()>=9?now.getFullYear():now.getFullYear()-1,ex0=toDay(y0+"-10-01"),ex1=toDay((y0+1)+"-09-30");
 const tot=visible.reduce((t,g)=>t+g.list.filter(x=>x.e>=ex0&&x.e<=ex1).reduce((a,x)=>a+x.amount,0),0);
 const exLab="exercice "+String(y0).slice(2)+"-"+String(y0+1).slice(2);
  const kpi=(v,l,c)=>`<div class="kpi"><div><b${c?` style="color:${c}"`:""}>${v}</b><span>${l}</span></div></div>`;
 let h=`<div class="ph qph"><h1>Projets</h1><div class="qbar tris"><div class="seg" role="group" aria-label="Vue"><button onclick="BEGA.go('daily')" aria-pressed="false">Descriptif</button><button aria-pressed="true">Échéancier</button><button onclick="BEGA.go('flux')" aria-pressed="false">Flux</button></div><div class="seg" role="tablist" aria-label="Dossiers">${TABS.map(([k,l])=>`<button data-tab="${k}" aria-pressed="${S.tab===k}">${l}</button>`).join("")}</div><div class="seg" role="group" aria-label="Qui">${[["a","Tous"],["h","Héloïse"],["b","Benjamin"]].map(([k,l])=>`<button data-qui="${k}" aria-pressed="${quiLu()===k}">${k!=="a"?`<i class="dl-dot" style="background:${k==="h"?C.helo:C.ben}"></i>`:""}${l}</button>`).join("")}</div></div></div>

 <div class="pl-leg">${[["en cours","Engagé",today,today],["à venir","Engagé",today+1,today+2],["dépassée","Engagé",today-2,today-1],["à facturer","À facturer",0,0],["offre","Potentiel",0,0],["facturé","Facturé",0,0]].map(([l,st,s,e])=>{const y=stepStyle(st,s,e,today);return `<span><i style="background:${y.bg};border:${y.bd}"></i>${l}</span>`}).join("")}
 <span><svg width="22" height="12" style="vertical-align:-2px;margin-right:5px"><path d="M1 2H8V9H16" fill="none" stroke="#A3A59E" stroke-width="1.2"/><path d="M16 5.5L20 9L16 12.5Z" fill="#A3A59E"/></svg>dépend de</span>
 <span><i class="gs" style="background:${C.ben}"></i>Benjamin <i class="gs" style="background:${C.helo};margin-left:8px"></i>Héloïse</span>
 <span>${NARROW?"appui long = glisser · toucher = fiche":"glisser = décaler la suite · bord droit = allonger"}</span></div>
 <div id="pl-err"></div>`;
 if(!visible.length){h+=`<div class="card empty">Aucune étape datée dans cet onglet. Les étapes apparaissent ici dès que « Étape · Début » est rempli dans l'Échéancier.</div>`;el.innerHTML=h;bindTop();return}
 // Gantt
 const todayX=(today-range.start)*PX;
 let g=`<div class="card pl-card"><div class="pl-scroll" tabindex="0" aria-label="Planning des étapes par dossier"><div class="pl-in" style="width:${LEFT+width}px">`;
 const tousF=visible.every(g=>S.closed[g.name]===undefined?g.et.w==="Terminé":!!S.closed[g.name]),zl=(ZOOMS.find(z=>z[0]===S.zoom)||ZOOMS[0])[1];
 g+=`<div class="pl-r pl-head"><div class="pl-l pl-hc" style="width:${LEFT}px"><button class="pl-ic" data-plier title="${tousF?"Tout déplier":"Tout replier"}" aria-label="${tousF?"Tout déplier":"Tout replier"}"><svg viewBox="0 0 24 24">${tousF?'<path d="M7 9l5 5 5-5"/>':'<path d="M7 15l5-5 5 5"/>'}</svg></button><button class="pl-ic pl-zm" data-zoom title="Changer l'échelle de temps">${zl}</button><button class="pl-ic" data-today title="Revenir à aujourd'hui" aria-label="Aujourd'hui"><i class="pl-tdot"></i></button></div><div class="pl-t" style="width:${width}px;height:50px">`;
 range.months.forEach(m=>{g+=`<div class="pl-m${m.first?" y0":""}" style="left:${(m.day-range.start)*PX}px;width:${m.len*PX}px">${m.first?`<div class="yr">${m.year}</div>`:""}<div class="mo">${m.len*PX>=34?m.label:m.label.slice(0,1).toUpperCase()}</div></div>`});
 g+=`<div style="position:absolute;bottom:-4px;left:${todayX-4}px;width:8px;height:8px;border-radius:50%;background:var(--y);box-shadow:0 0 0 3px rgba(227,185,21,.2)"></div></div></div>`;
 // lignes de mois en fond + aujourd'hui
 g+=`<div style="position:absolute;left:${LEFT}px;top:50px;bottom:0;width:${width}px;pointer-events:none">${range.months.map(m=>`<div class="pl-grid" style="left:${(m.day-range.start)*PX}px"></div>`).join("")}</div>`;
 g+=`<div class="pl-today" style="left:${LEFT+todayX-1}px"><b>auj.</b></div>`;
 visible.forEach(gr=>{
  const isClosed=S.closed[gr.name]===undefined?gr.et.w==="Terminé":!!S.closed[gr.name];
  const ec=colorOf(gr.et.w),pr=D.proj[gr.pid]||{};
  const gc=/h[ée]lo/i.test(pr.gest)?C.helo:/benj/i.test(pr.gest)?C.ben:"";
  const titre=gr.name.replace(/_/g," "),mm=gr.name.match(/^([P]?\d[\d.]*)[ _]+(.*)$/),code=mm?mm[1]:"",nom=mm?mm[2].toLowerCase().replace(/(^|[\s(\-'’])([a-zà-ÿ])/g,(x,a,b)=>a+b.toUpperCase()):titre;
  g+=`<section class="pl-grp" data-g="${B.esc(gr.name)}"><div class="pl-r pl-g"><div class="pl-l" style="width:${LEFT}px;box-shadow:inset 3px 0 0 ${ec}">
  <button class="pl-gb" data-tg="${B.esc(gr.name)}" aria-expanded="${!isClosed}" title="${B.esc(titre+" · "+gr.et.w+(gr.et.why?" : "+gr.et.why:""))}"><span class="ar">▶</span>
  <span class="gd" style="background:${gc||"transparent"}"${gc?` title="Gestionnaire : ${B.esc(pr.gest)}"`:""}></span>
  <span class="nm"><span>${B.esc(nom)}</span><small><span style="color:var(--mut)">${B.esc(code)}</span>${code?" · ":""}<span style="color:${ec}">${B.esc(gr.et.w)}${NARROW?"":" · "+B.esc(gr.et.why)}</span></small></span>${NARROW?"":`<span class="tot">${B.eur(gr.total)}</span>`}</button></div>
  <div class="pl-t" style="width:${width}px"><div class="pl-sum" style="left:${(gr.min-range.start)*PX}px;width:${Math.max((gr.max-gr.min+1)*PX,4)}px;background:${ec}"></div>`;
  if(isClosed)gr.list.forEach(st=>{const y=stepStyle(st.status,st.s,st.e,today);g+=`<div class="pl-mini" style="left:${(st.s-range.start)*PX}px;width:${Math.max((st.e-st.s+1)*PX,3)}px;background:${y.bg};border:${y.bd}"></div>`});
  if(!NARROW)g+=`<span class="pl-why" style="left:${(gr.max-range.start+1)*PX+8}px;color:${ec}">${B.esc(gr.et.why)}</span>`;
  g+=`</div></div>`;
  if(!isClosed){g+=`<div class="pl-body" style="position:relative">`;
   gr.list.forEach(st=>{g+=`<div class="pl-r pl-s"><div class="pl-l" style="width:${LEFT}px"><span class="lb" title="${B.esc(st.label)}">${B.esc(st.label)}</span>${NARROW?"":`<span class="am">${B.eur(st.amount)}</span>`}</div><div class="pl-t" style="width:${width}px">${barHtml(st)}</div></div>`});
   g+=`<svg class="pl-links" aria-hidden="true" style="left:${LEFT}px" width="${width}" height="${gr.list.length*ROW}">${linksOf(gr)}</svg></div>`}
  g+=`</section>`});
 g+=`</div></div></div>`;
 el.innerHTML=h+g;bindTop();bindGantt();
 const sc=el.querySelector(".pl-scroll");
 if(keep){sc.scrollLeft=keep.l;sc.scrollTop=keep.t}else goToday();
 S.first=false;
}
function barGeom(st){const w=Math.max((st.e-st.s+1)*PX,12);return{left:(st.s-V.range.start)*PX,w,inside:w>110}}
function barHtml(st,sh){const s=sh?sh.s:st.s,e=sh?sh.e:st.e;const y=stepStyle(st.status,s,e,D.today);const g=barGeom({s,e});
 return `<div class="pl-b" role="button" tabindex="0" data-id="${st.id}" aria-label="${B.esc(st.label+" · "+fmt(s)+" → "+fmt(e)+" · "+(st.status||"sans statut"))}" style="left:${g.left}px;width:${g.w}px;background:${y.bg};color:${y.fg};border:${y.bd}">${g.inside?`<span class="tx">${B.esc(st.label)}</span>`:""}<span class="hd" aria-hidden="true"></span></div>${g.inside?"":`<span class="pl-out" data-out="${st.id}" style="left:${g.left+g.w+6}px">${B.esc(st.label)}</span>`}`}
function linksOf(gr){const pos={};gr.list.forEach((st,i)=>pos[st.id]={i,s:st.s,e:st.e});let out="";const st0=V.range.start;
 gr.list.forEach(st=>st.deps.forEach(dep=>{const a=pos[dep],b=pos[st.id];if(!a||!b)return;
  const x1=(a.e-st0+1)*PX,y1=a.i*ROW+ROW/2,x2=(b.s-st0)*PX,y2=b.i*ROW+ROW/2,bad=b.s<=a.e;let d;
  if(x2-x1>=14)d=`M${x1} ${y1} H${x1+7} V${y2} H${x2-5}`;else{const ym=y2>y1?y2-ROW/2:y2+ROW/2;d=`M${x1} ${y1} H${x1+7} V${ym} H${x2-10} V${y2} H${x2-5}`}
  const col=bad?C.red:"#BFC2BA";
  out+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="1.1" stroke-linejoin="round"/><path d="M${x2-5} ${y2-3.5} L${x2} ${y2} L${x2-5} ${y2+3.5}Z" fill="${col}"/>`}));
 return out}
function goToday(n){const sc=EL.querySelector(".pl-scroll");if(!sc||!V)return;
 // la page peut encore être masquée pendant le premier chargement : on attend qu'elle soit visible
 if(!sc.clientWidth){if((n||0)<40)setTimeout(()=>goToday((n||0)+1),100);return}
 sc.scrollLeft=Math.max(0,(D.today-V.range.start)*PX-(NARROW?40:80))}

/* ---------- interactions ---------- */
function bindTop(){
 EL.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;S.first=true;garder();draw()});
 EL.querySelectorAll("[data-plier]").forEach(b=>b.onclick=()=>{const vis=V?V.visible:[],ferme=g=>S.closed[g.name]===undefined?g.et.w==="Terminé":!!S.closed[g.name];const tous=vis.length&&vis.every(ferme);vis.forEach(g=>S.closed[g.name]=!tous);garder();draw()});
 EL.querySelectorAll("[data-zoom]").forEach(b=>b.onclick=()=>{const i=ZOOMS.findIndex(z=>z[0]===S.zoom);S.zoom=ZOOMS[(i+1)%ZOOMS.length][0];S.first=true;garder();draw()});
 EL.querySelectorAll("[data-qui]").forEach(b=>b.onclick=()=>{quiMet(b.dataset.qui);draw()});
 const t=EL.querySelector("[data-today]");if(t)t.onclick=goToday;
}
const stepOf=id=>V.steps.find(s=>s.id===id)||D.info[id];
function shiftOf(d){return d.mode==="move"?d.delta:Math.max(d.e0+d.delta,d.s0)-d.e0}
function shown(st){const d=S.drag;if(d&&d.id===st.id){const s=d.mode==="move"?st.s+d.delta:st.s;return{s,e:Math.max(st.e+d.delta,s)}}
 if(d&&d.follow[st.id]){const sh=shiftOf(d);return{s:st.s+sh,e:st.e+sh}}return{s:st.s,e:st.e}}
function paintDrag(){const d=S.drag;if(!d)return;
 [d.id].concat(Object.keys(d.follow)).forEach(id=>{const bar=EL.querySelector(`.pl-b[data-id="${id}"]`);if(!bar)return;const st=stepOf(id);if(!st)return;
  const v=shown(st),g=barGeom(v),y=stepStyle(st.status,v.s,v.e,D.today);
  bar.style.left=g.left+"px";bar.style.width=g.w+"px";bar.style.background=y.bg;bar.style.color=y.fg;bar.style.border=y.bd;
  bar.classList.toggle("drag",id===d.id);bar.classList.toggle("carry",id!==d.id);
  const out=EL.querySelector(`[data-out="${id}"]`);if(out){out.style.left=(g.left+g.w+6)+"px";out.textContent=d.delta?fmt(v.s)+" → "+fmt(v.e):st.label}});
 if(d.delta)tip(null)}
function bindGantt(){
 EL.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{const n=b.dataset.tg,gr=V.groups.find(x=>x.name===n);const cur=S.closed[n]===undefined?(gr&&gr.et.w==="Terminé"):!!S.closed[n];S.closed[n]=!cur;garder();draw()});
 const sc=EL.querySelector(".pl-scroll");
 // iPhone : pendant qu'on glisse une étape, le Gantt ne défile pas
 sc.addEventListener("touchmove",e=>{if(S.drag&&S.drag.armed)e.preventDefault()},{passive:false});
 EL.querySelectorAll(".pl-b").forEach(bar=>{
  const id=bar.dataset.id;
  bar.addEventListener("mouseenter",e=>{if(!S.drag)tip(stepOf(id),e)});
  bar.addEventListener("mousemove",e=>{if(!S.drag)tip(stepOf(id),e)});
  bar.addEventListener("mouseleave",()=>tip(null));
  bar.addEventListener("contextmenu",e=>e.preventDefault());
  bar.addEventListener("keydown",e=>{const st=stepOf(id);if(!st)return;
   if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const dl=e.key==="ArrowRight"?7:-7;deplacer(st,st.s+dl,st.e+dl)}
   else if(e.key==="Enter"||e.key===" "){e.preventDefault();fiche(st)}});
  bar.addEventListener("pointerdown",e=>{if(e.button>0)return;const st=stepOf(id);if(!st)return;
   const mode=e.target.classList.contains("hd")&&e.pointerType!=="touch"?"end":"move";
   const d={id,mode,x0:e.clientX,y0:e.clientY,delta:0,s0:st.s,e0:st.e,follow:{},armed:e.pointerType!=="touch",moved:false,pid:e.pointerId,timer:0,bar};
   followersOf(id).forEach(k=>d.follow[k]=1);
   S.drag=d;
   if(d.armed){try{bar.setPointerCapture(e.pointerId)}catch(_){}EL.querySelector(".pl-card").classList.add("pl-dragging")}
   else d.timer=setTimeout(()=>{if(S.drag!==d)return;d.armed=true;d.x0=d.lastX||d.x0;bar.classList.add("armed","drag");try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
    try{bar.setPointerCapture(d.pid)}catch(_){}EL.querySelector(".pl-card").classList.add("pl-dragging")},320)});
  bar.addEventListener("pointermove",e=>{const d=S.drag;if(!d||d.id!==id)return;d.lastX=e.clientX;
   if(!d.armed){if(Math.abs(e.clientX-d.x0)>8||Math.abs(e.clientY-d.y0)>8){clearTimeout(d.timer);S.drag=null}return}
   const delta=Math.round((e.clientX-d.x0)/PX);if(delta!==0)d.moved=true;if(delta!==d.delta){d.delta=delta;paintDrag()}});
  const fin=(e,cancel)=>{const d=S.drag;if(!d||d.id!==id)return;clearTimeout(d.timer);S.drag=null;
   const card=EL.querySelector(".pl-card");if(card)card.classList.remove("pl-dragging");bar.classList.remove("armed");
   const st=stepOf(id);
   if(cancel){if(d.moved)draw();return}
   if(d.moved&&d.delta){const s=d.mode==="move"?st.s+d.delta:st.s;deplacer(st,s,Math.max(st.e+d.delta,s))}
   else if(d.moved)draw();
   else fiche(st)};
  bar.addEventListener("pointerup",e=>fin(e,false));
  bar.addEventListener("pointercancel",e=>fin(e,true));
 });
}
function tip(st,e){if(!TIP){TIP=document.createElement("div");TIP.className="pl-tip";document.body.appendChild(TIP)}
 if(!st||!e||NARROW){TIP.classList.remove("on");return}
 const y=stepStyle(st.status,st.s,st.e,D.today),et=V.etats[st.group]||{w:""};
 TIP.innerHTML=`<b>${B.esc(st.label)}</b><div style="color:var(--mut)">${B.esc(st.group.replace(/_/g," "))}</div>
 <div class="r" style="margin-top:4px"><span>du</span><span>${fmt(st.s)} → ${fmt(st.e)}</span></div><div class="r"><span>durée</span><span>${Math.round((st.e-st.s+1)/7)} sem.</span></div>
 ${st.fact!=null&&!st.num?`<div class="r"><span>facture</span><span>${fmt(st.fact)}</span></div>`:""}<div class="r"><span>montant</span><b style="display:inline;font-size:12.5px">${B.eur(st.amount)}</b></div>
 <div style="margin-top:4px;display:flex;align-items:center;gap:6px"><i style="display:inline-block;width:16px;height:9px;border-radius:5px;background:${y.bg};border:${y.bd}"></i>${B.esc(st.status||"sans statut")} · dossier ${B.esc(String(et.w).toLowerCase())}</div>`;
 TIP.style.left=Math.min(e.clientX+14,window.innerWidth-256)+"px";TIP.style.top=Math.min(e.clientY+14,window.innerHeight-150)+"px";TIP.classList.add("on")}

// Fiche d'une étape (toucher sur iPhone, clic sur Mac) : détail + décaler sans glisser.
function fiche(st){tip(null);const pr=D.proj[st.pid]||{},y=stepStyle(st.status,st.s,st.e,D.today),fol=followersOf(st.id);
 const deps=st.deps.map(i=>D.info[i]).filter(Boolean),nx=(D.kids[st.id]||[]).map(i=>D.info[i]).filter(Boolean);
 const sh=B.sheet(`<div class="pl-sh"><div style="margin-bottom:10px"><div><h2>${B.esc(st.label)}</h2><div class="meta">${B.esc(st.group.replace(/_/g," "))}${pr.gest?" · "+B.esc(pr.gest):""}</div></div></div>
 <div class="r2"><span>Statut</span><span><i style="display:inline-block;width:16px;height:9px;border-radius:5px;background:${y.bg};border:${y.bd};margin-right:6px"></i>${B.esc(st.status||"sans statut")}</span></div>
 <div class="r2"><span>Dates</span><span>${fmt(st.s)} → ${fmt(st.e)} · ${Math.round((st.e-st.s+1)/7)} sem.</span></div>
 <div class="r2"><span>Montant</span><b>${B.eur(st.amount)} HTVA</b></div>
 ${st.fact!=null&&!st.num?`<div class="r2"><span>Facture prévue</span><span>${fmt(st.fact)}${st.decal?` · ${Math.abs(st.decal)} j ${st.decal<0?"avant":"après"} la fin`:""}</span></div>`:""}
 ${deps.length?`<div class="r2"><span>Dépend de</span><span style="text-align:right">${deps.map(x=>B.esc(x.label)).join("<br>")}</span></div>`:""}
 ${nx.length?`<div class="r2"><span>Ensuite</span><span style="text-align:right">${nx.map(x=>B.esc(x.label)).join("<br>")}</span></div>`:""}
 <div class="meta" style="margin-top:14px">${fol.length?`Décaler cette étape décale aussi ${fol.length} étape${fol.length>1?"s":""} qui en dépend${fol.length>1?"ent":""}.`:"Aucune étape ne dépend de celle-ci."}</div>
 <div class="acts"><button class="btn" data-m="-7">← 1 semaine</button><button class="btn" data-m="7">1 semaine →</button>
 <button class="btn" data-x="-7">Raccourcir d'1 sem.</button><button class="btn" data-x="7">Allonger d'1 sem.</button></div>
 <div class="dts"><label class="field"><span>Début</span><input type="date" id="pl-ds" value="${toIso(st.s)}"></label><label class="field"><span>Fin</span><input type="date" id="pl-de" value="${toIso(st.e)}"></label></div>
 <div class="row" style="justify-content:space-between"><button class="btn y" id="pl-ok">Enregistrer les dates</button><a class="btn" href="https://airtable.com/${B.BASE}/${TE}/${st.id}" target="_blank" rel="noopener">Ouvrir dans Airtable ↗</a></div></div>`);
 sh.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{const n=+b.dataset.m;B.closeSheet();deplacer(st,st.s+n,st.e+n)});
 sh.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const n=+b.dataset.x;B.closeSheet();deplacer(st,st.s,Math.max(st.e+n,st.s))});
 sh.querySelector("#pl-ok").onclick=()=>{const s=toDay(sh.querySelector("#pl-ds").value),e=toDay(sh.querySelector("#pl-de").value);if(s==null||e==null){B.toast("Date incomplète");return}B.closeSheet();deplacer(st,s,Math.max(e,s))};
}

// Les dates à écrire pour une étape : début, fin, et la date de facture qui suit la fin.
function champsDates(st,s,e){const fields={[F.start]:toIso(s),[F.end]:toIso(e)},prev={[F.start]:st.raw.s,[F.end]:st.raw.e},d=factureAu(st,e);
 if(d!=null){fields[F.date]=toIso(d);prev[F.date]=st.raw.d}return{fields,prev}}
// Enregistre l'étape déplacée et décale du même pas (= décalage de sa fin) toutes les étapes qui en dépendent.
async function deplacer(st,s,e){
 if(s===st.s&&e===st.e){draw();return}
 const shift=e-st.e,ups=[{st,s,e}];
 if(shift!==0)followersOf(st.id).forEach(k=>{const i=D.info[k];if(i)ups.push({st:i,s:i.s+shift,e:i.e+shift})});
 ups.forEach(u=>S.pending[u.st.id]={s:u.s,e:u.e});draw();
 const sg=n=>(n>0?"+":"−")+Math.abs(n)+" j";
 const libelle=`« ${st.label.slice(0,34)} » ${s!==st.s?sg(s-st.s):"fin "+sg(shift)}${ups.length>1?` · ${ups.length-1} suivante${ups.length>2?"s":""}`:""}${shift!==0&&factureAu(st,e)!=null?" · facture comprise":""}`;
 const err=EL.querySelector("#pl-err");if(err)err.innerHTML="";
 let ok=true,faits=0;
 // les étapes qui suivent d'abord (sans bruit), l'étape bougée en dernier : « Revenir en arrière » la remet en premier.
 const ordre=ups.slice(1).concat([ups[0]]);
 for(const u of ordre){const main=u===ups[0];
  const c=champsDates(u.st,u.s,u.e);
  try{await B.ecrire(TE,u.st.id,c.fields,{prev:c.prev,silence:!main,
   label:main?libelle:`« ${u.st.label.slice(0,34)} » suit (${sg(shift)})`});faits++}
  catch(_){ok=false}}
 if(!ok&&err)err.innerHTML=`<div class="pl-err" role="alert">Le déplacement de « ${B.esc(st.label)} » n'a pas pu être enregistré en entier. Réessaie dans un instant.</div>`;
 try{await lireTout(true);
  // Airtable peut avoir repoussé lui-même une étape du dossier : sa date de facture suit aussi.
  for(const i of Object.values(D.info)){if(!st.pid||i.pid!==st.pid||!i.raw.e)continue;const d=factureAu(i,i.e);if(d==null||d===i.fact)continue;
   try{await B.ecrire(TE,i.id,{[F.date]:toIso(d)},{prev:{[F.date]:i.raw.d},silence:true,label:"Date de facture"});i.fact=d;i.raw.d=toIso(d);faits++}catch(_){ok=false}}
 }catch(_){}
 if(faits>1)B.grouper(faits,libelle);
 S.pending={};draw();
 if(!ok){const e2=EL.querySelector("#pl-err");if(e2)e2.innerHTML=`<div class="pl-err" role="alert">Le déplacement de « ${B.esc(st.label)} » n'a pas pu être enregistré en entier. Réessaie dans un instant.</div>`}
}

let resizeT=0;
// Recalcul de l'échelle dès que la largeur de la page change (fenêtre agrandie, page qui devient visible…).
function surLargeur(){clearTimeout(resizeT);resizeT=setTimeout(()=>{if(!EL||!D||S.drag||!EL.clientWidth||EL.clientWidth===AVAIL)return;if(!AVAIL)S.first=true;draw()},120)}
window.addEventListener("resize",surLargeur);
let RO=null;

B.page("planning",{charger:async(el)=>{
 EL=el;css();if(!RO&&window.ResizeObserver){RO=new ResizeObserver(surLargeur);RO.observe(el)}
 if(!D)el.innerHTML=`<div class="ph qph"><h1>Projets</h1><div class="qbar tris"><div class="seg"><button onclick="BEGA.go('daily')" aria-pressed="false">Descriptif</button><button aria-pressed="true">Échéancier</button><button onclick="BEGA.go('flux')" aria-pressed="false">Flux</button></div></div></div><div class="sk" style="height:420px"></div>`;
 await lireTout(true);S.pending={};S.drag=null;draw();
}});
})();
