/* Constellation — 3e vue de « Projets » (9 déc. 2026).
   Tous les dossiers vivants sur une ligne du temps : une bulle par dossier, au moment où il reste le plus à facturer
   (moyenne des dates prévues des étapes non facturées, pondérée par leur montant).
   Taille = honoraires · vert plein = signé · verre clair = potentiel (densité = chance) · arc jaune = part facturée.
   Les dossiers terminés (tout facturé, Terminé) et archivés ne sont pas dedans. Numéro de dossier sur chaque bulle,
   nom complet au survol / au toucher ; clic = fiche du dossier. Les bulles flottent légèrement et s'écartent entre elles. */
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
let D=null,EL=null,N=[],raf=0,cur=null,W=0,H=0,AX=0,X0=0,X1=0;

function css(){if(document.getElementById("css-constel"))return;const s=document.createElement("style");s.id="css-constel";s.textContent=`
#p-constellation .cs-wrap{position:relative;max-width:1180px;margin:6px auto 0}
#p-constellation .cs-stage{position:relative;height:clamp(300px,46vh,430px)}
#p-constellation .cs-stage>svg{display:block;width:100%;height:100%;overflow:visible;touch-action:pan-y}
#p-constellation .cs-more{position:absolute;right:0;top:4px;font-size:12px;color:var(--mut);background:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.07);border-radius:999px;padding:5px 10px;cursor:pointer}
#p-constellation .cs-nd{cursor:pointer}
#p-constellation .cs-set{position:absolute;left:0;top:4px;z-index:3;display:flex;gap:4px}
#p-constellation .cs-set button{font:inherit;font-size:12px;font-weight:600;color:var(--ink);background:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:5px 11px;cursor:pointer}
#p-constellation .cs-nd text{font-size:10.5px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.01em;pointer-events:none}
#p-constellation .cs-tip{position:absolute;pointer-events:none;z-index:5;min-width:190px;max-width:250px;padding:10px 13px;border-radius:14px;font-size:12.5px;line-height:1.5;color:var(--ink);
 background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(20px) saturate(1.8);backdrop-filter:blur(20px) saturate(1.8);border:1px solid rgba(21,22,19,.07);opacity:0;transform:translateY(3px);transition:opacity .18s,transform .22s}
#p-constellation .cs-tip.on{opacity:1;transform:none}
#p-constellation .cs-tip b{font-weight:600}
#p-constellation .cs-tip .m{color:var(--mut)}
#p-constellation .cs-leg{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;font-size:12px;color:var(--mut);margin:10px 0 90px}
#p-constellation .cs-leg span{display:inline-flex;align-items:center;gap:6px}
#p-constellation .cs-empty{text-align:center;color:var(--mut);padding:80px 0}
`;document.head.appendChild(s)}

async function lireTout(frais){
 const o={frais:frais?1:0};
 const [recs,projs]=await Promise.all([
  B.lire(TE,{"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o)]);
 const proj={};projs.forEach(r=>{const f=r.fields;proj[r.id]={id:r.id,code:String(f[P.code]||"").split("\n")[0].trim(),nom:String(f[P.nom]||f[P.site]||"").split("\n")[0],
  statut:B.sel(f[P.statut]),arch:!!f[P.arch],ch:typeof f[P.chance]==="number"?f[P.chance]:null,gest:B.sel(f[P.gest]),t:0,f:0,s:null,e:null,wd:0,wm:0}});
 recs.forEach(r=>{const f=r.fields,lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const p=proj[pid];if(!p)return;
  const st=B.sel(f[F.status]);if(st==="Abandonné")return;
  const m=typeof f[F.amount]==="number"?f[F.amount]:0,dp=toDay(f[F.prevue]),s=toDay(f[F.start])??dp,e=toDay(f[F.end])??dp;
  if(s!=null&&(p.s==null||s<p.s))p.s=s;if(e!=null&&(p.e==null||e>p.e))p.e=e;
  p.t+=m;if(st==="Facturé"||st==="Payé")p.f+=m;else{const d=dp??e;if(d!=null&&m>0){p.wd+=d*m;p.wm+=m}}});
 const L=[];Object.values(proj).forEach(p=>{
  if(p.arch||!p.t||p.s==null)return;                       // archivé ou sans échéancier
  if(/^OP/i.test(p.code))return;                            // idées de dossier : page Opportunités
  if(p.statut==="Terminé"||p.f>=p.t-0.5)return;             // terminé : sorti de la constellation
  p.pot=/^P\d/i.test(p.code)||p.statut==="Prospect"||p.statut==="Offre en cours";
  p.g=p.wm?Math.round(p.wd/p.wm):p.e;p.chance=p.pot?(p.ch??0.3):1;L.push(p)});
 D={L,today:toDay(B.iso())};
}

function kpis(L){
 const sig=L.filter(p=>!p.pot),pot=L.filter(p=>p.pot);
 const k=(v,l)=>`<div class="kpi"><div><b>${v}</b><span>${l}</span></div></div>`;
 return `<div class="kpis" style="max-width:760px">${k(B.eur(sig.reduce((a,p)=>a+p.t-p.f,0)),"Signé · reste à facturer")}${k(B.eur(pot.reduce((a,p)=>a+p.t*p.chance,0)),"Potentiel pondéré")}${k(sig.length+" · "+pot.length,"Dossiers signés · potentiels")}</div>`}

function barre(){
 const sg=(lab,items,key,val)=>`<div class="seg" role="group" aria-label="${lab}">${items.map(([v,l])=>`<button data-${key}="${v}" aria-pressed="${String(val)===String(v)}">${l}</button>`).join("")}</div>`;
 return `<div class="qbar tris">${sg("Vue",[["daily","Descriptif"],["planning","Échéancier"],["constellation","Constellation"]],"vue","constellation")}${sg("Dossiers",[["sig","En cours"],["pot","Potentiels"],["all","Tout"]],"f",S.f)}</div>`}
// réglages propres au graphe : dans son coin, pas dans la barre
const reglages=()=>`<div class="cs-set"><button data-h title="Horizon">${S.h} mois</button><button data-mt title="Montant brut ou pondéré par la chance">${S.p?"Pondéré":"Brut"}</button></div>`;

function draw(){
 const el=EL,L=D.L.filter(p=>S.f==="all"||(S.f==="pot")===p.pot);
 el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div>${kpis(L)}
 <div class="cs-wrap"><div class="cs-stage">${reglages()}<svg aria-label="Constellation des dossiers sur une ligne du temps"></svg><div class="cs-tip" role="status"></div></div>
 <div class="cs-leg"><span><svg width="12" height="12"><circle cx="6" cy="6" r="5.5" fill="${C.sig}"/></svg>Signé</span>
 <span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="${C.pot}" stroke="${C.potS}" stroke-width=".8"/></svg>Potentiel · densité = chance</span>
 <span><svg width="14" height="14"><circle cx="7" cy="7" r="4.5" fill="${C.sig}"/><path d="M7 1.2A5.8 5.8 0 0 1 12.8 7" fill="none" stroke="${C.y}" stroke-width="1.6" stroke-linecap="round"/></svg>Facturé</span>
 <span>Taille = honoraires · place = là où il reste à facturer</span></div></div>`;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{if(b.dataset.vue!=="constellation")B.go(b.dataset.vue)});
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{S.h=S.h===6?12:S.h===12?24:6;garder();draw()});
 el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{S.f=b.dataset.f;garder();draw()});
 el.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{S.p=S.p?0:1;garder();draw()});
 if(!L.length){el.querySelector(".cs-stage").innerHTML=`<div class="cs-empty">Aucun dossier vivant avec un échéancier.</div>`;return}
 scene(L);
}

function scene(L0){let L=L0;
 const st=EL.querySelector(".cs-stage"),svg=st.querySelector("svg"),tip=st.querySelector(".cs-tip");
 if(!st.clientWidth){setTimeout(()=>{if(EL.contains(st))scene(L0)},80);return}
 W=st.clientWidth||900;H=st.clientHeight||380;AX=H-26;svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 const M=10,today=D.today;X0=today-Math.round(Math.max(3,S.h/4)*30.4);X1=today+Math.round(S.h*30.4);
 const x=d=>M+(d-X0)/(X1-X0)*(W-2*M);
 const PH=W<560,k=PH?1:Math.min(1.15,Math.max(.85,Math.sqrt(W*H/(900*380))));
 const old={};N.forEach(n=>old[n.id]=n);
 const loin=L.filter(p=>p.g>X1);L=L.filter(p=>p.g<=X1);
 N=L.map(p=>{const v=S.p&&p.pot?p.t*p.chance:p.t,r=PH?11.5+Math.sqrt(v)/34:(15+Math.sqrt(v)/24)*k,tx=Math.max(M+r,Math.min(W-M-r,x(p.g))),o=old[p.id];
  return Object.assign(p,{r,tx,out:p.g<X0||p.g>X1,x:o?o.x:tx,y:o?o.y:AX/2+(Math.random()-.5)*AX*.6,vx:0,vy:0,ph:o?o.ph:Math.random()*6.28,sc:o?1:0})});
 // pré-placement : on laisse les bulles s'écarter avant le premier affichage
 if(!Object.keys(old).length)for(let i=0;i<220;i++)step(0,true);
 // fond : passé teinté, axe, mois, aujourd'hui
 const ns="http://www.w3.org/2000/svg",mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const q in a)e.setAttribute(q,a[q]);(p||svg).appendChild(e);return e};
 svg.innerHTML="";
 mk("rect",{x:M,y:0,width:Math.max(0,x(today)-M),height:AX,rx:14,fill:"#9FB0B4",opacity:.08});
 mk("line",{x1:M,x2:W-M,y1:AX,y2:AX,stroke:"rgba(21,22,19,.1)"});
 const step_=S.h<=6?1:S.h<=12?2:4,d0=new Date(X0*DAY);let m=new Date(Date.UTC(d0.getUTCFullYear(),d0.getUTCMonth()+1,1));
 while(m.getTime()/DAY<X1){if(m.getUTCMonth()%step_===0&&Math.abs(x(m.getTime()/DAY)-x(today))>46){const t=mk("text",{x:x(m.getTime()/DAY),y:H-6,"text-anchor":"middle","font-size":11,fill:"#A3A59E"});t.textContent=fd(m.getTime()/DAY)}m=new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,1))}
 const span=mk("g",{});const G=mk("g",{});
 const tx0=x(today);mk("line",{x1:tx0,x2:tx0,y1:2,y2:AX,stroke:C.y,"stroke-width":1.5,"pointer-events":"none"});
 const lb=mk("g",{transform:`translate(${tx0},${AX+1})`,"pointer-events":"none"});
 mk("rect",{x:-36,y:3,width:72,height:18,rx:9,fill:C.y},lb);const tt=mk("text",{y:15.5,"text-anchor":"middle","font-size":11,"font-weight":600,fill:C.ink},lb);tt.textContent="Aujourd'hui";
 N.forEach(p=>{const g=mk("g",{class:"cs-nd",tabindex:0,role:"button","aria-label":p.code+" · "+p.nom},G);p.el=g;
  const b=mk("g",{},g);p.body=b;
  mk("circle",{r:p.r,fill:p.pot?C.pot:p.statut==="Litige"?"#D9D3C6":C.sig,"fill-opacity":p.pot?(.25+.6*p.chance):.9,stroke:p.pot?C.potS:p.statut==="Litige"?C.lit:"#fff","stroke-opacity":.6,"stroke-width":p.pot?.8:1},b);
  if(!p.pot&&p.f>0){const a=Math.min(1,p.f/p.t)*2*Math.PI,R=p.r+2.2,x2=Math.sin(a)*R,y2=-Math.cos(a)*R;
   mk("path",{d:`M0 ${-R}A${R} ${R} 0 ${a>Math.PI?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,fill:"none",stroke:C.y,"stroke-width":1.8,"stroke-linecap":"round"},b)}
  const t=mk("text",{"text-anchor":"middle",dy:"0.36em",style:PH?"font-size:8.6px":"",fill:p.pot||p.statut==="Litige"?"#34483A":"#F7F5EE"},b);t.textContent=p.code;
  const show=()=>{cur=p;span.innerHTML="";mk("line",{x1:x(p.s),x2:x(p.e),y1:AX,y2:AX,stroke:p.pot?"#9FB0B4":C.sig,"stroke-width":3,"stroke-linecap":"round"},span);
   N.forEach(o=>o.dim=o!==p);
   const pct=Math.round(p.f/p.t*100);
   tip.innerHTML=`<b>${B.esc(p.nom||p.code)}</b><div class="m">${B.esc(p.code)} · ${fd(p.s)} → ${fd(p.e)}</div><div>Honoraires <b>${B.eur(p.t)}</b></div>`+(p.pot?`<div>Chance ${p.ch==null?"non posée":Math.round(p.chance*100)+" %"} · pondéré ${B.eur(p.t*p.chance)}</div>`:`<div>Facturé ${pct} % · reste ${B.eur(p.t-p.f)}</div>`)+(p.statut&&!p.pot?`<div class="m">${B.esc(p.statut)}</div>`:"");
   tip.classList.add("on");place(tip)};
  const hide=()=>{if(cur!==p)return;cur=null;span.innerHTML="";N.forEach(o=>o.dim=false);tip.classList.remove("on")};
  g.addEventListener("mouseenter",show);g.addEventListener("mouseleave",hide);g.addEventListener("focus",show);g.addEventListener("blur",hide);
  g.addEventListener("click",async e=>{if(matchMedia("(hover:none)").matches&&cur!==p){show();return}await B.go("daily");if(B.ficheDossier)B.ficheDossier(p.id)})});
 st.querySelectorAll(".cs-more").forEach(x=>x.remove());
 if(loin.length&&S.h<24){const b=document.createElement("button");b.className="cs-more";b.textContent="+"+loin.length+" plus loin →";b.title=loin.map(p=>p.code).join(" · ");b.onclick=()=>{S.h=24;garder();draw()};st.appendChild(b)}
 if(!raf)raf=requestAnimationFrame(loop);
}
function place(tip){if(!cur)return;let L=cur.x+cur.r+12;if(L+200>W)L=cur.x-cur.r-212;tip.style.left=Math.max(0,L)+"px";tip.style.top=Math.max(0,cur.y-34)+"px"}

let T0=performance.now();
function step(t,pre){const n=N.length,mid=AX/2;
 for(const p of N){p.vx+=(p.tx-p.x)*.03;p.vy+=(mid-p.y)*.0035;if(!pre){p.vx+=Math.sin(t*.6+p.ph)*.012;p.vy+=Math.cos(t*.5+p.ph)*.016}}
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=N[i],b=N[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.r+b.r+3;
  if(d<m){const o=(m-d)/d*.5,ox=dx*o,oy=dy*o;a.x-=ox;a.y-=oy;b.x+=ox;b.y+=oy}}
 for(const p of N){p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;p.x=Math.max(10+p.r,Math.min(W-10-p.r,p.x));p.y=Math.max(p.r+6,Math.min(AX-p.r-6,p.y))}}
function loop(now){raf=0;
 if(!EL||EL.hidden||!document.body.contains(EL)){return}
 const t=(now-T0)/1000;step(t);
 for(const p of N){if(!p.el)continue;p.sc=Math.min(1,p.sc+.07);const s=p.sc<1?1-Math.pow(1-p.sc,3)*1.0+Math.sin(p.sc*Math.PI)*.12:1;
  p.el.setAttribute("transform",`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);p.body.setAttribute("transform",`scale(${s.toFixed(3)})`);
  p.el.style.opacity=p.dim?.2:p.out?.35:1;p.el.style.transition="opacity .2s"}
 const tip=EL.querySelector(".cs-tip");if(tip&&cur)place(tip);
 raf=requestAnimationFrame(loop)}

// la page redevient visible : on relance le mouvement ; la largeur change : on redessine
const vis=()=>{if(EL&&!EL.hidden&&!raf&&N.length)raf=requestAnimationFrame(loop)};
new MutationObserver(vis).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden"]});
let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(EL&&!EL.hidden&&D)draw()},150)});

B.page("constellation",{charger:async(el)=>{
 EL=el;css();
 if(!D)el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div><div class="sk" style="height:420px"></div>`;
 await lireTout(true);N=[];draw();
}});
})();
