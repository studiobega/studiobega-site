/* BEGA · Communication › Analyse (28 déc. 2026, demandé par Benjamin) — la fréquentation dans le temps : site, Facebook, Instagram, LinkedIn.
   Un graphique par canal, le site en premier. Chacun a ses mesures (visites, vues…) et sa période (6 mois · 1 an · 2 ans) ; dessous, très court, ce qui a le mieux marché.
   Les points jaunes sous l'axe = les publications sorties cette semaine-là ou ce mois-là : on voit d'un coup d'œil si un pic vient d'un post.
   Données : site = B.stats() (api.php?a=stats, journaux du serveur, robots et appareils BEGA retirés) ; réseaux = table Airtable « Analyse réseaux »
   (une ligne par réseau et par mois). Le dépôt est public : aucun chiffre dans ce fichier. */
(()=>{const B=window.BEGA;
const TA="tblc500FdKPwZAP9P",FA={res:"fldCoApVBwSD9igiG",mois:"fldbfLTNDoYnOTQnA",jours:"fldyuO4PC3KWQEyZZ",posts:"fldb6mmjzSeRDhhpF",src:"fld4iD4jyyqLsXC5g"};
const esc=B.esc,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const C={ink:"#151613",mut:"#8A8C85",grid:"rgba(21,22,19,.07)",vide:"#F6F6F5",pub:"#FFD400"};
const CANAUX=[
 {id:"site",n:"Site",c:"#4D6553",m:[["visites","Visites"],["pages","Pages vues"],["ia","Questions aux IA"],["brut","Tout, robots compris"]],
  aide:{visites:"De vraies personnes, sans les robots ni nos propres appareils.",pages:"Pages ouvertes par ces vraies personnes.",ia:"ChatGPT, Claude ou Perplexity qui ouvrent le site pour répondre à quelqu'un.",brut:"Toutes les requêtes reçues par le serveur. Presque tout vient de robots."}},
 {id:"facebook",n:"Facebook",c:"#5B7FA6",s:"page Studio BEGA",m:[["vues","Vues"],["visites","Visites de la page"],["inter","Interactions"]],aide:{vues:"Fois où un contenu de la page est apparu à l'écran.",visites:"Fois où la page elle-même a été ouverte.",inter:"Réactions, commentaires, partages."}},
 {id:"instagram",n:"Instagram",c:"#A8687F",s:"@studio_bega_architecture",m:[["vues","Personnes touchées"]],aide:{vues:"Comptes touchés, additionnés jour par jour."}},
 {id:"linkedin",n:"LinkedIn",c:"#3F6E7A",s:"profil de Benjamin",m:[["vues","Vues"]],aide:{vues:"Vues des posts, posées à leur date de publication."}}];
const S={el:null,D:null,o:{}};
try{S.o=JSON.parse(localStorage.getItem("bega_analyse")||"{}")||{}}catch(_){}
const opt=c=>{const o=S.o[c.id]||(S.o[c.id]={});if(!c.m.some(x=>x[0]===o.m))o.m=c.m[0][0];if(!["6","12","24"].includes(o.p))o.p=c.id==="linkedin"?"12":"6";return o};
const garder=()=>{try{localStorage.setItem("bega_analyse",JSON.stringify(S.o))}catch(_){}};
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const jour=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));
const fj=s=>(+s.slice(8,10))+" "+MO[+s.slice(5,7)-1];
const nb=n=>Math.round(n).toLocaleString("fr-BE").replace(/[\u202f.]/g,"\u00a0");
const som=(o,k)=>Object.keys(o).reduce((s,d)=>s+(o[d][k]||0),0);
const js=(v,d)=>{try{return JSON.parse(v)||d}catch(_){return d}};

/* ---------- données : pour chaque canal {j:{jour:{mesure:n}}, posts:[{d,t,v,i,l}], src} ---------- */
async function lireTout(){
 const [st,R]=await Promise.all([B.stats().catch(()=>null),B.lire(TA,{}).catch(()=>[])]);
 const D={site:{j:{},posts:[],st},facebook:{j:{},posts:[]},instagram:{j:{},posts:[]},linkedin:{j:{},posts:[]}};
 if(st&&st.j)Object.keys(st.j).forEach(d=>{const x=st.j[d],o=D.site.j[d]={brut:x.q||0};if("s" in x){o.visites=(x.s||0)+(x.p||0);o.pages=x.pg||0;o.ia=x.dem||0;o.src=x.src||{};o.top=x.top||{}}});
 R.forEach(r=>{const f=r.fields,k=String(B.sel(f[FA.res])||"").toLowerCase(),d=D[k];if(!d)return;
  const J=js(f[FA.jours],{});Object.keys(J).forEach(x=>{d.j[x]={vues:J[x][0],visites:J[x][1],inter:J[x][2]}});
  js(f[FA.posts],[]).forEach(p=>d.posts.push(p));if(f[FA.src]&&(!d.srcM||f[FA.mois]>d.srcM)){d.src=f[FA.src];d.srcM=f[FA.mois]}});
 // LinkedIn ne donne pas de chiffres par jour pour un profil : les vues d'un post sont posées à sa date
 Object.values(D).forEach(d=>{d.posts.sort((a,b)=>a.d<b.d?1:-1);if(!d.st&&!Object.keys(d.j).length)d.posts.forEach(p=>{if(p.v!=null){const o=d.j[p.d]||(d.j[p.d]={vues:0});o.vues+=p.v}})});
 D.site.posts=[...D.facebook.posts.map(p=>({...p,r:"Facebook"})),...D.instagram.posts.map(p=>({...p,r:"Instagram"})),...D.linkedin.posts.map(p=>({...p,r:"LinkedIn"}))].sort((a,b)=>a.d<b.d?1:-1);
 return D}

/* ---------- paquets : la semaine sur 6 mois, le mois sur 1 et 2 ans ---------- */
function paquets(c){const o=opt(c),d=S.D[c.id],n=+o.p,sem=n===6,auj=new Date(),L=[];
 if(sem){const l=new Date(auj);l.setDate(l.getDate()-((l.getDay()+6)%7));for(let i=25;i>=0;i--){const a=new Date(l);a.setDate(a.getDate()-7*i);const z=new Date(a);z.setDate(z.getDate()+6);L.push({a:iso(a),z:iso(z)})}}
 else for(let i=n-1;i>=0;i--){const a=new Date(auj.getFullYear(),auj.getMonth()-i,1),z=new Date(a.getFullYear(),a.getMonth()+1,0);L.push({a:iso(a),z:iso(z)})}
 const J=Object.keys(d.j).filter(x=>d.j[x][o.m]!=null).sort(),t0=J[0]||null,der=J[J.length-1]||null,vieux=der&&(auj-jour(der))/864e5>45?der:null;// vieux = plus rien relevé depuis plus de 45 jours
 L.forEach(b=>{b.v=0;b.n=0;b.src={};b.posts=d.posts.filter(p=>p.d>=b.a&&p.d<=b.z);b.lib=sem?"Semaine du "+fj(b.a):MO[+b.a.slice(5,7)-1]+" "+b.a.slice(0,4)});
 J.forEach(x=>{const b=L.find(b=>x>=b.a&&x<=b.z);if(!b)return;b.v+=d.j[x][o.m];b.n++;const s=d.j[x].src;if(s)Object.keys(s).forEach(k=>b.src[k]=(b.src[k]||0)+s[k])});
 return{L,t0,sem,vieux}}
const SRC={google:"Google",facebook:"Facebook",direct:"direct",moteur:"autres moteurs",instagram:"Instagram",linkedin:"LinkedIn",ia:"une IA",autre:"autres sites"};
const provenance=o=>Object.keys(o).sort((a,b)=>o[b]-o[a]).map(k=>nb(o[k])+" "+(SRC[k]||k)).join(" · ");

function css(){if(document.getElementById("css-analyse"))return;const s=document.createElement("style");s.id="css-analyse";s.textContent=`
#p-analyse .an{border:.5px solid var(--sep);border-radius:var(--r);background:#fff;padding:20px 22px 18px;margin:0 0 18px;max-width:1180px}
#p-analyse .an-h{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px 18px}
#p-analyse .an h2{margin:0;font-size:19px;font-weight:700;letter-spacing:-.01em}
#p-analyse .an h2 small{font-size:13px;font-weight:500;color:var(--mut);letter-spacing:0;margin-left:8px}
#p-analyse .an-t{margin:4px 0 0;font-size:34px;font-weight:400;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}
#p-analyse .an-t small{font-size:13.5px;letter-spacing:0;color:var(--mut);margin-left:8px}
#p-analyse .an-r{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:8px}
#p-analyse .an-s{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#p-analyse .an-s button{font:inherit;font-size:13px;font-weight:500;color:var(--mut);background:transparent;border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:6px 13px;min-height:32px;cursor:pointer}
#p-analyse .an-s button[aria-pressed=true]{color:var(--ink);border-color:var(--ink)}
#p-analyse .an-g{position:relative;margin:14px 0 0;-webkit-user-select:none;user-select:none}
#p-analyse .an-g svg{display:block;width:100%;height:auto;overflow:visible}
#p-analyse .an-g text{font-family:inherit;font-variant-numeric:tabular-nums}
#p-analyse .an-tip{position:absolute;top:0;pointer-events:none;background:rgba(255,255,255,.97);border:1px solid rgba(21,22,19,.12);border-radius:12px;padding:9px 12px;font-size:12.5px;line-height:1.45;box-shadow:0 6px 24px rgba(0,0,0,.08);width:240px;box-sizing:border-box;z-index:4}
#p-analyse .an-tip b{font-weight:600}#p-analyse .an-tip span{color:var(--mut)}
#p-analyse .an-n{margin:8px 0 0;font-size:13px;line-height:1.45;color:var(--mut)}
#p-analyse .an-n i{display:inline-block;width:8px;height:8px;border-radius:50%;background:${C.pub};margin:0 5px 0 0}
#p-analyse .an-p{margin:14px 0 0;padding:12px 0 0;border-top:.5px solid var(--sep)}
#p-analyse .an-p h3{margin:0 0 6px;font-size:13.5px;font-weight:600}
#p-analyse .an-p a,#p-analyse .an-p p{display:flex;gap:12px;align-items:baseline;margin:0;padding:4px 0;font-size:14px;line-height:1.35;color:inherit;text-decoration:none}
#p-analyse .an-p a:hover em{text-decoration:underline}
#p-analyse .an-p b{flex:none;width:58px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
#p-analyse .an-p em{font-style:normal;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#p-analyse .an-p time{flex:none;color:var(--mut);font-size:13px}
@media(max-width:700px){#p-analyse .an{padding:16px 14px 14px}#p-analyse .an-r{margin-left:0;align-items:flex-start;width:100%}#p-analyse .an-s{justify-content:flex-start}#p-analyse .an-s button{min-height:38px}#p-analyse .an-t{font-size:30px}}`;document.head.appendChild(s)}

/* ---------- un graphique ---------- */
function graphique(c,P,W){const o=opt(c),mob=W<560,H=mob?190:230,g0=mob?34:42,top=14,bas=H-44,n=P.L.length,pas=(W-g0)/n,lb=Math.max(3,Math.min(34,pas*.68));
 const max=Math.max(1,...P.L.map(b=>b.v)),ech=(()=>{const p=Math.pow(10,Math.floor(Math.log10(max))),q=max/p;return(q<=1?1:q<=2?2:q<=4?4:q<=5?5:10)*p})(),haut=Math.max(ech,2);
 const y=v=>bas-(bas-top)*v/haut,x=i=>g0+pas*i+pas/2;let h="";
 [0,.5,1].forEach(k=>{const v=haut*k,yy=y(v);h+=`<line x1="${g0}" x2="${W}" y1="${yy}" y2="${yy}" stroke="${C.grid}"/><text x="${g0-8}" y="${yy+4}" font-size="11.5" text-anchor="end" fill="${C.mut}">${v>=10000?nb(v/1000)+"k":nb(v)}</text>`});
 const i0=P.t0?P.L.findIndex(b=>b.z>=P.t0):n;
 if(i0>0){const w=pas*i0;h+=`<rect x="${g0}" y="${top}" width="${w}" height="${bas-top}" fill="${C.vide}"/>`;if(w>120)h+=`<text x="${g0+w/2}" y="${(top+bas)/2+4}" font-size="12.5" text-anchor="middle" fill="${C.mut}">${P.t0?(w>190?"pas de relevé avant le "+fj(P.t0):"pas de relevé"):"pas encore de relevé"}</text>`}
 const i1=P.vieux?P.L.findIndex(b=>b.a>P.vieux):-1;
 if(i1>=0&&i1>=i0){const w=pas*(n-i1);h+=`<rect x="${g0+pas*i1}" y="${top}" width="${w}" height="${bas-top}" fill="${C.vide}"/>`;if(w>150)h+=`<text x="${g0+pas*i1+w/2}" y="${(top+bas)/2+4}" font-size="12.5" text-anchor="middle" fill="${C.mut}">pas de relevé depuis le ${fj(P.vieux)}</text>`}
 let der=-99;
 P.L.forEach((b,i)=>{if(b.v>0){const yy=Math.min(y(b.v),bas-2),r=Math.min(4,lb/2,bas-yy);h+=`<path d="M${x(i)-lb/2} ${bas}V${yy+r}q0 ${-r} ${r} ${-r}h${lb-2*r}q${r} 0 ${r} ${r}V${bas}Z" fill="${c.c}" data-b="${i}"/>`}
  if(b.posts.length)h+=`<circle cx="${x(i)}" cy="${bas+10}" r="${Math.min(5.5,2.6+b.posts.length*.6)}" fill="${C.pub}"/>`;
  const m=b.a.slice(5,7),neuf=i===0||P.L[i-1].a.slice(5,7)!==m,cx=x(i);if(neuf&&cx-der>(mob?46:44)&&cx<W-14){der=cx;h+=`<text x="${cx}" y="${bas+33}" font-size="11.5" text-anchor="middle" fill="${C.mut}">${MO[+m-1]}${!P.sem&&(m==="01"||i===0)?" "+b.a.slice(2,4):""}</text>`}});
 h+=`<line x1="0" x2="0" y1="${top}" y2="${bas}" stroke="${C.ink}" stroke-opacity=".25" data-l style="display:none"/>`;
 return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.n+", "+c.m.find(z=>z[0]===o.m)[1])}">${h}</svg>`}

function meilleurs(c){const d=S.D[c.id],o=opt(c),a=new Date();a.setMonth(a.getMonth()-(+o.p));const dep=iso(a);
 if(c.id==="site"){const T={};Object.keys(d.j).forEach(x=>{if(x>=dep&&d.j[x].top)Object.keys(d.j[x].top).forEach(p=>T[p]=(T[p]||0)+d.j[x].top[p])});
  const nom=p=>p==="/"?"Accueil":p.replace(/^\/projets\//,"").replace(/\//g," ").replace(/-/g," ").trim().replace(/^./,m=>m.toUpperCase());
  const L=Object.keys(T).filter(p=>p!=="/projets/").sort((x,y)=>T[y]-T[x]).slice(0,4);if(!L.length)return"";
  return`<div class="an-p"><h3>Les pages les plus vues</h3>${L.map(p=>`<a href="https://studiobega.be${esc(p)}" target="_blank" rel="noopener"><b>${nb(T[p])}</b><em>${esc(nom(p))}</em></a>`).join("")}</div>`}
 const L=d.posts.filter(p=>p.d>=dep&&p.v!=null).sort((x,y)=>y.v-x.v).slice(0,3);if(!L.length)return"";
 return`<div class="an-p"><h3>Ce qui a le mieux marché</h3>${L.map(p=>{const i=`<b>${nb(p.v)}</b><em>${esc(p.t||"Sans texte")}</em><time>${fj(p.d)} ${p.d.slice(2,4)}</time>`;return p.l?`<a href="${esc(p.l)}" target="_blank" rel="noopener">${i}</a>`:`<p>${i}</p>`}).join("")}</div>`}

function dessiner(c){const box=S.el.querySelector(`[data-c="${c.id}"]`);if(!box)return;const o=opt(c),d=S.D[c.id],P=paquets(c);
 const tot=P.L.reduce((s,b)=>s+b.v,0),src={};P.L.forEach(b=>Object.keys(b.src).forEach(k=>src[k]=(src[k]||0)+b.src[k]));
 const nj=P.L.reduce((s,b)=>s+b.n,0),nm=c.m.find(x=>x[0]===o.m)[1].toLowerCase(),deb=P.t0&&P.t0>P.L[0].a?P.t0:P.L[0].a;
 box.innerHTML=`<div class="an-h"><div><h2>${c.n}${c.s?`<small>${esc(c.s)}</small>`:""}</h2>
  <p class="an-t">${P.t0?nb(tot):"–"}<small>${esc(nm)}${P.t0?` ${P.vieux?"du":"depuis le"} ${fj(deb)}${deb.slice(0,4)!==String(new Date().getFullYear())?" "+deb.slice(0,4):""}${P.vieux?` au ${fj(P.vieux)} ${P.vieux.slice(0,4)}`:""}`:""}${c.id==="site"&&o.m==="visites"&&nj>6?` · ${(tot/nj).toFixed(1).replace(".",",")} par jour`:""}</small></p></div>
  <div class="an-r"><div class="an-s" role="group" aria-label="Période">${[["6","6 mois"],["12","1 an"],["24","2 ans"]].map(x=>`<button data-per="${x[0]}" aria-pressed="${o.p===x[0]}">${x[1]}</button>`).join("")}</div>
  ${c.m.length>1?`<div class="an-s" role="group" aria-label="Mesure">${c.m.map(x=>`<button data-mes="${x[0]}" aria-pressed="${o.m===x[0]}">${x[1]}</button>`).join("")}</div>`:""}</div></div>
  <div class="an-g"></div>
  <p class="an-n">${esc(c.aide[o.m])}${c.id==="site"&&o.m==="visites"&&Object.keys(src).length?" Arrivées par : "+esc(provenance(src))+".":""}${d.src?" "+esc(d.src):""}${P.L.some(b=>b.posts.length)?` <span style="white-space:nowrap"><i></i>une publication</span>`:""}</p>${meilleurs(c)}`;
 const g=box.querySelector(".an-g"),W=Math.max(280,Math.round(g.clientWidth||900));g.innerHTML=graphique(c,P,W)+`<div class="an-tip" hidden></div>`;
 box.querySelectorAll("[data-per]").forEach(b=>b.onclick=()=>{o.p=b.dataset.per;garder();dessiner(c)});
 box.querySelectorAll("[data-mes]").forEach(b=>b.onclick=()=>{o.m=b.dataset.mes;garder();dessiner(c)});
 const tip=g.querySelector(".an-tip"),svg=g.querySelector("svg"),li=svg.querySelector("[data-l]"),g0=W<560?34:42;
 const voir=e=>{const r=svg.getBoundingClientRect(),i=Math.floor(((e.clientX-r.left)*W/r.width-g0)/((W-g0)/P.L.length));if(i<0||i>=P.L.length)return cacher();const b=P.L[i];
  tip.innerHTML=`<b>${esc(b.lib)}</b><br>${b.n?nb(b.v)+" "+esc(nm):"<span>pas de relevé</span>"}${Object.keys(b.src).length&&o.m==="visites"?`<br><span>${esc(provenance(b.src))}</span>`:""}${b.posts.slice(0,3).map(p=>`<br><span>${fj(p.d)}${p.r?" · "+p.r:""} :</span> ${esc((p.t||"sans texte").slice(0,46))}`).join("")}${b.posts.length>3?`<br><span>et ${b.posts.length-3} autres publications</span>`:""}`;
  tip.hidden=false;const px=g0+(W-g0)/P.L.length*(i+.5);li.setAttribute("x1",px);li.setAttribute("x2",px);li.style.display="";const X=px*r.width/W;tip.style.left=Math.max(0,Math.min(r.width-240,X<r.width/2?X+12:X-252))+"px"};
 const cacher=()=>{tip.hidden=true;li.style.display="none"};
 svg.onpointermove=voir;svg.onpointerdown=voir;svg.onpointerleave=e=>{if(e.pointerType==="mouse")cacher()}}

let rz,LW=0;const RO=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{const w=S.el&&S.el.clientWidth;if(!S.D||!w||Math.abs(w-LW)<6)return;LW=w;CANAUX.forEach(dessiner)},60)});
B.page("analyse",{charger:async el=>{css();S.el=el;
 if(!S.D)el.innerHTML=`<div class="ph"><h1>Analyse</h1></div>${'<div class="sk" style="height:380px;border-radius:12px;margin-bottom:18px;max-width:1180px"></div>'.repeat(2)}`;
 S.D=await lireTout();
 el.innerHTML=`<div class="ph"><h1>Analyse</h1></div>${CANAUX.map(c=>`<section class="an" data-c="${c.id}"></section>`).join("")}`;
 LW=el.clientWidth;CANAUX.forEach(dessiner);RO.disconnect();RO.observe(el);
 if(!S.D.site.st)el.querySelector('[data-c="site"] .an-n').textContent="Les chiffres du site ne répondent pas pour l'instant. Recharge la page dans un instant."}});
})();
