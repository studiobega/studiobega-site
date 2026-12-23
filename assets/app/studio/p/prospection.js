/* BEGA · Opportunités (ex-Prospection, nom affiché changé le 23 déc. ; 19 déc. 2026, demandé par Benjamin) — 3e rubrique de Finances (Activité · Trésorerie · Prospection).
   Une seule vue : sentir l'oscillation de la prospection et la riposter.
   - au-dessus de l'axe : chaque demande entrée, dans le mois de sa première trace (offre, mail, dossier), bulle = honoraires,
     plein vert = signé · contour jaune = en cours · gris = perdu / sans réponse · terracotta = signé puis arrêté ;
   - deux lignes (moyenne glissante 3 mois, k€) : ce qui entre, ce qui se signe ; après aujourd'hui, l'écho des signatures
     (≈ 9 mois plus tard, c'est ce qui se facture) ;
   - sous l'axe, en miroir : la com' publiée (table Publications) — la réponse ;
   - bandes claires : l'hiver (oct. → janv.).
   Données : uniquement la base Projets (aucune donnée client dans ce fichier, le dépôt est public) —
   Mission · Entrée le (sinon Offre envoyée le, sinon date de création), Offre signée le, Sortie le, Statut, Archive, honoraires.
   L'historique depuis mai 2025 y a été reconstitué le 19/12/2026 (offres kDrive, 1res factures Billit).
   Sur téléphone : une barre par mois (k€ entrés, par issue) au lieu des bulles, 12 mois par défaut. */
(()=>{const B=window.BEGA;
const PID="prospection",TP="tbl8SvCW4xtd7LtuT",TPUB="tblof4gKtY01Sa8Jx";
const FP={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",mstat:"fldUCqqmHjXtIP34i",mht:"fldEcVBJllnblMAyJ",hon:"fldX59dmpBfuiMJok",env:"fldyEMUQJkUPfQQfn",sig:"fldWom6w8MKAAeFR6",conv:"fld3lZoo12alnxlZ9",arch:"fldmQtcCQmkKWqvzy",entree:"fld0t0o4yzaQN0Xp4",sortie:"fldMQP7uUJZhJrqVQ"};
const FU={titre:"fldFAM97RZtGdpdjD",statut:"fldJELbu4lUgbXT5w",date:"fldvhwRG44u4gxr8x"};
const DEBUT="2025-05",ECHO=9;
const BC=B.COUL||{};
const C={sig:BC.facture||"#4D6553",cours:BC.engage||"#E3B915",perdu:"#B9BBB3",stop:BC.alerte||"#C2410C",com:"#5B7FA6",ink:"#151613",mut:"#8A8C85",grid:"rgba(21,22,19,.07)",hiver:"rgba(91,127,166,.06)"};
const MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const esc=s=>B.esc?B.esc(s):String(s);
const S={h:matchMedia("(max-width:640px)").matches?"12":"tout",el:null,D:null,sel:null};
try{const o=JSON.parse(localStorage.getItem("bega_prosp")||"{}");if(["tout","12","6"].includes(o.h))S.h=o.h}catch(_){}
const garder=()=>{try{localStorage.setItem("bega_prosp",JSON.stringify({h:S.h}))}catch(_){}};
const ym=d=>d.slice(0,7);
const addM=(m,n)=>{let y=+m.slice(0,4),k=+m.slice(5,7)-1+n;y+=Math.floor(k/12);k=((k%12)+12)%12;return y+"-"+String(k+1).padStart(2,"0")};
const mDiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
const today=()=>new Date().toISOString().slice(0,10);
const keur=n=>n>=1000?Math.round(n/1000)+" k€":Math.round(n)+" €";
const fmois=m=>MO[+m.slice(5,7)-1]+" "+m.slice(2,4);
const fdate=d=>d?(+d.slice(8,10))+" "+MO[+d.slice(5,7)-1]+" "+d.slice(0,4):"";
const ETAT={sig:"signé",cours:"en cours",perdu:"perdu / sans réponse",stop:"signé puis arrêté",clos:"signé · terminé"};

/* ---------- données ---------- */
async function lireTout(){
 const [P,U]=await Promise.all([
  B.lire(TP,{"fields[]":Object.values(FP)}).catch(()=>[]),
  B.lire(TPUB,{"fields[]":Object.values(FU)}).catch(()=>[])]);
 const by={};
 P.forEach(r=>{const f=r.fields||{},code=String(f[FP.code]||"").trim();if(!/^(P\d+|\d\d\.\d\d)$/.test(code))return;
  const nm=v=>(v&&v.name)||v||"",st=nm(f[FP.statut]),ms=nm(f[FP.mstat]),arch=!!f[FP.arch];
  const ct=(r.createdTime||"").slice(0,10),e=f[FP.entree]||f[FP.env]||(ct>="2026-09-30"?ct:"");if(!e)return;
  const d={c:code,n:String(f[FP.nom]||code),e,s:f[FP.sig]||f[FP.conv]||"",x:f[FP.sortie]||"",m:Math.round(f[FP.mht]||f[FP.hon]||0)||null,ms,id:r.id,arch};
  if(/^P/.test(code))d.k=(st==="Abandonné"||arch||ms==="Abandonnée")?"perdu":"cours";
  else{d.s=d.s||d.e;d.k=st==="Abandonné"?"stop":st==="Terminé"?"clos":"sig"}
  const o=by[code];if(!o||(o.arch&&!arch))by[code]=d});
 const L=Object.values(by).filter(d=>ym(d.e)>=DEBUT);
 const pub=U.map(r=>({t:(r.fields||{})[FU.titre]||"",d:(r.fields||{})[FU.date]||"",st:(((r.fields||{})[FU.statut]||{}).name)||""})).filter(p=>p.d&&ym(p.d)>=DEBUT);
 return{L,pub};
}

/* ---------- calculs ---------- */
function calc(D){
 const auj=today(),cur=ym(auj),mois=[];for(let m=DEBUT;m<=cur;m=addM(m,1))mois.push(m);
 const E={},G={},X={},N={},PB={},PF={};mois.forEach(m=>{E[m]=0;G[m]=0;X[m]=0;N[m]=0;PB[m]=0;PF[m]=0});
 D.L.forEach(d=>{const m=ym(d.e);if(m in E){E[m]+=d.m||0;N[m]++}if(d.s&&ym(d.s) in G&&d.k!=="cours"&&d.k!=="perdu"&&d.k!=="stop")G[ym(d.s)]+=d.m||0;if(d.x&&ym(d.x) in X)X[ym(d.x)]+=d.m||0});
 D.pub.forEach(p=>{const m=ym(p.d);if(p.d<=auj&&/publi/i.test(p.st)){PB[m]=(PB[m]||0)+1}else if(m>=cur||p.d>auj)PF[m]=(PF[m]||0)+1});
 const roll=(O,i)=>{let s=0,n=0;for(let j=Math.max(0,i-2);j<=i;j++){s+=O[mois[j]];n++}return s/n};
 const rE=mois.map((m,i)=>roll(E,i)),rG=mois.map((m,i)=>roll(G,i));
 // fenêtres : 3 derniers mois (mois courant compris) vs moyenne des 12 mois d'avant
 const sum=(O,a,b)=>mois.slice(Math.max(0,a),b).reduce((s,m)=>s+O[m],0);
 const n=mois.length,e3=sum(E,n-3,n),g3=sum(G,n-3,n),n3=sum(N,n-3,n);
 const ref=Math.min(12,n-3),eRef=ref>0?sum(E,n-3-ref,n-3)/ref*3:0,gRef=ref>0?sum(G,n-3-ref,n-3)/ref*3:0,nRef=ref>0?sum(N,n-3-ref,n-3)/ref*3:0;
 const fin=D.L.filter(d=>ym(d.e)<addM(cur,-2)&&ym(d.e)>=addM(cur,-14));
 const tx=fin.length?fin.filter(d=>d.k==="sig"||d.k==="clos"||d.k==="stop").length/fin.length:0;
 const attente=D.L.filter(d=>d.k==="cours");
 const aOffrir=attente.filter(d=>!d.ms||/offrir/i.test(d.ms));
 const pub3=mois.slice(n-3).reduce((s,m)=>s+(PB[m]||0),0);
 return{mois,E,G,X,N,PB,PF,rE,rG,e3,g3,n3,eRef,gRef,nRef,tx,attente,aOffrir,pub3,cur,auj};
}

/* ---------- page ---------- */
function css(){if(document.getElementById("css-prosp"))return;const s=document.createElement("style");s.id="css-prosp";s.textContent=`
#p-prospection .pr-k{display:flex;flex-wrap:wrap;gap:0;margin:4px 0 16px}
#p-prospection .pr-k>div{padding:0 24px;border-left:1px solid var(--line);font-size:12px;color:var(--mut);line-height:1.35;min-width:120px}
#p-prospection .pr-k>div:first-child{padding-left:0;border-left:0}
@media(max-width:640px){#p-prospection .pr-k{display:grid;grid-template-columns:1fr 1fr;gap:14px 0}#p-prospection .pr-k>div:nth-child(3){padding-left:0;border-left:0}#p-prospection .pr-k b{font-size:22px!important}}
#p-prospection .pr-k b{display:block;font-size:26px;font-weight:400;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums}
#p-prospection .pr-k i{font-style:normal;font-weight:600}
#p-prospection .up{color:#4D6553}#p-prospection .dn{color:#C2410C}
#p-prospection .pr-box{position:relative;background:#fff;border:1px solid rgba(21,22,19,.08);border-radius:22px;padding:10px 6px 4px;-webkit-user-select:none;user-select:none}
#p-prospection .pr-box svg{display:block;width:100%}
#p-prospection .pr-box text{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;font-variant-numeric:tabular-nums}
#p-prospection .pr-set{display:flex;gap:6px;justify-content:flex-end;padding:2px 10px 0}
#p-prospection .pr-set button{font:inherit;font-size:12px;font-weight:500;color:var(--mut);background:transparent;border:1px solid rgba(21,22,19,.1);border-radius:999px;padding:5px 12px;cursor:pointer}
#p-prospection .pr-set button.on{color:var(--ink);border-color:var(--ink)}
#p-prospection .pr-tip{position:absolute;pointer-events:none;background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(21,22,19,.1);border-radius:12px;padding:8px 11px;font-size:12px;line-height:1.45;box-shadow:0 6px 24px rgba(0,0,0,.08);max-width:240px;z-index:4}
#p-prospection .pr-tip b{font-weight:600}
#p-prospection .pr-leg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12px;color:var(--mut);margin:12px 4px 22px}
#p-prospection .pr-leg span{display:inline-flex;align-items:center;gap:6px}
@media(max-width:640px){#p-prospection .pr-desk{display:none!important}#p-prospection .pr-set button{padding:5px 10px}}
#p-prospection .pr-leg i{display:inline-block;width:10px;height:10px;border-radius:50%}
#p-prospection .pr-r{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:100px}
#p-prospection .pr-c{border:1px solid rgba(21,22,19,.1);border-radius:18px;padding:16px 18px;background:#fff}
#p-prospection .pr-c h3{margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:.01em}
#p-prospection .pr-c p{margin:0 0 6px;font-size:13.5px;line-height:1.5}
#p-prospection .pr-c ul{margin:0;padding:0 0 0 16px;font-size:13.5px;line-height:1.55}
#p-prospection .pr-c .alerte{border-left:3px solid #C2410C;padding-left:10px}
#p-prospection .pr-c .ok{border-left:3px solid #4D6553;padding-left:10px}
#p-prospection .pr-bt{margin-top:10px;font:inherit;font-size:13px;font-weight:500;border:1px solid var(--ink);background:#fff;border-radius:999px;padding:7px 14px;cursor:pointer}
#p-prospection .pr-ia{white-space:pre-wrap;font-size:13.5px;line-height:1.55;margin-top:10px}
`;document.head.appendChild(s)}

const pct=(a,b)=>b>0?Math.round((a/b-1)*100):0;
const fl=v=>`<i class="${v>=0?"up":"dn"}">${v>=0?"+":""}${v} %</i>`;
function kpis(M){
 const echo=M.gRef>0?Math.round(M.g3/M.gRef*100):100;
 return `<div class="pr-k">
 <div><b>${M.n3} · ${keur(M.e3)}</b>entrées · 3 mois ${fl(pct(M.e3,M.eRef))}</div>
 <div><b>${keur(M.g3)}</b>signé et resté · 3 mois ${fl(pct(M.g3,M.gRef))}</div>
 <div><b>${Math.round(M.tx*100)} %</b>transformées · 12 mois</div>
 <div><b class="${echo<70?"dn":""}">${echo} %</b>écho dans ~${ECHO} mois</div></div>`}

function lecture(M){
 const dE=pct(M.e3,M.eRef),dG=pct(M.g3,M.gRef),echo=M.gRef>0?Math.round(M.g3/M.gRef*100):100;
 const hv=["10","11","12","01"],hiverPasse=M.mois.filter(m=>hv.includes(m.slice(5))&&m<addM(M.cur,-6)),hN=hiverPasse.reduce((s,m)=>s+M.N[m],0),hG=hiverPasse.reduce((s,m)=>s+M.G[m],0);
 const att=M.aOffrir.reduce((s,d)=>s+(d.m||0),0),tot=M.attente.reduce((s,d)=>s+(d.m||0),0);
 const top=M.aOffrir.slice().sort((a,b)=>(b.m||0)-(a.m||0)).slice(0,4);
 const chute=dG<=-30||dE<=-30;
 const l1=chute?`<p class="alerte"><b>Ça faiblit.</b> ${dG<=-30?`Les signatures des 3 derniers mois sont à ${echo} % de la normale`:`Les entrées sont à ${100+dE} % de la normale`} : sans réaction, ça se sentira vers ${fmois(addM(M.cur,ECHO))}.</p>`
  :`<p class="ok"><b>Ça tient.</b> Entrées ${dE>=0?"+":""}${dE} %, signatures ${dG>=0?"+":""}${dG} % sur 3 mois.</p>`;
 const l2=dE>-30&&dG<=-30?`<p>La demande est là (${M.n3} entrées, ${keur(M.e3)}) : le frein, c'est la transformation, pas l'arrivée.</p>`:"";
 const l3=hiverPasse.length?`<p>L'hiver passé (oct. → janv.) : ${hN} demandes, ${keur(hG)} signés. Le creux se répète : on le prépare.</p>`:"";
 return `<div class="pr-r">
 <div class="pr-c"><h3>Où on en est</h3>${l1}${l2}${l3}</div>
 <div class="pr-c"><h3>La riposte</h3><ul>
  ${M.aOffrir.length?`<li><b>${M.aOffrir.length} offres à remettre</b> (${keur(att)} sur ${keur(tot)} en cours)${top.length?` : ${top.map(d=>esc(d.c+" "+d.n.split(/ [–—-] /)[0])).join(", ")}`:""}.</li>`:""}
  <li><b>Com'</b> : ${M.pub3} publication${M.pub3>1?"s":""} sortie${M.pub3>1?"s":""} en 3 mois — viser une par semaine jusqu'à fin janvier (lectures de lieux, chantiers en cours).</li>
  <li><b>Communes</b> : relancer le mailing « un regard neuf » avant les budgets de printemps.</li>
 </ul><button class="pr-bt" data-ia>Préparer la riposte avec Claude</button><button class="pr-bt" data-go="publications" style="margin-left:6px;border-color:rgba(21,22,19,.15)">Publications</button><div class="pr-ia" data-out></div></div>
 </div>`}

function draw(){const el=S.el,D=S.D;if(!el||!D)return;const M=calc(D);S.M=M;
 el.innerHTML=`<div class="ph"><div><h1>Opportunités</h1></div></div>${kpis(M)}
 <div class="pr-box" id="pr-box"><div class="pr-set">${[["6","6 mois"],["12","12 mois"],["tout","Depuis mai 2025"]].map(([k,t])=>`<button data-h="${k}" class="${S.h===k?"on":""}">${t}</button>`).join("")}</div><div id="pr-svg"></div><div class="pr-tip" hidden></div></div>
 <div class="pr-leg"><span><i style="background:${C.sig}"></i>signé</span><span><i style="border:1.5px solid ${C.cours}"></i>en cours</span><span><i style="border:1.5px solid ${C.perdu}"></i>perdu / sans réponse</span><span><i style="border:1.5px solid ${C.stop}"></i>signé puis arrêté</span><span><i style="background:${C.com};border-radius:2px"></i>com' publiée</span><span class="pr-desk">— entré · </span><span><b style="color:${C.sig}">—</b> signé (3 mois) · <b style="color:${C.sig}">┄</b> écho ~${ECHO} mois</span></div>
 ${lecture(M)}`;
 el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{S.h=b.dataset.h;garder();draw()});
 el.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>B.go(b.dataset.go));
 const ib=el.querySelector("[data-ia]");if(ib)ib.onclick=()=>riposteIA(M,ib);
 chart();
}

function chart(){const el=S.el,M=S.M,D=S.D,box=el.querySelector("#pr-svg");if(!box)return;
 const W=Math.max(320,box.clientWidth||900),mob=W<640;
 const past=S.h==="tout"?M.mois:M.mois.slice(-(+S.h)),fut=S.h==="6"?6:12,ms=past.concat(Array.from({length:fut},(_,i)=>addM(M.cur,i+1)));
 const nM=ms.length,PL=mob?16:14,PR=mob?34:46,cw=(W-PL-PR)/nM;
 // bulles : rayon ∝ √honoraires, empilées par mois
 const maxM=Math.max(20000,...D.L.map(d=>d.m||0)),rMax=Math.min(cw*.46,mob?11:17),rMin=Math.max(2.6,Math.min(4,cw*.16));
 const rad=d=>d.m?Math.max(rMin,rMax*Math.sqrt(d.m/maxM)):rMin;
 const col={};D.L.forEach(d=>{const m=ym(d.e);if(!ms.includes(m))return;(col[m]=col[m]||[]).push(d)});
 let hMax=0;Object.values(col).forEach(a=>{a.sort((x,y)=>(y.m||0)-(x.m||0));let h=0;a.forEach(d=>{d.r=rad(d);h+=d.r*2+2});hMax=Math.max(hMax,h)});
 const UP=mob?170:Math.max(150,Math.min(300,hMax+20)),DOWN=mob?40:60,TOP=30,H=TOP+UP+DOWN+30,AX=TOP+UP;
 const x=m=>PL+ms.indexOf(m)*cw+cw/2;
 const vMax=Math.max(1,...M.rE,...M.rG,...(mob?ms.filter(m=>m<=M.cur).map(m=>M.E[m]||0):[]))*1.15,yv=v=>AX-v/vMax*(UP-10);
 const pubMax=Math.max(4,...ms.map(m=>(M.PB[m]||0)+(M.PF[m]||0)));
 let g=`<svg viewBox="0 0 ${W} ${H}" height="${H}">`;
 // hiver
 ms.forEach(m=>{if(["10","11","12","01"].includes(m.slice(5)))g+=`<rect x="${PL+ms.indexOf(m)*cw}" y="${TOP-8}" width="${cw}" height="${UP+DOWN+8}" fill="${C.hiver}"/>`});
 let prevH=false;ms.forEach(m=>{const h=["10","11","12","01"].includes(m.slice(5));if(h&&!prevH&&!mob)g+=`<text x="${PL+ms.indexOf(m)*cw+4}" y="${TOP+2}" font-size="10.5" fill="${C.com}" opacity=".7">hiver</text>`;prevH=h});
 // grille k€ (droite)
 (mob?[.5,1]:[.25,.5,.75,1]).forEach(f=>{const v=vMax*f/1.15,y=yv(v);g+=`<line x1="${PL}" x2="${W-PR}" y1="${y}" y2="${y}" stroke="${C.grid}"/><text x="${W-PR+5}" y="${y+3.5}" font-size="10" fill="${C.mut}">${Math.round(v/1000)} k</text>`});
 // axe + mois
 g+=`<line x1="${PL}" x2="${W-PR}" y1="${AX}" y2="${AX}" stroke="rgba(21,22,19,.25)"/>`;
 const step=mob?3:(nM>20?2:1);ms.forEach((m,i)=>{if(i%step)return;g+=`<text x="${x(m)}" y="${H-8}" font-size="10.5" text-anchor="middle" fill="${m>M.cur?"#B4B2A9":C.mut}">${m.slice(5)==="01"||i===0?fmois(m):MO[+m.slice(5,7)-1]}</text>`});
 // aujourd'hui
 const xt=x(M.cur)+cw/2;g+=`<line x1="${xt}" x2="${xt}" y1="${TOP-8}" y2="${AX+DOWN}" stroke="${C.ink}" stroke-dasharray="2 3" opacity=".5"/><text x="${xt-4}" y="${TOP-12}" font-size="10.5" text-anchor="end" fill="${C.ink}">aujourd'hui</text>`;
 // com' (miroir sous l'axe)
 const bw=Math.min(cw*.5,14);ms.forEach(m=>{const a=M.PB[m]||0,f=M.PF[m]||0;if(!a&&!f)return;const h1=a/pubMax*(DOWN-12),h2=f/pubMax*(DOWN-12);
  if(a)g+=`<rect x="${x(m)-bw/2}" y="${AX+3}" width="${bw}" height="${h1}" rx="2" fill="${C.com}" data-m="${m}"/>`;
  if(f)g+=`<rect x="${x(m)-bw/2}" y="${AX+3+h1}" width="${bw}" height="${h2}" rx="2" fill="none" stroke="${C.com}" stroke-dasharray="2 2" data-m="${m}"/>`});
 g+=`<text x="${PL+2}" y="${AX+DOWN-2}" font-size="10.5" fill="${C.com}">com'</text>`;
 // téléphone : une barre par mois (k€ entrés, empilés par issue) ; ordinateur : une bulle par demande
 const nodes=[];
 if(mob){const bw2=Math.max(4,cw*.56);Object.entries(col).forEach(([m,a])=>{let y=AX;["sig","cours","stop","perdu"].forEach(k=>{const v=a.filter(d=>(d.k==="clos"?"sig":d.k)===k).reduce((t,d)=>t+(d.m||0),0);if(!v)return;const h=Math.max(1.5,AX-yv(v));y-=h;g+=`<rect x="${(x(m)-bw2/2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw2.toFixed(1)}" height="${h.toFixed(1)}" fill="${C[k]}" fill-opacity="${k==="sig"?.85:k==="cours"?.75:.55}" data-m="${m}"/>`})})}
 else Object.entries(col).forEach(([m,a])=>{let y=AX-2;a.forEach(d=>{y-=d.r;nodes.push({d,cx:x(m),cy:y});y-=d.r+2})});
 if(!mob)nodes.forEach((n,i)=>{const d=n.d,k=d.k==="clos"?"sig":d.k,c=C[k];const fill=k==="sig"?c:"#fff",dash=d.m?"":` stroke-dasharray="2 2"`;
  g+=`<circle cx="${n.cx.toFixed(1)}" cy="${n.cy.toFixed(1)}" r="${d.r.toFixed(1)}" fill="${fill}" fill-opacity="${k==="sig"?(d.k==="clos"?.55:.85):1}" stroke="${c}" stroke-width="${k==="sig"?0:1.4}"${dash} data-i="${i}" style="cursor:pointer"/>`});
 // lignes (3 mois glissants)
 const pIdx=m=>M.mois.indexOf(m),line=(arr,shift)=>past.map(m=>{const j=pIdx(m),mm=shift?addM(m,shift):m;return ms.includes(mm)&&j>=0?[x(mm),yv(arr[j])]:null}).filter(Boolean);
 const path=pts=>pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join("");
 const pe=line(M.rE),pg=line(M.rG),po=line(M.rG,ECHO).filter(p=>p[0]>xt);
 if(!mob)g+=`<path d="${path(pe)}" fill="none" stroke="${C.ink}" stroke-width="1.2" opacity=".75"/>`;
 g+=`<path d="${path(pg)}" fill="none" stroke="${C.sig}" stroke-width="2.2"/>`;
 if(po.length>1){g+=`<path d="${path(po)}L${po[po.length-1][0]} ${AX}L${po[0][0]} ${AX}Z" fill="${C.sig}" opacity=".07"/><path d="${path(po)}" fill="none" stroke="${C.sig}" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  const lp=po[po.length-1];g+=`<text x="${lp[0]-4}" y="${lp[1]-7}" font-size="10.5" text-anchor="end" fill="${C.sig}">${mob?"écho":"écho des signatures"}</text>`}
 // zones de survol par mois
 ms.forEach(m=>{g+=`<rect x="${x(m)-cw/2}" y="${TOP-8}" width="${cw}" height="${UP+DOWN+8}" fill="transparent" data-col="${m}"/>`});
 g+=`</svg>`;box.innerHTML=g;
 // ordre : zones derrière les bulles
 const svg=box.querySelector("svg");svg.querySelectorAll("[data-col]").forEach(r=>svg.insertBefore(r,svg.firstChild));
 const tip=el.querySelector(".pr-tip"),bx=el.querySelector("#pr-box");
 const show=(html,ev)=>{tip.innerHTML=html;tip.hidden=false;const R=bx.getBoundingClientRect();let l=ev.clientX-R.left+14,t=ev.clientY-R.top+14;if(l+250>R.width)l=ev.clientX-R.left-254;tip.style.left=Math.max(4,l)+"px";tip.style.top=t+"px"};
 svg.onmousemove=ev=>{const t=ev.target;
  if(t.dataset.i){const d=nodes[+t.dataset.i].d;show(`<b>${esc(d.c)}</b> ${esc(d.n)}<br>${d.m?keur(d.m):"honoraires à préciser"} · ${ETAT[d.k]}<br><span style="color:${C.mut}">entré ${fdate(d.e)}${d.s&&d.k!=="cours"&&d.k!=="perdu"?` · signé ${fdate(d.s)}`:""}${d.x?` · sorti ${fdate(d.x)}`:""}</span>`,ev);return}
  const m=t.dataset.col||t.dataset.m;if(m){if(m>M.cur){const j=pIdx(addM(m,-ECHO));show(`<b>${fmois(m)}</b><br>${j>=0?`écho des signatures : ${keur(M.rG[j])} / mois`:""}${M.PF[m]?`<br>${M.PF[m]} publication(s) prévue(s)`:""}`,ev);return}
   const a=(col[m]||[]);show(`<b>${fmois(m)}</b><br>${M.N[m]} entrée${M.N[m]>1?"s":""} · ${keur(M.E[m])}<br>signé (resté) ${keur(M.G[m])}${M.X[m]?` · sorti ${keur(M.X[m])}`:""}<br>com' : ${M.PB[m]||0} publiée${(M.PB[m]||0)>1?"s":""}${a.length?`<br><span style="color:${C.mut}">${a.slice(0,5).map(d=>esc(d.c)).join(" · ")}${a.length>5?" …":""}</span>`:""}`,ev);return}
  tip.hidden=true};
 svg.onpointerdown=svg.onmousemove;svg.onmouseleave=()=>{tip.hidden=true};

}

async function riposteIA(M,btn){const out=S.el.querySelector("[data-out]");btn.disabled=true;out.textContent="Claude réfléchit…";
 const att=M.attente.slice().sort((a,b)=>(b.m||0)-(a.m||0)).slice(0,10).map(d=>`${d.c} ${d.n} (${d.m?keur(d.m):"?"}, ${d.ms||"en cours"})`).join("; ");
 const p=`Tu es le Claude de Studio BEGA (Benjamin Gaspard, architecte de lieux, Hotton). Français de Belgique, tutoiement, ton direct, mots clés, pas de bullshit commercial.
Lecture de la prospection au ${fdate(M.auj)} : 3 derniers mois = ${M.n3} entrées (${keur(M.e3)}), ${keur(M.g3)} signés ; moyenne normale sur 3 mois = ${Math.round(M.nRef)} entrées (${keur(M.eRef)}), ${keur(M.gRef)} signés. Transformation 12 mois ${Math.round(M.tx*100)} %. Com' publiée en 3 mois : ${M.pub3}. Hiver (oct.→janv.) historiquement creux.
Dossiers en cours non signés : ${att}.
Propose une riposte en 5 lignes max : 2 gestes de conversion (quels dossiers, quoi faire cette semaine) et 3 idées de com' concrètes à publier d'ici fin janvier, ancrées dans de vrais lieux BEGA. Pas d'intro, pas de conclusion.`;
 try{out.textContent=await B.ia(p)}catch(_){out.textContent="Claude n'a pas répondu, réessaie."}btn.disabled=false}

let rz;const RO=window.ResizeObserver?new ResizeObserver(en=>{const w=Math.round(en[0].contentRect.width);if(!w||Math.abs((S.lastW||0)-w)<=4)return;clearTimeout(rz);rz=setTimeout(()=>{S.lastW=w;chart()},S.lastW?120:0)}):null;
B.page(PID,{charger:async(el)=>{css();S.el=el;
 if(!S.D)el.innerHTML=`<div class="ph"><div><h1>Opportunités</h1></div></div><div class="card sk" style="height:420px"></div>`;
 S.D=await lireTout();draw();
 const w=el.querySelector("#pr-svg");S.lastW=w?w.clientWidth:0;if(RO&&w){RO.disconnect();RO.observe(w)}
}});
})();
