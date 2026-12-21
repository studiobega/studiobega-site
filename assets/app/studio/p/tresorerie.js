/* BEGA · page Trésorerie — portée de l'élément Airtable « Trésorerie » (kDrive Le Système/01_Outils/interface_airtable/tresorerie.tsx, id 53694).
   Mêmes calculs que le TSX : solde Billit (Widgets), étapes Engagé / À facturer (+ offres × Chance), factures émises non payées
   (HTVA hors sous-traitance, échéance = date + 9 j, plus de 30 j de retard = hors calcul), charges de la table Charges
   (mensuel, trimestriel, annuel, ponctuel), TVA trimestrielle payée le 20 du mois qui suit le trimestre, « déjà dû » = TVA collectée
   non versée + part courue des trimestriels / annuels. Charges modifiables en direct via B.ecrire / B.creer / B.supprimer (annulables). Couleurs : palette commune B.COUL. */
(()=>{const B=window.BEGA;
const PID="tresorerie";
const TB={w:"tblyT6Qq0w4xdqyPA",f:"tblU7IxRhqkKCbyog",c:"tblgd2JBmD3n2CiDt",p:"tbl8SvCW4xtd7LtuT",e:"tblG01HrZe3MMSw7N",k:"tbl8azyiLCt376VFn"};
const F={name:"fldjQwSlqhRqg5TUd",amount:"fld4fHDZuY176FtWb",freq:"fld0bMyZlIwGXNzNc",day:"flda3Y4wBtAecqnHs",months:"fldNDKPdj40UhwTEk",origin:"fldP6G1hzr5hddfEB",active:"fldnirDBG0SOamRIj",date:"fldxNlvLs4Z9T1DpG"};
const FW={ligne:"fld37zPyEgiYPTfRS",date:"fld4HjfwMHRphgJr5",montant:"fldqKqI2A5jaR2dqT",code:"fldf1W0I5XgRQyPEi"};
const FE={statut:"fldOEtsAuyBwFTPdX",montant:"fld0QWi6revjgpkrL",st:"fld2aKSOZQyNzyDzJ",date:"fldBzltthHgeZYkhO",libelle:"fldrNinhECDGM0KHT",dossier:"flduIC2BQskYPUH5n",projet:"fldNGhqrruUTWZql9"};
const FF={statut:"fldgYLNceBuwOz9Xh",date:"fldjQzTvqasdt8XdF",phases:"fldpOnk8DeegRTTI3",ht:"fldc0sReU3BlsoOoK",client:"fldflrOKY9kC8iNr6",objet:"fldq9G2q1MDAefpsu",num:"fldSHGD4wPiMpqoGw",type:"fldZUWbJXHzKFsObo"};
const FP={chance:"fldPEBZJ7kuD66dnz",arch:"fldmQtcCQmkKWqvzy"};
const FK={nom:"fldU1i1GYRrQMYd0k"};
const FREQS=["Mensuel","Trimestriel","Annuel","Ponctuel"];
const DAY=864e5;
const MONTHS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const BC=B.COUL||{},K={fait:BC.facture||"#4D6553",eng:BC.engage||"#E3B915",pot:BC.potentiel||"#9FB0B4",alerte:BC.alerte||"#C2410C",neutre:BC.neutre||"#C8CBC2",tva:BC.tva||"#8E6FA6"};
const COL={y:K.eng,red:K.alerte,ink:"#151613",past:K.neutre,pastEst:"#E4E6E0",base:K.neutre,extra:"#6F858B",tva:K.tva,tvaF:"#EEE5F4",real:"#6F858B",trend:K.fait,hatch:K.pot,grid:"rgba(21,22,19,.07)"};

/* ---------- outils (repris du TSX) ---------- */
const esc=s=>B.esc(s);
function euro(n){const s=Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ");return(n<0?"−":"")+s+" €"}
function kilo(n){return(n<0?"−":"")+Math.round(Math.abs(n)/1000)+" k€"}
function toDay(v){if(typeof v!=="string"||v.length<10)return null;const t=Date.UTC(+v.slice(0,4),+v.slice(5,7)-1,+v.slice(8,10));return isNaN(t)?null:Math.round(t/DAY)}
function toMonth(v){if(typeof v!=="string"||v.length<7)return null;const y=+v.slice(0,4),m=+v.slice(5,7);return isNaN(y)||isNaN(m)||m<1||m>12?null:y*12+(m-1)}
function monthLabel(mi,long){const y=Math.floor(mi/12);return MONTHS[mi%12]+" "+(long?String(y):String(y).slice(2))}
function fmtDate(day){const d=new Date(day*DAY);return d.getUTCDate()+" "+MONTHS[d.getUTCMonth()]+" "+String(d.getUTCFullYear()).slice(2)}
function dayOf(y,m,d){const yy=y+Math.floor(m/12),mm=((m%12)+12)%12,last=new Date(Date.UTC(yy,mm+1,0)).getUTCDate();return Math.round(Date.UTC(yy,mm,Math.min(d,last))/DAY)}
function partsOf(day){const dt=new Date(day*DAY);return{y:dt.getUTCFullYear(),m:dt.getUTCMonth(),d:dt.getUTCDate()}}
function shortDate(day){const p=partsOf(day);return p.d+" "+MONTHS[p.m]}
function isoOf(day){return new Date(day*DAY).toISOString().slice(0,10)}
function perToMonthly(freq,per){return freq==="Trimestriel"?per/3:freq==="Annuel"?per/12:per}
function path(pts){return pts.map((p,i)=>(i===0?"M":"L")+p.x.toFixed(1)+" "+p.y.toFixed(1)).join(" ")}
const num=v=>typeof v==="number"?v:0;
const str=v=>v==null?"":Array.isArray(v)?v.map(x=>x&&typeof x==="object"?(x.name||""):String(x)).join(", "):typeof v==="object"?(v.name||""):String(v);
const fmtM=m=>m===null?"plus de 3 ans":m>=36?"plus de 3 ans":(Math.round(m*10)/10).toString().replace(".",",")+" mois";

/* ---------- état de la page ---------- */
const S={view:"m",hover:null,pin:false,open:{},M:null,el:null};

/* ---------- lecture ---------- */
async function lireTout(){
 const [w,c,e,f,p,k,pay]=await Promise.all([
  B.lire(TB.w,{}),
  B.lire(TB.c,{}),
  B.lire(TB.e,{}),
  B.lire(TB.f,{filterByFormula:`OR({${FF.statut}}='Émise',{${FF.statut}}='Envoyée – en attente')`}),
  // Chance (%) des dossiers non archivés (dossier archivé = 0, comme dans le TSX)
  B.lire(TB.p,{filterByFormula:`AND({${FP.chance}}>0,NOT({${FP.arch}}))`,"fields[]":FP.chance}),
  B.lire(TB.k,{"fields[]":FK.nom}).catch(()=>[]),
  // dernières factures payées (12 mois) : pour le bloc au-dessus des impayés seulement, hors calcul
  B.lire(TB.f,{filterByFormula:`AND({${FF.statut}}='Payée',{${FF.type}}='Facture',IS_AFTER({${FF.date}},DATEADD(TODAY(),-12,'months')))`}).catch(()=>null)]);
 return{w,c,e,f,p,k,pay};
}

function parseCharges(recs){const out=[];
 for(const r of recs){const f=r.fields,freq=str(f[F.freq]);if(!freq)continue;
  const monthly=num(f[F.amount]);
  const months=str(f[F.months]).split(/[^0-9]+/).map(Number).filter(n=>n>=1&&n<=12).map(n=>n-1);
  const per=freq==="Trimestriel"?monthly*3:freq==="Annuel"?monthly*12:monthly;
  out.push({id:r.id,raw:f,name:str(f[F.name]),freq,monthly,per,day:num(f[F.day])||28,
   months:freq==="Mensuel"?[0,1,2,3,4,5,6,7,8,9,10,11]:months,date:toDay(f[F.date]),active:f[F.active]===true,pro:str(f[F.origin])!=="PRIVÉ"})}
 return out}

/* ---------- calculs (identiques au TSX) ---------- */
function calc(R){
 const now=new Date(),today=Math.round(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/DAY);
 const cur=partsOf(today),curMi=cur.y*12+cur.m,end=dayOf(cur.y,cur.m+37,0);
 const all=parseCharges(R.c);
 const charges=all.filter(c=>c.active&&c.pro&&c.monthly>0&&c.name!=="TVA");
 // Widgets : solde, TVA, historique fin de mois
 const w={solde:0,soldeDay:null,tva:0,hist:{},est:{}};
 for(const r of R.w){const n=str(r.fields[FW.ligne]),v=num(r.fields[FW.montant]);
  if(n==="Solde bancaire"){w.solde=v;w.soldeDay=toDay(r.fields[FW.date])}
  else if(n==="TVA à payer")w.tva=v;
  else if(n.indexOf("Cash fin ")===0){const mi=toMonth(n.slice(9));if(mi!==null){w.hist[mi]=v;w.est[mi]=str(r.fields[FW.code]).toLowerCase().indexOf("estimé")===0}}}
 // flux indépendants du scénario
 const chance={};for(const r of R.p)chance[r.id]=num(r.fields[FP.chance]);
 const contact={};for(const r of R.k)contact[r.id]=str(r.fields[FK.nom]);
 const eng=[],pot=[],unpaid=[],stOf={};
 for(const r of R.e)stOf[r.id]=num(r.fields[FE.st]);
 for(const r of R.e){const f=r.fields,st=str(f[FE.statut]),isEng=st==="Engagé"||st==="À facturer";
  if(!isEng&&st!=="Potentiel")continue;
  const net=num(f[FE.montant])-num(f[FE.st]),raw=toDay(f[FE.date]);
  if(net<=0||raw===null)continue;
  const inv=isEng?Math.max(raw,today):Math.max(raw,today+30);if(inv>end)continue;
  const full=str(f[FE.libelle]),parts=full.split(" – ");
  const dossier=str(f[FE.dossier]).replace(/_/g," ")||parts[0];
  const step=parts.length>2?parts.slice(2).join(" – "):full;
  if(isEng)eng.push({inv,net,label:dossier+" · "+step});
  else{const lk=f[FE.projet];const c=Array.isArray(lk)&&lk.length?chance[lk[0]]??0:0;if(c>0)pot.push({inv,net,label:dossier+" · "+step,chance:c})}}
 for(const r of R.f){const f=r.fields,st=str(f[FF.statut]);
  if(st!=="Émise"&&st!=="Envoyée – en attente")continue;
  const links=Array.isArray(f[FF.phases])?f[FF.phases]:[];
  const sub=links.reduce((a,l)=>a+(stOf[l]??0),0);
  const ht=num(f[FF.ht])-sub,d0=toDay(f[FF.date]);
  if(d0===null||ht<=0)continue;
  const due=d0+9;
  const who=(Array.isArray(f[FF.client])?f[FF.client].map(id=>contact[id]||"").filter(Boolean).join(", "):"")||str(f[FF.objet]);
  const late=Math.max(0,today-due);
  const n=str(f[FF.num]);
  const lab="Facture "+n+(who?" · "+who:"")+(late>0?" · "+late+" j de retard":"");
  // Plus de 30 jours de retard : on ne compte plus dessus dans la projection.
  unpaid.push({day:due<=today?(late>30?null:today+1):due,v:ht,label:lab,id:r.id,n,who,d0,late,ht:ht+sub,sub})}
 const flows={eng,pot,unpaid};

 function run(chs,potRate){
  const sorties=[];
  const occ=(c,fromMi,n)=>{const res=[];for(let k=0;k<n;k++){const mi=fromMi+k;if(c.months.indexOf(mi%12)>=0)res.push(dayOf(Math.floor(mi/12),mi%12,c.day))}return res};
  for(const c of chs){
   if(c.freq==="Ponctuel"){if(c.date!==null&&c.date>today&&c.date<=end)sorties.push({day:c.date,v:c.per,kind:"extra",label:c.name});continue}
   for(const d of occ(c,curMi,38))if(d>today&&d<=end)sorties.push({day:d,v:c.per,kind:c.freq==="Mensuel"?"base":"extra",label:c.name})}
  const accruals=chs.filter(c=>(c.freq==="Trimestriel"||c.freq==="Annuel")&&c.months.length>0).map(c=>({c,ds:occ(c,curMi-12,52)}));
  const accruedOne=(a,d)=>{const next=a.ds.find(x=>x>d),prevs=a.ds.filter(x=>x<=d);
   if(next===undefined||!prevs.length)return 0;
   const pp=partsOf(prevs[prevs.length-1]),np=partsOf(next),dp=partsOf(d),pm=pp.y*12+pp.m,gap=np.y*12+np.m-pm;
   if(gap<=0)return 0;return(a.c.per*Math.min(gap,dp.y*12+dp.m-pm+1))/gap};
  const qOf=d=>{const p=partsOf(d);return p.y*4+Math.floor(p.m/3)};
  const payOf=q=>dayOf(Math.floor((q+1)/4),((q+1)%4)*3,20);
  const q0=qOf(today);
  const tvaQ={[q0]:w.tva},tvaIn=[],ins=[];
  const addStep=(inv,net,label)=>{ins.push({day:inv+9,v:net*1.21,label});const q=qOf(inv);tvaQ[q]=(tvaQ[q]??0)+net*0.21;tvaIn.push({day:inv,q,v:net*0.21})};
  for(const e of flows.eng)addStep(e.inv,e.net,e.label);
  if(potRate>0)for(const p of flows.pot)addStep(p.inv,p.net*p.chance,"offre "+Math.round(p.chance*100)+" % · "+p.label);
  // Encaissement TVAC hors sous-traitance ; la TVA de ces factures est déjà dans « TVA à payer ».
  for(const u of flows.unpaid)if(u.day!==null)ins.push({day:u.day,v:u.v*1.21,label:u.label});
  for(const k of Object.keys(tvaQ)){const q=+k,pd=payOf(q);
   if(pd>today&&pd<=end&&tvaQ[q]>0)sorties.push({day:pd,v:tvaQ[q],kind:"tva",label:"TVA "+((q%4)+1)+"e trimestre "+Math.floor(q/4)})}
  const dueAt=d=>{const out=[];let tva=payOf(q0)>d?w.tva:0;
   for(const t of tvaIn)if(t.day<=d&&payOf(t.q)>d)tva+=t.v;
   if(tva>0)out.push({label:"TVA collectée",v:tva});
   for(const a of accruals){const v=accruedOne(a,d);if(v>0)out.push({label:a.c.name,v})}
   return out.sort((a,b)=>b.v-a.v)};
  const outBy=new Map();for(const s of sorties)outBy.set(s.day,[...(outBy.get(s.day)??[]),s]);
  const inBy=new Map();for(const i of ins)inBy.set(i.day,[...(inBy.get(i.day)??[]),{label:i.label,v:i.v}]);
  const days=[];let cash=w.solde,rupture=null;
  for(let d=today;d<=end;d++){
   const o=d>today?outBy.get(d)??[]:[],i=d>today?inBy.get(d)??[]:[];
   const sum=k=>o.filter(s=>s.kind===k).reduce((a,s)=>a+s.v,0);
   cash+=i.reduce((a,x)=>a+x.v,0)-o.reduce((a,s)=>a+s.v,0);
   const due=dueAt(d).reduce((a,x)=>a+x.v,0);
   if(rupture===null&&cash-due<0)rupture=d;
   const gap=flows.unpaid.filter(u=>u.day===null||u.day>d).reduce((a,u)=>a+u.v,0);
   days.push({day:d,cash,due,base:sum("base"),extra:sum("extra"),tva:sum("tva"),inItems:i,outItems:o,gap})}
  return{days,dueAt,rupture,sorties};
 }
 const main=run(charges,0),real=run(charges,1);
 const helo=charges.filter(c=>/h[ée]lo/i.test(c.name));
 const sans=helo.length?run(charges.filter(c=>helo.indexOf(c)<0),0):null;
 // voyants
 const chM=charges.filter(c=>c.freq!=="Ponctuel").reduce((a,c)=>a+c.monthly,0);
 const d0=main.days[0],libreNow=d0?d0.cash-d0.due:0;
 const monthsTo=d=>d===null?null:Math.max(0,(d-today)/30.4);
 let trend=null;{const pts=[];for(let k=-12;k<0;k++){const v=w.hist[curMi+k];if(v!==undefined)pts.push({x:k,y:v})}pts.push({x:0,y:w.solde});
  if(pts.length>=3){const n=pts.length,mx=pts.reduce((a,p)=>a+p.x,0)/n,my=pts.reduce((a,p)=>a+p.y,0)/n,den=pts.reduce((a,p)=>a+(p.x-mx)*(p.x-mx),0)||1,b=pts.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/den;trend={a:my-b*mx,b}}}
 const cushion=chM*3;
 return{today,curMi,end,all,charges,w,flows,sim:main,real,sans,chM,libreNow,auto:monthsTo(main.rupture),autoSans:sans?monthsTo(sans.rupture):null,trend,cushion,needSlope:(cushion-libreNow)/12,
  unpaidTot:unpaid.reduce((a,u)=>a+u.v,0),atNow:main.dueAt(today)};
}

function buckets(M,view){
 const ds=M.sim.days,rd=M.real.days,out=[];
 const fromDays=(key,from,to,label,title)=>{const sl=ds.slice(from,to);if(!sl.length)return;const last=sl[sl.length-1],rl=rd[from+sl.length-1];
  out.push({key,label,title,end:last.day,past:false,est:false,cash:last.cash,libre:last.cash-last.due,gap:last.gap,real:rl?rl.cash-rl.due:null,
   base:sl.reduce((a,x)=>a+x.base,0),extra:sl.reduce((a,x)=>a+x.extra,0),tva:sl.reduce((a,x)=>a+x.tva,0),
   inn:sl.reduce((a,x)=>a+x.inItems.reduce((b,y)=>b+y.v,0),0),inItems:sl.reduce((a,x)=>a.concat(x.inItems),[]),outItems:sl.reduce((a,x)=>a.concat(x.outItems),[])})};
 if(view==="j"){for(let i=0;i<=90&&i<ds.length;i++)fromDays("d"+i,i,i+1,fmtDate(ds[i].day),fmtDate(ds[i].day))}
 else if(view==="s"){for(let i=0;i<53;i++)if(i*7<ds.length)fromDays("w"+i,i*7,i*7+7,fmtDate(ds[i*7].day),"semaine du "+fmtDate(ds[i*7].day))}
 else{
  const idx={};ds.forEach((x,i)=>{const p=partsOf(x.day),mi=p.y*12+p.m;if(!idx[mi])idx[mi]=[i,i+1];else idx[mi][1]=i+1});
  for(let k=-18;k<=36;k++){const mi=M.curMi+k;
   if(k<0){const v=M.w.hist[mi],e=!!M.w.est[mi];
    out.push({key:"m"+mi,label:monthLabel(mi),title:monthLabel(mi,true),end:dayOf(Math.floor(mi/12),(mi%12)+1,0),past:true,est:e,cash:v===undefined?NaN:v,libre:null,gap:0,real:null,base:0,extra:0,tva:0,inn:0,inItems:[],outItems:[]});continue}
   if(idx[mi])fromDays("m"+mi,idx[mi][0],idx[mi][1],monthLabel(mi),monthLabel(mi,true))}}
 return out}

/* ---------- CSS ---------- */
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-tresorerie .card,.tr-c{background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:none}
.tr-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 22px}
.tr-c{padding:14px 16px;min-width:0}
.tr-c .lab{font-size:12.5px;color:var(--mut);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-c b{display:block;font-size:24px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.15;margin-top:2px}
.tr-c b{font-size:30px}
.tr-c .amp{font-size:19px;font-weight:700;line-height:1.3;margin-top:8px;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.tr-c .amp span{font-weight:500;font-size:13px;color:var(--mut)}
.tr-c .amp div{font-size:15px}.tr-c .amp em{font-style:normal}
.tr-c.libre{border-color:var(--y)}
.tr-c.live{border-color:rgba(21,22,19,.28)}.tr-c.libre.live{border-color:var(--y)}
.tr-ch{padding:16px 18px 12px}
.tr-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.tr-lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut)}
.tr-lg span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.tr-lg i{display:inline-block;width:14px;height:9px;border-radius:2px}
.tr-lg i.l{height:0;border-top:1.6px solid var(--ink);border-radius:0}
.tr-box{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tr-box svg{display:block;width:100%;height:auto;cursor:crosshair;overflow:visible}
.tr-box text{font-family:inherit;font-variant-numeric:tabular-nums}
.tr-tip{position:absolute;top:0;z-index:5;width:290px;pointer-events:none;background:#fff;border-radius:12px;border:1px solid rgba(21,22,19,.12);padding:11px 13px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s}
.tr-tip.on{opacity:1}
.tr-tip h4{margin:0 0 4px;font-size:14px;font-weight:700}
.tr-tip .r{display:flex;justify-content:space-between;gap:12px}.tr-tip .r span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-tip .r span:last-child{flex:none;font-variant-numeric:tabular-nums}
.tr-tip .r.s{font-weight:700}.tr-tip .g{margin-top:7px}.tr-tip .m{color:var(--mut)}
.tr-sl{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut);margin-top:6px}
.tr-ul{list-style:none;margin:0;padding:0}
.tr-ul li{display:flex;align-items:baseline;gap:12px;padding:9px 2px;border-bottom:1px solid var(--line);font-size:14px}
.tr-ul li:last-child{border-bottom:0}
.tr-ul .n{width:62px;flex:none;font-weight:600;font-variant-numeric:tabular-nums}
.tr-ul .w{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-ul .w small{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-ul .a{width:48px;flex:none;text-align:right;font-variant-numeric:tabular-nums;color:var(--mut);white-space:nowrap}
.tr-ul .a.late{color:var(--red);font-weight:600}
.tr-ul .v{min-width:84px;flex:none;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.tr-sh{display:none}
.tr-ul li.tot{font-weight:700;border-top:1px solid rgba(21,22,19,.15)}
.tr-ui li{padding:5px 2px;font-size:13.5px;align-items:center}
.tr-ui .w{flex:1;min-width:0}.tr-ui .n{width:64px;font-weight:500;color:var(--mut)}.tr-ui .d{width:82px;flex:none;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.tr-ui .v{width:92px;min-width:0;padding:0!important;background:none!important;border:0!important}.tr-ui .n{flex:none}.tr-ui i{font-style:normal}.tr-ui .a{width:56px}
.tr-gh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:4px}
.tr-gh h3{margin:0;font-size:15px;font-weight:700}
.tr-gh b{font-variant-numeric:tabular-nums}.tr-gh span{color:var(--mut);font-size:13px}
#p-tresorerie .tr-l3 li{flex-wrap:nowrap;align-items:center;gap:12px}#p-tresorerie .tr-l3 .w{flex:1 1 auto;order:0;min-width:0;white-space:nowrap}#p-tresorerie .tr-l3 .w small{white-space:nowrap}
#p-tresorerie .tr-l3 li{padding:6px 2px}#p-tresorerie .tr-l3 .v{padding:0;background:none;border:0;min-width:76px}
.tr-l3 .d{flex:none;color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
.tr-more{display:block;width:100%;min-height:40px;margin-top:4px;border:0;border-radius:8px;background:none;color:var(--mut);font:inherit;font-size:13.5px;font-weight:500;cursor:pointer}.tr-more:hover{background:rgba(21,22,19,.04);color:var(--ink)}
.tr-note{font-size:12.5px;color:var(--mut);margin-top:10px}
.tr-cg{font-size:14px;font-variant-numeric:tabular-nums}
.tr-r{display:grid;grid-template-columns:34px minmax(0,1fr) 128px 110px 110px 110px 36px;gap:0 6px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)}
.tr-r.tr-h{font-size:12.5px;font-weight:600;color:var(--mut);border-bottom:1px solid rgba(21,22,19,.15);padding:0 0 8px}
.tr-r .n{text-align:right;padding-right:8px}
.tr-r.off .nmi,.tr-r.off .am input,.tr-r.off .wh{opacity:.45}
.tr-g{display:flex;align-items:center;justify-content:space-between;padding:16px 0 6px;font-size:12.5px;font-weight:600;color:var(--mut);border-bottom:1px solid rgba(21,22,19,.15)}
.tr-add{border:0;background:none;color:var(--mut);font-size:12.5px;font-weight:500;padding:6px 8px;border-radius:8px;min-height:32px}.tr-add:hover{background:rgba(21,22,19,.05);color:var(--ink)}
.tr-in{font:inherit;color:var(--ink);background:transparent;border:1px solid transparent;border-radius:8px;padding:5px 7px;min-height:34px;width:100%;min-width:0}
.tr-in:hover{border-color:rgba(21,22,19,.14)}.tr-in:focus{outline:0;border-color:var(--y);background:#fff}
.tr-r .nm{min-width:0}.tr-r .nmi{font-weight:500;padding-left:6px}
.tr-r .nm em{font-style:normal;font-size:11.5px;color:var(--mut);margin-left:7px}
.tr-r .wh{display:flex;align-items:center;flex-wrap:wrap;gap:2px 4px;font-size:12px;color:var(--mut);padding-left:7px}
.tr-r .wh .dy{width:40px;min-height:26px;padding:2px 4px;text-align:center;font-size:12px}
.tr-r .wh .dt{width:auto;min-height:26px;padding:2px 4px;font-size:12px}
.tr-r .mo{display:inline-flex;gap:2px;margin-left:4px}
.tr-r .mo button{width:20px;height:22px;border:1px solid rgba(21,22,19,.1);background:#fff;border-radius:5px;font-size:10px;color:var(--faint);padding:0}
.tr-r .mo button[aria-pressed=true]{background:var(--y);border-color:var(--y);color:var(--ink);font-weight:600}
.tr-r select.fq{font-size:13px;color:var(--mut);cursor:pointer}
.tr-r .am input{text-align:right;color:var(--mut)}.tr-r .am.on input{color:var(--ink);font-weight:600}
.tr-r .am3{grid-column:span 3;display:flex;justify-content:flex-end}.tr-r .am3 .am{width:110px}
.tr-ck{width:22px;height:22px;border-radius:6px;border:1.5px solid rgba(21,22,19,.3);background:#fff;padding:0;margin:0 auto;position:relative}
.tr-ck[aria-checked=true]{background:#151613;border-color:#151613}
.tr-ck[aria-checked=true]:after{content:"";position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.tr-del{width:32px;height:32px;border:0;background:none;border-radius:8px;color:var(--faint);font-size:19px;line-height:1;padding:0}.tr-del:hover{background:rgba(194,65,12,.08);color:var(--red)}
.tr-r.tr-tot{border-bottom:0;border-top:1px solid rgba(21,22,19,.25);font-weight:700;padding-top:10px;margin-top:-1px}
@media (max-width:600px){
 .tr-t{gap:8px}.tr-c{padding:10px 11px}
 .tr-t{grid-template-columns:1fr}.tr-c b{font-size:26px}.tr-c .amp{font-size:17px}
 .tr-ch{padding:12px 10px 10px}
 .tr-tip{position:static;width:auto;opacity:1;background:rgba(21,22,19,.035);margin-top:8px;border:0;min-height:92px}
 .tr-tip.idle{color:var(--mut);display:flex;align-items:center;justify-content:center;text-align:center}
 .tr-ul .w small{white-space:normal}
 .tr-ui li{flex-wrap:nowrap!important;gap:6px!important}.tr-ui .w{order:0!important;flex:1 1 auto!important;flex-basis:auto!important;white-space:nowrap!important}.tr-ui .d{width:auto;font-size:11.5px}.tr-ui .n{width:auto!important;font-size:11.5px}.tr-ui li{font-size:12.5px}.tr-ui .v{width:76px}.tr-ui .a{width:40px;margin-left:0}
 .tr-ul li{gap:8px;flex-wrap:wrap;row-gap:0}.tr-ul .n{width:auto}.tr-ul .w{flex:1 1 60%;order:2;flex-basis:100%;white-space:normal}.tr-ul .a{margin-left:auto;width:48px}.tr-ul .v{min-width:84px}.tr-ul li.tot .w{order:0;flex-basis:auto}
 .tr-lo{display:none}.tr-sh{display:inline}.tr-top .seg{width:100%;display:grid;grid-template-columns:repeat(3,1fr)}.tr-top .seg button{min-height:36px}
 .tr-r{grid-template-columns:30px repeat(3,minmax(0,1fr)) 32px;grid-template-areas:"ck nm nm nm del" ". fq fq fq ." ". m q a .";padding:8px 0;row-gap:2px}
 .tr-r>.tr-ck{grid-area:ck;align-self:start;margin-top:6px}.tr-r>.nm{grid-area:nm}.tr-r>.tr-del{grid-area:del;align-self:start}.tr-r>select{grid-area:fq;justify-self:start;width:auto}
 .tr-r>.am:nth-of-type(1){grid-area:m}.tr-r>.am:nth-of-type(2){grid-area:q}.tr-r>.am:nth-of-type(3){grid-area:a}.tr-r>.am3{grid-area:m/m/a/a;grid-column:2/5;justify-content:flex-start}
 .tr-r .am:before,.tr-tot .n:before{content:attr(data-l);display:block;font-size:10.5px;color:var(--faint);text-align:right;padding-right:7px;font-weight:400}
 .tr-r.tr-h{display:none}.tr-tot>span:nth-child(2){grid-area:nm}.tr-tot>span:nth-child(4){grid-area:m}.tr-tot>span:nth-child(5){grid-area:q}.tr-tot>span:nth-child(6){grid-area:a}.tr-tot>span:nth-child(1),.tr-tot>span:nth-child(3),.tr-tot>span:nth-child(7){display:none}
 .tr-r .n{padding-right:7px}.tr-r .mo button{width:22px;height:26px}
}`;document.head.appendChild(s)}

/* ---------- rendu ---------- */
function kpiCase(cls){return `<div class="tr-c ${cls}" data-case="${cls}"><div class="lab"></div><b>—</b><div class="amp"></div></div>`}

function draw(el){
 const M=S.M;
 const unpaidN=M.flows.unpaid.length;
 el.innerHTML=`
 <div class="ph"><div><h1>Trésorerie</h1></div></div>
 <div class="tr-t">
  ${kpiCase("compte")}
  ${kpiCase("du")}
  ${kpiCase("libre")}
 </div>
 <div class="card tr-ch">
  <div class="tr-top">
   <div class="seg" role="tablist" aria-label="Échelle">${[["j","Jours · 90 j","Jours"],["s","Semaines · 1 an","Semaines"],["m","Mois · 18 + 36","Mois"]].map(([k,l,c])=>`<button data-v="${k}" aria-pressed="${S.view===k}"><span class="tr-lo">${l}</span><span class="tr-sh">${c}</span></button>`).join("")}</div>
   <div class="tr-lg" id="tr-lg"></div>
  </div>
  <div class="tr-box" id="tr-box"><div id="tr-svg"></div><div class="tr-tip" id="tr-tip"></div></div>
  <div class="tr-sl"><span style="font-weight:600">sorties :</span>
   <span><i style="display:inline-block;width:14px;height:9px;border-radius:2px;background:${COL.base};vertical-align:middle"></i> charges du mois</span>
   <span><i style="display:inline-block;width:14px;height:9px;border-radius:2px;background:${COL.extra};vertical-align:middle"></i> trimestriel, annuel, ponctuel</span>
   <span><i style="display:inline-block;width:14px;height:9px;border-radius:2px;background:${COL.tvaF};border:1.2px dashed ${COL.tva};vertical-align:middle"></i> TVA</span></div>
 </div>
 <div class="card" id="tr-pay" style="margin-top:14px"></div>
 <div class="card" id="tr-imp" style="margin-top:14px"></div>
 <div class="card" id="tr-nx" style="margin-top:14px"></div>
 <div class="card" id="tr-ch3" style="margin-top:14px"><div id="tr-chn"></div><div id="tr-rec" hidden></div><div id="tr-chp"></div></div>`;
 el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{S.view=b.dataset.v;S.hover=null;S.pin=false;el.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===S.view));drawChart(el)});
 drawChart(el);drawPayees(el);drawImpayes(el);drawNextT(el);drawRec(el);drawCharges(el);
}
/* ---------- blocs « 3 lignes puis développer » : payées, prochaines factures, prochaines charges ---------- */
const N3=3;
const ligne3=x=>`<li><span class="w">${esc(x.nom)}${x.det?`<small>${esc(x.det)}</small>`:""}</span><span class="d"${x.rouge?' style="color:var(--red)"':""}>${fmtDate(x.d)}</span><span class="v">${euro(x.v)}</span></li>`;
const plus3=(k,txt)=>`<button type="button" class="tr-more" data-more="${k}" aria-expanded="${!!S.open[k]}">${S.open[k]?"Réduire":txt}</button>`;
const lie3=(box,k,redraw)=>{const b=box.querySelector(`[data-more="${k}"]`);if(b)b.onclick=()=>{S.open[k]=!S.open[k];redraw()}};
// dernières factures payées. La base ne garde pas la date de paiement : tri sur la date de facture, puis le numéro.
function drawPayees(el){const box=el.querySelector("#tr-pay");if(!box)return;
 const tete=x=>`<div class="tr-gh"><h3>Dernières factures payées</h3><span>${x}</span></div>`;
 if(!RAW.pay){box.innerHTML=tete("")+`<div class="empty">Pas pu lire les factures payées.</div>`;return}
 const nom={},st={};for(const r of RAW.k)nom[r.id]=str(r.fields[FK.nom]);for(const r of RAW.e)st[r.id]=num(r.fields[FE.st]);
 const L=[];for(const r of RAW.pay){const f=r.fields,d=toDay(f[FF.date]);if(d===null)continue;
  const sub=(Array.isArray(f[FF.phases])?f[FF.phases]:[]).reduce((a,l)=>a+(st[l]||0),0);
  const who=(Array.isArray(f[FF.client])?f[FF.client]:[]).map(id=>nom[id]||"").filter(Boolean).join(", ")||str(f[FF.objet]);
  L.push({d,n:str(f[FF.num]),nom:who||"—",det:str(f[FF.num]),v:num(f[FF.ht])-sub})}
 L.sort((a,b)=>b.d-a.d||b.n.localeCompare(a.n,"fr",{numeric:true}));
 box.innerHTML=tete("date de facture · HTVA")+(L.length?`<ul class="tr-ul tr-l3">${(S.open.pay?L:L.slice(0,N3)).map(ligne3).join("")}</ul>${L.length>N3?plus3("pay","Voir les 12 derniers mois · "+L.length):""}`:`<div class="empty">Aucune facture payée sur 12 mois.</div>`);
 lie3(box,"pay",()=>drawPayees(el))}
// prochaines factures : les étapes engagées de l'échéancier ; développé = tout l'horizon choisi
function drawNextT(el){const box=el.querySelector("#tr-nx");if(!box)return;const today=S.M.today,hz=S.nx||90,o=!!S.open.nx;
 const T=[];for(const r of RAW.e||[]){const f=r.fields,st=str(f[FE.statut]);if(st!=="Engagé"&&st!=="À facturer")continue;
  const net=num(f[FE.montant])-num(f[FE.st]),d=toDay(f[FE.date]);if(net<=0||d===null)continue;
  const full=str(f[FE.libelle]),parts=full.split(" – ");T.push({d,v:net,nom:str(f[FE.dossier]).replace(/_/g," ")||parts[0],det:parts.length>2?parts.slice(2).join(" – "):full,rouge:d<today})}
 T.sort((a,b)=>a.d-b.d);const L=T.filter(x=>x.d<=today+hz),sum=L.reduce((a,x)=>a+x.v,0),late=T.filter(x=>x.rouge).length,vis=o?L:T.slice(0,N3);
 box.innerHTML=`<div class="tr-gh"><h3>Prochaines factures</h3><span>${late?`<i style="font-style:normal;color:var(--red)">${late} en retard</i> · `:""}${hz} j · <b style="color:var(--ink)">${euro(sum)}</b> HTVA</span></div>
 ${o?`<div class="seg" role="group" aria-label="Horizon" style="margin:8px 0 4px">${[30,90,180].map(h=>`<button type="button" data-nx="${h}" aria-pressed="${hz===h}">${h} j</button>`).join("")}</div>`:""}
 ${vis.length?`<ul class="tr-ul tr-l3">${vis.map(ligne3).join("")}</ul>`:`<div class="empty">Rien à facturer${o?` dans les ${hz} jours`:""}.</div>`}${o||T.length>N3?plus3("nx","Voir plus"):""}`;
 box.querySelectorAll("[data-nx]").forEach(b=>b.onclick=()=>{S.nx=+b.dataset.nx;drawNextT(el)});
 lie3(box,"nx",()=>drawNextT(el))}
// prochaines charges : les 3 prochaines sorties (TVA comprise) ; développé = toute la liste, modifiable
function drawCharges(el){const M=S.M,o=!!S.open.ch,rec=el.querySelector("#tr-rec"),tete=el.querySelector("#tr-chn"),pied=el.querySelector("#tr-chp");if(!rec)return;
 const L=M.sim.sorties.slice().sort((a,b)=>a.day-b.day||b.v-a.v).slice(0,N3).map(x=>({d:x.day,v:x.v,nom:x.label}));
 tete.innerHTML=`<div class="tr-gh"><h3>${o?"Charges":"Prochaines charges"}</h3><span><b style="color:var(--ink)">${euro(M.chM)}</b> par mois</span></div>${o?"":L.length?`<ul class="tr-ul tr-l3">${L.map(ligne3).join("")}</ul>`:`<div class="empty">Aucune charge prévue.</div>`}`;
 rec.hidden=!o;pied.innerHTML=plus3("ch","Voir et modifier toutes les charges");
 lie3(pied,"ch",()=>drawCharges(el))}

function setCases(el){
 const M=S.M,bs=S.B||[],hb=S.hover!==null?bs[S.hover]:null,v=S.view;
 const caseWhen=hb?(hb.past?"fin "+hb.title+(hb.est?" (estimé)":""):v==="m"?"fin "+hb.title:"au "+fmtDate(hb.end)):"aujourd'hui";
 const caseCash=hb?hb.cash:M.w.solde;
 const items=hb?(hb.past?null:M.sim.dueAt(hb.end)):M.atNow;
 const caseDue=items?items.reduce((a,x)=>a+x.v,0):null;
 const d0=M.sim.days[0];
 const caseLibre=hb?hb.libre:d0?d0.cash-d0.due:null;
 const caseGap=hb?(hb.past?0:hb.gap):d0?d0.gap:0;
 const set=(k,lab,big,small,col)=>{const c=el.querySelector(`[data-case="${k}"]`);if(!c)return;c.classList.toggle("live",!!hb);
  c.querySelector(".lab").textContent=lab;const b=c.querySelector("b");b.textContent=big;b.style.color=col||"";
  // règle : grand chiffre noir → chiffre dessous en rouge ; grand chiffre rouge → dessous en noir
  const a=c.querySelector(".amp");a.innerHTML=small||"";a.style.color=col?"var(--ink)":"var(--red)"};
 set("compte","Sur le compte · "+caseWhen,isNaN(caseCash)?"—":euro(caseCash),caseGap>0&&!isNaN(caseCash)?euro(caseCash+caseGap)+" <span>si on me payait tout</span>":"",!isNaN(caseCash)&&caseCash<0?"var(--red)":"");
 set("du","Déjà dû",caseDue===null?"—":euro(-caseDue),items&&items.length?items.map(x=>`<div>${esc(x.label.replace(/ \(.*\)$/,""))} <em>${kilo(x.v)}</em></div>`).join(""):"");
 set("libre","Vraiment libre",caseLibre===null?"—":euro(caseLibre),caseGap>0&&caseLibre!==null?euro(caseLibre+caseGap)+" <span>si on me payait tout</span>":"",caseLibre!==null&&caseLibre<0?"var(--red)":"");
}

function drawChart(el){
 const M=S.M,view=S.view,bs=buckets(M,view);S.B=bs;
 const box=el.querySelector("#tr-box"),holder=el.querySelector("#tr-svg");
 const mob=window.innerWidth<=600;
 const W=Math.max(300,Math.round(box.clientWidth||760));
 const HL=mob?200:260,HB=mob?46:60,padL=mob?40:52,padR=4;
 const n=bs.length||1,bw=(W-padL-padR)/n;
 const vals=[];bs.forEach(b=>{[b.cash,b.libre??NaN,b.libre!==null?b.libre+b.gap:NaN,b.real??NaN].forEach(v=>{if(!isNaN(v))vals.push(v)})});
 const lMax=Math.max(1,...vals),lMin=Math.min(0,...vals);
 const yl=v=>14+((lMax-v)/(lMax-lMin||1))*(HL-24);
 const bMax=Math.max(1,...bs.map(b=>b.base+b.extra+b.tva));
 const yb=v=>(v/bMax)*(HB-8);
 const xc=i=>padL+i*bw+bw/2;
 const iNow=bs.findIndex(b=>!b.past);
 const line=(get,from)=>path(bs.map((b,i)=>({i,v:get(b)})).filter(p=>p.i>=from&&p.v!==null&&!isNaN(p.v)).map(p=>({x:xc(p.i),y:yl(p.v)})));
 const step=lMax-lMin>120000?50000:lMax-lMin>50000?20000:10000;
 const ticks=[];for(let v=Math.ceil(lMin/step)*step;v<=lMax;v+=step)ticks.push(v);
 const lab=view==="m"?46:64;
 const every=Math.max(view==="j"?10:view==="s"?6:4,Math.ceil(n*lab/(W-padL)));
 const H=HL+HB+22;
 let s=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Trésorerie : vraiment libre par période, compte, impayés et sorties">
 <defs><pattern id="tr-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="4" stroke="${COL.hatch}" stroke-width="1.4"/></pattern></defs>`;
 ticks.forEach(v=>{s+=`<line x1="${padL}" x2="${W-padR}" y1="${yl(v).toFixed(1)}" y2="${yl(v).toFixed(1)}" stroke="${v===0?"rgba(21,22,19,.55)":COL.grid}" stroke-width="${v===0?1:.8}"/><text x="${padL-6}" y="${(yl(v)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6B6D66">${kilo(v)}</text>`});
 s+=`<rect id="tr-hov" x="0" y="4" width="${Math.max(bw,1).toFixed(2)}" height="${HL+HB}" rx="${Math.min(4,bw/2).toFixed(1)}" fill="rgba(21,22,19,.06)" visibility="hidden"/>`;
 const gx=Math.max(bw*.12,.5),ww=Math.max(bw*.76,1),rx=Math.min(2.5,ww/2.5).toFixed(1);
 bs.forEach((b,i)=>{const x=(padL+i*bw+gx).toFixed(2);
  if(b.past){if(isNaN(b.cash))return;const y0=yl(Math.max(0,b.cash));s+=`<rect x="${x}" y="${y0.toFixed(1)}" width="${ww.toFixed(2)}" height="${Math.abs(yl(b.cash)-yl(0)).toFixed(1)}" rx="${rx}" fill="${b.est?COL.pastEst:COL.past}"/>`;return}
  const l=b.libre??0,top=Math.max(l,0);
  if(b.gap>0)s+=`<rect x="${x}" y="${yl(top+b.gap).toFixed(1)}" width="${ww.toFixed(2)}" height="${(yl(top)-yl(top+b.gap)).toFixed(1)}" fill="url(#tr-hatch)" stroke="${COL.hatch}" stroke-width=".5"/>`;
  s+=`<rect x="${x}" y="${yl(Math.max(l,0)).toFixed(1)}" width="${ww.toFixed(2)}" height="${Math.max(Math.abs(yl(l)-yl(0)),.5).toFixed(1)}" rx="${rx}" fill="${l<0?COL.red:COL.y}"/>`});
 if(iNow>0)s+=`<line x1="${padL+iNow*bw}" x2="${padL+iNow*bw}" y1="4" y2="${HL}" stroke="#A3A59E" stroke-dasharray="2 3"/><text x="${padL+iNow*bw+4}" y="12" font-size="10.5" fill="#6B6D66">aujourd'hui</text>`;
 if(view==="m"&&M.trend)s+=`<path d="${path(bs.map((b,i)=>({i,k:i-18})).filter(p=>p.k>=-12&&p.k<=12).map(p=>({x:xc(p.i),y:yl(M.trend.a+M.trend.b*p.k)})))}" fill="none" stroke="${COL.trend}" stroke-width="1.2" stroke-dasharray="6 4"/>`;
 s+=`<path d="${line(b=>b.real,Math.max(iNow,0))}" fill="none" stroke="${COL.real}" stroke-width="1.6" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>`;
 s+=`<path d="${line(b=>b.cash,Math.max(iNow,0))}" fill="none" stroke="${COL.ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
 s+=`<circle id="tr-dot" r="4" fill="#fff" stroke="${COL.ink}" stroke-width="1.6" visibility="hidden"/>`;
 const top=HL+6;
 bs.forEach((b,i)=>{const x=(padL+i*bw+gx),h1=yb(b.base),h2=yb(b.extra),h3=yb(b.tva);
  if(h1>0)s+=`<rect x="${x.toFixed(2)}" y="${top}" width="${ww.toFixed(2)}" height="${h1.toFixed(1)}" fill="${COL.base}"/>`;
  if(h2>0)s+=`<rect x="${x.toFixed(2)}" y="${(top+h1).toFixed(1)}" width="${ww.toFixed(2)}" height="${h2.toFixed(1)}" fill="${COL.extra}"/>`;
  if(h3>0)s+=`<rect x="${(x+.5).toFixed(2)}" y="${(top+h1+h2).toFixed(1)}" width="${Math.max(ww-1,1).toFixed(2)}" height="${h3.toFixed(1)}" fill="${COL.tvaF}" stroke="${COL.tva}" stroke-width="1" stroke-dasharray="3 2"/>`;
  if(i%every===0&&x+lab-8<=W)s+=`<text x="${x.toFixed(1)}" y="${HL+HB+18}" font-size="11" fill="#6B6D66">${esc(b.label)}</text>`});
 s+=`<line x1="${padL}" x2="${W-padR}" y1="${HL+6}" y2="${HL+6}" stroke="#A3A59E" stroke-width=".5"/><text x="${padL-6}" y="${HL+18}" text-anchor="end" font-size="10.5" fill="#6B6D66">sorties</text>`;
 s+=`<rect id="tr-hit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/></svg>`;
 holder.innerHTML=s;
 // légende
 el.querySelector("#tr-lg").innerHTML=[
  `<span><i style="background:${COL.y}"></i>vraiment libre</span>`,`<span><i style="background:${COL.red}"></i>sous zéro</span>`,
  `<span><i style="background:repeating-linear-gradient(45deg,#fff 0 2px,${COL.hatch} 2px 3px);border:.5px solid ${COL.hatch}"></i>impayés qui manquent</span>`,
  `<span><i class="l"></i>sur le compte</span>`,`<span><i class="l" style="border-top:2px dotted ${COL.real}"></i>libre avec les offres × chance</span>`,
  view==="m"?`<span><i style="background:${COL.past}"></i>passé (clair : estimé)</span>`:"",
  view==="m"&&M.trend?`<span><i class="l" style="border-top:1.2px dashed ${COL.trend}"></i>tendance du compte</span>`:""].join("");
 // interactions : souris + doigt (pointer events)
 const svg=holder.querySelector("svg"),hov=svg.querySelector("#tr-hov"),dot=svg.querySelector("#tr-dot"),tip=el.querySelector("#tr-tip");
 const geo={W,padL,bw,n,xc,yl};
 const pick=e=>{const r=svg.getBoundingClientRect(),x=((e.clientX-r.left)/r.width)*W,i=Math.floor((x-padL)/bw);return !isFinite(i)||i<0||i>=n?null:i};
 const show=(i,e)=>{if(i===S.hover&&e===undefined)return;S.hover=i;
  if(i===null){hov.setAttribute("visibility","hidden");dot.setAttribute("visibility","hidden");tip.classList.remove("on");tipIdle(tip);setCases(el);return}
  const b=bs[i];hov.setAttribute("x",(padL+i*bw).toFixed(2));hov.setAttribute("visibility","visible");
  if(!b.past&&!isNaN(b.cash)){dot.setAttribute("cx",xc(i).toFixed(1));dot.setAttribute("cy",yl(b.cash).toFixed(1));dot.setAttribute("visibility","visible")}else dot.setAttribute("visibility","hidden");
  tip.innerHTML=tipHtml(b);tip.classList.remove("idle");tip.classList.add("on");
  if(!mob&&e){const br=box.getBoundingClientRect(),tx=e.clientX-br.left;let left=tx+16;if(left+300>br.width)left=tx-306;tip.style.left=Math.max(0,left)+"px"}
  setCases(el)};
 svg.onpointermove=e=>{if(e.pointerType==="mouse"||S.pin)show(pick(e),e)};
 svg.onpointerdown=e=>{S.pin=e.pointerType!=="mouse";show(pick(e),e)};
 svg.onpointerleave=e=>{if(e.pointerType==="mouse")show(null)};
 svg.onpointerup=e=>{if(e.pointerType!=="mouse")S.pin=false};
 svg.onpointercancel=()=>{S.pin=false};
 if(!S.docTap){S.docTap=1;document.addEventListener("pointerdown",e=>{const b=S.el&&S.el.querySelector("#tr-box");if(S.hover!==null&&b&&!b.contains(e.target)&&e.pointerType!=="mouse"){S.hover=null;const tp=S.el.querySelector("#tr-tip");const sv=S.el.querySelector("#tr-svg svg");if(sv){sv.querySelector("#tr-hov").setAttribute("visibility","hidden");sv.querySelector("#tr-dot").setAttribute("visibility","hidden")}if(tp){tp.classList.remove("on");tipIdle(tp)}setCases(S.el)}},{passive:true})}
 S.hover=null;tipIdle(tip);setCases(el);
}
function tipIdle(tip){if(window.innerWidth<=600){tip.classList.add("idle");tip.innerHTML="Pose le doigt sur le graphique et glisse : le détail de chaque période s'affiche ici."}else{tip.classList.remove("idle")}}

function tipHtml(hb){
 const view=S.view,row=(l,v,strong,color)=>`<div class="r${strong?" s":""}"${color?` style="color:${color}"`:""}><span>${esc(l)}</span><span>${euro(v)}</span></div>`;
 let h=`<h4>${esc(B.cap(hb.title))}</h4>`;
 if(hb.past){h+=row("Sur le compte, fin de mois",hb.cash,true)+`<div class="m">${hb.est?"Estimé depuis les factures, pas un relevé.":"Relevé bancaire."}</div>`;return h}
 const extras=hb.outItems.filter(s=>s.kind!=="base"),baseItems=hb.outItems.filter(s=>s.kind==="base"),baseSum=baseItems.reduce((a,s)=>a+s.v,0);
 const ins=[...hb.inItems].sort((a,b)=>b.v-a.v);
 h+=row("Vraiment libre",hb.libre??0,true,(hb.libre??0)<0?COL.red:"");
 h+=row("Sur le compte",hb.cash);
 if(hb.gap>0)h+=row("+ impayés (HTVA, hors sous-traitance)",hb.gap,false,COL.red);
 if(hb.real!==null&&Math.abs(hb.real-(hb.libre??0))>1)h+=row("Libre avec les offres pondérées",hb.real,false,COL.real);
 if(ins.length){h+=`<div class="g">`+row("Entrées",hb.inn,true)+ins.slice(0,5).map(x=>row("+ "+x.label,x.v)).join("")+(ins.length>5?`<div class="m">et ${ins.length-5} autres</div>`:"")+`</div>`}
 if(hb.outItems.length){h+=`<div class="g">`+row("Sorties",hb.base+hb.extra+hb.tva,true)+extras.map(s=>row("− "+s.label+(view!=="j"?" · "+shortDate(s.day):""),s.v,false,s.kind==="tva"?COL.tva:"")).join("")
  +(baseItems.length?(view==="j"?baseItems.map(s=>row("− "+s.label,s.v)).join(""):row("− Charges courantes ("+baseItems.length+")",baseSum)):"")+`</div>`}
 if(!hb.outItems.length&&!ins.length)h+=`<div class="m" style="margin-top:4px">Aucun mouvement prévu.</div>`;
 return h}

function drawImpayes(el){
 const M=S.M,rows=[...M.flows.unpaid].sort((a,b)=>a.d0-b.d0),box=el.querySelector("#tr-imp");
 let h=`<div class="tr-gh"><h3>Impayés</h3><span>${rows.length} factures · <b style="color:var(--ink)">${euro(M.unpaidTot)}</b> HTVA hors sous-traitance</span></div>`;
 if(!rows.length){box.innerHTML=h+`<div class="empty">Toutes les factures émises sont payées.</div>`;return}
 h+=`<ul class="tr-ul tr-ui">`+rows.map(r=>{const age=M.today-r.d0;
  const state=r.late>30?"hors calcul, plus de 30 j de retard":r.late>0?"attendue demain":"attendue le "+(r.day!==null?fmtDate(r.day):"—");
  return `<li title="${esc(state+(r.sub>0?" · "+euro(r.ht)+" HTVA − "+euro(r.sub)+" de sous-traitance":""))}"><span class="w">${esc(r.who||"—")}</span><span class="n"><i class="tr-lo">${esc(r.n)}</i><i class="tr-sh">${esc(String(r.n).replace(/^20(\d\d)/,"$1"))}</i></span><span class="d"><i class="tr-lo">${fmtDate(r.d0)}</i><i class="tr-sh">${(()=>{const q=partsOf(r.d0);return String(q.d).padStart(2,"0")+"/"+String(q.m+1).padStart(2,"0")})()}</i></span><span class="v">${euro(r.v)}</span><span class="a${r.late>0?" late":""}">${age} j${r.late>30?"*":""}</span></li>`}).join("")
  +`<li class="tot"><span class="w">Total compté</span><span class="v">${euro(M.unpaidTot)}</span><span class="a"></span></li></ul>
  <div class="tr-note">HTVA, sous-traitance retirée · retard depuis la date de facture, en rouge passé l'échéance (facture + 9 j) · * plus de 30 j de retard : hors calcul.</div>`;
 box.innerHTML=h}

/* ---------- charges (table Charges) : modifiables ici, en direct, tout annulable ---------- */
const GRP=[["Mensuel","chaque mois"],["Trimestriel","chaque trimestre"],["Annuel","chaque année"],["Ponctuel","ponctuel"]];
const parseEur=v=>{const n=parseFloat(String(v).replace(/[\s €]/g,"").replace(/−/g,"-").replace(",","."));return isNaN(n)?null:n};
function drawRec(el){
 const M=S.M,ord={Mensuel:0,Trimestriel:1,Annuel:2,Ponctuel:3};
 const counted=new Set(M.charges.map(c=>c.id));
 const rows=M.all.filter(r=>r.name!=="TVA"&&ord[r.freq]!==undefined);
 const tm=M.charges.filter(r=>r.freq!=="Ponctuel").reduce((a,r)=>a+r.monthly,0);
 const amt=(r,k,v,on)=>`<label class="am${on?" on":""}" data-l="${k==="m"?"mensuel":k==="q"?"par trimestre":k==="a"?"annuel":"une fois"}"><input class="tr-in" data-k="${r.id}:${k}" data-f="${k}" inputmode="decimal" value="${euro(v)}" aria-label="Montant ${k==="m"?"mensuel":k==="q"?"par trimestre":k==="a"?"annuel":"ponctuel"} de ${esc(r.name)}"></label>`;
 const when=r=>r.freq==="Ponctuel"?`<input type="date" class="tr-in dt" data-k="${r.id}:date" data-f="date" value="${r.date!==null?isoOf(r.date):""}" aria-label="Date">`
  :`le <input class="tr-in dy" data-k="${r.id}:day" data-f="day" inputmode="numeric" value="${r.day}" aria-label="Jour du mois">${r.freq==="Mensuel"?" du mois":`<span class="mo">${MONTHS.map((m,i)=>`<button type="button" data-mo="${i}" aria-pressed="${r.months.indexOf(i)>=0}" title="${m}">${m.charAt(0).toUpperCase()}</button>`).join("")}</span>`}`;
 let h=`<div class="tr-r tr-h"><span></span><span>charge</span><span>rythme</span><span class="n">mensuel</span><span class="n">par trimestre</span><span class="n">annuel</span><span></span></div>`;
 for(const [fq,lab] of GRP){
  const list=rows.filter(r=>r.freq===fq).sort((a,b)=>Number(counted.has(b.id))-Number(counted.has(a.id))||b.per-a.per);
  h+=`<div class="tr-g"><span>${lab}</span></div>`;
  for(const r of list){const on=counted.has(r.id),c=fq==="Mensuel"?"m":fq==="Trimestriel"?"q":"a";
   h+=`<div class="tr-r${on?"":" off"}" data-id="${r.id}">
    <button type="button" class="tr-ck" role="switch" aria-checked="${r.active}" aria-label="Compter ${esc(r.name)}" data-k="${r.id}:act"></button>
    <div class="nm"><input class="tr-in nmi" data-k="${r.id}:name" data-f="name" value="${esc(r.name)}" aria-label="Nom">${r.pro?"":"<em>privé</em>"}<div class="wh">${when(r)}</div></div>
    <select class="tr-in fq" data-k="${r.id}:freq" data-f="freq" aria-label="Rythme">${FREQS.map(x=>`<option${x===r.freq?" selected":""}>${x}</option>`).join("")}</select>
    ${fq==="Ponctuel"?`<span class="am3">${amt(r,"p",r.per,true)}</span>`:amt(r,"m",r.monthly,c==="m")+amt(r,"q",r.monthly*3,c==="q")+amt(r,"a",r.monthly*12,c==="a")}
    <button type="button" class="tr-del" data-k="${r.id}:del" aria-label="Supprimer ${esc(r.name)}">×</button></div>`}}
 h+=`<div class="tr-r tr-tot"><span></span><span>Total</span><span></span><span class="n" data-l="mensuel">${euro(tm)}</span><span class="n" data-l="par trimestre">${euro(tm*3)}</span><span class="n" data-l="annuel">${euro(tm*12)}</span><span></span></div>`;
 const box=el.querySelector("#tr-rec");box.innerHTML=`<div class="tr-cg">${h}</div>`;
 const rec=id=>M.all.find(x=>x.id===id);
 box.querySelectorAll(".tr-r[data-id]").forEach(row=>{const r=rec(row.dataset.id);
  row.querySelectorAll("input.tr-in").forEach(inp=>{
   inp.addEventListener("focus",()=>{if(/^[mqap]$/.test(inp.dataset.f))inp.value=String(Math.round(parseEur(inp.value)*100)/100).replace(".",",");inp.select&&inp.select()});
   inp.addEventListener("keydown",e=>{if(e.key==="Enter")inp.blur();if(e.key==="Escape"){inp.dataset.esc=1;inp.blur()}});
   inp.addEventListener("blur",()=>{const f=inp.dataset.f,v=inp.value.trim();
    if(inp.dataset.esc){delete inp.dataset.esc;drawRec(el);return}
    if(f==="name"){if(v&&v!==r.name)save(r,{[F.name]:v},"« "+v+" » renommée");return}
    if(f==="day"){const d=parseInt(v,10);if(d>=1&&d<=31&&d!==r.day)save(r,{[F.day]:d},"« "+r.name+" » : le "+d);else inp.value=r.day;return}
    if(f==="date"){if(v&&toDay(v)!==r.date)save(r,{[F.date]:v},"« "+r.name+" » : le "+fmtDate(toDay(v)));return}
    const n=parseEur(v);const m=n===null||n<0?null:f==="q"?n/3:f==="a"?n/12:n;
    if(m===null){inp.value=euro(f==="q"?r.monthly*3:f==="a"?r.monthly*12:f==="p"?r.per:r.monthly);return}
    const mo=Math.round(m*100)/100;
    if(Math.abs(mo-r.monthly)>0.004)save(r,{[F.amount]:mo},"« "+r.name+" » : "+euro(f==="m"||f==="p"?mo:n)+(f==="q"?" par trimestre":f==="a"?" par an":f==="m"?" par mois":""));
    else inp.value=euro(f==="q"?r.monthly*3:f==="a"?r.monthly*12:f==="p"?r.per:r.monthly)})});
  row.querySelector("select").onchange=e=>{const nf=e.target.value;
   // comme le TSX : on garde le montant par période, mois et date par défaut
   const f={[F.freq]:nf,[F.amount]:Math.round(perToMonthly(nf,r.per)*100)/100};
   if(nf==="Trimestriel"&&r.months.length!==4)f[F.months]="1,4,7,10";
   if(nf==="Annuel"&&r.months.length!==1)f[F.months]="1";
   if(nf==="Ponctuel"&&r.date===null)f[F.date]=isoOf(Math.round(Date.now()/DAY)+30);
   save(r,f,"« "+r.name+" » : "+nf.toLowerCase())};
  row.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{const mi=+b.dataset.mo,on=r.months.indexOf(mi)>=0;
   const next=(on?r.months.filter(x=>x!==mi):[...r.months,mi]).sort((a,b)=>a-b);
   save(r,{[F.months]:next.map(x=>x+1).join(",")},"« "+r.name+" » : "+(next.length?next.map(x=>MONTHS[x]).join(" "):"aucun mois"))});
  row.querySelector(".tr-ck").onclick=()=>save(r,{[F.active]:!r.active},"« "+r.name+" » "+(!r.active?"comptée":"retirée des calculs"));
  row.querySelector(".tr-del").onclick=async e=>{e.currentTarget.disabled=true;
   try{await B.supprimer(TB.c,r.id,{label:"« "+r.name+" » supprimée"});RAW.c=RAW.c.filter(x=>x.id!==r.id);refresh()}
   catch(_){B.toast("Pas pu supprimer");refresh()}}});
 box.querySelectorAll("[data-add]").forEach(b=>b.onclick=async()=>{const fq=b.dataset.add;b.disabled=true;
  try{const today=Math.round(Date.now()/DAY);
   const f={[F.name]:"Nouvelle charge",[F.amount]:0,[F.freq]:fq,[F.origin]:"PRO",[F.active]:true,[F.day]:1};
   if(fq==="Trimestriel")f[F.months]="1,4,7,10";
   if(fq==="Annuel")f[F.months]=String(partsOf(today).m+1);
   if(fq==="Ponctuel")f[F.date]=isoOf(today+30);
   const nr=await B.creer(TB.c,f,{label:"Nouvelle charge ("+fq.toLowerCase()+") ajoutée"});
   RAW.c=await B.lire(TB.c,{},{frais:1});refresh(nr&&nr.id+":name")}
  catch(_){B.toast("Pas pu ajouter");b.disabled=false}});
}
// écrit (annulable), met à jour la copie locale, puis recalcule tout aussitôt
async function save(r,fields,label){
 const prev={};Object.keys(fields).forEach(k=>prev[k]=r.raw[k]===undefined?(k===F.active?false:null):r.raw[k]);
 const loc=RAW.c.find(x=>x.id===r.id);if(loc)Object.assign(loc.fields,fields);
 refresh();
 try{await B.ecrire(TB.c,r.id,fields,{label,prev})}
 catch(_){if(loc)Object.assign(loc.fields,prev);B.toast("Pas pu enregistrer");refresh()}}
function refresh(focusKey){if(!S.el)return;
 const a=document.activeElement,k=focusKey||(a&&S.el.contains(a)&&a.dataset&&a.dataset.k)||null,y=window.scrollY;
 S.M=calc(RAW);draw(S.el);window.scrollTo(0,y);
 if(k){const n=S.el.querySelector(`[data-k="${k}"]`);if(n){n.focus({preventScroll:true});if(focusKey&&n.select)n.select()}}}

/* ---------- cycle ---------- */
let RAW=null;
// le graphique se redessine à la largeur réelle (la page est encore cachée au premier dessin, puis rotation / fenêtre)
let rz;const RO=window.ResizeObserver?new ResizeObserver(en=>{const w=Math.round(en[0].contentRect.width);if(!w||Math.abs((S.lastW||0)-w)<=4)return;clearTimeout(rz);rz=setTimeout(()=>{S.lastW=w;if(S.el&&S.M)drawChart(S.el)},S.lastW?120:0)}):null;

B.page(PID,{charger:async(el)=>{
 css();S.el=el;
 if(!S.M)el.innerHTML=`<div class="ph"><div><h1>Trésorerie</h1></div></div>
  <div class="tr-t">${'<div class="tr-c sk" style="height:120px"></div>'.repeat(3)}</div><div class="card sk" style="height:380px"></div>`;
 RAW=await lireTout();
 S.M=calc(RAW);S.hover=null;
 const y=window.scrollY;draw(el);if(y)window.scrollTo(0,y);
 const w=el.querySelector("#tr-box");S.lastW=w?w.clientWidth:0;if(RO&&w){RO.disconnect();RO.observe(w)}
}});
})();
