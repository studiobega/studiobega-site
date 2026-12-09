/* Constellation — 3e vue de « Projets » (9 déc. 2026).
   Tous les dossiers vivants sur une ligne du temps : une bulle par dossier, au moment où il reste le plus à facturer
   (moyenne des dates prévues des étapes non facturées, pondérée par leur montant).
   Taille = honoraires · vert plein = signé · verre clair = potentiel (densité = chance) · arc jaune = part facturée.
   Les dossiers terminés (tout facturé, Terminé) et archivés ne sont pas dedans. Numéro de dossier sur chaque bulle,
   la bulle touchée gonfle (façon Apple Music) et affiche nom + montant, les autres s'écartent ; second toucher = fiche.
   Couleur = phase du dossier (vert de plus en plus profond), potentiels en bleu doux. La scène prend toute la fenêtre. */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={projet:"fldNGhqrruUTWZql9",start:"fldYwKp31C38VRtDX",end:"fldHQLP0nTNqlW1U7",prevue:"fldBzltthHgeZYkhO",status:"fldOEtsAuyBwFTPdX",amount:"fld0QWi6revjgpkrL"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",arch:"fldmQtcCQmkKWqvzy",chance:"fldPEBZJ7kuD66dnz",gest:"fldCjECgaoGG9zx9W",site:"fldstrWEqDYt1clsy"};
const DAY=864e5,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const C={sig:"#4D6553",pot:"#C8D4D6",potS:"#6F8577",y:"#E3B915",ink:"#151613",lit:"#C2410C"};
const S={h:12,f:"all",p:0};
try{const o=JSON.parse(localStorage.getItem("bega_constel")||"{}");if([6,12,24].includes(o.h))S.h=o.h;if(["all","sig","pot"].includes(o.f))S.f=o.f;if(o.p)S.p=1}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_constel",JSON.stringify(S))}catch(_){}};
const toDay=v=>{if(typeof v!=="string"||v.length<10)return null;return Math.round(Date.UTC(+v.slice(0,4),+v.slice(5,7)-1,+v.slice(8,10))/DAY)};
const fd=d=>{const x=new Date(d*DAY);return MO[x.getUTCMonth()]+" "+String(x.getUTCFullYear()).slice(2)};
let D=null,EL=null,N=[],raf=0,W=0,H=0,AX=0,X0=0,X1=0;

function css(){if(document.getElementById("css-constel"))return;const s=document.createElement("style");s.id="css-constel";s.textContent=`
#p-constellation .cs-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px;margin:2px 0 10px}
#p-constellation .cs-k{display:flex;gap:28px;flex-wrap:wrap}
#p-constellation .cs-k div{font-size:12px;color:var(--mut);line-height:1.3}
#p-constellation .cs-k b{display:block;font-size:26px;font-weight:700;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums}
#p-constellation .cs-leg{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#p-constellation .cs-leg span{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mut);padding:4px 10px 4px 6px;border-radius:999px;background:rgba(255,255,255,.6);border:1px solid rgba(21,22,19,.06)}
#p-constellation .cs-leg i{width:12px;height:12px;border-radius:50%;display:inline-block}
#p-constellation .cs-stage{position:relative;border-radius:24px;overflow:hidden;background:rgba(255,255,255,.55);-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4);border:1px solid rgba(255,255,255,.8)}
#p-constellation .cs-stage>svg{display:block;width:100%;height:100%;touch-action:pan-y}
#p-constellation .cs-nd{cursor:pointer;outline:none}
#p-constellation .cs-nd text{font-weight:600;font-variant-numeric:tabular-nums;pointer-events:none;letter-spacing:-.01em}
#p-constellation .cs-more{position:absolute;right:14px;top:14px;font-size:12px;color:var(--mut);background:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.07);border-radius:999px;padding:6px 12px;cursor:pointer}
#p-constellation .cs-set{position:absolute;left:14px;top:14px;z-index:3;display:flex;gap:6px}
#p-constellation .cs-set button{font:inherit;font-size:12px;font-weight:600;color:var(--ink);background:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:6px 12px;cursor:pointer}
#p-constellation .cs-hint{position:absolute;left:16px;bottom:44px;font-size:12px;color:var(--faint)}
@media (max-width:560px){#p-constellation .cs-leg{display:none}#p-constellation .cs-hint{display:none}#p-constellation .cs-k{gap:18px}#p-constellation .cs-k b{font-size:21px}}
#p-constellation .cs-empty{text-align:center;color:var(--mut);padding:120px 0}
`;document.head.appendChild(s)}
// couleur = où en est le dossier (du plus clair au plus avancé) ; potentiels en bleu doux
const PH=[["Démarrage","#9CAE8E"],["Conception","#9CAE8E"],["Esquisse","#86A07F"],["Avant-projet","#6F8A6C"],["Permis","#5C785C"],["Exécution","#4D6553"],["Chantier","#34483A"],["Réception","#34483A"]];
const colOf=p=>{if(p.pot)return "#C9D6E6";if(p.statut==="Litige")return "#C2410C";const h=PH.find(([k])=>(p.statut||"").startsWith(k));return h?h[1]:"#6F8A6C"};
const ctx=document.createElement("canvas").getContext("2d");
const tw=(t,px)=>{ctx.font=`600 ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif`;return ctx.measureText(t).width};
const fit=(t,px,w)=>{if(tw(t,px)<=w)return t;let x=t;while(x.length>2&&tw(x+"…",px)>w)x=x.slice(0,-1);return x.trim()+"…"};
async function lireTout(frais){
 const o={frais:frais?1:0},H12=toDay(B.iso())+365;
 const [recs,projs]=await Promise.all([
  B.lire(TE,{"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o)]);
 const proj={};projs.forEach(r=>{const f=r.fields;proj[r.id]={id:r.id,code:String(f[P.code]||"").split("\n")[0].trim(),nom:String(f[P.nom]||f[P.site]||"").split("\n")[0],
  statut:B.sel(f[P.statut]),arch:!!f[P.arch],ch:typeof f[P.chance]==="number"?f[P.chance]:null,gest:B.sel(f[P.gest]),t:0,f:0,s:null,e:null,wd:0,wm:0,a12:0}});
 recs.forEach(r=>{const f=r.fields,lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const p=proj[pid];if(!p)return;
  const st=B.sel(f[F.status]);if(st==="Abandonné")return;
  const m=typeof f[F.amount]==="number"?f[F.amount]:0,dp=toDay(f[F.prevue]),s=toDay(f[F.start])??dp,e=toDay(f[F.end])??dp;
  if(s!=null&&(p.s==null||s<p.s))p.s=s;if(e!=null&&(p.e==null||e>p.e))p.e=e;
  p.t+=m;if(st==="Facturé"||st==="Payé")p.f+=m;else{const d=dp??e;if(d!=null&&m>0){p.wd+=d*m;p.wm+=m;if(d<=H12)p.a12+=m}}});
 const L=[];Object.values(proj).forEach(p=>{
  if(p.arch||!p.t||p.s==null)return;                       // archivé ou sans échéancier
  if(/^OP/i.test(p.code))return;                            // idées de dossier : page Opportunités
  if(p.statut==="Terminé"||p.f>=p.t-0.5)return;             // terminé : sorti de la constellation
  p.pot=/^P\d/i.test(p.code)||p.statut==="Prospect"||p.statut==="Offre en cours";
  p.g=p.wm?Math.round(p.wd/p.wm):p.e;p.chance=p.pot?(p.ch??0.3):1;L.push(p)});
 D={L,today:toDay(B.iso())};
}


function barre(){
 const sg=(lab,items,key,val)=>`<div class="seg" role="group" aria-label="${lab}">${items.map(([v,l])=>`<button data-${key}="${v}" aria-pressed="${String(val)===String(v)}">${l}</button>`).join("")}</div>`;
 return `<div class="qbar tris">${sg("Vue",[["daily","Descriptif"],["planning","Échéancier"],["constellation","Constellation"]],"vue","constellation")}${sg("Dossiers",[["sig","En cours"],["pot","Potentiels"],["all","Tout"]],"f",S.f)}</div>`}
// réglages propres au graphe : dans son coin, pas dans la barre
const reglages=()=>`<div class="cs-set"><button data-h title="Horizon">${S.h} mois</button><button data-mt title="Montant brut ou pondéré par la chance">${S.p?"Pondéré":"Brut"}</button></div>`;

function draw(){
 const el=EL,L=D.L.filter(p=>S.f==="all"||(S.f==="pot")===p.pot);
 const sig=L.filter(p=>!p.pot),pot=L.filter(p=>p.pot);
 const phases=PH.filter(([k],i)=>i!==1&&i!==7&&sig.some(p=>(p.statut||"").startsWith(k)));
 el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div>
 <div class="cs-top"><div class="cs-k"><div><b>${B.eur(sig.reduce((a,p)=>a+p.a12,0))}</b>engagé · 12 prochains mois</div><div><b>${B.eur(pot.reduce((a,p)=>a+p.a12*(S.p?p.chance:1),0))}</b>potentiel${S.p?" pondéré":""} · 12 prochains mois</div><div><b>${sig.length}</b>dossiers en cours</div><div><b>${pot.length}</b>dossiers potentiels</div></div>
 <div class="cs-leg">${phases.map(([k,c])=>`<span><i style="background:${c}"></i>${k}</span>`).join("")}${pot.length?`<span><i style="background:#C9D6E6"></i>Potentiel</span>`:""}<span><i style="background:none;border:2px solid ${C.y}"></i>Facturé</span></div></div>
 <div class="cs-stage">${reglages()}<svg aria-label="Constellation des dossiers sur une ligne du temps"></svg><span class="cs-hint">Taille = honoraires · touche une bulle</span></div>`;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{if(b.dataset.vue!=="constellation")B.go(b.dataset.vue)});
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{S.h=S.h===6?12:S.h===12?24:6;garder();draw()});
 el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{S.f=b.dataset.f;garder();draw()});
 el.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{S.p=S.p?0:1;garder();draw()});
 if(!L.length){el.querySelector(".cs-stage").innerHTML=`<div class="cs-empty">Aucun dossier vivant avec un échéancier.</div>`;return}
 scene(L);
}

let SEL=null;
function scene(L0){let L=L0;
 const st=EL.querySelector(".cs-stage"),svg=st.querySelector("svg");
 if(!st.clientWidth){setTimeout(()=>{if(EL.contains(st))scene(L0)},80);return}
 // la scène prend toute la place de la fenêtre : largeur de l'app, hauteur jusqu'à la barre du bas
 const top=st.getBoundingClientRect().top;st.style.height=Math.max(380,Math.round(innerHeight-top-(innerWidth<760?150:96)))+"px";
 W=st.clientWidth;H=st.clientHeight;AX=H-34;svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 const M=18,today=D.today,mob=W<560;X0=today-Math.round(Math.max(3,S.h/4)*30.4);X1=today+Math.round(S.h*30.4);
 const x=d=>M+(d-X0)/(X1-X0)*(W-2*M);
 const loin=L.filter(p=>p.g>X1);L=L.filter(p=>p.g<=X1);
 // taille : on remplit ~30 % de la scène, plus petite bulle lisible (numéro dedans), plus grosse plafonnée
 const r0=mob?13:17,val=p=>S.p&&p.pot?p.t*p.chance:p.t,rmax=Math.min(AX*.2,mob?58:96);
 let lo=0,hi=1;const area=k=>L.reduce((a,p)=>{const r=Math.min(rmax,r0+k*Math.sqrt(val(p)));return a+Math.PI*r*r},0);
 for(let i=0;i<30;i++){const m=(lo+hi)/2;if(area(m)<W*AX*(W<560?.15:.13))lo=m;else hi=m}
 const old={};N.forEach(n=>old[n.id]=n);
 N=L.map(p=>{const z=p.pot?.35+(1-p.chance)*.55:.06*((p.code.charCodeAt(p.code.length-1)%3)),r=Math.min(rmax,r0+lo*Math.sqrt(val(p)))*(1-.22*z),tx=Math.max(M+r,Math.min(W-M-r,x(p.g))),o=old[p.id];
  const ty=r+14+.5*(AX-2*r-28);
  return Object.assign(p,{ty,z,r,rr:o?o.rr:0,big:0,tx,out:p.g<X0,x:o?o.x:tx,y:o?o.y:ty,vx:0,vy:0,ph:o?o.ph:Math.random()*6.28})});
 [...N].sort((u,v)=>u.tx-v.tx).forEach((p,i)=>{const h=.5+(((i*.618034+.31)%1)-.5)*.8;p.ty=p.r+52+h*(AX-2*p.r-80);p.tx=Math.max(M+p.r,Math.min(W-M-p.r,p.tx+Math.sin(i*2.4)*16));if(!old[p.id])p.y=p.ty});
 if(!Object.keys(old).length){N.forEach(p=>p.rr=p.r);for(let i=0;i<260;i++)step(0,true);N.forEach(p=>p.rr=0)}
 N.forEach(p=>p.big=bigR(p,mob));SEL=null;
 const ns="http://www.w3.org/2000/svg",mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const q in a)e.setAttribute(q,a[q]);(p||svg).appendChild(e);return e};
 svg.innerHTML="";
 mk("rect",{x:0,y:0,width:Math.max(0,x(today)),height:H,fill:"#9FB0B4",opacity:.07});
 mk("line",{x1:0,x2:W,y1:AX,y2:AX,stroke:"rgba(21,22,19,.08)"});
 const step_=S.h<=6?1:S.h<=12?2:3,d0=new Date(X0*DAY);let m=new Date(Date.UTC(d0.getUTCFullYear(),d0.getUTCMonth()+1,1));
 while(m.getTime()/DAY<X1){const dd=m.getTime()/DAY,xx=x(dd);mk("line",{x1:xx,x2:xx,y1:AX-4,y2:AX,stroke:"rgba(21,22,19,.15)"});
  if(m.getUTCMonth()%step_===0&&Math.abs(xx-x(today))>48){const t=mk("text",{x:xx,y:H-11,"text-anchor":"middle","font-size":11,fill:"#A3A59E"});t.textContent=fd(dd)}
  m=new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,1))}
 const span=mk("g",{});LN=mk("g",{"pointer-events":"none"});const G=mk("g",{});
 const tx0=x(today);mk("line",{x1:tx0,x2:tx0,y1:0,y2:AX,stroke:C.y,"stroke-width":1.5,"pointer-events":"none"});
 const lb=mk("g",{transform:`translate(${tx0},${AX+4})`,"pointer-events":"none"});
 mk("rect",{x:-38,y:2,width:76,height:20,rx:10,fill:C.y},lb);const tt=mk("text",{y:16,"text-anchor":"middle","font-size":11.5,"font-weight":600,fill:C.ink},lb);tt.textContent="Aujourd'hui";
 N.forEach(p=>{const g=mk("g",{class:"cs-nd",tabindex:0,role:"button","aria-label":p.code+" · "+p.nom},G);p.el=g;
  const fill=colOf(p),dark=!p.pot;
  p.c=mk("circle",{r:1,fill,"fill-opacity":p.pot?(.45+.55*p.chance):.96,stroke:p.pot?"rgba(94,127,154,.35)":"rgba(255,255,255,.55)","stroke-width":1},g);
  p.a=mk("path",{fill:"none",stroke:C.y,"stroke-width":2.4,"stroke-linecap":"round"},g);
  p.tn=mk("text",{"text-anchor":"middle",fill:"#4A4C46",style:"font-weight:500"},g);p.t1=mk("text",{"text-anchor":"middle",fill:dark?"#fff":"#34483A"},g);p.t2=mk("text",{"text-anchor":"middle",fill:dark?"rgba(255,255,255,.82)":"#5E7F9A"},g);p.t3=mk("text",{"text-anchor":"middle",fill:dark?"rgba(255,255,255,.7)":"#6B6D66"},g);
  p.lab=-1;
  const open=()=>{if(SEL===p)return;SEL=p;span.innerHTML="";mk("line",{x1:x(p.s),x2:x(p.e),y1:AX,y2:AX,stroke:fill,"stroke-width":4,"stroke-linecap":"round"},span)};
  const close=()=>{if(SEL!==p)return;SEL=null;span.innerHTML=""};
  const tactile=matchMedia("(hover:none)").matches;
  if(!tactile){g.addEventListener("mouseenter",open);g.addEventListener("mouseleave",close)}
  g.addEventListener("focus",open);g.addEventListener("blur",close);
  g.addEventListener("click",async e=>{e.stopPropagation();if(SEL!==p){open();return}await B.go("daily");if(B.ficheDossier)B.ficheDossier(p.id)})});
 svg.onclick=()=>{SEL=null;span.innerHTML=""};
 st.onmousemove=e=>{const b=st.getBoundingClientRect();PTR.on=true;PTR.x=(e.clientX-b.left)/b.width*W;PTR.y=(e.clientY-b.top)/b.height*H;CAM.tx=((e.clientX-b.left)/b.width-.5)*-16;CAM.ty=((e.clientY-b.top)/b.height-.5)*-10};st.onmouseleave=()=>{CAM.tx=0;CAM.ty=0;PTR.on=false};
 st.querySelectorAll(".cs-more").forEach(x=>x.remove());
 if(loin.length&&S.h<24){const b=document.createElement("button");b.className="cs-more";b.textContent="+"+loin.length+" plus loin →";b.title=loin.map(p=>p.code).join(" · ");b.onclick=()=>{S.h=24;garder();draw()};st.appendChild(b)}
 if(!raf)raf=requestAnimationFrame(loop);
}
// texte dans la bulle : numéro seul, ou (bulle ouverte / assez grande) nom + numéro + montant
function parts(p){const n=(p.nom||p.code).split(/\s+[–—-]\s+/);return [n[0],n.slice(1).join(" – ")]}
function label(p){const R=p.rr,big=SEL===p,mob=W<560,w=2*R*.8;
 const [n1,n2]=parts(p),f1=big?(mob?13:15):mob?10.5:12.5,fs=mob?9.5:10.5;
 let f1b=f1;if(!big&&tw(n1,f1)>w)f1b=tw(n1,f1*.86)<=w?f1*.86:f1*.76;   // un grand nom : un cran plus petit plutôt que tronqué
 const k=big?2:(R>=(mob?20:26)&&tw(n1,f1b)<=w?1:0);
 if(k===p.lab&&Math.abs(R-(p.lw||0))<2)return;p.lab=k;p.lw=R;
 const T=(e,txt,sz,y)=>{e.textContent=txt;e.setAttribute("font-size",sz);e.setAttribute("y",y)};
 p.tn.textContent="";
 if(k===0){T(p.t1,p.code,mob?9.5:11,4);p.t2.textContent="";p.t3.textContent="";if(!mob)T(p.tn,fit(n1,11.5,132),11.5,R+15);return}   // le nom sous l'étoile
 if(k===1){T(p.t1,fit(n1,f1b,w),f1b,-2);T(p.t2,p.code,fs,12);p.t3.textContent="";return}
 const sub=fit(n2,fs+.5,w*.92),y0=sub?-12:-6;
 T(p.t1,fit(n1,f1,w),f1,y0);T(p.t2,sub,fs+.5,y0+16);
 T(p.t3,p.code+" · "+(p.pot?B.eur(p.t)+" · "+Math.round(p.chance*100)+" %":"reste "+B.eur(p.t-p.f)),fs,y0+(sub?32:18))}
// rayon d'une bulle ouverte : assez grand pour que le nom tienne en entier
function bigR(p,mob){const [n1,n2]=parts(p),f1=mob?13:15,fs=mob?10:11;
 const need=Math.max(tw(n1,f1),tw(n2,fs),tw(p.code+" · reste 000 000 €",fs))/1.6+8;return Math.min(mob?92:130,Math.max(p.r*1.35,mob?52:70,need))}

let T0=performance.now(),LN=null;const PTR={x:0,y:0,on:false};const CAM={x:0,y:0,tx:0,ty:0};   // légère caméra : le premier plan bouge plus que le fond (profondeur)
function step(t,pre){const n=N.length,mid=AX/2,GAP=W<560?16:34;
 for(const p of N){const tr=SEL===p?p.big:p.r;p.rv=(p.rv||0)*.8+(tr-p.rr)*.06;p.rr+=p.rv;   // ressort : la bulle gonfle avec un léger rebond
  p.vx+=(p.tx-p.x)*.006;p.vy+=(p.ty-p.y)*.002;if(!pre){p.vx+=Math.sin(t*.18+p.ph)*.004*(1+p.z);p.vy+=Math.cos(t*.14+p.ph)*.006*(1+p.z);
   if(PTR.on){const dx=p.x-PTR.x,dy=p.y-PTR.y,d=Math.hypot(dx,dy);if(d<110&&d>1){const f=(1-d/110)*.05;p.vx+=dx/d*f;p.vy+=dy/d*f}}}}   // le pointeur écarte doucement les étoiles
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=N[i],b=N[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=Math.max(a.rr,0)+Math.max(b.rr,0)+GAP;
  const wa=SEL===a?.15:SEL===b?.85:.5;
  if(d<m){const o=(m-d)/d*(pre?1:.12),ox=dx*o,oy=dy*o;a.x-=ox*wa;a.y-=oy*wa;b.x+=ox*(1-wa);b.y+=oy*(1-wa)}            // jamais en contact
  else if(d<m*1.9){const f=(1-(d-m)/(m*.9))*.012,fx=dx/d*f,fy=dy/d*f;a.vx-=fx*wa*2;a.vy-=fy*wa*2;b.vx+=fx*(1-wa)*2;b.vy+=fy*(1-wa)*2}}  // champ d'influence : elles se repoussent doucement à distance
 for(const p of N){p.vx*=.93;p.vy*=.93;p.x+=p.vx;p.y+=p.vy;const r=Math.max(p.rr,4);p.x=Math.max(r+6,Math.min(W-6-r,p.x));p.y=Math.max(r+8,Math.min(AX-r-8,p.y))}}
function loop(now){raf=0;
 if(!EL||EL.hidden||!document.body.contains(EL))return;
 const t=(now-T0)/1000;step(t);
 CAM.x+=(CAM.tx+Math.sin(t*.06)*6-CAM.x)*.02;CAM.y+=(CAM.ty+Math.cos(t*.05)*4-CAM.y)*.02;
 for(const p of N){if(!p.el)continue;const R=Math.max(.1,p.rr);
  const px=p.x+CAM.x*(1-p.z),py=p.y+CAM.y*(1-p.z);p.el.setAttribute("transform",`translate(${px.toFixed(1)},${py.toFixed(1)})`);p.c.setAttribute("r",R.toFixed(1));
  if(!p.pot&&p.f>0){const a=Math.min(.999,p.f/p.t)*2*Math.PI,Ra=R+3.2;p.a.setAttribute("d",`M0 ${(-Ra).toFixed(1)}A${Ra.toFixed(1)} ${Ra.toFixed(1)} 0 ${a>Math.PI?1:0} 1 ${(Math.sin(a)*Ra).toFixed(1)} ${(-Math.cos(a)*Ra).toFixed(1)}`)}
  label(p);
  p.el.style.opacity=SEL&&SEL!==p?.3:(p.out?.45:1)*(1-.35*p.z);p.el.style.transition="opacity .25s"}
 links();
 raf=requestAnimationFrame(loop)}

// Le fil de la constellation : chaque étoile se relie à ses 2-3 voisines les plus proches, trait fin qui s'efface avec la distance
function links(){if(!LN)return;const LK=W<560?95:190,pos=N.map(p=>[p.x+CAM.x*(1-p.z),p.y+CAM.y*(1-p.z)]),seen={};let h="";
 N.forEach((a,i)=>{const near=[];N.forEach((b,j)=>{if(i===j)return;const d=Math.hypot(pos[j][0]-pos[i][0],pos[j][1]-pos[i][1]);if(d<LK)near.push([d,j])});
  near.sort((u,v)=>u[0]-v[0]).slice(0,3).forEach(([d,j])=>{const k=i<j?i+"-"+j:j+"-"+i;if(seen[k])return;seen[k]=1;const b=N[j];
   const dim=SEL&&SEL!==a&&SEL!==b?.25:1,o=((1-d/LK)*.4*dim*(1-.3*Math.max(a.z,b.z))).toFixed(3);
   h+=`<line x1="${pos[i][0].toFixed(1)}" y1="${pos[i][1].toFixed(1)}" x2="${pos[j][0].toFixed(1)}" y2="${pos[j][1].toFixed(1)}" stroke="#6F8577" stroke-width=".8" stroke-opacity="${o}"/>`})});
 LN.innerHTML=h}
const vis=()=>{if(EL&&!EL.hidden&&!raf&&N.length)raf=requestAnimationFrame(loop)};
new MutationObserver(vis).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden"]});
let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(EL&&!EL.hidden&&D)draw()},150)});

B.page("constellation",{charger:async(el)=>{
 EL=el;css();
 if(!D)el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div><div class="sk" style="height:60vh"></div>`;
 await lireTout(true);N=[];draw();
}});
})();
