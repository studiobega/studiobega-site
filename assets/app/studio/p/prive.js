/* BEGA · Privé (23 déc. 2026) — 4e rubrique de Finances (Activité · Trésorerie · Prospection · Privé).
   La question : un investissement privé, ça demande combien de plus à BEGA chaque mois ?
   Chaîne : postes (m² × €/m² TVAC) − apport → mensualité d'emprunt (annuités constantes) → CA HTVA que BEGA doit facturer en plus
   pour la verser (rémunération : cotisations sociales puis impôt ; dividende : impôt des sociétés puis précompte) → nouveau point mort.
   Mêmes règles que Activité : CA net (sous-traitance retirée), point mort = charges actives récurrentes, hors Ponctuel, TVA et PRIVÉ.
   La couverture se juge sur l'engagé ; le potentiel (× chance) est montré à part.
   Lecture seule dans Airtable. Les réglages restent sur l'appareil (localStorage bega_prive) : le dépôt est public, aucun chiffre du studio ici. */
(()=>{const B=window.BEGA,PID="prive";
const T={e:"tblG01HrZe3MMSw7N",c:"tblgd2JBmD3n2CiDt",p:"tbl8SvCW4xtd7LtuT"};
const FE={st:"fldOEtsAuyBwFTPdX",net:"fld7rCXM82KXgVjE7",mt:"fld0QWi6revjgpkrL",date:"fldBzltthHgeZYkhO",proj:"fldNGhqrruUTWZql9"};
const FC={nom:"fldjQwSlqhRqg5TUd",mois:"fld4fHDZuY176FtWb",freq:"fld0bMyZlIwGXNzNc",orig:"fldP6G1hzr5hddfEB",actif:"fldnirDBG0SOamRIj"};
const FP={chance:"fldPEBZJ7kuD66dnz",arch:"fldmQtcCQmkKWqvzy"};
const K=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",alerte:"#C2410C"},B.COUL||{});
const MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const DEBUT=2025*12+4; // BEGA démarre en mai 2025
const DEF=()=>({postes:[{n:"Extension",q:40,p:3000,on:true},{n:"Intérieur",q:30,p:3000,on:true},{n:"Abords",q:30,p:500,on:true}],
 apport:0,taux:4.5,duree:25,voie:"rem",coti:20.5,ipp:50,isoc:25,pm:18,h:12});
let R=DEF();try{const o=JSON.parse(localStorage.getItem("bega_prive")||"null");if(o&&Array.isArray(o.postes))R=Object.assign(R,o)}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_prive",JSON.stringify(R))}catch(_){}};
const S={el:null,D:null,M:null,w:0};
const esc=s=>B.esc(s),num=v=>typeof v==="number"&&isFinite(v)?v:0;
const euro=n=>(Math.round(n)<0?"−":"")+Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f")+"\u00a0€";
const plus=n=>(Math.round(n)>0?"+":"")+euro(n);
const dec=(n,d)=>n.toFixed(d).replace(".",",");
const lire=v=>{const n=parseFloat(String(v).replace(/[^\d.,-]/g,"").replace(",","."));return isFinite(n)&&n>=0?n:0};
const mois=(mi,long)=>MO[mi%12]+" "+(long?Math.floor(mi/12):String(Math.floor(mi/12)).slice(2));

/* ---------- données ---------- */
async function lireTout(){
 const [E,C,P]=await Promise.all([B.lire(T.e,{"fields[]":Object.values(FE)}),B.lire(T.c,{"fields[]":Object.values(FC)}),B.lire(T.p,{"fields[]":Object.values(FP)})]);
 let pm=0;C.forEach(r=>{const f=r.fields,q=B.sel(f[FC.freq]);if(!q||q==="Ponctuel"||f[FC.nom]==="TVA"||f[FC.actif]!==true||B.sel(f[FC.orig])==="PRIVÉ")return;pm+=num(f[FC.mois])});
 const ch={};P.forEach(r=>{if(!r.fields[FP.arch])ch[r.id]=num(r.fields[FP.chance])});
 const m={};E.forEach(r=>{const f=r.fields,st=B.sel(f[FE.st]),d=String(f[FE.date]||"");if(!st||d.length<7)return;
  const mi=+d.slice(0,4)*12+ +d.slice(5,7)-1,x=m[mi]||(m[mi]={fait:0,eng:0,pot:0}),v=num(f[FE.net])||num(f[FE.mt]);
  if(st==="Facturé"||st==="Payé"||st==="Réalisé")x.fait+=v;else if(st==="Engagé"||st==="À facturer")x.eng+=v;
  else if(st==="Potentiel")x.pot+=v*(ch[(f[FE.proj]||[])[0]]||0)});
 return{pm,m}}

/* ---------- calculs ---------- */
const facteur=v=>v==="div"?1/Math.max(.05,(1-R.isoc/100)*(1-R.pm/100)):1/Math.max(.05,(1-R.coti/100)*(1-R.ipp/100));
const mensu=(cap,t,a)=>{const n=Math.max(1,a*12),i=t/1200;return i?cap*i/(1-Math.pow(1+i,-n)):cap/n};
function calc(){
 const D=S.D,now=new Date(),cur=now.getFullYear()*12+now.getMonth(),h=R.h;
 const total=R.postes.filter(p=>p.on).reduce((a,p)=>a+p.q*p.p,0),cap=Math.max(0,total-R.apport);
 const mens=mensu(cap,R.taux,R.duree),k=facteur(R.voie),plusCA=mens*k,avec=D.pm+plusCA;
 const g=mi=>D.m[mi]||{fait:0,eng:0,pot:0};
 // moyennes sur des mois entiers : le mois en cours est dessiné, pas compté
 const p0=Math.max(DEBUT,cur-h),nP=cur-p0;let fait=0,eng=0,pot=0;
 for(let i=p0;i<cur;i++)fait+=g(i).fait;for(let i=1;i<=h;i++){eng+=g(cur+i).eng+g(cur+i).fait;pot+=g(cur+i).pot}
 fait=nP?fait/nP:0;eng/=h;pot/=h;
 const porte=ca=>Math.max(0,(ca-D.pm)/k)/mensu(1,R.taux,R.duree)+R.apport;
 return{cur,p0,nP,h,g,pm:D.pm,total,cap,mens,k,plusCA,avec,fait,eng,pot,
  lignes:[["Facturé",`${nP} mois passés`,fait,K.facture],["Engagé",`${h} mois à venir`,eng,K.engage],["Engagé + offres × chance",`${h} mois à venir`,eng+pot,K.potentiel]].map(([n,s,ca,c])=>({n,s,ca,c,sans:ca-D.pm,av:ca-avec,porte:c===K.potentiel?null:porte(ca)}))}}

/* ---------- style ---------- */
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-prive .pv-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px}
#p-prive .pv-c{background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;padding:16px 18px;min-width:0}
#p-prive .pv-k .pv-c{padding:14px 16px}
#p-prive .pv-k span{display:block;font-size:12.5px;color:var(--mut);line-height:1.3}
#p-prive .pv-k b{display:block;font-size:27px;font-weight:700;letter-spacing:-.02em;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-prive .pv-k .cle{border-color:var(--y)}
#p-prive .r{color:var(--red)}#p-prive .v{color:#4D6553}
#p-prive .pv-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
#p-prive .pv-lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut)}
#p-prive .pv-lg span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
#p-prive .pv-lg i{width:10px;height:10px;border-radius:3px;flex:none}#p-prive .pv-lg i.l{width:14px;height:0;border-radius:0;border-top:1.6px solid var(--ink)}
#p-prive .pv-box{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none}
#p-prive .pv-box svg{display:block;width:100%}#p-prive .pv-box text{font-family:inherit;font-variant-numeric:tabular-nums}
#p-prive .pv-tip{position:absolute;top:4px;z-index:4;width:236px;pointer-events:none;background:#fff;border:1px solid rgba(21,22,19,.12);border-radius:12px;padding:9px 12px;font-size:12.5px;line-height:1.5}
#p-prive .pv-tip div{display:flex;justify-content:space-between;gap:10px;font-variant-numeric:tabular-nums}
#p-prive .pv-2{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px;margin-top:14px}
#p-prive h3{margin:0 0 10px;font-size:15px;font-weight:700}
#p-prive table{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}
#p-prive th{font-size:12px;font-weight:600;color:var(--mut);text-align:right;padding:0 0 7px 8px;border-bottom:1px solid rgba(21,22,19,.15)}
#p-prive td{text-align:right;padding:8px 0 8px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
#p-prive th:first-child,#p-prive td:first-child{text-align:left;padding-left:0;white-space:normal}
#p-prive tr:last-child td{border-bottom:0}#p-prive td small{display:block;color:var(--mut);font-size:12px}
#p-prive td i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}
#p-prive .pv-p{display:grid;grid-template-columns:24px minmax(0,1fr) 62px 78px 92px 30px;gap:4px 6px;align-items:center;padding:3px 0;border-bottom:1px solid var(--line);font-size:14px}
#p-prive .pv-p.h{font-size:12px;color:var(--mut);font-weight:600;padding-bottom:6px}#p-prive .pv-p.h span:nth-child(n+3){text-align:right}
#p-prive .pv-p.off input[type=text]{opacity:.4}#p-prive .pv-p.off em{opacity:.4}
#p-prive .pv-p em{font-style:normal;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-prive input[type=text]{font:inherit;color:var(--ink);background:transparent;border:1px solid transparent;border-radius:8px;padding:5px 6px;min-height:36px;width:100%;min-width:0}
#p-prive input[type=text]:hover{border-color:rgba(21,22,19,.14)}#p-prive input[type=text]:focus{outline:0;border-color:var(--y);background:#fff}
#p-prive input.n{text-align:right;font-variant-numeric:tabular-nums}
#p-prive input[type=checkbox]{width:18px;height:18px;margin:0;accent-color:#151613}
#p-prive .pv-x{width:30px;height:32px;border:0;background:none;border-radius:8px;color:var(--faint);font-size:19px;line-height:1;padding:0}#p-prive .pv-x:hover{color:var(--red)}
#p-prive .pv-b{border:0;background:none;color:var(--mut);font:inherit;font-size:13px;font-weight:500;padding:8px 6px;border-radius:8px;min-height:36px;cursor:pointer}#p-prive .pv-b:hover{color:var(--ink);background:rgba(21,22,19,.04)}
#p-prive .pv-f{display:grid;grid-template-columns:78px minmax(0,1fr) 92px;gap:10px;align-items:center;font-size:14px;min-height:42px}
#p-prive .pv-f input[type=range]{width:100%;height:32px;margin:0;-webkit-appearance:none;appearance:none;background:none;cursor:pointer}
#p-prive .pv-f input::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:rgba(21,22,19,.14)}#p-prive .pv-f input::-moz-range-track{height:4px;border-radius:2px;background:rgba(21,22,19,.14)}
#p-prive .pv-f input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-8px;border-radius:50%;background:var(--y)}#p-prive .pv-f input::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:var(--y)}
#p-prive .pv-f output{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-prive .pv-s{border-top:1px solid var(--line);margin-top:8px;padding-top:12px}
#p-prive .pv-t{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;font-size:13px;color:var(--mut);margin-top:8px}
#p-prive .pv-t label{display:inline-flex;align-items:center;gap:4px}#p-prive .pv-t input{width:52px!important}
#p-prive .pv-fin{margin-bottom:100px}
@media(max-width:820px){#p-prive .pv-2{grid-template-columns:minmax(0,1fr)}#p-prive .pv-k{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}
@media(max-width:600px){#p-prive .pv-k .pv-c{padding:11px 12px}#p-prive .pv-k b{font-size:21px}#p-prive .pv-c{padding:13px 12px}
 #p-prive .pv-tip{position:static;width:auto;margin-top:6px;border:0;background:rgba(21,22,19,.035)}
 #p-prive input[type=text]{font-size:16px;padding:5px 3px}#p-prive .pv-p{grid-template-columns:22px minmax(0,1fr) 44px 58px 84px 26px;gap:4px}#p-prive .pv-p em{font-size:13px}
 #p-prive .pv-d{display:none}#p-prive td{font-size:13px}}
`;document.head.appendChild(s)}

/* ---------- page : la coquille une fois, puis seuls les résultats se redessinent pendant qu'on règle ---------- */
function draw(){const el=S.el;
 const cur=(k,lab,min,max,pas)=>`<label class="pv-f"><span>${lab}</span><input type="range" data-r="${k}" min="${min}" max="${max}" step="${pas}" value="${R[k]}" aria-label="${lab}"><output data-o="${k}"></output></label>`;
 el.innerHTML=`<div class="ph"><div><h1>Privé</h1></div></div>
 <div class="pv-k" id="pv-k"></div>
 <div class="pv-c"><div class="pv-top"><div class="seg" role="group" aria-label="Horizon">${[6,12,24].map(h=>`<button type="button" data-h="${h}" aria-pressed="${R.h===h}">${h} mois</button>`).join("")}</div>
  <div class="pv-lg"><span><i style="background:${K.facture}"></i>facturé</span><span><i style="background:${K.engage}"></i>engagé</span><span><i style="background:${K.potentiel}"></i>offres × chance</span><span><i class="l" style="border-top-style:dashed"></i>charges</span><span><i class="l" style="border-color:${K.alerte}"></i>charges + projet</span></div></div>
  <div class="pv-box" id="pv-box"><div id="pv-svg"></div><div class="pv-tip" id="pv-tip" hidden></div></div></div>
 <div class="pv-c" style="margin-top:14px" id="pv-tab"></div>
 <div class="pv-2 pv-fin">
  <div class="pv-c"><h3>Le projet</h3><div id="pv-pos"></div><div style="display:flex;justify-content:space-between"><button type="button" class="pv-b" id="pv-add">+ Ajouter un poste</button><button type="button" class="pv-b" id="pv-raz">Réglages de départ</button></div></div>
  <div class="pv-c"><h3>Le financement</h3>${cur("apport","Apport",0,200000,5000)}${cur("taux","Taux",1,7,.05)}${cur("duree","Durée",5,30,1)}
   <div class="pv-s"><div class="seg" role="group" aria-label="Comment l'argent sort de BEGA"><button type="button" data-voie="rem">Rémunération</button><button type="button" data-voie="div">Dividende</button></div><div class="pv-t" id="pv-t"></div></div></div>
 </div>`;
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{R.h=+b.dataset.h;el.querySelectorAll("[data-h]").forEach(x=>x.setAttribute("aria-pressed",x===b));maj()});
 el.querySelectorAll("[data-r]").forEach(i=>i.oninput=()=>{R[i.dataset.r]=+i.value;maj()});
 el.querySelectorAll("[data-voie]").forEach(b=>b.onclick=()=>{R.voie=b.dataset.voie;taxes();maj()});
 el.querySelector("#pv-add").onclick=()=>{R.postes.push({n:"Nouveau poste",q:1,p:0,on:true});postes();maj();const L=el.querySelectorAll('[data-f="n"]');L[L.length-1].select()};
 el.querySelector("#pv-raz").onclick=()=>{R=DEF();draw();B.toast("Réglages de départ remis")};
 postes();taxes();maj()}

function postes(){const box=S.el.querySelector("#pv-pos");
 box.innerHTML=`<div class="pv-p h"><span></span><span>poste</span><span>m²</span><span>€/m²</span><span>TVAC</span><span></span></div>`+R.postes.map((p,i)=>`<div class="pv-p${p.on?"":" off"}" data-i="${i}">
  <input type="checkbox" ${p.on?"checked":""} aria-label="Compter ${esc(p.n)}"><input type="text" data-f="n" value="${esc(p.n)}" aria-label="Nom du poste">
  <input type="text" class="n" data-f="q" inputmode="decimal" value="${String(p.q).replace(".",",")}" aria-label="Surface en m²"><input type="text" class="n" data-f="p" inputmode="decimal" value="${String(p.p).replace(".",",")}" aria-label="Prix au m² TVAC">
  <em>${euro(p.q*p.p)}</em><button type="button" class="pv-x" aria-label="Retirer ${esc(p.n)}">×</button></div>`).join("");
 box.querySelectorAll("[data-i]").forEach(L=>{const i=+L.dataset.i,p=R.postes[i];
  L.querySelector("[type=checkbox]").onchange=e=>{p.on=e.target.checked;L.classList.toggle("off",!p.on);maj()};
  L.querySelectorAll("[data-f]").forEach(x=>{x.oninput=()=>{const f=x.dataset.f;p[f]=f==="n"?x.value:lire(x.value);L.querySelector("em").textContent=euro(p.q*p.p);maj()};x.onkeydown=e=>{if(e.key==="Enter")x.blur()}});
  L.querySelector(".pv-x").onclick=()=>{R.postes.splice(i,1);postes();maj()}})}

function taxes(){const el=S.el,ch=R.voie==="div"?[["isoc","impôt des sociétés"],["pm","précompte"]]:[["coti","cotisations"],["ipp","impôt"]];
 el.querySelectorAll("[data-voie]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.voie===R.voie));
 el.querySelector("#pv-t").innerHTML=ch.map(([k,l])=>`<label>${l}<input type="text" class="n" data-x="${k}" inputmode="decimal" value="${String(R[k]).replace(".",",")}">%</label>`).join("")+`<span id="pv-fac"></span>`;
 el.querySelectorAll("[data-x]").forEach(i=>i.oninput=()=>{R[i.dataset.x]=Math.min(95,lire(i.value));maj()})}

function maj(){garder();const el=S.el,M=S.M=calc(),E=M.lignes[1],sg=n=>Math.round(n)<0?"r":"v";
 const c=(l,v,s,k,cl)=>`<div class="pv-c ${k||""}"><span>${l}</span><b class="${cl||""}">${v}</b><span>${s}</span></div>`;
 el.querySelector("#pv-k").innerHTML=c("Le projet",euro(M.total),"TVA comprise")+c("Mensualité privée",euro(M.mens),`par mois, ${R.duree} ans`)
  +c("BEGA doit facturer en plus",plus(M.plusCA),"HTVA par mois","cle")+c("Marge engagée avec le projet",plus(E.av),`par mois, sur ${M.h} mois`,"",sg(E.av));
 [["apport",euro(R.apport)],["taux",dec(R.taux,2)+" %"],["duree",R.duree+" ans"]].forEach(([k,v])=>{el.querySelector(`[data-o="${k}"]`).textContent=v});
 el.querySelector("#pv-fac").innerHTML=`1 € net = <b style="color:var(--ink)">${dec(M.k,2)} €</b> facturés`;
 el.querySelector("#pv-tab").innerHTML=`<h3>Est-ce que BEGA suit ?</h3><table><thead><tr><th>par mois, HTVA</th><th class="pv-d">CA net</th><th>marge sans</th><th>marge avec</th><th>budget possible</th></tr></thead><tbody>${M.lignes.map(L=>`<tr><td><i style="background:${L.c}"></i>${L.n}<small>${L.s}</small></td><td class="pv-d">${euro(L.ca)}</td><td class="${sg(L.sans)}">${plus(L.sans)}</td><td class="${sg(L.av)}"><b>${plus(L.av)}</b></td><td>${L.porte===null?"pas compté":euro(Math.floor(L.porte/1000)*1000)}</td></tr>`).join("")}</tbody></table>`;
 chart()}

function chart(){const el=S.el,M=S.M,box=el&&el.querySelector("#pv-svg");if(!box||!M)return;
 const W=Math.max(280,box.clientWidth||900),mob=W<600,H=mob?220:290,PL=4,PR=mob?36:44,TP=20,PB=24,x0=M.p0,x1=M.cur+M.h,n=x1-x0+1,bw=(W-PL-PR)/n;
 const L=[];for(let i=x0;i<=x1;i++)L.push(Object.assign({mi:i},M.g(i)));
 const max=Math.max(M.avec,...L.map(d=>d.fait+d.eng+d.pot))*1.08||1,y=v=>TP+(H-TP-PB)*(1-v/max),x=i=>PL+(i-x0)*bw;
 let s=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Chiffre d'affaires net par mois, face aux charges sans et avec le projet">`;
 const pas=max>60000?20000:max>25000?10000:5000;for(let v=pas;v<max;v+=pas)s+=`<line x1="${PL}" x2="${W-PR}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(21,22,19,.07)"/><text x="${W-PR+6}" y="${y(v)+3.5}" font-size="10.5" fill="#8A8C85">${v/1000} k</text>`;
 const ep=Math.max(1,Math.ceil((mob?46:52)/bw));
 L.forEach((d,i)=>{let b=0;[["fait",K.facture],["eng",K.engage],["pot",K.potentiel]].forEach(([k,c])=>{if(d[k]<=0)return;s+=`<rect x="${(x(d.mi)+bw*.18).toFixed(1)}" width="${(bw*.64).toFixed(1)}" y="${y(b+d[k]).toFixed(1)}" height="${(y(b)-y(b+d[k])).toFixed(1)}" fill="${c}"/>`;b+=d[k]});
  if(!((d.mi-M.cur)%ep)&&(i>0||bw>=34))s+=`<text x="${Math.min(W-24,Math.max(22,x(d.mi)+bw/2)).toFixed(1)}" y="${H-7}" font-size="10.5" text-anchor="middle" fill="#8A8C85">${d.mi===M.cur?"ce mois":mois(d.mi)}</text>`});
 s+=`<line x1="${PL}" x2="${W-PR}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(21,22,19,.25)"/>`;
 // le projet = la bande entre les deux lignes, à partir du mois prochain
 const xa=x(M.cur+1);s+=`<rect x="${xa}" width="${W-PR-xa}" y="${y(M.avec)}" height="${Math.max(0,y(M.pm)-y(M.avec))}" fill="${K.alerte}" opacity=".12"/>
 <line x1="${PL}" x2="${W-PR}" y1="${y(M.pm)}" y2="${y(M.pm)}" stroke="#151613" stroke-width="1.3" stroke-dasharray="4 3"/><line x1="${xa}" x2="${W-PR}" y1="${y(M.avec)}" y2="${y(M.avec)}" stroke="${K.alerte}" stroke-width="1.6"/>
 <rect id="pv-hl" y="${TP}" width="${bw}" height="${H-TP-PB}" fill="rgba(21,22,19,.06)" visibility="hidden"/></svg>`;
 box.innerHTML=s;const svg=box.querySelector("svg"),hl=svg.querySelector("#pv-hl"),tip=el.querySelector("#pv-tip"),li=(a,b,c)=>`<div${c?` class="${c}"`:""}><span>${a}</span><span>${b}</span></div>`;
 const voir=e=>{const r=svg.getBoundingClientRect(),i=Math.floor((e.clientX-r.left-PL)/bw),d=L[i];if(!d){hl.setAttribute("visibility","hidden");tip.hidden=true;return}
  hl.setAttribute("x",x(d.mi));hl.setAttribute("visibility","visible");const fut=d.mi>M.cur,sur=d.fait+d.eng,ch=fut?M.avec:M.pm;
  tip.innerHTML=`<b>${B.cap(mois(d.mi,true))}</b>`+(d.fait?li("facturé",euro(d.fait)):"")+(d.eng?li("engagé",euro(d.eng)):"")+(d.pot?li("offres × chance",euro(d.pot)):"")+li("charges",euro(M.pm))+(fut?li("projet",euro(M.plusCA)):"")+li("<b>marge hors offres</b>",`<b>${plus(sur-ch)}</b>`,sur<ch?"r":"v");tip.hidden=false;
  if(!mob){const px=e.clientX-r.left;tip.style.left=(px+260>W?px-250:px+14)+"px"}};
 svg.onpointermove=svg.onpointerdown=voir;svg.onpointerleave=e=>{if(e.pointerType==="mouse"){hl.setAttribute("visibility","hidden");tip.hidden=true}}}

let rz;const RO=window.ResizeObserver?new ResizeObserver(en=>{const w=Math.round(en[0].contentRect.width);if(!w||Math.abs(S.w-w)<=4)return;clearTimeout(rz);rz=setTimeout(()=>{S.w=w;chart()},S.w?120:0)}):null;
B.page(PID,{charger:async el=>{css();S.el=el;
 if(!S.D)el.innerHTML=`<div class="ph"><div><h1>Privé</h1></div></div><div class="card sk" style="height:420px"></div>`;
 S.D=await lireTout();
 if(el.querySelector("#pv-k")){maj();return} // relecture : on ne casse pas une saisie en cours
 draw();const w=el.querySelector("#pv-box");S.w=w.clientWidth;if(RO){RO.disconnect();RO.observe(w)}}});
})();
