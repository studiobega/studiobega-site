/* Flux — 3e vue de « Projets » (9 déc. 2026, remplace la Constellation radiale à la demande de Benjamin).
   Le temps de gauche à droite : de l'ouverture de BEGA (premier démarrage connu) jusqu'à l'horizon (+6 / +12 / +24 mois).
   Chaque dossier = une bulle posée à sa date d'entrée (premier démarrage de ses étapes), taille = honoraires.
   Plein = signé · pointillé = potentiel · gris = clôturé (terminé ou tout facturé).
   Les bulles s'empilent autour de l'axe sans se toucher : la masse épaissit là où le travail se concentre et le front avance.
   Tout dossier vivant est dedans : un dossier sans échéancier entre « aujourd'hui », en petite bulle, et le dit au survol.
   Sortis : archivés, abandonnés, opportunités (OP). Premier toucher = détail, second = fiche. */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={projet:"fldNGhqrruUTWZql9",start:"fldYwKp31C38VRtDX",end:"fldHQLP0nTNqlW1U7",prevue:"fldBzltthHgeZYkhO",status:"fldOEtsAuyBwFTPdX",amount:"fld0QWi6revjgpkrL"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",arch:"fldmQtcCQmkKWqvzy",chance:"fldPEBZJ7kuD66dnz",gest:"fldCjECgaoGG9zx9W",site:"fldstrWEqDYt1clsy",cad:"fldrKEzU0ycC062J5"};
const DAY=864e5,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const C={sig:"#4D6553",pot:"#6F8577",clos:"#B4B2A9",y:"#E3B915",yt:"#A8860A",ink:"#151613",mut:"#8A8C85"};
const S={h:12,f:"all",p:0};
try{const o=JSON.parse(localStorage.getItem("bega_flux")||"{}");if([6,12,24].includes(o.h))S.h=o.h;if(["all","sig","pot"].includes(o.f))S.f=o.f;if(o.p)S.p=1}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_flux",JSON.stringify(S))}catch(_){}};
const toDay=v=>{if(typeof v!=="string"||v.length<10)return null;return Math.round(Date.UTC(+v.slice(0,4),+v.slice(5,7)-1,+v.slice(8,10))/DAY)};
const fd=d=>{const x=new Date(d*DAY);return MO[x.getUTCMonth()]+" "+x.getUTCFullYear()};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const esc=s=>B.esc?B.esc(s):String(s);
let D=null,EL=null,N=[],SEL=null,W=0,H=0,raf=0;

function css(){if(document.getElementById("css-flux"))return;const s=document.createElement("style");s.id="css-flux";s.textContent=`
#p-flux .fx-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px;margin:2px 0 10px}
#p-flux .fx-k{display:flex;gap:0;flex-wrap:wrap}
#p-flux .fx-k div{font-size:12px;color:var(--mut);line-height:1.3;padding:0 22px;border-left:1px solid var(--line)}
#p-flux .fx-k div:first-child{padding-left:0;border-left:0}
#p-flux .fx-k b{display:block;font-size:24px;font-weight:400;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums}
#p-flux .fx-stage{position:relative;border-radius:24px;overflow:hidden;background:#fff;border:1px solid rgba(21,22,19,.07);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#p-flux .fx-stage>svg{display:block;width:100%;height:100%}
#p-flux .fx-stage text{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;font-variant-numeric:tabular-nums}
#p-flux .fx-stage .lb text{paint-order:stroke;stroke:rgba(255,255,255,.94);stroke-width:3px;stroke-linejoin:round}
#p-flux .fx-nd{cursor:pointer}
#p-flux .fx-set{position:absolute;left:14px;top:12px;z-index:3;display:flex;gap:6px;flex-wrap:wrap}
#p-flux .fx-set button,#p-flux .fx-more{font:inherit;font-size:12px;font-weight:500;color:var(--ink);background:rgba(255,255,255,.85);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:6px 12px;cursor:pointer}
#p-flux .fx-more{position:absolute;right:14px;top:12px;z-index:3;color:var(--mut)}
#p-flux .fx-leg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12px;color:var(--mut);margin:10px 2px 90px}
#p-flux .fx-leg span{display:inline-flex;align-items:center;gap:6px}
#p-flux .fx-leg i{display:inline-block;width:10px;height:10px;border-radius:50%}
#p-flux .fx-tip{position:absolute;z-index:4;pointer-events:none;display:none;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(21,22,19,.1);border-radius:14px;padding:9px 13px;font-size:12.5px;line-height:1.5;color:var(--mut);max-width:250px}
#p-flux .fx-tip b{color:var(--ink);font-weight:600}
#p-flux .fx-empty{padding:60px 20px;text-align:center;color:var(--mut)}
@media (max-width:560px){#p-flux .fx-k{display:grid;grid-template-columns:1fr 1fr;gap:10px 0}#p-flux .fx-k div{padding:0 12px}#p-flux .fx-k div:nth-child(3){padding-left:0;border-left:0}#p-flux .fx-k b{font-size:19px}}
`;document.head.appendChild(s)}
const ctx=document.createElement("canvas").getContext("2d");
const tw=(t,px,w=400)=>{ctx.font=`${w} ${px}px -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif`;return ctx.measureText(t).width};
const fit=(t,px,w)=>{if(tw(t,px)<=w)return t;let x=t;while(x.length>2&&tw(x+"…",px)>w)x=x.slice(0,-1);return x.trim()+"…"};

async function lireTout(frais){
 const o={frais:frais?1:0};
 const [recs,projs]=await Promise.all([
  B.lire(TE,{"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o)]);
 const today=toDay(B.iso()),proj={};
 projs.forEach(r=>{const f=r.fields;
  proj[r.id]={id:r.id,code:String(f[P.code]||"").split("\n")[0].trim(),nom:String(f[P.nom]||f[P.site]||"").split("\n")[0].trim(),
  lieu:String(f[P.cad]||"").replace(/\s*\(INS[^)]*\)/,""),statut:B.sel(f[P.statut]),arch:!!f[P.arch],ch:typeof f[P.chance]==="number"?f[P.chance]:null,
  t:0,f:0,s:null,e:null,n:0,dl:[]}});
 recs.forEach(r=>{const f=r.fields,lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const p=proj[pid];if(!p)return;
  const st=B.sel(f[F.status]);if(st==="Abandonné")return;
  const m=typeof f[F.amount]==="number"?f[F.amount]:0,dp=toDay(f[F.prevue]),s=toDay(f[F.start])??dp,e=toDay(f[F.end])??dp;p.n++;
  if(s!=null&&(p.s==null||s<p.s))p.s=s;if(e!=null&&(p.e==null||e>p.e))p.e=e;
  p.t+=m;if(st==="Facturé"||st==="Payé")p.f+=m;else{const d=dp??e;if(d!=null&&m>0)p.dl.push([d,m])}});
 const L=[];Object.values(proj).forEach(p=>{
  if(p.arch||!p.code||/^OP/i.test(p.code)||p.statut==="Abandonné"||p.statut==="Opportunité")return;
  p.pot=/^P\d/i.test(p.code)||p.statut==="Prospect"||p.statut==="Offre en cours";
  p.clos=!p.pot&&(p.statut==="Terminé"||(p.t>0&&p.f>=p.t-0.5));
  p.sansEch=p.s==null;if(p.sansEch){p.s=today;p.e=today}
  p.chance=p.pot?(p.ch??0.3):1;
  L.push(p)});
 D={L,today};
}

function barre(){
 const sg=(lab,items,key,val)=>`<div class="seg" role="group" aria-label="${lab}">${items.map(([v,l])=>`<button data-${key}="${v}" aria-pressed="${String(val)===String(v)}">${l}</button>`).join("")}</div>`;
 return `<div class="qbar tris">${sg("Vue",[["daily","Descriptif"],["planning","Échéancier"],["flux","Flux"]],"vue","flux")}${sg("Dossiers",[["sig","En cours"],["pot","Potentiels"],["all","Tout"]],"f",S.f)}</div>`}
const reglages=()=>`<div class="fx-set"><button data-h title="Horizon">${S.h} mois</button><button data-mt title="Montant brut ou pondéré par la chance">${S.p?"Pondéré":"Brut"}</button></div>`;
const val=p=>S.p&&p.pot?p.t*p.chance:p.t;
const reste=(p,m)=>p.dl.reduce((a,[d,x])=>a+(d<=D.today+m*30.4?x:0),0);

function draw(){
 const el=EL,L=D.L.filter(p=>S.f==="all"||(S.f==="pot"?p.pot:!p.pot));
 const sig=D.L.filter(p=>!p.pot),pot=D.L.filter(p=>p.pot),k=S.h;
 el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div>
 <div class="fx-top"><div class="fx-k"><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,6),0))}</b>engagé · 6 mois</div><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,12),0))}</b>engagé · 12 mois</div><div><b>${B.eur(sig.reduce((a,p)=>a+reste(p,24),0))}</b>engagé · 24 mois</div><div><b>${B.eur(pot.reduce((a,p)=>a+reste(p,k)*(S.p?p.chance:1),0))}</b>potentiel${S.p?" pondéré":""} · ${k} mois</div></div></div>
 <div class="fx-stage">${reglages()}<svg aria-label="Flux des dossiers dans le temps"></svg><div class="fx-tip"></div></div>
 <div class="fx-leg"><span><i style="background:${C.sig}"></i>signé</span><span><i style="border:1.3px dashed ${C.pot}"></i>potentiel</span><span><i style="background:${C.clos}"></i>clôturé</span><span><i style="width:2px;height:12px;border-radius:0;background:${C.y}"></i>aujourd'hui</span><span>position = entrée du dossier · taille = honoraires${S.p?" (potentiels pondérés)":""}</span></div>`;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{if(b.dataset.vue!=="flux")B.go(b.dataset.vue)});
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{S.h=S.h===6?12:S.h===12?24:6;garder();draw()});
 el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{S.f=b.dataset.f;garder();draw()});
 el.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{S.p=S.p?0:1;garder();draw()});
 if(!L.length){el.querySelector(".fx-stage").innerHTML=`<div class="fx-empty">Aucun dossier à montrer.</div>`;return}
 scene(L);
}

function scene(L0){const st=EL.querySelector(".fx-stage"),svg=st.querySelector("svg");
 if(!st.clientWidth){setTimeout(()=>{if(EL.contains(st))scene(L0)},80);return}
 const mob=innerWidth<560,top=st.getBoundingClientRect().top;
 st.style.height=Math.max(mob?460:440,Math.round(Math.min(innerHeight-top-(mob?150:128),mob?620:1400)))+"px";
 W=st.clientWidth;H=st.clientHeight;svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 const today=D.today,END=today+S.h*30.4,T0=Math.min(today-60,...D.L.map(p=>p.s));
 const loin=L0.filter(p=>p.s>END),L=L0.filter(p=>p.s<=END);
 const XL=mob?14:40,XR=W-(mob?14:40),YT=mob?52:68,YB=H-(mob?34:44),CY=(YT+YB)/2,BH=YB-YT;
 const X=t=>XL+(Math.max(T0,Math.min(t,END))-T0)/(END-T0)*(XR-XL);
 // taille : racine des honoraires, réglée pour que l'ensemble occupe ~38 % de la bande
 const vmax=Math.max(1,...L.map(val)),rmin=mob?4:5;
 const rk=Math.sqrt((mob?.36:.26)*(XR-XL)*BH/Math.max(1,L.reduce((a,p)=>a+Math.PI*(val(p)/vmax),0)));
 const k=Math.min(rk,mob?36:66);
 N=L.map(p=>{const r=rmin+k*Math.sqrt(val(p)/vmax),j=((hash(p.code)%1000)/1000-.5);return{p,r,tx:X(p.s),x:X(p.s),y:CY+j*(mob?20:BH*.7)}});
 // nid d'abeilles : on tient la date en x, on s'écarte en y, sans jamais se toucher
 const gap=mob?3:Math.max(7,Math.min(16,BH/60)),pad=mob?2:8;
 for(let it=0;it<420;it++){let mv=0;
  N.forEach(a=>{a.x+=(a.tx-a.x)*0.18;a.y+=(CY-a.y)*(mob?0.01:0.0035)});
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);const need=a.r+b.r+gap;
   if(d<need){if(d<1e-3){dx=0;dy=i%2?1:-1;d=1}const o=(need-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o*.35;b.x+=ux*o*.35;a.y-=uy*o;b.y+=uy*o;mv+=o}}
  N.forEach(a=>{a.y=Math.max(YT+a.r+pad,Math.min(YB-a.r-pad,a.y));a.x=Math.max(XL+a.r,Math.min(XR-a.r,a.x))});
  if(it>200&&mv<0.05)break}
 const ns="http://www.w3.org/2000/svg",mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const q in a)e.setAttribute(q,a[q]);(p||svg).appendChild(e);return e};
 svg.innerHTML="";
 // repères : années (trait plein) et mi-année (pointillé)
 const ax=[];const d0=new Date(T0*DAY),y0=d0.getUTCFullYear();
 for(let y=y0;y<=y0+5;y++)for(const m of[0,6]){const t=Math.round(Date.UTC(y,m,1)/DAY);if(t<=T0||t>=END)continue;const x=X(t);
  mk("line",{x1:x,y1:YT-10,x2:x,y2:YB+6,stroke:"rgba(21,22,19,"+(m?.06:.12)+")","stroke-width":m?.8:1,"stroke-dasharray":m?"2 4":""});
  if(!m||!mob){const t2=mk("text",{x:x+4,y:YB+20,"font-size":11,fill:m?"#B9BBB4":"#8A8C85"});t2.textContent=m?"juil.":String(y);ax.push([t2,x+4,x+4+tw(t2.textContent,11)])}}
 mk("line",{x1:XL,y1:CY,x2:XR,y2:CY,stroke:"rgba(21,22,19,.10)","stroke-width":1});
 const xt=X(today);mk("rect",{x:XL,y:YT-10,width:Math.max(0,xt-XL),height:YB-YT+16,fill:"rgba(21,22,19,.022)"});
 mk("line",{x1:xt,y1:YT-14,x2:xt,y2:YB+6,stroke:C.y,"stroke-width":1.6});
 const tt=mk("text",{x:xt,y:YB+20,"font-size":11,"font-weight":500,fill:C.yt,"text-anchor":"middle"});tt.textContent="aujourd'hui";
 const tl=mk("text",{x:XL,y:YB+20,"font-size":11,fill:"#B9BBB4"});tl.textContent=fd(T0);if(xt-XL<120)tl.remove();else{const wl=XL+tw(tl.textContent,11)+8;ax.forEach(([t,a])=>{if(a<wl)t.remove()})}
 const tr=mk("text",{x:XR,y:YB+20,"font-size":11,fill:"#8A8C85","text-anchor":"end"});tr.textContent=(mob?"":"horizon ")+fd(END);
 const wt=tw("aujourd'hui",11,500)/2+6,wr=tw(tr.textContent,11)+6;ax.forEach(([t,a,b])=>{if((a<xt+wt&&b>xt-wt)||b>XR-wr)t.remove()});if(xt+wt>XR-wr)tr.remove();
 const gN=mk("g",{}),gL=mk("g",{class:"lb","pointer-events":"none"});
 const tip=st.querySelector(".fx-tip"),tactile=matchMedia("(hover:none)").matches;
 N.forEach(n=>{const p=n.p,col=p.clos?C.clos:p.pot?C.pot:C.sig,g=mk("g",{class:"fx-nd"},gN);n.g=g;
  n.c=mk("circle",{cx:n.x.toFixed(1),cy:n.y.toFixed(1),r:n.r.toFixed(1),fill:p.pot?"#fff":col,"fill-opacity":p.pot?1:(p.clos?.75:.92),stroke:col,"stroke-width":p.pot?1.3:1,"stroke-dasharray":p.pot?"3.5 3":""},g);
  const show=()=>{SEL=n;tip.innerHTML=`<b>${esc(p.code+" · "+p.nom)}</b><br>${p.lieu?esc(p.lieu)+"<br>":""}${p.sansEch?"<i>pas encore d'échéancier</i>":fd(p.s)+" → "+fd(p.e)}<br>${p.pot?B.eur(p.t)+" · chance "+Math.round(p.chance*100)+" %":p.clos?B.eur(p.t)+" · clôturé":"reste "+B.eur(p.t-p.f)+" sur "+B.eur(p.t)}`;
   tip.style.display="block";const tx=Math.min(n.x+n.r+10,W-260),ty=Math.min(n.y+n.r*.3,H-110);tip.style.left=Math.max(8,tx)+"px";tip.style.top=Math.max(8,ty)+"px";surl()};
  const hide=()=>{if(SEL===n){SEL=null;tip.style.display="none";surl()}};
  if(!tactile){g.addEventListener("mouseenter",show);g.addEventListener("mouseleave",hide)}
  g.addEventListener("click",async e=>{e.stopPropagation();if(SEL!==n){show();return}await B.go("daily");if(B.ficheDossier)B.ficheDossier(p.id)})});
 svg.onclick=()=>{SEL=null;tip.style.display="none";surl()};
 // étiquettes : dans la bulle si elle est assez grande, sinon la première place libre autour
 const boxes=N.map(n=>[n.x-n.r,n.y-n.r,n.x+n.r,n.y+n.r]),ov=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const fs=mob?10.5:11.5,hh=fs+2;
 // dans la bulle : des mots entiers seulement (jamais « Delgi… »)
 const mots=(t,px,w)=>{const ws=t.replace(/\s[–—-]\s/g," · ").split(/\s+/);let o="";for(const x of ws){if(x==="·"&&!o)continue;const c=o?o+" "+x:x;if(tw(c,px)>w)break;o=c}return o.replace(/\s·$/,"").replace(/\s(de|du|des|la|le|les|à|au|en|et|d'|l')$/i,"")};
 N.slice().sort((a,b)=>b.r-a.r).forEach(n=>{const p=n.p,inner=p.pot?C.ink:"#fff",wc=tw(p.code,fs,500);let codeIn=false,nomIn=false;
  if(n.r*2-4>=wc){codeIn=true;const fn=fs-1,nm=mots(p.nom,fn,n.r*2-12);
   if(n.r>=19&&nm.length>=4){nomIn=true;const t=mk("text",{x:n.x,y:n.y-2,"font-size":fs,"text-anchor":"middle",fill:inner},n.g);t.style.pointerEvents="none";
    const a=mk("tspan",{x:n.x,"font-weight":500},t);a.textContent=p.code;const b=mk("tspan",{x:n.x,dy:hh-1,"font-size":fn,"fill-opacity":.85},t);b.textContent=nm}
   else{const t=mk("text",{x:n.x,y:n.y+fs*.36,"font-size":fs,"text-anchor":"middle","font-weight":500,fill:inner},n.g);t.style.pointerEvents="none";t.textContent=p.code}}
  if(nomIn)return;
  const nom=fit(p.nom,fs,mob?110:150),wn=tw(nom,fs),w=codeIn?wn:wc+4+wn,x=n.x,y=n.y,r=n.r;let best=null;
  for(const rr of[r+4,r+12])for(const[a,b]of[[x+rr,y-hh/2],[x-rr-w,y-hh/2],[x-w/2,y-rr-hh],[x-w/2,y+rr],[x+rr*.7,y-rr*.7-hh],[x-rr*.7-w,y-rr*.7-hh],[x+rr*.7,y+rr*.7],[x-rr*.7-w,y+rr*.7]]){
   const bx=[a,b,a+w,b+hh];if(a<4||a+w>W-4||b<YT-12||b+hh>YB+4)continue;if(!boxes.some(q=>ov(q,bx))){best=bx;break}}
  if(!best&&!codeIn){const w2=wc;for(const[a,b]of[[x+r+3,y-hh/2],[x-r-3-w2,y-hh/2],[x-w2/2,y-r-hh-1],[x-w2/2,y+r+1]]){const bx=[a,b,a+w2,b+hh];if(a<4||a+w2>W-4)continue;if(!boxes.some(q=>ov(q,bx))){best=bx;break}}
   if(best){boxes.push(best);const t=mk("text",{x:best[0],y:best[3]-3,"font-size":fs,fill:"#A3A59E","font-weight":500},gL);t.textContent=p.code;n.out=t}return}
  if(!best)return;boxes.push(best);
  const t=mk("text",{x:best[0],y:best[3]-3,"font-size":fs},gL);n.out=t;
  if(!codeIn){const a=mk("tspan",{fill:"#A3A59E","font-weight":500},t);a.textContent=p.code}
  const b=mk("tspan",{fill:p.clos?C.mut:p.pot?"#4E5049":C.ink,dx:codeIn?0:4},t);b.textContent=nom});
 st.querySelectorAll(".fx-more").forEach(x=>x.remove());
 if(loin.length&&S.h<24){const b=document.createElement("button");b.className="fx-more";b.textContent="+"+loin.length+" plus loin →";b.title=loin.map(p=>p.code).join(" · ");b.onclick=()=>{S.h=24;garder();draw()};st.appendChild(b)}
 // entrée : la masse glisse depuis la gauche
 const t0=performance.now();cancelAnimationFrame(raf);
 const anim=now=>{const u=Math.min(1,(now-t0)/900);N.forEach((n,i)=>{const d=Math.max(0,Math.min(1,u*1.6-i/N.length*.6)),e=1-Math.pow(1-d,3);
   n.g.setAttribute("transform",`translate(${((1-e)*(XL-n.x)).toFixed(1)},0)`);n.g.style.opacity=e;if(n.out)n.out.style.opacity=u>=1?1:0});
  if(u<1)raf=requestAnimationFrame(anim);else surl()};
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)surl();else raf=requestAnimationFrame(anim);
}
function surl(){N.forEach(n=>{const dim=SEL&&SEL!==n;n.g.style.opacity=dim?.28:1;if(n.out)n.out.style.opacity=dim?.28:1;n.c.setAttribute("stroke-width",SEL===n?2.2:(n.p.pot?1.3:1))})}
let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(EL&&!EL.hidden&&D&&document.body.contains(EL))draw()},150)});

B.page("flux",{charger:async(el)=>{
 EL=el;css();
 if(!D)el.innerHTML=`<div class="ph qph"><h1>Projets</h1>${barre()}</div><div class="sk" style="height:60vh"></div>`;
 await lireTout(true);N=[];draw();
}});
})();
