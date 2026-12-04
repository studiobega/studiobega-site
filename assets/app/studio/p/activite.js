/* BEGA · page « Activité & rentabilité » — portée depuis l'interface Airtable (kDrive : Le Système/01_Outils/interface_airtable/activite_rentabilite.tsx).
   Mêmes règles de calcul que le TSX : CA net (CA net HTVA, sinon Montant HTVA), exercice fiscal 1er oct → 30 sept, point mort = charges actives
   récurrentes (hors Ponctuel, hors TVA, hors PRIVÉ), objectif = point mort + marge cible (5 000 €/mois au départ déc. 2026, × 2 par an),
   prospects pondérés = montant × Chance (%) du dossier, taux horaire de référence 95 € HTVA.
   Ajout par rapport au TSX : « Factures non payées » (table Factures, statut ni Payée ni Annulée). */
(()=>{const B=window.BEGA,ID="activite";
const T={ech:"tblG01HrZe3MMSw7N",proj:"tbl8SvCW4xtd7LtuT",charges:"tblgd2JBmD3n2CiDt",contacts:"tbl8azyiLCt376VFn",fact:"tblU7IxRhqkKCbyog"};
const FE={date:"fldBzltthHgeZYkhO",proj:"fldNGhqrruUTWZql9",st:"fldOEtsAuyBwFTPdX",net:"fld7rCXM82KXgVjE7",mt:"fld0QWi6revjgpkrL",st2:"fld2aKSOZQyNzyDzJ",exo:"fldlyxyl5uxMEvBY1",lib:"fldrNinhECDGM0KHT",dos:"flduIC2BQskYPUH5n",h:"fldRBRu2sOzxBKgQ9",phase:"fldu2O54lh2K2Orf1"};
const FP={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",chance:"fldPEBZJ7kuD66dnz",arch:"fldmQtcCQmkKWqvzy",taille:"fldbF3r4JdDfjLds6",statut:"fldDuGuSnzx4mA6XM",mission:"fldEcVBJllnblMAyJ",client:"fldYCmHAFXXB0XP0T",photos:"fldBkgAi6Se1YqZ3l",gest:"fldCjECgaoGG9zx9W"};
const FC={actif:"fldnirDBG0SOamRIj",freq:"fld0bMyZlIwGXNzNc",nom:"fldjQwSlqhRqg5TUd",orig:"fldP6G1hzr5hddfEB",mois:"fld4fHDZuY176FtWb"};
const FF={num:"fldSHGD4wPiMpqoGw",type:"fldZUWbJXHzKFsObo",date:"fldjQzTvqasdt8XdF",client:"fldflrOKY9kC8iNr6",proj:"fld9FcmUb0nkexye6",objet:"fldq9G2q1MDAefpsu",statut:"fldgYLNceBuwOz9Xh",ht:"fldc0sReU3BlsoOoK",ttc:"fldOPRLZvW0t1fbbf"};
const NOM_CONTACT="fldU1i1GYRrQMYd0k";
// paramètres de la page (propriétés du TSX, valeurs par défaut)
const GOAL={m0:5000,mult:2,start:2026*12+11},RATE=95,PAST=6;
const DAY=864e5,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
// couleurs : palette paysage BEGA, douces mais claires
const C={ink:"#151613",mut:"#6B6D66",fait:"#4D6553",eng:"#E3B915",red:"#C2410C",redS:"#E39A7B",grid:"rgba(21,22,19,.08)"};
const PAL=["#5E7F9A","#8E6FA6","#7D9270","#C9784A","#9FB0B4","#B79BCB","#6F8577","#A8916A","#9DB4C9","#C7A0A8","#8FA88C","#D2B48C","#7B8DA6","#B0A0C8","#A6B88F","#C9B79C","#6E88A8","#9C927C","#88A4A0","#C5A3B8"];
const OTHER="#D3D5CE";
const TAILLE=["#C9D6E6","#9FB0B4","#5E7F9A","#E3B915"];
const SIGNED=["Terminé","Permis","Chantier","Démarrage (non facturé)","Conception","Litige","Avant-projet","Esquisse","Exécution"];

/* ---------- outils (identiques au TSX) ---------- */
const euro=n=>(n<0?"−":"")+Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";
const kilo=n=>(n<0?"−":"")+Math.round(Math.abs(n)/1000)+" k€";
const toDay=v=>{if(typeof v!=="string"||v.length<10)return null;const t=Date.UTC(+v.slice(0,4),+v.slice(5,7)-1,+v.slice(8,10));return isNaN(t)?null:Math.round(t/DAY)};
const toMonth=v=>{if(typeof v!=="string"||v.length<7)return null;const y=+v.slice(0,4),m=+v.slice(5,7);return isNaN(y)||isNaN(m)||m<1||m>12?null:y*12+(m-1)};
const mLab=(mi,long)=>{const y=Math.floor(mi/12);return MO[mi%12]+" "+(long?String(y):String(y).slice(2))};
const fDate=day=>{const d=new Date(day*DAY);return d.getUTCDate()+" "+MO[d.getUTCMonth()]+" "+String(d.getUTCFullYear()).slice(2)};
const num=v=>typeof v==="number"?v:0;
const str=v=>v==null?"":Array.isArray(v)?v.map(x=>x&&typeof x==="object"?(x.name||""):String(x)).join(", "):typeof v==="object"?(v.name||""):String(v);
const target=mi=>{const k=mi-GOAL.start;return k<0?0:GOAL.m0*Math.pow(GOAL.mult,k/12)};
const dec=n=>n.toFixed(1).replace(".",",");
const esc=s=>B.esc(s);

/* ---------- état de la page (garde les réglages entre deux rechargements) ---------- */
const S={hz:12,nx:90,sim:{},draft:{},focus:null,tips:[]};
let D=null,EL=null;

/* ---------- style ---------- */
function css(){if(document.getElementById("css-"+ID))return;const s=document.createElement("style");s.id="css-"+ID;s.textContent=`
.act .kpis{grid-template-columns:repeat(3,minmax(0,1fr))}
.act .kpi{align-items:flex-start}.act .kpi .vg{margin-top:2px}
.act .kpi small{display:block;font-size:12px;color:var(--faint);line-height:1.3;margin-top:3px;font-variant-numeric:tabular-nums}
.act .kpi.on{box-shadow:var(--sh),inset 0 0 0 2px var(--y)}
.act .kpi b.r{color:var(--red)}
.act .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.act .hd h3{margin:0;font-size:17px;letter-spacing:-.01em;display:flex;align-items:center;gap:9px}
.act .hd .meta{margin:0}
.act .card{margin-bottom:16px}
.act .figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px 14px;margin:4px 0 10px}
.act .figs div{font-size:12px;color:var(--mut);display:flex;flex-direction:column}
.act .figs div b{font-size:19px;color:var(--ink);font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.act .figs div.big b{font-size:22px}
.act .sw{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px;flex:none}
.act .sw.ln{height:0;border-top:2px dashed var(--red);border-radius:0;vertical-align:3px;width:14px}
.act svg{display:block;width:100%;height:auto;font-family:inherit;touch-action:pan-y}
.act svg text{font-variant-numeric:tabular-nums}
.act .acol .hl{fill:transparent}.act .acol:hover .hl,.act .acol.on .hl{fill:rgba(21,22,19,.05)}
.act .leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;color:var(--mut);margin-top:8px;align-items:center}
.act .pros{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(420px,100%),1fr));gap:0 26px}
.act .pros li{display:flex;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid var(--line);transition:opacity .2s}
.act .pros .nm{flex:1;display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;text-align:left;min-height:42px}
.act .pros .nm .vg{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--pc),0 2px 6px rgba(20,22,18,.12)}
.act .pros .nm span.t{display:flex;flex-direction:column;line-height:1.25;overflow:hidden}
.act .pros .nm b{font-size:14px;font-variant-numeric:tabular-nums}
.act .pros .nm em{font-style:normal;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .pros .sig{font-size:11px;font-weight:700;background:var(--ys);color:#7a6200;border-radius:999px;padding:1px 7px;margin-left:4px}
.act .pros input[type=range]{width:96px;accent-color:var(--pc);height:40px;flex:none}
.act .pros .pc{width:42px;text-align:right;font-weight:650;font-variant-numeric:tabular-nums;font-size:14px;flex:none}
.act .pros .w{width:74px;text-align:right;font-variant-numeric:tabular-nums;font-size:13.5px;flex:none;line-height:1.2}
.act .pros .w small{display:block;color:var(--faint);font-size:11.5px}
.act .rws{display:flex;flex-direction:column}
.act .rws.two-c{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(520px,100%),1fr));gap:0 26px}
.act .rws.two-c .rw:last-child{border-bottom:1px solid var(--line)}
.act .rw{display:flex;align-items:center;gap:12px;padding:7px 0;border-bottom:1px solid var(--line)}
.act .rw:last-child{border-bottom:0}
.act .rw .l{display:flex;align-items:center;gap:10px;width:230px;flex:none;overflow:hidden}
.act .rw .l span{display:flex;flex-direction:column;line-height:1.25;overflow:hidden}
.act .rw .l b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .rw .l em{font-style:normal;font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .rw .bar{flex:1;position:relative;height:12px;border-radius:6px;background:rgba(21,22,19,.06);display:flex;overflow:visible}
.act .rw .bar i{display:block;height:100%}
.act .rw .bar i:first-child{border-radius:6px 0 0 6px}
.act .rw .bar .amk{position:absolute;top:-4px;bottom:-4px;width:2px;border-radius:1px;background:var(--ink)}
.act .rw .bar .amk.r{background:var(--red)}
.act .rw .av{width:118px;white-space:nowrap;text-align:right;flex:none;font-variant-numeric:tabular-nums;line-height:1.2}
.act .rw .av b{font-size:14.5px}.act .rw .av small{display:block;font-size:12px;color:var(--mut)}
.act .rw .av b.r{color:var(--red)}
.act .exo{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.act .exo>div{background:rgba(255,255,255,.6);border-radius:16px;padding:12px 14px;box-shadow:inset 0 0 0 1px var(--line)}
.act .exo>div.cur{box-shadow:inset 0 0 0 2px var(--y)}
.act .exo h4{margin:0;font-size:13px;color:var(--mut);font-weight:600;display:flex;justify-content:space-between}
.act .exo .tt{font-size:22px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin:2px 0 8px}
.act .exo dl{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin:10px 0 0;font-size:13px}
.act .exo dt{color:var(--mut);display:flex;align-items:center}.act .exo dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}
.act .exo dd.r{color:var(--red);font-weight:600}
.act .xbar{position:relative;height:14px;border-radius:7px;background:rgba(21,22,19,.05);display:flex}
.act .xbar i{display:block;height:100%}.act .xbar i:first-child{border-radius:7px 0 0 7px}
.act .xbar i.pot{background:repeating-linear-gradient(135deg,rgba(94,127,154,.35) 0 3px,rgba(94,127,154,.12) 3px 6px)}
.act .xbar .amk{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--red);border-radius:1px}
.act .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.act .two>.card{margin-bottom:0}
.act .donut{display:flex;align-items:center;gap:18px}
.act .donut svg{width:150px;flex:none}
.act .donut ul{list-style:none;margin:0;padding:0;flex:1;font-size:13.5px}
.act .donut li{display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid var(--line)}
.act .donut li:last-child{border:0}
.act .donut li span.k{flex:1}.act .donut li span.n{color:var(--mut);font-size:12.5px;width:78px;text-align:right}
.act .donut li b{width:58px;text-align:right;font-variant-numeric:tabular-nums}.act .donut li em{font-style:normal;width:38px;text-align:right;color:var(--mut);font-variant-numeric:tabular-nums}
.act .com{display:grid;gap:10px}
.act .com>div{display:flex;gap:12px;align-items:flex-start;padding:4px 0}
.act .com b{display:block;font-size:22px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.15}
.act .com b.r{color:var(--red)}
.act .com span{display:block;font-size:13px;color:var(--mut);line-height:1.3}
.act .com strong{font-size:13.5px;font-weight:600;display:block}
.act .nx{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(400px,100%),1fr));gap:0 26px}
.act .nx li{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line);min-height:50px}
.act .nx .d{width:70px;flex:none;font-size:12.5px;font-variant-numeric:tabular-nums;color:var(--mut);line-height:1.2}
.act .nx .d.r{color:var(--red);font-weight:600}
.act .nx .t{flex:1;display:flex;flex-direction:column;line-height:1.25;overflow:hidden}
.act .nx .t b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .nx .t em{font-style:normal;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .nx .m{font-variant-numeric:tabular-nums;font-weight:600;font-size:14px;flex:none}
.act-tip{position:fixed;z-index:50;pointer-events:none;background:rgba(255,255,255,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:14px;box-shadow:0 10px 34px rgba(20,22,18,.16),inset 0 0 0 .5px rgba(0,0,0,.06);padding:9px 12px;font-size:12.5px;line-height:1.5;min-width:230px;max-width:320px;opacity:0;transition:opacity .12s;font-variant-numeric:tabular-nums}
.act-tip.on{opacity:1}
.act-tip .h{font-weight:700;font-size:13px;margin-bottom:2px}
.act-tip .r{display:flex;justify-content:space-between;gap:12px;white-space:nowrap}.act-tip .r span:last-child{flex:none}.act-tip .r span:first-child{display:flex;align-items:center;gap:6px;color:#4a4c45;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.act-tip .r i{width:9px;height:9px;border-radius:3px;flex:none;display:inline-block}
.act-tip .s{border-top:1px solid rgba(21,22,19,.1);margin:4px 0 2px}
.act-tip .r.t{font-weight:700}.act-tip .r.g{color:var(--mut)}.act-tip .rr{color:var(--red)}
@media (max-width:820px){
 .act .two{grid-template-columns:1fr}
 .act .pros{grid-template-columns:1fr}
 .act .nx{grid-template-columns:1fr}
 .act .rw .l{width:150px}
 .act .rw .av{width:92px}
 .act .pros input[type=range]{width:74px}
 .act .pros .w{width:60px}
 .act .donut{flex-direction:column;align-items:stretch}.act .donut svg{width:170px;margin:0 auto}
 .act .kpis{grid-template-columns:1fr 1fr;gap:10px}
 .act .kpi{padding:11px 12px;gap:10px}.act .kpi b{font-size:20px}.act .kpi .vg{--s:30px!important}
}
`;document.head.appendChild(s)}

/* ---------- infobulle (souris et doigt) ---------- */
let TIP=null;
function tipEl(){if(!TIP||!document.body.contains(TIP)){TIP=document.createElement("div");TIP.className="act-tip";document.body.appendChild(TIP)}return TIP}
function tipShow(html,x,y){const t=tipEl();t.innerHTML=html;t.classList.add("on");const w=t.offsetWidth,h=t.offsetHeight,vw=innerWidth,vh=innerHeight;
 let L=x+16,Tp=y-h-12;if(L+w>vw-8)L=x-w-16;if(L<8)L=8;if(Tp<8)Tp=y+18;if(Tp+h>vh-8)Tp=vh-h-8;t.style.left=L+"px";t.style.top=Tp+"px"}
function tipHide(){if(TIP)TIP.classList.remove("on");if(EL)EL.querySelectorAll(".acol.on").forEach(c=>c.classList.remove("on"))}
function tip(html){S.tips.push(html);return ` data-t="${S.tips.length-1}"`}
const rowT=(sw,lab,val,cls)=>`<div class="r${cls?" "+cls:""}"><span>${sw?`<i style="background:${sw}"></i>`:""}${lab}</span><span>${val}</span></div>`;
function bindTips(el){if(el.dataset.tips)return;el.dataset.tips=1;
 const at=e=>{const n=e.target.closest&&e.target.closest("[data-t]");if(!n||!el.contains(n)){tipHide();return}
  const h=S.tips[+n.dataset.t];if(h==null)return;el.querySelectorAll(".acol.on").forEach(c=>c!==n&&c.classList.remove("on"));if(n.classList.contains("acol"))n.classList.add("on");tipShow(h,e.clientX,e.clientY)};
 el.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")at(e)});
 el.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")at(e)});
 el.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")tipHide()});
 addEventListener("scroll",tipHide,{passive:true});
 document.addEventListener("pointerdown",e=>{if(EL&&!EL.contains(e.target))tipHide()});
}

/* ---------- photos des dossiers ---------- */
function photo(pid){const p=D&&D.pById[pid];const a=p&&p.fields[FP.photos];if(!Array.isArray(a)||!a.length)return"";const x=a[0];return(x.thumbnails&&(x.thumbnails.large||x.thumbnails.small)||{}).url||x.url||""}
function vigP(pid,taille,lab){const u=pid?photo(pid):"";return u?B.vig("projet",{img:u,taille}):B.vig("projet",{taille})}

/* ---------- données et calculs ---------- */
async function lireTout(frais){const o=frais?{frais:1}:undefined;
 const [ech,proj,chg,ctc,fac]=await Promise.all([
  B.lire(T.ech,{"fields[]":Object.values(FE)},o),B.lire(T.proj,{"fields[]":Object.values(FP)},o),B.lire(T.charges,{"fields[]":Object.values(FC)},o),
  B.lire(T.contacts,{"fields[]":[NOM_CONTACT]},o),B.lire(T.fact,{"fields[]":Object.values(FF)},o)]);
 return {ech,proj,chg,ctc,fac}}

function calculer(R){
 const pById={},cName={};R.proj.forEach(r=>pById[r.id]=r);R.ctc.forEach(r=>cName[r.id]=str(r.fields[NOM_CONTACT]));
 const now=new Date(),cur=now.getFullYear()*12+now.getMonth(),today=Math.round(Date.now()/DAY);
 // point mort : charges mensuelles (useChargesMois)
 let charges=0;R.chg.forEach(r=>{const f=r.fields,freq=B.sel(f[FC.freq]);
  if(!freq||freq==="Ponctuel"||str(f[FC.nom])==="TVA")return;if(f[FC.actif]!==true||B.sel(f[FC.orig])==="PRIVÉ")return;charges+=num(f[FC.mois])});
 // Chance (%) par dossier (useChance)
 const chance={};R.proj.forEach(r=>{const v=r.fields[FP.chance];if(typeof v==="number")chance[r.id]=v});
 // lignes mensuelles (useMonthly) : cur-18 → cur+36
 const first=cur-18,lastM=cur+36,rows=[];for(let mi=first;mi<=lastM;mi++)rows.push({mi,fait:0,engage:0,pot:0,potW:0});
 R.ech.forEach(r=>{const f=r.fields,st=B.sel(f[FE.st]);if(!st)return;const mi=toMonth(f[FE.date]);if(mi===null||mi<first||mi>lastM)return;
  let v=num(f[FE.net]);if(!v)v=num(f[FE.mt]);const row=rows[mi-first];
  if(st==="Facturé"||st==="Payé"||st==="Réalisé")row.fait+=v;else if(st==="Engagé"||st==="À facturer")row.engage+=v;
  else if(st==="Potentiel"){row.pot+=v;const l=f[FE.proj],pid=Array.isArray(l)&&l.length?l[0]:"";row.potW+=v*(chance[pid]||0)}});
 // prospects (un par dossier, couleur figée par taille d'offre)
 const m={};R.ech.forEach(r=>{const f=r.fields;if(B.sel(f[FE.st])!=="Potentiel")return;const mi=toMonth(f[FE.date]);if(mi===null)return;
  const l=f[FE.proj],pid=Array.isArray(l)&&l.length?l[0]:null;const p=pid&&pById[pid];if(!p||p.fields[FP.arch]===true)return;
  let v=num(f[FE.net]);if(!v)v=num(f[FE.mt])-num(f[FE.st2]);if(v<=0)return;
  if(!m[pid]){const ch=p.fields[FP.chance];m[pid]={id:pid,code:str(p.fields[FP.code]),name:str(p.fields[FP.nom]),chance:typeof ch==="number"?ch:0,color:OTHER,byMonth:{},total:0}}
  m[pid].byMonth[mi]=(m[pid].byMonth[mi]||0)+v;m[pid].total+=v});
 const pros=Object.values(m).sort((a,b)=>b.total-a.total||a.code.localeCompare(b.code));pros.forEach((p,i)=>p.color=i<PAL.length?PAL[i]:OTHER);
 // exercices et prochaines factures (Echeancier)
 const ex={},open=[];
 R.ech.forEach(r=>{const f=r.fields,st=B.sel(f[FE.st]);if(!st)return;let v=num(f[FE.net]);if(!v)v=num(f[FE.mt]);const d=toDay(f[FE.date]);
  const op=st==="Engagé"||st==="À facturer",done=st==="Facturé"||st==="Payé"||st==="Réalisé",exo=str(f[FE.exo]);
  if(exo){if(!ex[exo])ex[exo]={fait:0,engage:0,pot:0};if(done)ex[exo].fait+=v;else if(op)ex[exo].engage+=v;else if(st==="Potentiel")ex[exo].pot+=v}
  if(op&&d!==null){const full=str(f[FE.lib]),parts=full.split(" – ");const dossier=str(f[FE.dos]).replace(/_/g," ")||parts[0];
   const step=parts.length>2?parts.slice(2).join(" – "):full;const l=f[FE.proj];open.push({id:r.id,pid:Array.isArray(l)&&l.length?l[0]:"",dossier,step,day:d,v,late:d<today})}});
 open.sort((a,b)=>a.day-b.day);
 const exos=Object.keys(ex).sort().slice(-4).map(k=>Object.assign({k},ex[k]));
 // rentabilité par dossier
 const rm={};R.ech.forEach(r=>{const f=r.fields,st=B.sel(f[FE.st]);if(!st||st==="Potentiel"||st==="Abandonné")return;const k=str(f[FE.dos]).replace(/_/g," ");if(!k)return;
  let v=num(f[FE.net]);if(!v)v=num(f[FE.mt])-num(f[FE.st2]);const l=f[FE.proj];
  if(!rm[k])rm[k]={ca:0,h:0,pid:Array.isArray(l)&&l.length?l[0]:""};rm[k].ca+=v;rm[k].h+=num(f[FE.h])});
 const rAll=Object.keys(rm).map(k=>Object.assign({k},rm[k],{eh:rm[k].h>0?rm[k].ca/rm[k].h:0}));
 const withH=rAll.filter(x=>x.h>0&&x.ca>0).sort((a,b)=>b.eh-a.eh),without=rAll.filter(x=>x.h<=0&&x.ca>0).length;
 const rCa=withH.reduce((a,x)=>a+x.ca,0),rH=withH.reduce((a,x)=>a+x.h,0);
 const rent={withH,without,avg:rH>0?rCa/rH:0,h:rH};
 // par type de mission (phase)
 const tm={};R.ech.forEach(r=>{const f=r.fields,st=B.sel(f[FE.st]);if(!st||st==="Potentiel"||st==="Abandonné")return;const k=B.sel(f[FE.phase])||"Non classé";
  let v=num(f[FE.net]);if(!v)v=num(f[FE.mt])-num(f[FE.st2]);const h=num(f[FE.h]);if(!tm[k])tm[k]={ca:0,h:0,hCa:0};tm[k].ca+=v;if(h>0){tm[k].h+=h;tm[k].hCa+=v}});
 const types=Object.keys(tm).map(k=>Object.assign({k},tm[k])).filter(x=>x.ca>0).sort((a,b)=>b.ca-a.ca);
 // tailles de mission
 const tl={};R.proj.forEach(r=>{const f=r.fields,k=str(f[FP.taille]),st=B.sel(f[FP.statut]);if(!k||st==="Abandonné"||st==="Référence")return;
  if(!tl[k])tl[k]={n:0,v:0,items:[]};const v=num(f[FP.mission]);tl[k].n++;tl[k].v+=v;if(v>0)tl[k].items.push({id:r.id,code:str(f[FP.code]),v})});
 const tailles=Object.keys(tl).sort().map(k=>Object.assign({k:k.replace(/^\d · /,"")},tl[k],{items:tl[k].items.sort((a,b)=>b.v-a.v)}));
 // commercial
 let won=0,lost=0,wonV=0,lostV=0,pendN=0,pendV=0,wonPos=0;const byClient={};
 R.proj.forEach(r=>{const f=r.fields,code=str(f[FP.code]);if(!code||code.indexOf("REF")===0)return;const st=B.sel(f[FP.statut]),v=num(f[FP.mission]);
  if(SIGNED.indexOf(st)>=0){won++;wonV+=v;if(v>0)wonPos++;const cl=(f[FP.client]||[]).map(id=>cName[id]||"").join(", ");const c=cl.split(",")[0].trim()||code;if(v>0)byClient[c]=(byClient[c]||0)+v}
  else if(st==="Abandonné"){lost++;lostV+=v}else if((st==="Prospect"||st==="Offre en cours")&&v>0){pendN++;pendV+=v}});
 const clients=Object.keys(byClient).map(k=>({k,v:byClient[k]})).sort((a,b)=>b.v-a.v),ctot=clients.reduce((a,c)=>a+c.v,0)||1,top3=clients.slice(0,3);
 const com={won,lost,wonV,lostV,pendN,pendV,wonPos,top3,share:top3.reduce((a,c)=>a+c.v,0)/ctot,nClients:clients.length};
 // factures non payées (ajout : table Factures)
 const unpaid=R.fac.filter(r=>{const f=r.fields,st=B.sel(f[FF.statut]);return st&&st!=="Payée"&&!/^Annul/.test(st)&&B.sel(f[FF.type])!=="Note de crédit"}).map(r=>{const f=r.fields,d=toDay(f[FF.date]);
  const l=f[FF.proj],pid=Array.isArray(l)&&l.length?l[0]:"";return {id:r.id,pid,num:str(f[FF.num]),client:(f[FF.client]||[]).map(id=>cName[id]||"").filter(Boolean).join(", "),
   objet:str(f[FF.objet]),st:B.sel(f[FF.statut]),ttc:num(f[FF.ttc])||num(f[FF.ht]),day:d,age:d===null?null:today-d}}).sort((a,b)=>(a.day||0)-(b.day||0));
 return {pById,cur,today,charges,chance,rows,pros,exos,open,rent,types,tailles,com,unpaid};
}

/* ---------- KPIs (ligne de chiffres clés) ---------- */
function kpis(){const {rows,cur,charges}=D;
 const fy0=cur%12>=9?Math.floor(cur/12)*12+9:(Math.floor(cur/12)-1)*12+9;
 const fy=rows.filter(r=>r.mi>=fy0&&r.mi<fy0+12);
 const fait=fy.reduce((a,r)=>a+r.fait,0),eng=fy.reduce((a,r)=>a+r.engage,0),obj=fy.reduce((a,r)=>a+charges+target(r.mi),0);
 const marge=fait+eng-charges*12,ahead=rows.filter(r=>r.mi>=cur).reduce((a,r)=>a+r.engage,0);
 const w12=rows.filter(r=>r.mi>=cur&&r.mi<cur+12),pot12=w12.reduce((a,r)=>a+r.pot,0),pot12W=w12.reduce((a,r)=>a+r.potW,0);
 const covered=charges>0?ahead/charges:0,exo=String(Math.floor(fy0/12)).slice(2)+"-"+String(Math.floor(fy0/12)+1).slice(2);
 const pct=obj>0?Math.round(((fait+eng)/obj)*100):0;
 const unp=D.unpaid.reduce((a,x)=>a+x.ttc,0),late=D.unpaid.filter(x=>x.age!=null&&x.age>30).length;
 D.k={exo,fait,eng,marge,pct,obj,ahead,pot12W};
 const k=(g,o,big,lab,small,red,on)=>`<div class="kpi${on?" on":""}">${B.vig(g,Object.assign({taille:36},o||{}))}<div><b class="${red?"r":""}">${big}</b><span>${lab}</span><small>${small}</small></div></div>`;
 return `<div class="kpis">
 ${k("euro",0,euro(fait+eng),"CA exercice "+exo,"facturé "+kilo(fait)+" · engagé "+kilo(eng),false,true)}
 ${k("courbe",0,pct+" %","Objectif exercice "+exo,"objectif "+kilo(obj)+" (point mort + marge cible)",pct<100)}
 ${k(marge<0?"alerte":"check",0,euro(marge),"Marge exercice "+exo,"après 12 mois de charges à "+euro(charges),marge<0)}
 ${k("colonne",{couleur:"gantt",glyphe:"gantt"},euro(ahead),"Carnet de commandes","engagé à venir · "+dec(covered)+" mois de charges")}
 ${k("offre",0,euro(pot12W),"Prospects pondérés 12 mois","brut "+kilo(pot12)+" d’ici "+mLab(cur+11)+(charges>0?" · "+dec(pot12W/charges)+" mois de charges":""))}
 ${k(late?"alerte":"envoi",0,euro(unp),"Factures non payées",D.unpaid.length+(D.unpaid.length>1?" factures":" facture")+(late?" · "+late+" à plus de 30 jours":""),late>0)}
 </div>`}

/* ---------- CA net par mois ---------- */
function chartW(){const w=EL&&EL.clientWidth?EL.clientWidth:(innerWidth>820?Math.min(1240,innerWidth-248-2*Math.min(46,innerWidth*.036)):innerWidth-32);return Math.max(300,Math.round(w-36))}
const eff=p=>S.sim[p.id]?1:S.draft[p.id]!==undefined?S.draft[p.id]/100:p.chance;
function caData(){const {cur,rows,charges}=D,hz=S.hz;
 const months=Array.from({length:hz},(_,i)=>cur+i),all=Array.from({length:PAST+hz},(_,i)=>cur-PAST+i);
 const inWin=p=>months.reduce((s,mi)=>s+(p.byMonth[mi]||0),0);
 const shown=D.pros.map(p=>({p,brut:inWin(p),w:inWin(p)*eff(p)})).filter(x=>x.brut>0).sort((a,b)=>b.w-a.w||b.brut-a.brut);
 const order=shown.map(x=>x.p);
 const cols=all.map(mi=>{const r=rows.find(x=>x.mi===mi)||{fait:0,engage:0};
  const segs=(mi<cur?[]:order).map(p=>({p,full:p.byMonth[mi]||0,v:(p.byMonth[mi]||0)*eff(p)})).filter(s=>s.full>0);
  return {mi,base:r.fait+r.engage,fait:r.fait,engage:r.engage,segs,w:segs.reduce((s,x)=>s+x.v,0),full:segs.reduce((s,x)=>s+x.full,0)}});
 const fut=cols.filter(c=>c.mi>=cur);
 return {shown,cols,sumPast:cols.filter(c=>c.mi<cur).reduce((s,c)=>s+c.fait+c.engage,0),sumBase:fut.reduce((s,c)=>s+c.base,0),
  sumW:fut.reduce((s,c)=>s+c.w,0),sumFull:fut.reduce((s,c)=>s+c.full,0),charges}}
function caFigs(X){const hz=S.hz,covered=X.charges>0?(X.sumBase+X.sumW)/X.charges:0;
 const f=(sw,lab,v,big)=>`<div class="${big?"big":""}"><span>${sw?`<i class="sw" style="${sw}"></i>`:""}${lab}</span><b>${v}</b></div>`;
 return f("background:"+C.fait,"facturé 6 derniers mois",kilo(X.sumPast))+f("background:"+C.eng,"engagé "+hz+" mois",kilo(X.sumBase))
  +f("background:linear-gradient(90deg,"+PAL.slice(0,4).join(",")+")","+ prospects pondérés",kilo(X.sumW))+f("","= projeté",kilo(X.sumBase+X.sumW),1)
  +f("","couvre",dec(covered)+" / "+hz+" mois<span style='font-size:12px;color:var(--mut);font-weight:400'> de charges</span>")}
function caSvg(X){const {cols,charges}=X,cur=D.cur,hz=S.hz,n=PAST+hz;
 const W=chartW(),H=W<560?240:270,padL=W<560?36:46,top=24,bot=24,fs=W<560?10:11;
 const max=Math.max(1,charges*1.15,...cols.map(c=>c.base+c.w));const bw=(W-padL)/n,y=v=>top+((max-v)/max)*(H-top-bot);
 const step=Math.max(1,Math.ceil(46/bw)),labels=n<=18&&bw>=30;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="CA net par mois : facturé, engagé et prospects pondérés">`;
 [max,max/2,0].forEach(v=>{s+=`<line x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${v===0?"rgba(21,22,19,.35)":C.grid}" stroke-width="${v===0?1:.8}"/><text x="${padL-6}" y="${y(v)+4}" text-anchor="end" font-size="${fs}" fill="${C.mut}">${kilo(v)}</text>`});
 const xNow=padL+PAST*bw;
 s+=`<rect x="${xNow}" y="${top-16}" width="${bw*hz}" height="${H-top+8}" fill="rgba(227,185,21,.06)" rx="8"/><line x1="${xNow}" x2="${xNow}" y1="${top-16}" y2="${H-bot+4}" stroke="#A3A59E" stroke-width=".8" stroke-dasharray="2 2"/><text x="${xNow+5}" y="${top-5}" font-size="${fs-1}" fill="${C.mut}">aujourd’hui</text>`;
 S.tips=S.tips||[];
 cols.forEach((c,i)=>{const x=padL+i*bw+bw*.16,w=Math.max(bw*.68,2);let acc=0,parts="";
  const rad=Math.min(3,w/4);
  if(c.fait>0){parts+=`<rect x="${x}" y="${y(c.fait)}" width="${w}" height="${y(0)-y(c.fait)}" fill="${C.fait}" class="b0"/>`;acc+=c.fait}
  if(c.engage>0){parts+=`<rect x="${x}" y="${y(acc+c.engage)}" width="${w}" height="${y(acc)-y(acc+c.engage)}" fill="${C.eng}" class="b0"/>`;acc+=c.engage}
  c.segs.forEach(sg=>{if(sg.v<=0)return;parts+=`<rect x="${x}" y="${y(acc+sg.v)}" width="${w}" height="${Math.max(y(acc)-y(acc+sg.v)-.7,.7)}" fill="${sg.p.color}" data-p="${sg.p.id}"/>`;acc+=sg.v});
  const tot=c.base+c.w;
  let h=`<div class="h">${B.cap(mLab(c.mi,true))}</div>`;
  if(c.fait>0)h+=rowT(C.fait,"facturé",euro(c.fait));if(c.engage>0)h+=rowT(C.eng,"engagé",euro(c.engage));
  c.segs.forEach(sg=>h+=rowT(sg.p.color,esc(sg.p.code)+" · "+Math.round(eff(sg.p)*100)+" %",euro(sg.v)+` <span style="color:#A3A59E">/ ${kilo(sg.full)}</span>`));
  h+=`<div class="s"></div>`+rowT("",c.mi<cur?"total":"projeté",`<span class="${tot<charges?"rr":""}">${euro(tot)}</span>`,"t");
  if(c.mi>=cur)h+=rowT("","si tout signe",euro(c.base+c.full),"g");
  h+=rowT("","point mort",euro(charges),"g");
  s+=`<g class="acol"${tip(h)}><rect class="hl" x="${padL+i*bw}" y="${top-16}" width="${bw}" height="${H-top+8}" rx="6"/>${parts}`;
  if(tot>0&&labels)s+=`<text x="${x+w/2}" y="${y(tot)-5}" text-anchor="middle" font-size="${fs-1}" fill="${C.mut}">${kilo(tot)}</text>`;
  if(c.w>0&&c.base>0&&labels&&y(0)-y(c.base)>=14)s+=`<text x="${x+w/2}" y="${y(c.base)+11}" text-anchor="middle" font-size="${fs-2}" font-weight="700" fill="${C.ink}" style="pointer-events:none">${kilo(c.base)}</text>`;
  if(i%step===0)s+=`<text x="${padL+i*bw+bw/2}" y="${H-7}" text-anchor="middle" font-size="${fs}" fill="${c.mi===cur?C.ink:C.mut}" font-weight="${c.mi===cur?600:400}">${mLab(c.mi)}</text>`;
  s+=`</g>`});
 s+=`<line x1="${padL}" x2="${W}" y1="${y(charges)}" y2="${y(charges)}" stroke="#fff" stroke-width="3" style="pointer-events:none"/><line x1="${padL}" x2="${W}" y1="${y(charges)}" y2="${y(charges)}" stroke="${C.red}" stroke-width="1.3" stroke-dasharray="5 3" style="pointer-events:none"/>`;
 return s+`</svg>`}
function prosRow(x){const p=x.p,on=!!S.sim[p.id],pct=S.draft[p.id]!==undefined?S.draft[p.id]:Math.round(p.chance*100);
 return `<li data-pid="${p.id}" style="--pc:${p.color}">
 <button class="nm" type="button" title="${on?"Simulation « signé » : touche pour revenir au %":"Et s’il signe ? Touche pour le compter à 100 %"}">${vigP(p.id,34)}<span class="t"><b>${esc(p.code)}${on?'<span class="sig">signé ?</span>':""}</b><em>${esc(p.name)}</em></span></button>
 <input type="range" min="0" max="100" step="5" value="${pct}" ${on?"disabled":""} aria-label="Chance de ${esc(p.code)}">
 <span class="pc">${on?100:pct} %</span><span class="w"><b>${kilo(x.w)}</b><small>/ ${kilo(x.brut)}</small></span></li>`}
function drawCA(){const box=EL.querySelector("#act-ca");if(!box)return;S.tips=S.tips.filter((_,i)=>i<(S.tipBase||0));
 const X=caData();
 box.innerHTML=`<div class="hd"><h3>${B.vig("courbe",{taille:26})} CA net par mois</h3><div class="seg" role="group" aria-label="Horizon">${[6,12,24].map(o=>`<button type="button" data-hz="${o}" aria-pressed="${S.hz===o}">${o} mois</button>`).join("")}</div></div>
 <div class="meta" style="margin:-4px 0 6px">6 mois passés · ${S.hz} mois à venir · prospects = montant × chance</div>
 <div class="figs">${caFigs(X)}</div><div class="chart">${caSvg(X)}</div>
 <div class="leg"><span><i class="sw" style="background:${C.fait}"></i>facturé</span><span><i class="sw" style="background:${C.eng}"></i>engagé</span><span><i class="sw ln"></i>charges ${euro(X.charges)}/mois</span><span>chiffre gris au-dessus = engagé + prospects · chiffre gras dans le jaune = engagé seul</span><span>${kilo(X.sumW)} pondéré · ${kilo(X.sumFull)} si tout signe</span></div>
 ${X.shown.length?`<h2 class="sec" style="margin:18px 0 4px">Prospects <span class="n">${X.shown.length}</span><span style="text-transform:none;letter-spacing:0;font-weight:400">· touche un dossier : et s’il signe ? · glisse : sa chance</span></h2><ul class="pros">${X.shown.map(prosRow).join("")}</ul>`:`<div class="empty">Aucune facture potentielle dans les ${S.hz} prochains mois.</div>`}`;
 box.querySelectorAll("[data-hz]").forEach(b=>b.onclick=()=>{S.hz=+b.dataset.hz;drawCA()});
 const ul=box.querySelector(".pros");if(!ul)return;
 const focus=id=>{S.focus=id;box.querySelectorAll("svg [data-p]").forEach(r=>r.style.opacity=!id||r.dataset.p===id?1:.15);box.querySelectorAll("svg .b0").forEach(r=>r.style.opacity=id?.3:1);
  ul.querySelectorAll("li").forEach(li=>li.style.opacity=!id||li.dataset.pid===id?1:.55)};
 ul.addEventListener("pointerover",e=>{if(e.pointerType==="touch")return;const li=e.target.closest("li");if(li)focus(li.dataset.pid)});
 ul.addEventListener("pointerleave",()=>focus(null));
 ul.querySelectorAll("li").forEach(li=>{const id=li.dataset.pid,p=D.pros.find(x=>x.id===id),inp=li.querySelector("input");
  li.querySelector(".nm").onclick=()=>{S.sim[id]=!S.sim[id];drawCA();if(S.sim[id])focus(id)};
  inp.addEventListener("pointerdown",()=>focus(id));
  inp.addEventListener("input",()=>{S.draft[id]=+inp.value;li.querySelector(".pc").textContent=inp.value+" %";
   const X2=caData(),row=X2.shown.find(x=>x.p.id===id);if(row)li.querySelector(".w b").textContent=kilo(row.w);
   S.tips=S.tips.filter((_,i)=>i<(S.tipBase||0));box.querySelector(".chart").innerHTML=caSvg(X2);box.querySelector(".figs").innerHTML=caFigs(X2);focus(id)});
  inp.addEventListener("change",()=>commit(p,+inp.value))})}
async function commit(p,v){if(Math.round(p.chance*100)===v){delete S.draft[p.id];return}
 const old=p.chance;
 try{await B.ecrire(T.proj,p.id,{[FP.chance]:v/100},{label:"Chance "+p.code+" : "+Math.round(old*100)+" → "+v+" %",prev:{[FP.chance]:D.pById[p.id].fields[FP.chance]==null?null:old}});
  p.chance=v/100;D.pById[p.id].fields[FP.chance]=v/100;D.chance[p.id]=v/100;delete S.draft[p.id];
  // les lignes mensuelles pondérées dépendent de la chance : recalcul local puis redessin des chiffres clés
  recalcPotW();EL.querySelector("#act-kpis").innerHTML=kpis();drawCA()}
 catch(_){B.toast("Pas enregistré");delete S.draft[p.id];drawCA()}}
function recalcPotW(){D.rows.forEach(r=>r.potW=0);const first=D.rows[0].mi,last=D.rows[D.rows.length-1].mi;
 (D.R.ech||[]).forEach(r=>{const f=r.fields;if(B.sel(f[FE.st])!=="Potentiel")return;const mi=toMonth(f[FE.date]);if(mi===null||mi<first||mi>last)return;
  let v=num(f[FE.net]);if(!v)v=num(f[FE.mt]);const l=f[FE.proj],pid=Array.isArray(l)&&l.length?l[0]:"";D.rows[mi-first].potW+=v*(D.chance[pid]||0)})}

/* ---------- par exercice ---------- */
function exos(){const ch12=D.charges*12,{exos}=D;if(!exos.length)return `<div class="empty">Aucune étape datée dans l'Échéancier.</div>`;
 const maxEx=Math.max(1,ch12,...exos.map(e=>e.fait+e.engage+e.pot));const curK=D.k&&D.k.exo;
 return `<div class="exo">${exos.map(e=>{const tot=e.fait+e.engage,marge=tot-ch12,pc=v=>(v/maxEx*100)+"%";
  const h=`<div class="h">Exercice ${esc(e.k)}</div>`+rowT(C.fait,"facturé",euro(e.fait))+rowT(C.eng,"engagé",euro(e.engage))+rowT("rgba(94,127,154,.45)","offres en attente",euro(e.pot))+`<div class="s"></div>`+rowT("","total",euro(tot),"t")+rowT(C.red,"point mort",euro(ch12),"g")+rowT("","marge",`<span class="${marge<0?"rr":""}">${euro(marge)}</span>`);
  return `<div class="${e.k===curK?"cur":""}"${tip(h)}><h4><span>Exercice ${esc(e.k)}</span><span>${e.k===curK?"en cours":""}</span></h4><div class="tt">${euro(tot)}</div>
  <div class="xbar"><i style="width:${pc(e.fait)};background:${C.fait}"></i><i style="width:${pc(e.engage)};background:${C.eng}"></i><i class="pot" style="width:${pc(e.pot)}"></i><span class="amk" style="left:${pc(ch12)}"></span></div>
  <dl><dt><i class="sw" style="background:${C.fait}"></i>Facturé</dt><dd>${euro(e.fait)}</dd><dt><i class="sw" style="background:${C.eng}"></i>Engagé</dt><dd>${euro(e.engage)}</dd>
  <dt>Marge</dt><dd class="${marge<0?"r":""}">${euro(marge)}</dd><dt><i class="sw" style="background:rgba(94,127,154,.45)"></i>Offres en attente</dt><dd style="color:var(--mut)">${euro(e.pot)}</dd></dl></div>`}).join("")}</div>
 <div class="leg"><span><i class="sw ln" style="border-top-style:solid"></i>point mort ${kilo(ch12)} par exercice</span><span><i class="sw" style="background:repeating-linear-gradient(135deg,rgba(94,127,154,.45) 0 3px,rgba(94,127,154,.12) 3px 6px)"></i>offres en attente</span></div>`}

/* ---------- rentabilité par dossier ---------- */
function rent(){const R=D.rent;if(!R.withH.length)return `<div class="empty">Aucune étape n’a encore d’heures prévues. Dès qu’elles sont saisies dans l’Échéancier, le € par heure de chaque dossier s’affiche ici.</div>`;
 const max=Math.max(RATE*1.5,...R.withH.map(x=>x.eh));
 return `<div class="rws two-c">${R.withH.map(x=>{const lo=x.eh<RATE,p=D.pById[x.pid],nm=p?str(p.fields[FP.nom]):"";
  const h=`<div class="h">${esc(x.k)}</div>`+rowT("","CA net",euro(x.ca))+rowT("","heures prévues",Math.round(x.h)+" h")+`<div class="s"></div>`+rowT(lo?C.redS:C.eng,"€ par heure",euro(x.eh)+"/h","t")+rowT("","référence",euro(RATE)+"/h","g");
  return `<div class="rw"${tip(h)}><div class="l">${vigP(x.pid,34)}<span><b>${esc(x.k)}</b>${nm?`<em>${esc(nm)}</em>`:""}</span></div>
  <div class="bar"><i style="width:${x.eh/max*100}%;background:${lo?C.redS:C.eng};border-radius:6px"></i><span class="amk" style="left:${RATE/max*100}%"></span></div>
  <div class="av"><b class="${lo?"r":""}">${euro(x.eh)}/h</b><small>${kilo(x.ca)} · ${Math.round(x.h)} h</small></div></div>`}).join("")}</div>
 <div class="leg"><span><i class="sw" style="background:${C.eng}"></i>au-dessus de ${euro(RATE)}/h</span><span><i class="sw" style="background:${C.redS}"></i>en dessous</span><span><i class="sw" style="width:2px;background:${C.ink}"></i>taux de référence</span>${R.without>0?`<span>${R.without} dossiers sans heures saisies, pas comptés</span>`:""}</div>`}

/* ---------- taille des missions (anneau) ---------- */
function tailles(){const rows=D.tailles;if(!rows.length)return `<div class="empty">Aucun dossier avec des honoraires.</div>`;
 const total=rows.reduce((s,r)=>s+r.v,0)||1,count=rows.reduce((s,r)=>s+r.n,0),R=42,Cc=2*Math.PI*R,GAP=.9;let acc=0,segs="";
 rows.forEach((r,i)=>r.items.forEach(it=>{const len=it.v/total*Cc,draw=len>GAP*2?len-GAP:len*.6,p=D.pById[it.id],nm=p?str(p.fields[FP.nom]):"";
  const h=`<div class="h">${esc(it.code)}</div>${nm?`<div style="color:#6B6D66;margin-bottom:3px">${esc(nm)}</div>`:""}`+rowT(TAILLE[i%4],esc(r.k),euro(it.v))+rowT("","part",Math.round(it.v/total*100)+" %","g");
  segs+=`<circle${tip(h)} cx="60" cy="60" r="${R}" fill="none" stroke="${TAILLE[i%4]}" stroke-width="22" stroke-dasharray="${draw} ${Cc-draw}" stroke-dashoffset="${-acc}" transform="rotate(-90 60 60)"/>`;acc+=len}));
 return `<div class="meta" style="margin:-6px 0 10px">${count} dossiers · un segment par dossier</div><div class="donut"><svg viewBox="0 0 120 120" role="img" aria-label="Part des honoraires par taille de mission">${segs}<text x="60" y="58" text-anchor="middle" font-size="13" font-weight="700" fill="${C.ink}">${kilo(total)}</text><text x="60" y="71" text-anchor="middle" font-size="7.5" fill="${C.mut}">honoraires</text></svg>
 <ul>${rows.map((r,i)=>`<li><span class="dot" style="background:${TAILLE[i%4]}"></span><span class="k">${esc(r.k)}</span><span class="n">${r.n+(r.n>1?" dossiers":" dossier")}</span><b>${kilo(r.v)}</b><em>${Math.round(r.v/total*100)} %</em></li>`).join("")}</ul></div>`}

/* ---------- commercial ---------- */
function commercial(){const d=D.com,rate=d.won+d.lost>0?d.won/(d.won+d.lost):0,rateV=d.wonV+d.lostV>0?d.wonV/(d.wonV+d.lostV):0;
 const box=(g,o,lab,big,small,note,red)=>`<div>${B.vig(g,Object.assign({taille:36},o||{}))}<div><strong>${lab}</strong><b class="${red?"r":""}">${big}</b><span>${small}</span><span style="color:var(--faint);font-size:12px">${note}</span></div></div>`;
 return `<div class="meta" style="margin:-6px 0 6px">toutes années</div><div class="com">
 ${box("check",0,"Taux de transformation",Math.round(rate*100)+" %",Math.round(rateV*100)+" % en € (signé / tranché)",d.won+" dossiers signés, "+d.lost+" perdus · "+d.pendN+" offres en attente pour "+kilo(d.pendV))}
 ${box("contact",0,"Dépendance client",Math.round(d.share*100)+" %",esc(d.top3.map(c=>c.k.length>16?c.k.slice(0,15)+"…":c.k).join(" · ")),"part des honoraires signés chez les 3 plus gros clients · au-delà de 50 % : risque",d.share>.5)}
 ${box("projet",0,"Mission moyenne",euro(d.wonPos?d.wonV/d.wonPos:0),d.nClients+" clients","honoraires moyens d’un dossier signé")}</div>`}

/* ---------- par type de mission ---------- */
function types(){const rows=D.types;if(!rows.length)return `<div class="empty">Rien de signé pour l’instant.</div>`;const tot=rows.reduce((a,x)=>a+x.ca,0)||1;
 return `<div class="rws">${rows.map(x=>{const eh=x.h>0?x.hCa/x.h:null,lo=eh!==null&&eh<RATE;
  const h=`<div class="h">${esc(x.k)}</div>`+rowT(C.eng,"CA net",euro(x.ca))+rowT("","part",Math.round(x.ca/tot*100)+" %")+rowT("","heures prévues",x.h>0?Math.round(x.h)+" h":"—")+rowT("","€ par heure",eh!==null?`<span class="${lo?"rr":""}">${euro(eh)}</span>`:"—","t");
  return `<div class="rw"${tip(h)}><div class="l"><span><b>${esc(x.k)}</b><em>${Math.round(x.ca/tot*100)} % · ${x.h>0?Math.round(x.h)+" h prévues":"pas d’heures"}</em></span></div>
  <div class="bar"><i style="width:${x.ca/rows[0].ca*100}%;background:${C.eng};border-radius:6px"></i></div>
  <div class="av"><b>${kilo(x.ca)}</b><small class="${lo?"rr":""}" style="${lo?"color:var(--red)":""}">${eh!==null?euro(eh)+"/h":"—"}</small></div></div>`}).join("")}</div>
 <div class="leg"><span>CA net signé, toutes années · € par heure calculé seulement sur les étapes qui ont des heures prévues · en rouge sous ${euro(RATE)} de l’heure</span></div>`}

/* ---------- prochaines factures (échéancier) ---------- */
function drawNext(){const box=EL.querySelector("#act-nx");if(!box)return;const lim=D.today+S.nx,L=D.open.filter(n=>n.day<=lim),sum=L.reduce((s,n)=>s+n.v,0);
 box.innerHTML=`<div class="hd"><h3>${B.vig("cal",{taille:26})} Prochaines factures</h3><div class="seg" role="group" aria-label="Horizon">${[30,90,180].map(o=>`<button type="button" data-nx="${o}" aria-pressed="${S.nx===o}">${o} j</button>`).join("")}</div></div>
 <div class="meta" style="margin:-4px 0 8px">${L.length} étapes engagées · ${euro(sum)}${L.some(n=>n.late)?` · <span style="color:var(--red)">${L.filter(n=>n.late).length} en retard</span>`:""}</div>
 ${L.length?`<ul class="nx">${L.slice(0,16).map(n=>`<li><span class="d ${n.late?"r":""}">${fDate(n.day)}${n.late?" !":""}</span>${vigP(n.pid,34)}<span class="t"><b>${esc(n.dossier)}</b><em>${esc(n.step)}</em></span><span class="m">${euro(n.v)}</span></li>`).join("")}</ul>
 ${L.length>16?`<div class="meta" style="margin-top:8px">Et ${L.length-16} autres, visibles dans le Gantt.</div>`:""}`:`<div class="empty">Aucune étape engagée à facturer dans les ${S.nx} jours.</div>`}`;
 box.querySelectorAll("[data-nx]").forEach(b=>b.onclick=()=>{S.nx=+b.dataset.nx;drawNext()})}

/* ---------- factures non payées ---------- */
function unpaid(){const L=D.unpaid;if(!L.length)return `<div class="empty">Tout est payé.</div>`;
 return `<ul class="nx">${L.map(x=>{const p=D.pById[x.pid],code=p?str(p.fields[FP.code]):"",late=x.age!=null&&x.age>30;
  return `<li><span class="d ${late?"r":""}">${x.day!=null?fDate(x.day):"—"}<br>${x.age!=null?x.age+" j":""}</span>${vigP(x.pid,34)}<span class="t"><b>${esc(x.num)}${code?" · "+esc(code):""}</b><em>${esc(x.client||x.objet)} · ${esc(x.st.toLowerCase())}</em></span><span class="m">${euro(x.ttc)}</span></li>`}).join("")}</ul>
 <div class="leg"><span>Montants TVAC · en rouge au-delà de 30 jours</span></div>`}

/* ---------- page ---------- */
function draw(){S.tips=[];const el=EL;
 const k=kpis();
 el.innerHTML=`<div class="act"><div class="ph"><div><h1>Activité &amp; rentabilité</h1><div class="sub">Exercice ${D.k.exo} · 1er octobre → 30 septembre · point mort ${euro(D.charges)} par mois</div></div></div>
 <div id="act-kpis">${k}</div>
 <section class="card" id="act-ca"></section>
 <section class="card"><div class="hd"><h3>${B.vig("euro",{taille:26})} Par exercice</h3><span class="meta">point mort ${kilo(D.charges*12)} par exercice</span></div>${exos()}</section>
 <section class="card"><div class="hd"><h3>${B.vig("star",{taille:26,couleur:"appel"})} Rentabilité par dossier</h3><span class="meta">${D.rent.withH.length?"moyenne "+euro(D.rent.avg)+" de l’heure sur "+Math.round(D.rent.h)+" h prévues":""}</span></div>${rent()}</section>
 <div class="two" style="margin-bottom:16px"><section class="card"><div class="hd"><h3>${B.vig("grille",{taille:26})} Taille des missions</h3></div>${tailles()}</section>
 <section class="card"><div class="hd"><h3>${B.vig("marche",{taille:26})} Commercial</h3></div>${commercial()}</section></div>
 <section class="card"><div class="hd"><h3>${B.vig("colonne",{taille:26})} Par type de mission</h3></div>${types()}</section>
 <section class="card" id="act-nx"></section>
 <section class="card"><div class="hd"><h3>${B.vig(D.unpaid.some(x=>x.age>30)?"alerte":"envoi",{taille:26})} Factures non payées</h3><span class="meta">${D.unpaid.length} · ${euro(D.unpaid.reduce((a,x)=>a+x.ttc,0))}</span></div>${unpaid()}</section>
 </div>`;
 S.tipBase=S.tips.length;drawCA();drawNext();bindTips(el)}

let RS=0;addEventListener("resize",()=>{clearTimeout(RS);RS=setTimeout(()=>{if(EL&&D&&EL.isConnected&&!EL.hidden)drawCA()},200)});

B.page(ID,{charger:async(el)=>{css();EL=el;
 if(!D)el.innerHTML=`<div class="act"><div class="ph"><div><h1>Activité &amp; rentabilité</h1><div class="sub">Lecture des chiffres…</div></div></div><div class="kpis">${'<div class="kpi sk" style="height:84px"></div>'.repeat(6)}</div><div class="card sk" style="height:380px"></div></div>`;
 const R=await lireTout(!!D);D=calculer(R);D.R=R;S.draft={};draw();
 // première mesure réelle de la largeur une fois la page visible
 requestAnimationFrame(()=>setTimeout(()=>{if(EL.clientWidth)drawCA()},60))}});
})();
