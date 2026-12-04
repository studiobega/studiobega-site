/* BEGA · page Trésorerie — portée de l'élément Airtable « Trésorerie » (kDrive Le Système/01_Outils/interface_airtable/tresorerie.tsx, id 53694).
   Mêmes calculs que le TSX : solde Billit (Widgets), étapes Engagé / À facturer (+ offres × Chance), factures émises non payées
   (HTVA hors sous-traitance, échéance = date + 9 j, plus de 30 j de retard = hors calcul), charges de la table Charges
   (mensuel, trimestriel, annuel, ponctuel), TVA trimestrielle payée le 20 du mois qui suit le trimestre, « déjà dû » = TVA collectée
   non versée + part courue des trimestriels / annuels. Écritures des charges via B.ecrire / B.creer (annulables). */
(()=>{const B=window.BEGA;
const PID="tresorerie";
const TB={w:"tblyT6Qq0w4xdqyPA",f:"tblU7IxRhqkKCbyog",c:"tblgd2JBmD3n2CiDt",p:"tbl8SvCW4xtd7LtuT",e:"tblG01HrZe3MMSw7N",k:"tbl8azyiLCt376VFn"};
const F={name:"fldjQwSlqhRqg5TUd",amount:"fld4fHDZuY176FtWb",freq:"fld0bMyZlIwGXNzNc",day:"flda3Y4wBtAecqnHs",months:"fldNDKPdj40UhwTEk",origin:"fldP6G1hzr5hddfEB",active:"fldnirDBG0SOamRIj",date:"fldxNlvLs4Z9T1DpG"};
const FW={ligne:"fld37zPyEgiYPTfRS",date:"fld4HjfwMHRphgJr5",montant:"fldqKqI2A5jaR2dqT",code:"fldf1W0I5XgRQyPEi"};
const FE={statut:"fldOEtsAuyBwFTPdX",montant:"fld0QWi6revjgpkrL",st:"fld2aKSOZQyNzyDzJ",date:"fldBzltthHgeZYkhO",libelle:"fldrNinhECDGM0KHT",dossier:"flduIC2BQskYPUH5n",projet:"fldNGhqrruUTWZql9"};
const FF={statut:"fldgYLNceBuwOz9Xh",date:"fldjQzTvqasdt8XdF",phases:"fldpOnk8DeegRTTI3",ht:"fldc0sReU3BlsoOoK",client:"fldflrOKY9kC8iNr6",objet:"fldq9G2q1MDAefpsu",num:"fldSHGD4wPiMpqoGw"};
const FP={chance:"fldPEBZJ7kuD66dnz",arch:"fldmQtcCQmkKWqvzy"};
const FK={nom:"fldU1i1GYRrQMYd0k"};
const FREQS=["Mensuel","Trimestriel","Annuel","Ponctuel"];
const DAY=864e5;
const MONTHS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const COL={y:"#E3B915",red:"#C2410C",ink:"#151613",past:"#D8D2C2",pastEst:"#E6E3DA",base:"#C9D6E6",extra:"#5E7F9A",tva:"#8E6FA6",tvaF:"#EEE5F4",real:"#8E6FA6",trend:"#7D9270",hatch:"#9FB0B4",grid:"rgba(21,22,19,.07)"};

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
 const [w,c,e,f,p,k]=await Promise.all([
  B.lire(TB.w,{}),
  B.lire(TB.c,{}),
  B.lire(TB.e,{}),
  B.lire(TB.f,{filterByFormula:`OR({${FF.statut}}='Émise',{${FF.statut}}='Envoyée – en attente')`}),
  // Chance (%) des dossiers non archivés (dossier archivé = 0, comme dans le TSX)
  B.lire(TB.p,{filterByFormula:`AND({${FP.chance}}>0,NOT({${FP.arch}}))`,"fields[]":FP.chance}),
  B.lire(TB.k,{"fields[]":FK.nom}).catch(()=>[])]);
 return{w,c,e,f,p,k};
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
.tr-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 12px}
.tr-c{background:var(--card);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-radius:20px;box-shadow:var(--sh);border:1px solid rgba(255,255,255,.7);padding:14px 16px;display:flex;gap:12px;align-items:flex-start;transition:box-shadow .2s}
.tr-c .lab{font-size:12.5px;color:var(--mut);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-c b{display:block;font-size:27px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.15;margin-top:2px;transition:color .15s}
.tr-c small{display:block;font-size:12px;color:var(--mut);line-height:1.3;margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
.tr-c.libre{box-shadow:0 0 0 2px var(--y),var(--sh);background:linear-gradient(160deg,rgba(251,241,199,.9),rgba(255,255,255,.86))}
.tr-c.live{box-shadow:0 0 0 1.5px rgba(21,22,19,.18),var(--sh)}.tr-c.libre.live{box-shadow:0 0 0 2px var(--y),var(--sh2)}
.tr-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 22px}
.tr-k .kpi{align-items:flex-start;padding:11px 14px}
.tr-k .kpi b{font-size:19px}.tr-k .kpi span{font-size:12.5px}.tr-k .kpi small{display:block;font-size:11.5px;color:var(--faint);line-height:1.3;margin-top:2px}
.tr-ch{padding:16px 18px 12px}
.tr-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.tr-lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut)}
.tr-lg span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.tr-lg i{display:inline-block;width:14px;height:9px;border-radius:2.5px}
.tr-lg i.l{height:0;border-top:1.6px solid var(--ink);border-radius:0}
.tr-box{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tr-box svg{display:block;width:100%;height:auto;cursor:crosshair;overflow:visible}
.tr-box text{font-family:inherit;font-variant-numeric:tabular-nums}
.tr-tip{position:absolute;top:0;z-index:5;width:290px;pointer-events:none;background:rgba(255,255,255,.94);backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);border-radius:16px;box-shadow:var(--sh2);border:1px solid rgba(255,255,255,.8);padding:11px 13px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s}
.tr-tip.on{opacity:1}
.tr-tip h4{margin:0 0 4px;font-size:14px;font-weight:700}
.tr-tip .r{display:flex;justify-content:space-between;gap:12px}.tr-tip .r span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-tip .r span:last-child{flex:none;font-variant-numeric:tabular-nums}
.tr-tip .r.s{font-weight:700}.tr-tip .g{margin-top:7px}.tr-tip .m{color:var(--mut)}
.tr-sl{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut);margin-top:6px}
.tr-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:14px;align-items:start}
.tr-tva{display:flex;gap:14px;align-items:center}
.tr-tva b{font-size:24px;font-weight:700;letter-spacing:-.02em;display:block;line-height:1.15;font-variant-numeric:tabular-nums}
.tr-ul{list-style:none;margin:0;padding:0}
.tr-ul li{display:flex;align-items:baseline;gap:12px;padding:9px 2px;border-bottom:1px solid var(--line);font-size:14px}
.tr-ul li:last-child{border-bottom:0}
.tr-ul .n{width:62px;flex:none;font-weight:600;font-variant-numeric:tabular-nums}
.tr-ul .w{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-ul .w small{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tr-ul .a{width:48px;flex:none;text-align:right;font-variant-numeric:tabular-nums;color:var(--mut)}
.tr-ul .a.late{color:var(--red);font-weight:600}
.tr-ul .v{min-width:84px;flex:none;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.tr-ul .a{white-space:nowrap}.tr-sh{display:none}
.tr-ul li.tot{font-weight:700;border-top:1px solid rgba(21,22,19,.15)}
.tr-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.tr-g .card{padding:14px 16px}
.tr-gh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:4px}
.tr-gh h3{margin:0;font-size:15px;font-weight:700}
.tr-gh b{font-variant-numeric:tabular-nums}.tr-gh span{color:var(--mut);font-size:13px}
.tr-row{display:flex;align-items:center;gap:10px;padding:3px 0 3px 0;min-height:48px;border-bottom:1px solid var(--line)}
.tr-row:last-of-type{border-bottom:0}
.tr-ed{display:flex;align-items:center;gap:10px;flex:1;min-width:0;border:0;background:none;text-align:left;padding:6px 8px;border-radius:12px;min-height:44px;transition:background .15s}
.tr-ed:hover{background:rgba(21,22,19,.045)}
.tr-row .nm{flex:1;font-size:14px;line-height:1.3;overflow:hidden}
.tr-row .nm span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr-row .nm small{display:block;color:var(--mut);font-size:12px}
.tr-row .am{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:14px}
.tr-row.off .nm,.tr-row.off .am{opacity:.42}
.tr-sw{position:relative;width:44px;height:28px;flex:none;border-radius:999px;border:0;background:rgba(21,22,19,.12);transition:background .2s;padding:0}
.tr-sw:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s var(--ease)}
.tr-sw[aria-checked=true]{background:#6F8577}.tr-sw[aria-checked=true]:after{transform:translateX(16px)}
.tr-more{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
.tr-more button{border:0;background:rgba(21,22,19,.05);border-radius:999px;padding:8px 14px;font-size:13px;font-weight:500;color:var(--mut);min-height:36px}
.tr-more button:hover{background:rgba(21,22,19,.09);color:var(--ink)}
.tr-mo{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:4px}
.tr-mo button{border:0;border-radius:10px;min-height:40px;background:rgba(21,22,19,.05);font-size:13px;font-weight:500;color:var(--mut)}
.tr-mo button[aria-pressed=true]{background:var(--y);color:var(--ink);font-weight:700;box-shadow:0 2px 8px rgba(227,185,21,.3)}
.tr-fq{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:rgba(21,22,19,.06);border-radius:12px;padding:3px}
.tr-fq button{border:0;background:none;border-radius:9px;padding:8px 4px;font-size:13.5px;font-weight:500;color:var(--mut);min-height:38px}
.tr-fq button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.1)}
.tr-2c{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tr-note{font-size:12.5px;color:var(--mut);margin-top:10px}
@media (max-width:1100px){.tr-k{grid-template-columns:repeat(2,minmax(0,1fr))}.tr-two{grid-template-columns:1fr}}
@media (max-width:820px){.tr-g{grid-template-columns:1fr}}
@media (max-width:600px){
 .tr-t{gap:7px}.tr-c{padding:10px 10px;flex-direction:column;gap:6px;border-radius:16px}.tr-c .vg{--s:26px!important}
 .tr-c b{font-size:16.5px}.tr-c .lab{font-size:11px;white-space:normal;min-height:2.5em}.tr-c small{font-size:10.5px;min-height:0}
 .tr-k{gap:8px}.tr-k .kpi{padding:9px 10px;gap:8px}.tr-k .kpi .vg{--s:28px!important}.tr-k .kpi b{font-size:16px}
 .tr-ch{padding:12px 10px 10px}
 .tr-tip{position:static;width:auto;opacity:1;box-shadow:none;background:rgba(21,22,19,.035);margin-top:8px;border:0;min-height:92px}
 .tr-tip.idle{color:var(--mut);display:flex;align-items:center;justify-content:center;text-align:center}
 .tr-ul .w small{white-space:normal}
 .tr-ul li{gap:8px;flex-wrap:wrap}.tr-ul .n{width:auto}.tr-ul .w{flex:1 1 60%;order:2;flex-basis:100%;white-space:normal}.tr-ul .a{margin-left:auto;width:48px}.tr-ul .v{min-width:84px}.tr-ul li{row-gap:0}.tr-ul li.tot .w{order:0;flex-basis:auto}
 .tr-lo{display:none}.tr-sh{display:inline}.tr-top .seg{width:100%;display:grid;grid-template-columns:repeat(3,1fr)}.tr-top .seg button{min-height:36px}
 .tr-gh{flex-wrap:wrap}
}`;document.head.appendChild(s)}

/* ---------- rendu ---------- */
function kpiCase(cls,v,lab){return `<div class="tr-c ${cls}" data-case="${cls}">${v}<div style="min-width:0;flex:1"><div class="lab"></div><b>—</b><small></small></div></div>`}

function draw(el){
 const M=S.M;
 const solde=M.w.soldeDay!==null?"solde Billit du "+fmtDate(M.w.soldeDay):"";
 const unpaidN=M.flows.unpaid.length;
 const kp=(g,o,big,lab,small,col)=>`<div class="kpi">${B.vig(g,Object.assign({taille:36},o||{}))}<div style="min-width:0"><b style="${col?"color:"+col:""}">${esc(big)}</b><span>${esc(lab)}</span>${small?`<small>${esc(small)}</small>`:""}</div></div>`;
 const autoRed=M.auto!==null&&M.auto<6;
 const tvaNext=M.sim.sorties.filter(s=>s.kind==="tva").sort((a,b)=>a.day-b.day)[0];
 const tvaDue=(M.atNow.find(x=>x.label==="TVA collectée")||{v:0}).v;
 el.innerHTML=`
 <div class="ph"><div><h1>Trésorerie</h1><div class="sub">${esc(solde)}${solde?" · ":""}survole le graphique : les trois cases suivent</div></div></div>
 <div class="tr-t">
  ${kpiCase("compte",B.vig("euro",{taille:38}))}
  ${kpiCase("du",B.vig("cal",{taille:38}))}
  ${kpiCase("libre",B.vig("check",{taille:38}))}
 </div>
 <div class="tr-k">
  ${kp("alerte",null,euro(M.unpaidTot),"Impayés",unpaidN+" factures · HTVA hors sous-traitance",M.unpaidTot>0?"var(--red)":"")}
  ${kp("soleil",null,fmtM(M.auto),"Autonomie",fmtM(M.autoSans)+" sans Héloïse · sous 6 mois : trancher",autoRed?"var(--red)":"")}
  ${kp("courbe",null,M.trend?(M.trend.b>=0?"+":"")+euro(M.trend.b)+"/mois":"—","Tendance du compte",(M.needSlope>0?"+"+euro(M.needSlope)+"/mois":"atteint")+" pour le coussin en 12 mois",M.trend&&M.trend.b>0?"":"var(--red)")}
  ${kp("tache",null,M.chM>0?(Math.round((M.libreNow/M.chM)*10)/10).toString().replace(".",",")+" mois":"—","Coussin","objectif "+euro(M.cushion)+" (3 mois de charges)",M.libreNow<M.cushion?"var(--red)":"")}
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
 <div class="tr-two" style="margin-top:14px">
  <div class="card tr-tva">${B.vig("euro",{taille:44,couleur:"courbe"})}<div style="min-width:0"><div class="meta" style="margin:0">TVA · à part, mais elle est là</div>
   <b>${euro(tvaDue)}</b><div class="meta">collectée, pas encore versée${tvaNext?` · prochain versement ${euro(tvaNext.v)} le ${fmtDate(tvaNext.day)}`:""}</div>
   <div class="tr-note" style="margin-top:4px">Chaque trimestre le 20, calculée depuis Billit et l'Échéancier.</div></div></div>
  <div class="card" id="tr-imp"></div>
 </div>
 <h2 class="sec">Les sorties récurrentes <span class="n" id="tr-py"></span></h2>
 <div id="tr-rec"></div>`;
 el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{S.view=b.dataset.v;S.hover=null;S.pin=false;el.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===S.view));drawChart(el)});
 drawChart(el);drawImpayes(el);drawRec(el);
}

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
  c.querySelector(".lab").textContent=lab;const b=c.querySelector("b");b.textContent=big;b.style.color=col||"";c.querySelector("small").textContent=small||""};
 set("compte","Sur le compte · "+caseWhen,isNaN(caseCash)?"—":euro(caseCash),caseGap>0&&!isNaN(caseCash)?euro(caseCash+caseGap)+" si on me payait tout":"");
 set("du","Déjà dû",caseDue===null?"—":euro(-caseDue),items&&items.length?items.map(x=>x.label.replace(/ \(.*\)$/,"")+" "+kilo(x.v)).join(" · "):"");
 set("libre","Vraiment libre",caseLibre===null?"—":euro(caseLibre),caseGap>0&&caseLibre!==null?euro(caseLibre+caseGap)+" si on me payait tout":"",caseLibre!==null&&caseLibre<0?"var(--red)":"");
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
 <defs><pattern id="tr-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="rgba(255,255,255,.7)"/><line x1="0" y1="0" x2="0" y2="4" stroke="${COL.hatch}" stroke-width="1.4"/></pattern>
 <linearGradient id="tr-gy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2D45C"/><stop offset="1" stop-color="${COL.y}"/></linearGradient></defs>`;
 ticks.forEach(v=>{s+=`<line x1="${padL}" x2="${W-padR}" y1="${yl(v).toFixed(1)}" y2="${yl(v).toFixed(1)}" stroke="${v===0?"rgba(21,22,19,.55)":COL.grid}" stroke-width="${v===0?1:.8}"/><text x="${padL-6}" y="${(yl(v)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6B6D66">${kilo(v)}</text>`});
 s+=`<rect id="tr-hov" x="0" y="4" width="${Math.max(bw,1).toFixed(2)}" height="${HL+HB}" rx="${Math.min(4,bw/2).toFixed(1)}" fill="rgba(21,22,19,.06)" visibility="hidden"/>`;
 const gx=Math.max(bw*.12,.5),ww=Math.max(bw*.76,1),rx=Math.min(2.5,ww/2.5).toFixed(1);
 bs.forEach((b,i)=>{const x=(padL+i*bw+gx).toFixed(2);
  if(b.past){if(isNaN(b.cash))return;const y0=yl(Math.max(0,b.cash));s+=`<rect x="${x}" y="${y0.toFixed(1)}" width="${ww.toFixed(2)}" height="${Math.abs(yl(b.cash)-yl(0)).toFixed(1)}" rx="${rx}" fill="${b.est?COL.pastEst:COL.past}"/>`;return}
  const l=b.libre??0,top=Math.max(l,0);
  if(b.gap>0)s+=`<rect x="${x}" y="${yl(top+b.gap).toFixed(1)}" width="${ww.toFixed(2)}" height="${(yl(top)-yl(top+b.gap)).toFixed(1)}" fill="url(#tr-hatch)" stroke="${COL.hatch}" stroke-width=".5"/>`;
  s+=`<rect x="${x}" y="${yl(Math.max(l,0)).toFixed(1)}" width="${ww.toFixed(2)}" height="${Math.max(Math.abs(yl(l)-yl(0)),.5).toFixed(1)}" rx="${rx}" fill="${l<0?COL.red:"url(#tr-gy)"}"/>`});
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
 if(hb.real!==null&&Math.abs(hb.real-(hb.libre??0))>1)h+=row("Libre avec les offres pondérées",hb.real,false,"#6c4f86");
 if(ins.length){h+=`<div class="g">`+row("Entrées",hb.inn,true)+ins.slice(0,5).map(x=>row("+ "+x.label,x.v)).join("")+(ins.length>5?`<div class="m">et ${ins.length-5} autres</div>`:"")+`</div>`}
 if(hb.outItems.length){h+=`<div class="g">`+row("Sorties",hb.base+hb.extra+hb.tva,true)+extras.map(s=>row("− "+s.label+(view!=="j"?" · "+shortDate(s.day):""),s.v,false,s.kind==="tva"?"#6c4f86":"")).join("")
  +(baseItems.length?(view==="j"?baseItems.map(s=>row("− "+s.label,s.v)).join(""):row("− Charges courantes ("+baseItems.length+")",baseSum)):"")+`</div>`}
 if(!hb.outItems.length&&!ins.length)h+=`<div class="m" style="margin-top:4px">Aucun mouvement prévu.</div>`;
 return h}

function drawImpayes(el){
 const M=S.M,rows=[...M.flows.unpaid].sort((a,b)=>a.d0-b.d0),box=el.querySelector("#tr-imp");
 let h=`<div class="tr-gh"><h3>Impayés</h3><span>${rows.length} factures · <b style="color:var(--ink)">${euro(M.unpaidTot)}</b> HTVA hors sous-traitance</span></div>`;
 if(!rows.length){box.innerHTML=h+`<div class="empty">Toutes les factures émises sont payées.</div>`;return}
 h+=`<ul class="tr-ul">`+rows.map(r=>{const age=M.today-r.d0;
  const state=r.late>30?"hors calcul, plus de 30 j de retard":r.late>0?"attendue demain":"attendue le "+(r.day!==null?fmtDate(r.day):"—");
  return `<li><span class="n">${esc(r.n)}</span><span class="w">${esc(r.who||"—")}<small>émise le ${fmtDate(r.d0)} · ${state}</small></span><span class="a${r.late>0?" late":""}">${age} j</span><span class="v"${r.sub>0?` title="${esc(euro(r.ht)+" HTVA − "+euro(r.sub)+" de sous-traitance")}"`:""}>${euro(r.v)}</span></li>`}).join("")
  +`<li class="tot"><span class="w">Total compté</span><span class="v">${euro(M.unpaidTot)}</span></li></ul>
  <div class="tr-note">C'est ce total qui s'ajoute dans « si on me payait tout ». HTVA, sous-traitance retirée · âge depuis la date de facture, en rouge passé l'échéance (facture + 9 jours).</div>`;
 box.innerHTML=h}

/* ---------- sorties récurrentes (table Charges) ---------- */
function sched(r){if(r.freq==="Ponctuel")return r.date!==null?"le "+fmtDate(r.date):"date à fixer";
 if(r.freq==="Mensuel")return "le "+r.day+" du mois";
 return "le "+r.day+" · "+(r.months.length?r.months.slice().sort((a,b)=>a-b).map(m=>MONTHS[m]).join(" "):"aucun mois")}
function drawRec(el){
 const M=S.M,rows=M.all.filter(r=>r.name!=="TVA"),live=rows.filter(r=>r.active&&r.pro);
 const G=[{freq:"Mensuel",title:"Chaque mois",unit:"par mois",g:"cal"},{freq:"Trimestriel",title:"En plus, chaque trimestre",unit:"par trimestre",g:"grille"},
  {freq:"Annuel",title:"En plus, chaque année",unit:"par an",g:"star"},{freq:"Ponctuel",title:"Ponctuel",unit:"au total",g:"alerte"}];
 const perYear=live.filter(r=>r.freq!=="Ponctuel").reduce((a,r)=>a+r.monthly*12,0);
 el.querySelector("#tr-py").innerHTML=euro(perYear)+" / an<span class=\"tr-lo\"> · soit "+euro(perYear/12)+" / mois en moyenne</span>";
 el.querySelector("#tr-rec").innerHTML=`<div class="tr-g">${G.map(g=>{
  const sum=live.filter(r=>r.freq===g.freq).reduce((a,r)=>a+r.per,0);
  const list0=rows.filter(r=>r.freq===g.freq).sort((a,b)=>Number(b.active)-Number(a.active)||b.per-a.per);
  const isOpen=!!S.open[g.freq],list=isOpen?list0:list0.slice(0,3),hidden=list0.length-list.length;
  return `<div class="card"><div class="tr-gh"><h3>${g.title}</h3><span><b style="color:var(--ink)">${(g.freq==="Mensuel"?"":"+ ")+euro(sum)}</b> ${g.unit}</span></div>
   ${list.map(r=>`<div class="tr-row${r.active?"":" off"}"><button class="tr-ed" data-ed="${r.id}"><span class="nm"><span>${esc(r.name||"Sans nom")}${r.pro?"":" · privé"}</span><small>${esc(sched(r))}</small></span><span class="am">${euro(r.per)}</span></button>
    <button class="tr-sw" role="switch" aria-checked="${r.active}" aria-label="Compter cette sortie" data-sw="${r.id}"></button></div>`).join("")||`<div class="empty">Rien pour l'instant.</div>`}
   <div class="tr-more">${list0.length>3?`<button data-op="${g.freq}">${isOpen?"Replier":"Voir les "+hidden+" autres"}</button>`:""}<button data-add="${g.freq}">+ Ajouter</button></div></div>`}).join("")}</div>
  <div class="tr-note">Touche une ligne pour la modifier. L'interrupteur la retire des calculs sans la supprimer. Tout est annulable avec « Revenir en arrière ».</div>`;
 const R=el.querySelector("#tr-rec");
 R.querySelectorAll("[data-op]").forEach(b=>b.onclick=()=>{S.open[b.dataset.op]=!S.open[b.dataset.op];drawRec(el)});
 R.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>editer(M.all.find(r=>r.id===b.dataset.ed)));
 R.querySelectorAll("[data-sw]").forEach(b=>b.onclick=async()=>{const r=M.all.find(x=>x.id===b.dataset.sw);const nv=!r.active;b.setAttribute("aria-checked",nv);b.disabled=true;
  try{await B.ecrire(TB.c,r.id,{[F.active]:nv},{label:"« "+r.name+" » "+(nv?"comptée":"retirée des calculs"),prev:{[F.active]:r.raw[F.active]===true}});await recalc()}
  catch(_){b.setAttribute("aria-checked",!nv);B.toast("Pas pu enregistrer")}finally{b.disabled=false}});
 R.querySelectorAll("[data-add]").forEach(b=>b.onclick=async()=>{const freq=b.dataset.add;b.disabled=true;
  try{const today=Math.round(Date.now()/DAY);
   const f={[F.name]:"Nouvelle sortie",[F.amount]:0,[F.freq]:freq,[F.origin]:"PRO",[F.active]:true,[F.day]:1};
   if(freq==="Trimestriel")f[F.months]="1,4,7,10";
   if(freq==="Annuel")f[F.months]=String(partsOf(today).m+1);
   if(freq==="Ponctuel")f[F.date]=isoOf(today+30);
   const rec=await B.creer(TB.c,f,{label:"Nouvelle sortie ("+freq.toLowerCase()+") ajoutée"});
   S.open[freq]=true;await recalc();const nr=rec&&S.M.all.find(x=>x.id===rec.id);if(nr)editer(nr)}
  catch(_){B.toast("Pas pu ajouter")}finally{b.disabled=false}});
}

function editer(r){if(!r)return;
 const st={name:r.name,freq:r.freq,per:Math.round(r.per*100)/100,day:r.day,months:r.months.slice(),date:r.date,active:r.active};
 const unit=f=>f==="Mensuel"?"par mois":f==="Trimestriel"?"par trimestre":f==="Annuel"?"par an":"une fois";
 const s=B.sheet(`<div style="display:flex;gap:14px;align-items:center">${B.vig("euro",{taille:44})}<div><div class="meta">Sortie · table Charges</div><h2 id="tr-eh">${esc(r.name||"Sans nom")}</h2></div></div>
  <label class="field"><span>Nom</span><input id="tr-en" value="${esc(r.name)}"></label>
  <div class="field"><span>Rythme</span><div class="tr-fq" id="tr-ef">${FREQS.map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===st.freq}">${f}</button>`).join("")}</div></div>
  <div class="tr-2c"><label class="field"><span id="tr-eu">Montant ${unit(st.freq)} (€ HTVA)</span><input id="tr-ea" inputmode="decimal" value="${String(st.per).replace(".",",")}"></label>
   <label class="field" id="tr-edw"><span>Jour du mois</span><input id="tr-ed" inputmode="numeric" value="${st.day}"></label>
   <label class="field" id="tr-edtw"><span>Date</span><input id="tr-edt" type="date" value="${st.date!==null?isoOf(st.date):""}"></label></div>
  <div class="field" id="tr-emw"><span>Mois de prélèvement</span><div class="tr-mo" id="tr-em">${MONTHS.map((m,i)=>`<button type="button" data-m="${i}">${B.cap(m.replace(".",""))}</button>`).join("")}</div></div>
  <div class="field" style="display:flex;align-items:center;justify-content:space-between;gap:12px"><span style="margin:0;font-size:14px;color:var(--ink)">Compter cette sortie dans la trésorerie</span><button type="button" class="tr-sw" role="switch" id="tr-eact" aria-checked="${st.active}"></button></div>
  <div class="row" style="margin-top:18px"><button class="btn y" id="tr-ok">Enregistrer</button><button class="btn" id="tr-no">Annuler</button></div>`);
 const q=x=>s.querySelector(x);
 const sync=()=>{s.querySelectorAll("[data-f]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===st.freq));
  q("#tr-eu").textContent="Montant "+unit(st.freq)+" (€ HTVA)";
  q("#tr-edw").hidden=st.freq==="Ponctuel";q("#tr-edtw").hidden=st.freq!=="Ponctuel";q("#tr-emw").hidden=st.freq==="Mensuel"||st.freq==="Ponctuel";
  s.querySelectorAll("[data-m]").forEach(b=>b.setAttribute("aria-pressed",st.months.indexOf(+b.dataset.m)>=0))};
 s.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const nf=b.dataset.f;if(nf===st.freq)return;
  // comme le TSX : changer de rythme garde le montant par période, et pose des mois par défaut
  if(nf==="Trimestriel"&&st.months.length!==4)st.months=[0,3,6,9];
  if(nf==="Annuel"&&st.months.length!==1)st.months=[0];
  if(nf==="Ponctuel"&&st.date===null)st.date=Math.round(Date.now()/DAY)+30;
  st.freq=nf;if(nf==="Ponctuel")q("#tr-edt").value=isoOf(st.date);sync()});
 s.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{const m=+b.dataset.m,i=st.months.indexOf(m);if(i>=0)st.months.splice(i,1);else st.months.push(m);sync()});
 q("#tr-eact").onclick=()=>{st.active=!st.active;q("#tr-eact").setAttribute("aria-checked",st.active)};
 q("#tr-no").onclick=()=>B.closeSheet();
 q("#tr-ok").onclick=async()=>{
  const fields={},prev={},put=(k,v)=>{fields[k]=v;prev[k]=r.raw[k]===undefined?(k===F.active?false:null):r.raw[k]};
  const name=q("#tr-en").value.trim();if(name&&name!==r.name)put(F.name,name);
  if(st.freq!==r.freq)put(F.freq,st.freq);
  const v=parseFloat(q("#tr-ea").value.replace(/\s/g,"").replace(",","."));
  const per=isNaN(v)||v<0?r.per:v;
  const amount=Math.round(perToMonthly(st.freq,per)*100)/100;
  if(st.freq!==r.freq||Math.abs(per-r.per)>0.004)put(F.amount,amount);
  if(st.freq!=="Ponctuel"){const d=parseInt(q("#tr-ed").value,10);if(d>=1&&d<=31&&d!==r.day)put(F.day,d)}
  else{const dv=q("#tr-edt").value;if(dv&&toDay(dv)!==r.date)put(F.date,dv)}
  if(st.freq==="Trimestriel"||st.freq==="Annuel"){const ms=st.months.slice().sort((a,b)=>a-b).map(x=>x+1).join(",");
   const old=r.freq==="Mensuel"?"":r.months.slice().sort((a,b)=>a-b).map(x=>x+1).join(",");if(ms!==old)put(F.months,ms)}
  if(st.active!==r.active)put(F.active,st.active);
  if(!Object.keys(fields).length){B.closeSheet();return}
  const ok=q("#tr-ok");ok.disabled=true;ok.textContent="Enregistrement…";
  try{await B.ecrire(TB.c,r.id,fields,{label:"Sortie « "+(name||r.name)+" » modifiée",prev});B.closeSheet();await recalc()}
  catch(_){ok.disabled=false;ok.textContent="Enregistrer";B.toast("Pas pu enregistrer")}};
 sync();
}

/* ---------- cycle ---------- */
let RAW=null;
async function recalc(){ // après une écriture : relit les charges (cache vidé par le cœur) et redessine
 if(!S.el)return;RAW.c=await B.lire(TB.c,{},{frais:1});S.M=calc(RAW);const y=window.scrollY;draw(S.el);window.scrollTo(0,y);const w=S.el.querySelector("#tr-box");if(RO&&w){S.lastW=w.clientWidth;RO.disconnect();RO.observe(w)}}
// le graphique se redessine à la largeur réelle (la page est encore cachée au premier dessin, puis rotation / fenêtre)
let rz;const RO=window.ResizeObserver?new ResizeObserver(en=>{const w=Math.round(en[0].contentRect.width);if(!w||Math.abs((S.lastW||0)-w)<=4)return;clearTimeout(rz);rz=setTimeout(()=>{S.lastW=w;if(S.el&&S.M)drawChart(S.el)},S.lastW?120:0)}):null;

B.page(PID,{charger:async(el)=>{
 css();S.el=el;
 if(!S.M)el.innerHTML=`<div class="ph"><div><h1>Trésorerie</h1><div class="sub">Lecture du compte, des factures et des charges…</div></div></div>
  <div class="tr-t">${'<div class="tr-c sk" style="height:104px"></div>'.repeat(3)}</div><div class="card sk" style="height:380px"></div>`;
 RAW=await lireTout();
 S.M=calc(RAW);S.hover=null;
 const y=window.scrollY;draw(el);if(y)window.scrollTo(0,y);
 const w=el.querySelector("#tr-box");S.lastW=w?w.clientWidth:0;if(RO&&w){RO.disconnect();RO.observe(w)}
}});
})();
