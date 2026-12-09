/* Constellation — 3e vue de « Projets » (refaite le 9 déc. 2026, principe radial au trait validé par Benjamin).
   Au centre : aujourd'hui (Hotton). Cercles : +6 / +12 / +24 mois.
   Chaque dossier vivant = un cercle au trait, posé dans la VRAIE direction de son lieu depuis Hotton (coordonnées du dossier),
   à la date où tombe le gros de ce qui reste à facturer (moyenne des dates prévues des étapes non facturées, pondérée par le montant).
   Taille = honoraires · trait plein = signé · pointillé = potentiel · fil fin depuis le centre.
   Vue 3D qu'on fait tourner en glissant, ou vue de dessus. Les cercles ne se superposent jamais (écartés en douceur),
   les étiquettes cherchent une place libre. Terminés et archivés sortis. Premier toucher = détail, second = fiche. */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={projet:"fldNGhqrruUTWZql9",start:"fldYwKp31C38VRtDX",end:"fldHQLP0nTNqlW1U7",prevue:"fldBzltthHgeZYkhO",status:"fldOEtsAuyBwFTPdX",amount:"fld0QWi6revjgpkrL"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",arch:"fldmQtcCQmkKWqvzy",chance:"fldPEBZJ7kuD66dnz",gest:"fldCjECgaoGG9zx9W",site:"fldstrWEqDYt1clsy",loc:"fldLF1aL42GcrsSJV",cad:"fldrKEzU0ycC062J5"};
const DAY=864e5,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const HOT=[50.268,5.447],Y="#E3B915",YT="#A8860A";
const DIR=[["Liège",50.63,5.57],["Namur",50.47,4.87],["Bastogne",50.0,5.72],["Stavelot",50.39,5.93]];
const S={h:12,f:"all",p:0,el:0.62};
try{const o=JSON.parse(localStorage.getItem("bega_constel")||"{}");if([6,12,24].includes(o.h))S.h=o.h;if(["all","sig","pot"].includes(o.f))S.f=o.f;if(o.p)S.p=1;if(o.el>0.2&&o.el<1.6)S.el=o.el;else if(innerWidth<560)S.el=1.5}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_constel",JSON.stringify(S))}catch(_){}};
const toDay=v=>{if(typeof v!=="string"||v.length<10)return null;return Math.round(Date.UTC(+v.slice(0,4),+v.slice(5,7)-1,+v.slice(8,10))/DAY)};
const fd=d=>{const x=new Date(d*DAY);return MO[x.getUTCMonth()]+" "+x.getUTCFullYear()};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function bear(la,lo){const dy=la-HOT[0],dx=(lo-HOT[1])*Math.cos(HOT[0]*Math.PI/180);return[Math.atan2(dx,dy),Math.hypot(dx,dy)*111]}
let D=null,EL=null,N=[],raf=0,W=0,H=0,SEL=null,ry=0.35,elv=S.el,elT=S.el,lastTouch=0,svg=null,G={};

function css(){if(document.getElementById("css-constel"))return;const s=document.createElement("style");s.id="css-constel";s.textContent=`
#p-constellation .cs-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px;margin:2px 0 10px}
#p-constellation .cs-k{display:flex;gap:0;flex-wrap:wrap}
#p-constellation .cs-k div{font-size:12px;color:var(--mut);line-height:1.3;padding:0 22px;border-left:1px solid var(--line)}
#p-constellation .cs-k div:first-child{padding-left:0;border-left:0}
#p-constellation .cs-k b{display:block;font-size:24px;font-weight:400;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums}
#p-constellation .cs-stage{position:relative;border-radius:24px;overflow:hidden;background:rgba(255,255,255,.7);border:1px solid rgba(21,22,19,.06);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#p-constellation .cs-stage>svg{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#p-constellation .cs-stage>svg.drag{cursor:grabbing}
#p-constellation .cs-stage text{paint-order:stroke;stroke:rgba(255,255,255,.92);stroke-width:3px;stroke-linejoin:round;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;font-variant-numeric:tabular-nums}
#p-constellation .cs-set{position:absolute;left:14px;top:14px;z-index:3;display:flex;gap:6px;flex-wrap:wrap}
#p-constellation .cs-set button,#p-constellation .cs-more{font:inherit;font-size:12px;font-weight:500;color:var(--ink);background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:6px 12px;cursor:pointer}
#p-constellation .cs-set button[aria-pressed=true]{border-color:${Y}}
#p-constellation .cs-more{position:absolute;right:14px;top:14px;z-index:3;color:var(--mut)}
#p-constellation .cs-hint{position:absolute;left:16px;bottom:12px;font-size:11.5px;color:var(--faint);pointer-events:none}
#p-constellation .cs-tip{position:absolute;z-index:4;pointer-events:none;display:none;background:rgba(255,255,255,.92);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(21,22,19,.1);border-radius:14px;padding:9px 13px;font-size:12.5px;line-height:1.5;color:var(--mut);max-width:240px}
#p-constellation .cs-tip b{color:var(--ink);font-weight:600}
#p-constellation .cs-empty{padding:60px 20px;text-align:center;color:var(--mut)}
@media (max-width:560px){#p-constellation .cs-k{display:grid;grid-template-columns:1fr 1fr;gap:10px 0}#p-constellation .cs-k div{padding:0 12px}#p-constellation .cs-k div:nth-child(3){padding-left:0;border-left:0}#p-constellation .cs-k b{font-size:19px}#p-constellation .cs-hint{display:none}#p-constellation .cs-more{top:auto;bottom:12px}}
`;document.head.appendChild(s)}
const ctx=document.createElement("canvas").getContext("2d");
const tw=(t,px,w=400)=>{ctx.font=`${w} ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif`;return ctx.measureText(t).width};
const fit=(t,px,w)=>{if(tw(t,px)<=w)return t;let x=t;while(x.length>2&&tw(x+"…",px)>w)x=x.slice(0,-1);return x.trim()+"…"};

async function lireTout(frais){
 const o={frais:frais?1:0};
 const [recs,projs]=await Promise.all([
  B.lire(TE,{"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o)]);
 const proj={};projs.forEach(r=>{const f=r.fields;const ll=String(f[P.loc]||"").split(",").map(Number);
  proj[r.id]={id:r.id,code:String(f[P.code]||"").split("\n")[0].trim(),nom:String(f[P.nom]||f[P.site]||"").split("\n")[0],
  lieu:String(f[P.cad]||"").replace(/\s*\(INS[^)]*\)/,""),ll:ll.length===2&&ll.every(isFinite)&&ll[0]>45?ll:null,
  statut:B.sel(f[P.statut]),arch:!!f[P.arch],ch:typeof f[P.chance]==="number"?f[P.chance]:null,gest:B.sel(f[P.gest]),t:0,f:0,s:null,e:null,wd:0,wm:0,dl:[]}});
 recs.forEach(r=>{const f=r.fields,lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const p=proj[pid];if(!p)return;
  const st=B.sel(f[F.status]);if(st==="Abandonné")return;
  const m=typeof f[F.amount]==="number"?f[F.amount]:0,dp=toDay(f[F.prevue]),s=toDay(f[F.start])??dp,e=toDay(f[F.end])??dp;
  if(s!=null&&(p.s==null||s<p.s))p.s=s;if(e!=null&&(p.e==null||e>p.e))p.e=e;
  p.t+=m;if(st==="Facturé"||st==="Payé")p.f+=m;else{const d=dp??e;if(d!=null&&m>0){p.wd+=d*m;p.wm+=m;p.dl.push([d,m])}}});
 const L=[];Object.values(proj).forEach(p=>{
  if(p.arch||!p.t||p.s==null)return;
  if(/^OP/i.test(p.code))return;
  if(p.statut==="Terminé"||p.f>=p.t-0.5)return;
  p.pot=/^P\d/i.test(p.code)||p.statut==="Prospect"||p.statut==="Offre en cours";
  p.g=p.wm?Math.round(p.wd/p.wm):p.e;p.chance=p.pot?(p.ch??0.3):1;
  if(p.ll){[p.a,p.km]=bear(p.ll[0],p.ll[1]);if(p.km<4)p.a=(hash(p.code)%360)*Math.PI/180}else{p.a=(hash(p.code)%360)*Math.PI/180;p.km=null}
  L.push(p)});
 D={L,today:toDay(B.iso())};
}

function barre(){
 const sg=(lab,items,key,val)=>`<div class="seg" role="group" aria-label="${lab}">${items.map(([v,l])=>`<button data-${key}="${v}" aria-pressed="${String(val)===String(v)}">${l}</button>`).join("")}</div>`;
 return `<div class="qbar tris">${sg("Vue",[["daily","Descriptif"],["planning","Échéancier"],["constellation","Constellation"]],"vue","constellation")}${sg("Dossiers",[["sig","En cours"],["pot","Potentiels"],["all","Tout"]],"f",S.f)}</div>`}
const reglages=()=>`<div class="cs-set"><button data-h title="Horizon">${S.h} mois</button><button data-mt title="Montant brut ou pondéré par la chance">${S.p?"Pondéré":"Brut"}</button><button data-v="0.62" aria-pressed="${elT<1.2}">3D</button><button data-v="1.5" aria-pressed="${elT>=1.2}">Dessus</button></div>`;
const val=p=>S.p&&p.pot?p.t*p.chance:p.t;
const reste=(p,m)=>p.dl.reduce((a,[d,x])=>a+(d<=D.today+m*30.4?x:0),0);

function draw(){
 const el=EL,L=D.L.filter(p=>S.f==="all"||(S.f==="pot")===p.pot);
 const sig=L.filter(p=>!p.pot),pot=L.filter(p=>p.pot),k=S.h;
 el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div>
 <div class="cs-top"><div class="cs-k"><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,6),0))}</b>engagé · 6 mois</div><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,12),0))}</b>engagé · 12 mois</div><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,24),0))}</b>engagé · 24 mois</div><div><b>${B.eur(pot.reduce((a,p)=>a+reste(p,k)*(S.p?p.chance:1),0))}</b>potentiel${S.p?" pondéré":""} · ${k} mois</div></div></div>
 <div class="cs-stage">${reglages()}<svg aria-label="Constellation des dossiers autour d'aujourd'hui"></svg><div class="cs-tip"></div><span class="cs-hint">Glisse pour tourner · taille = honoraires · trait plein = signé · pointillé = potentiel</span></div>`;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{if(b.dataset.vue!=="constellation")B.go(b.dataset.vue)});
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{S.h=S.h===6?12:S.h===12?24:6;garder();draw()});
 el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{S.f=b.dataset.f;garder();draw()});
 el.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{S.p=S.p?0:1;garder();draw()});
 el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{elT=+b.dataset.v;S.el=elT;garder();el.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",String((+x.dataset.v>=1.2)===(elT>=1.2))));wake()});
 if(!L.length){el.querySelector(".cs-stage").innerHTML=`<div class="cs-empty">Aucun dossier vivant avec un échéancier.</div>`;return}
 scene(L);
}

/* Disposition dans le plan, en unités du rayon : rayon = date, angle = direction réelle.
   Puis relâchement doux : les cercles se repoussent (surtout de côté) jusqu'à ne plus se toucher, en restant près de leur place. */
const U=m=>0.13+Math.max(0,m)/S.h*0.87;
function disposer(L){const vmax=Math.max(1,...L.map(val));
 L.forEach(p=>{const m=Math.max(0.3,(p.g-D.today)/30.4);p.u=U(m);p.b=0.014+0.044*Math.sqrt(val(p)/vmax);p.tx=Math.sin(p.a)*p.u;p.tz=-Math.cos(p.a)*p.u;p.x=p.tx;p.z=p.tz});
 const GAP=0.018;
 for(let it=0;it<400;it++){let mv=0;
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const need=a.b+b.b+GAP;
   if(d<need){if(d<1e-6){dx=Math.cos(i);dz=Math.sin(i);d=1}const push=(need-d)/2,ux=dx/d,uz=dz/d;a.x-=ux*push;a.z-=uz*push;b.x+=ux*push;b.z+=uz*push;mv+=push}}
  const k=it<300?0.02:0;L.forEach(p=>{p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k});
  if(it>300&&mv<1e-4)break}}

function scene(L0){const st=EL.querySelector(".cs-stage");svg=st.querySelector("svg");
 if(!st.clientWidth){setTimeout(()=>{if(EL.contains(st))scene(L0)},80);return}
 const top=st.getBoundingClientRect().top;st.style.height=Math.max(420,Math.round(Math.min(innerHeight-top-(innerWidth<760?150:96),innerWidth<560?innerWidth*1.02:9e9)))+"px";
 W=st.clientWidth;H=st.clientHeight;svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 const horizon=D.today+S.h*30.4,loin=L0.filter(p=>p.g>horizon);let L=L0.filter(p=>p.g<=horizon);
 disposer(L);N=L;SEL=null;
 const ns="http://www.w3.org/2000/svg",mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const q in a)e.setAttribute(q,a[q]);(p||svg).appendChild(e);return e};
 svg.innerHTML="";
 G.rings=[6,12,24].filter(m=>m<=S.h).map(m=>({m,path:mk("path",{fill:"none",stroke:"rgba(21,22,19,"+(m===S.h?.22:.14)+")","stroke-width":m===S.h?1:.8}),t:mk("text",{"font-size":11,fill:"#A3A59E","text-anchor":"middle"})}));
 G.rings.forEach(r=>r.t.textContent="+"+r.m+" mois · "+fd(D.today+r.m*30.4));
 G.dirs=DIR.map(([n,la,lo])=>{const t=mk("text",{"font-size":11,fill:"#B9BBB4","text-anchor":"middle"});t.textContent="vers "+n;return{a:bear(la,lo)[0],t}});
 G.spk=mk("g",{});G.nodes=mk("g",{});G.lab=mk("g",{"pointer-events":"none"});
 const core=mk("g",{"pointer-events":"none"});G.core=core;mk("circle",{r:8,fill:"none",stroke:Y,"stroke-width":1.3},core);mk("circle",{r:2.6,fill:Y},core);
 const ct=mk("text",{y:-14,"text-anchor":"middle","font-size":11.5,"font-weight":500,fill:YT},core);ct.textContent="Aujourd'hui";
 const tip=st.querySelector(".cs-tip"),tactile=matchMedia("(hover:none)").matches;
 N.forEach(p=>{p.sp=mk("line",{stroke:"rgba(21,22,19,.16)","stroke-width":.6},G.spk);
  const g=mk("g",{style:"cursor:pointer"},G.nodes);p.g_=g;
  p.c=mk("circle",{fill:"rgba(255,255,255,.001)",stroke:p.pot?"#6B6D66":"#151613","stroke-width":p.pot?1:1.3,"stroke-dasharray":p.pot?"3 3":""},g);
  p.d=mk("circle",{r:1.5,fill:p.pot?"#6B6D66":"#151613"},g);
  p.lt=mk("text",{"font-size":W<560?10.5:11.5},G.lab);p.lc=mk("tspan",{fill:"#A3A59E"},p.lt);p.ln=mk("tspan",{fill:p.pot?"#6B6D66":"#151613",dx:4},p.lt);
  p.lc.textContent=p.code;p.nom2=fit(p.nom,W<560?10.5:11.5,W<560?120:150);p.ln.textContent=p.nom2;
  const show=()=>{SEL=p;tip.innerHTML=`<b>${B.esc?B.esc(p.code+" · "+p.nom):p.code+" · "+p.nom}</b><br>${p.lieu?(B.esc?B.esc(p.lieu):p.lieu)+(p.km!=null?" · "+Math.round(p.km)+" km":"")+"<br>":""}${fd(p.s)} → ${fd(p.e)}<br>${p.pot?B.eur(p.t)+" · chance "+Math.round(p.chance*100)+" %":"reste "+B.eur(p.t-p.f)+" sur "+B.eur(p.t)}${p.ll?"":"<br><i>lieu non renseigné</i>"}`;tip.style.display="block";wake()};
  const hide=()=>{if(SEL===p){SEL=null;tip.style.display="none";wake()}};
  if(!tactile){g.addEventListener("mouseenter",show);g.addEventListener("mouseleave",hide)}
  g.addEventListener("click",async e=>{e.stopPropagation();if(moved)return;if(SEL!==p){show();return}await B.go("daily");if(B.ficheDossier)B.ficheDossier(p.id)})});
 st.querySelectorAll(".cs-more").forEach(x=>x.remove());
 if(loin.length&&S.h<24){const b=document.createElement("button");b.className="cs-more";b.textContent="+"+loin.length+" plus loin →";b.title=loin.map(p=>p.code).join(" · ");b.onclick=()=>{S.h=24;garder();draw()};st.appendChild(b)}
 // glisser = tourner (horizontal) et incliner (vertical)
 let dn=null,moved=false;
 svg.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY};moved=false;lastTouch=performance.now();svg.setPointerCapture(e.pointerId)};
 svg.onpointermove=e=>{if(!dn)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(!moved&&Math.hypot(dx,dy)<4)return;if(!moved){moved=true;svg.classList.add("drag");tip.style.display="none";SEL=null}
  ry+=dx*0.008;elv=elT=Math.max(0.3,Math.min(1.5,elv-dy*0.005));dn={x:e.clientX,y:e.clientY};lastTouch=performance.now();wake()};
 svg.onpointerup=e=>{if(moved){S.el=elT;garder();EL.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",String((+x.dataset.v>=1.2)===(elT>=1.2))))}dn=null;svg.classList.remove("drag");setTimeout(()=>moved=false,0)};
 svg.onclick=()=>{if(moved)return;SEL=null;tip.style.display="none";wake()};
 wake();
}

let T0=performance.now();
function wake(){if(!raf)raf=requestAnimationFrame(loop)}
function frame(){const cx=W/2,cy=H/2+8,se=Math.sin(elv),ce=Math.cos(elv),mob=W<560;
 const RM=Math.max(80,Math.min(W/2-(mob?54:110),(H/2-46)/Math.max(se,.3)/1.12)),Fz=RM*5;
 const pr=(x,z)=>{x*=RM;z*=RM;const x1=x*Math.cos(ry)-z*Math.sin(ry),z1=x*Math.sin(ry)+z*Math.cos(ry),s=Fz/(Fz-z1*ce);return[cx+x1*s,cy+z1*se*s,s,z1]};
 G.rings.forEach(r=>{const u=U(r.m);let d="";for(let i=0;i<=120;i++){const t=i/120*2*Math.PI,[x,y]=pr(Math.sin(t)*u,Math.cos(t)*u);d+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)}r.path.setAttribute("d",d);
  const fz=u*RM,s=Fz/(Fz-fz*ce);r.x=cx;r.y=cy+fz*se*s+15;r.w=tw(r.t.textContent,11)});
 const uo=U(S.h)+(mob?.14:.12);G.dirs.forEach(o=>{const[x,y]=pr(Math.sin(o.a)*uo,-Math.cos(o.a)*uo);o.t.setAttribute("x",x.toFixed(1));o.t.setAttribute("y",(y+4).toFixed(1));const hw=tw(o.t.textContent,11)/2+3;o.box=[x-hw,y-9,x+hw,y+6]});
 G.core.setAttribute("transform",`translate(${cx},${cy})`);
 const boxes=[[cx-36,cy-28,cx+36,cy+10],...G.dirs.map(o=>o.box)];
 N.forEach(p=>{const[x,y,s,z]=pr(p.x,p.z);p.ox=(p.ox||0)*.9;p.oy=(p.oy||0)*.9;p.sx=x+p.ox;p.sy=y+p.oy;p.sz=z;p.sr=Math.max(mob?4:5,p.b*RM*s)});
 const gap=mob?5:8;for(let it=0;it<30;it++)for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=b.sx-a.sx,dy=b.sy-a.sy,d=Math.hypot(dx,dy);const need=a.sr+b.sr+gap;
  if(d<need){if(d<.01){dx=1;dy=0;d=1}const k=(need-d)/2,ux=dx/d,uy=dy/d;a.sx-=ux*k;a.sy-=uy*k;b.sx+=ux*k;b.sy+=uy*k;a.ox-=ux*k;a.oy-=uy*k;b.ox+=ux*k;b.oy+=uy*k}}
 N.forEach(p=>{let dx=p.sx-cx,dy=p.sy-(cy-8),d=Math.hypot(dx,dy)||1;const need=p.sr+(mob?20:26);if(d<need){p.sx+=dx/d*(need-d);p.sy+=dy/d*(need-d);p.ox+=dx/d*(need-d);p.oy+=dy/d*(need-d)}});
 N.forEach(p=>boxes.push([p.sx-p.sr,p.sy-p.sr,p.sx+p.sr,p.sy+p.sr]));
 G.rings.forEach(r=>{let y=r.y;const bx=()=>[r.x-r.w/2-3,y-11,r.x+r.w/2+3,y+3];for(let k=0;k<6&&boxes.some(q=>q[0]<bx()[2]&&q[2]>bx()[0]&&q[1]<bx()[3]&&q[3]>bx()[1]);k++)y+=8;
  r.t.setAttribute("x",r.x);r.t.setAttribute("y",y.toFixed(1));boxes.push(bx())});
 N.slice().sort((a,b)=>a.sz-b.sz).forEach(p=>G.nodes.appendChild(p.g_));
 const ov=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 // étiquettes : grosses d'abord, première place libre parmi droite / gauche / dessus / dessous / diagonales
 N.slice().sort((a,b)=>b.sr-a.sr).forEach(p=>{const fs=mob?10.5:11.5,h=fs+2,x=p.sx,y=p.sy,wc=tw(p.code,fs),wf=wc+4+tw(p.nom2,fs);let best=null,full=!mob||SEL===p;
  for(const[w,fl]of mob&&SEL!==p?[[wc,0]]:[[wf,1],[wc,0]]){for(const r of[p.sr+4,p.sr+14]){
   const cand=[[x+r,y-h/2],[x-r-w,y-h/2],[x-w/2,y-r-h],[x-w/2,y+r],[x+r*.7,y-r*.7-h],[x-r*.7-w,y-r*.7-h],[x+r*.7,y+r*.7],[x-r*.7-w,y+r*.7]];
   for(const[a,b]of cand){const bx=[a,b,a+w,b+h];if(a<4||a+w>W-4||b<46||b+h>H-4)continue;if(!boxes.some(q=>ov(q,bx))){best=bx;full=fl;break}}if(best)break}if(best)break}
  p.ln.textContent=full?p.nom2:"";p.lt.style.opacity=best?1:0;if(!best)best=[x+p.sr+4,y-h/2,x+p.sr+4+wc,y+h/2];else boxes.push(best);
  p.lt.setAttribute("x",best[0].toFixed(1));p.lt.setAttribute("y",(best[1]+h-3).toFixed(1));
  if(SEL===p)p.lt.style.opacity=1});
 N.forEach(p=>{p.sp.setAttribute("x1",cx);p.sp.setAttribute("y1",cy);p.sp.setAttribute("x2",p.sx.toFixed(1));p.sp.setAttribute("y2",p.sy.toFixed(1));
  p.g_.setAttribute("transform",`translate(${p.sx.toFixed(1)},${p.sy.toFixed(1)})`);p.c.setAttribute("r",p.sr.toFixed(1));
  const dim=SEL&&SEL!==p;p.g_.style.opacity=dim?.3:1;p.sp.style.opacity=dim?.3:1;if(dim)p.lt.style.opacity=.3;
  p.c.setAttribute("stroke-width",SEL===p?2:(p.pot?1:1.3))});
 if(SEL){const tip=EL.querySelector(".cs-tip");if(tip){const tx=Math.min(SEL.sx+SEL.sr+12,W-250),ty=Math.min(SEL.sy+SEL.sr+8,H-110);tip.style.left=Math.max(8,tx)+"px";tip.style.top=Math.max(8,ty)+"px"}}}
function loop(now){raf=0;
 if(!EL||EL.hidden||!document.body.contains(EL)||!svg||!N)return;
 const ease=elT-elv;if(Math.abs(ease)>.003)elv+=ease*.14;
 const idle=now-lastTouch>6000&&!SEL;if(idle)ry+=0.0006;   // dérive très lente quand on ne touche à rien
 frame();
 if(idle||Math.abs(ease)>.003)raf=requestAnimationFrame(loop)}
const vis=()=>{if(EL&&!EL.hidden&&N.length)wake()};
new MutationObserver(vis).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden"]});
let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(EL&&!EL.hidden&&D)draw()},150)});

B.page("constellation",{charger:async(el)=>{
 EL=el;css();
 if(!D)el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div><div class="sk" style="height:60vh"></div>`;
 await lireTout(true);N=[];draw();
}});
})();
