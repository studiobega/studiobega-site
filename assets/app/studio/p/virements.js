/* BEGA · Virements (31 déc. 2026 ; refaite le même jour en liste de choses à faire : À payer, À venir, Payé, sans navigation par mois) — Finances › Virements, factures des fournisseurs comprises : ce qu'il y a à virer, à qui, avec quelle communication, et ce qui est vraiment sorti du compte.
   Aucune donnée ici (dépôt public) : tout vient de la table Airtable « Virements » (tblpEvp9ICCykO0j5), une ligne = un virement.
   Payé ou pas : à l'ouverture de la page, le scénario Make « App studio · virements vus en banque » lit les sorties BNP dans Billit (clé de l'app vérifiée).
   Un mouvement qui correspond écrit « Payé le » et « Preuve banque » dans la ligne. Aucun passage périodique. L'app ne fait jamais de virement : elle les prépare. */
(()=>{const B=window.BEGA,PID="virements",T="tblpEvp9ICCykO0j5";
const HOOK="https://hook.eu1.make.com/m2r7s0g4kavklipfvr1p17i8e9ixvr6b";
const F={nom:"fldBxpNZbnjXEqktx",mois:"fldzbelUutRuBGsH1",gr:"fldVg1wsQDIHEK7tO",type:"fldERpuBYblIwktgs",mt:"fldVxbn4qR3pk5B5r",est:"fldsD01VoIPGEKPcR",ben:"fldwmWfKs0ar4v2dJ",iban:"fldbSFusY2ONoah2f",com:"fldHGUZPnzg972v6m",ech:"fldNZ4ZLs4WF2lE8M",doc:"fldTrznsdKKDape5f",paye:"fldMYI6WSWsE86Gi9",preuve:"fldBzbPcuBUaVh8EG",cr:"fldt4T5wdn0kgldBG",note:"fldxDVgUIe20uHqgJ"};
const BIC={"BE90":"GKCCBEBB","BE20":"GEBABEBB","BE50":"KREDBEBB"}; // facultatif dans un QR de paiement européen
const MANUEL="à la main";
// une couleur par famille : fond doux de la palette paysage + ton plein pour les traits et les pastilles
const FAM={"Fournisseurs":["#DCE5D7","#6F8577"],"Héloïse":["#DCE5F0","#5E7F9A"],"Benjamin":["#F4DFD1","#C9784A"],"Loyer":["#E9E4D6","#857850"],"État":["#E8DDEF","#8E6FA6"]};
const fam=g=>FAM[g]||["#ECECE7","#8A8C84"];
const S={el:null,L:[],banque:"…",ouverts:new Set(),tout:false,suite:false},esc=s=>B.esc(s);
const euro=n=>{const [a,b]=Math.abs(n).toFixed(2).split(".");return(n<0?"−":"")+a.replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f")+","+b+"\u00a0€"};
const rond=n=>euro(Math.round(n)).replace(",00","");
const jour=s=>{if(!s)return"";const [,m,d]=s.split("-").map(Number);return d+" "+B.Ms[m-1]};
const moisNom=k=>{const [y,m]=k.split("-").map(Number);return B.M[m-1]+" "+y};
const serre=s=>String(s||"").replace(/\s/g,"").toUpperCase();
const ogm=s=>{const m=String(s||"").match(/\+{3}(\d{3})\/(\d{4})\/(\d{5})\+{3}/);return m?m[1]+m[2]+m[3]:""};
const plat=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const MOIS=["janvier","fevrier","mars","avril","mai","juin","juillet","aout","septembre","octobre","novembre","decembre"];
const lire1=r=>{const f=r.fields,g=f[F.gr];return{id:r.id,nom:String(f[F.nom]||""),mois:String(f[F.mois]||""),gr:g&&g.name||g||"",type:String(f[F.type]||""),mt:+f[F.mt]||0,est:f[F.est]===true,ben:String(f[F.ben]||""),iban:String(f[F.iban]||""),com:String(f[F.com]||""),ech:String(f[F.ech]||"").slice(0,10),doc:f[F.doc]===true,paye:String(f[F.paye]||"").slice(0,10),preuve:String(f[F.preuve]||""),cr:f[F.cr]||0,note:String(f[F.note]||"")}};
const credit=x=>x.mt<0;

/* ---------- banque ---------- */
async function mouvements(){let k="";try{k=localStorage.getItem("bega_studio_k")||""}catch(_){}
 const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
 try{const r=await fetch(HOOK,{method:"POST",body:new URLSearchParams({k}),signal:c.signal});if(!r.ok)throw"banque";
  const L=(await r.text()).split("\n").map(l=>l.split("|")).filter(p=>p.length>=5&&/^\d+$/.test(p[0])).map(p=>{let n=p[4];try{n=decodeURIComponent(p[4])}catch(_){}return{id:p[0],d:p[1],mt:+p[2],iban:serre(p[3]),note:n}});
  if(!L.length)throw"vide";return L}finally{clearTimeout(t)}}
// un mouvement correspond si le compte est le même et que la communication structurée est la même (ou, sans elle, montant et mois)
function trouver(x,M,pris){const o=ogm(x.com),debut=x.mois+"-01",mi=+x.mois.slice(5)-1;
 return M.filter(m=>!pris.has(m.id)&&m.iban===serre(x.iban)&&m.d>=debut).sort((a,b)=>a.d.localeCompare(b.d)).find(m=>{
  const om=ogm(m.note),pareil=Math.abs(m.mt-x.mt)<.005;
  if(o)return om===o&&(pareil||x.est);
  if(om||!pareil)return false;
  const cite=MOIS.findIndex(n=>new RegExp("\\b"+n+"\\b").test(plat(m.note)));return cite<0||cite===mi})}
async function rapprocher(){let M;try{M=await mouvements()}catch(e){console.error(e);S.banque="Compte BNP pas lu à l'instant";draw();return}
 const pris=new Set(S.L.map(x=>x.preuve).filter(p=>/^\d+$/.test(p)));let n=0,rate=0;
 for(const x of S.L.filter(x=>!/^\d+$/.test(x.preuve)&&x.mt>0&&x.iban).sort((a,b)=>a.mois.localeCompare(b.mois))){
  const m=trouver(x,M,pris);if(!m)continue;pris.add(m.id);
  const f={[F.paye]:m.d,[F.preuve]:m.id};if(x.est){f[F.mt]=m.mt;f[F.est]=false}
  try{await B.ecrire(T,x.id,f,{label:"« "+x.nom+" » vu en banque",silence:1,prev:{[F.paye]:x.paye||null,[F.preuve]:x.preuve||null,[F.mt]:x.mt,[F.est]:x.est}});x.paye=m.d;x.preuve=m.id;if(x.est){x.mt=m.mt;x.est=false}n++}catch(e){console.error(e);rate++}}
 const h=new Date();S.banque="Compte BNP lu à "+String(h.getHours()).padStart(2,"0")+":"+String(h.getMinutes()).padStart(2,"0")+", dernier virement vu le "+jour(M.map(m=>m.d).sort().pop());
 if(rate)B.toast("Paiement vu en banque, mais pas enregistré");else if(n)B.toast(n>1?n+" virements vus en banque":"1 virement vu en banque");draw()}

/* ---------- feuille « virer » ---------- */
let qrP=null;const qrLib=()=>window.qrcode?Promise.resolve():qrP||(qrP=new Promise((ok,ko)=>{const s=document.createElement("script");s.src="p/qrcode.js?v=2.0.4";s.onload=ok;s.onerror=()=>{qrP=null;ko()};document.head.appendChild(s)}));
const epc=x=>{const o=ogm(x.com),i=serre(x.iban);return["BCD","002","1","SCT",BIC[i.slice(0,4)]||"",plat(x.ben).replace(/[^a-z0-9 -]/g,"").toUpperCase().slice(0,70),i,"EUR"+x.mt.toFixed(2),"",o?o.slice(0,3)+"/"+o.slice(3,7)+"/"+o.slice(7):"",o?"":plat(x.com).slice(0,140)].join("\n")};
async function copier(v,b){let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch(_){const t=document.createElement("textarea");t.value=v;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{ok=document.execCommand("copy")}catch(_){}t.remove()}
 if(!ok){B.toast("Pas pu copier");return}const a=b.textContent;b.textContent="Copié";setTimeout(()=>b.textContent=a,1400)}
// au téléphone, pas de QR à scanner soi-même : un seul bouton copie les données l'une après l'autre (BNP n'offre pas de lien de virement prérempli)
const tel=()=>matchMedia("(pointer:coarse) and (max-width:600px)").matches;
const pas=x=>[["le compte",serre(x.iban)],["le montant",x.mt.toFixed(2).replace(".",",")],["la communication",x.com]].filter(p=>p[1]);
function guide(s,x){const g=s.querySelector("#vi-gd");if(!g)return;const P=pas(x);let i=0;const ok=s.querySelector(".vi-ok");ok.classList.remove("y");
 const des=()=>{if(i>=P.length){g.innerHTML='<div class="meta" style="text-align:center">Tout est copié. Signe dans ta banque, puis confirme ici.</div>';ok.classList.add("y");return}
  g.innerHTML=`<button type="button" class="btn y vi-bk">${i+1}. Copier ${P[i][0]}</button><div class="meta" style="text-align:center">${i?P[i-1][0][0].toUpperCase()+P[i-1][0].slice(1)+" est copié"+(P[i-1][0]==="la communication"?"e":"")+" : colle-le dans ta banque, puis reviens.":P.length+" copies à coller dans l'app de ta banque."}</div>`;
  g.firstChild.onclick=async()=>{try{await navigator.clipboard.writeText(P[i][1]);i++;des()}catch(_){B.toast("Pas pu copier")}}};des()}
function ouvrir(x){const chp=(l,v,c)=>v?`<div class="vi-f"><span>${l}</span><b>${esc(v)}</b>${tel()&&!x.est&&!x.paye?"":`<button type="button" class="vi-cp" data-c="${esc(c||v)}">Copier</button>`}</div>`:"";
 const s=B.sheet(`<div class="vi-hd">${mono(x)}<div><h2>${esc(x.nom)}</h2><div class="meta">${x.paye?"Payé le "+jour(x.paye):x.est?"À venir":x.ech?"À payer avant le "+jour(x.ech):"À payer"}</div></div></div>
 ${x.est?'<div class="vi-w">Rien à faire : on attend le document officiel.</div>':""}
 ${chp("Montant",euro(x.mt),x.mt.toFixed(2).replace(".",","))}${chp("Bénéficiaire",x.ben)}${chp("Compte",x.iban,serre(x.iban))}${chp("Communication",x.com)}
 ${x.iban&&!x.est&&!x.paye?tel()?'<div class="vi-gd" id="vi-gd"></div>':'<div class="vi-q" id="vi-q"></div><div class="meta" style="text-align:center">Depuis l\'ordinateur ou l\'iPad : scanne ce code avec l\'app de ta banque.</div>':""}
 ${x.note?`<details class="vi-n"><summary>Note</summary>${esc(x.note)}</details>`:""}
 <button type="button" class="btn y vi-ok">${x.paye?(x.preuve===MANUEL?"Remettre à payer":""):x.est?"":"C'est viré"}</button>`);
 s.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>copier(b.dataset.c,b));
 const q=s.querySelector("#vi-q");if(q)qrLib().then(()=>{const c=window.qrcode(0,"M");c.addData(epc(x),"Byte");c.make();q.innerHTML=c.createSvgTag({cellSize:4,margin:8,scalable:true})}).catch(()=>q.remove());
 const ok=s.querySelector(".vi-ok");if(!ok.textContent){ok.remove();return}
 guide(s,x);
 ok.onclick=async()=>{ok.disabled=true;const v=x.paye?"":B.iso(new Date());
  try{await B.ecrire(T,x.id,{[F.paye]:v||null,[F.preuve]:v?MANUEL:null},{label:v?"« "+x.nom+" » viré":"« "+x.nom+" » à payer",prev:{[F.paye]:x.paye||null,[F.preuve]:x.preuve||null}});x.paye=v;x.preuve=v?MANUEL:"";B.closeSheet();draw();const n=S.suite&&v?aVirer()[0]:null;if(n)setTimeout(()=>ouvrir(n),380);else S.suite=false}catch(e){console.error(e);ok.disabled=false;B.toast("Pas enregistré, réessaie")}}}

/* ---------- dessin ---------- */
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-virements{max-width:680px}
#p-virements section{margin:0 0 30px}
#p-virements .vi-s{display:flex;align-items:baseline;gap:8px;margin:0 0 8px;padding:0 4px}#p-virements .vi-s h2{font-size:17px;font-weight:600;letter-spacing:-.01em;margin:0}#p-virements .vi-s span{font-size:13.5px;color:var(--mut)}#p-virements .vi-s button{margin-left:auto}
#p-virements .vi-lk{border:0;background:none;font:inherit;font-size:14px;font-weight:500;color:var(--mut);padding:0 4px;min-height:44px;cursor:pointer}#p-virements .vi-s .vi-lk{min-height:0;padding:10px 4px;margin-block:-10px}#p-virements .vi-lk:hover{color:var(--ink)}
#p-virements .vi-c{background:#fff;border-radius:16px;box-shadow:0 1px 2px rgba(20,22,18,.05);overflow:hidden}#p-virements .vi-c.do{background:#FBF1C7;box-shadow:none}#p-virements .vi-c.att{background:none;box-shadow:inset 0 0 0 1px var(--line)}
#p-virements .vi-r{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;border:0;background:none;font:inherit;color:inherit;text-align:left;padding:9px 14px;min-height:54px;cursor:pointer;position:relative}#p-virements .vi-r:hover{background:rgba(21,22,19,.03)}#p-virements div.vi-r{cursor:default}#p-virements div.vi-r:hover{background:none}
#p-virements .vi-r+.vi-r::before,#p-virements .vi-k+.vi-k::before{content:"";position:absolute;top:0;left:46px;right:14px;height:1px;background:var(--line)}
#p-virements .vi-r b{display:block;font-size:15px;font-weight:500;line-height:1.3}#p-virements .vi-r small{display:block;font-size:13px;color:var(--mut);line-height:1.35}#p-virements .vi-r small.late{color:var(--red);font-weight:600}
#p-virements .vi-r .x{font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}#p-virements .do .vi-r{min-height:62px}#p-virements .do .vi-r b,#p-virements .do .vi-r .x{font-weight:600}
#p-virements .do .x{display:flex;align-items:center;gap:12px}#p-virements .vi-p{background:var(--y);border-radius:999px;padding:7px 15px;font-size:14px;font-weight:600}
#p-virements .att .vi-r b,#p-virements .att .vi-r .x{color:var(--mut);font-weight:400}
#p-virements .vi-i{width:20px;height:20px;display:block}
#p-virements .vi-k{position:relative}#p-virements .vi-k>.vi-r .x{display:flex;align-items:center;gap:10px}#p-virements .vi-k>.vi-r .x svg{width:12px;height:12px;color:var(--faint);transition:transform .25s var(--ease)}#p-virements .vi-k>.vi-r[aria-expanded=true] .x svg{transform:rotate(180deg)}
#p-virements .vi-k .vi-in{padding:0 0 6px}#p-virements .vi-in .vi-r{min-height:46px;padding-block:6px}#p-virements .vi-in .vi-r b{font-size:14px}#p-virements .vi-in .vi-r .x{font-size:14px}#p-virements .vi-in .vi-d{font-size:12px;color:var(--mut);line-height:1.15;text-align:center}
#p-virements .vi-b{font-size:12.5px;color:var(--mut);padding:0 4px;margin:0}
@media(max-width:420px){#p-virements .do .x{gap:9px}#p-virements .vi-p{padding:7px 12px}}
@media(prefers-reduced-motion:reduce){#p-virements *{transition:none!important}}
.vi-gd{margin:18px 0 12px}.vi-gd .meta{margin-top:8px}.vi-bk{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;font-weight:600;text-decoration:none}
.vi-mo{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:13px;font-weight:700;letter-spacing:-.01em;flex:none}
#sheet .vi-w{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;margin-top:12px}
#sheet .vi-q{width:150px;margin:12px auto 4px;background:#fff}#sheet .vi-q svg{display:block;width:100%;height:auto}
#sheet .vi-ok{width:100%;justify-content:center;min-height:48px!important;margin-top:16px}
#sheet .vi-hd{display:flex;align-items:center;gap:12px;margin:0 44px 10px 0}#sheet .vi-hd h2{font-size:18px;font-weight:600;line-height:1.25;margin:0}#sheet .vi-hd .meta{font-size:13.5px;margin:1px 0 0}#sheet .vi-hd .vi-mo{width:36px;height:36px;font-size:12px}
#sheet .vi-f{display:grid;grid-template-columns:104px minmax(0,1fr) auto;gap:8px;align-items:center;min-height:44px;border-top:1px solid var(--line);font-size:14.5px}#sheet .vi-f span{color:var(--mut);font-size:13.5px}#sheet .vi-f b{font-weight:500;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}#sheet .vi-cp{border:0;background:none;font:inherit;font-size:14px;font-weight:600;min-height:44px;padding:0 0 0 10px;cursor:pointer;color:var(--ink)}
#sheet .vi-n{margin-top:10px;font-size:14px;color:var(--mut)}#sheet .vi-n summary{cursor:pointer;min-height:32px;display:flex;align-items:center}
`;document.head.appendChild(s)}
const sigle=x=>{const b=plat(x.gr==="Fournisseurs"?x.nom.split(",")[0]:x.ben);if(/ucm|secretariat social/.test(b))return"UCM";if(/tva|finances|precompte/.test(b))return"SPF";const w=b.replace(/[^a-z0-9 ]/g," ").split(" ").filter(m=>m&&!/^(sa|srl|sprl|nv|de|des|du|la|le|et|bureau)$/.test(m));return((w[0]||"?")[0]+((w[1]||"")[0]||"")).toUpperCase()};
const mono=x=>`<i class="vi-mo" style="background:${fam(x.gr)[1]};font-style:normal" aria-hidden="true">${esc(sigle(x))}</i>`;
const J0=()=>B.iso(new Date()),ecart=d=>Math.round((Date.parse(d)-Date.parse(J0()))/864e5);
const dus=()=>S.L.filter(x=>!x.paye&&!credit(x)).sort((a,b)=>(a.ech||"9").localeCompare(b.ech||"9"));
const aVirer=()=>dus().filter(x=>x.doc&&!x.est&&x.ech);
const som=L=>L.reduce((a,x)=>a+x.mt,0);
// trois états, trois signes : rond jaune = à payer, pointillé = on attend, coche = payé
const SIG={do:'<svg class="vi-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#fff" stroke="#C99E00" stroke-width="2"/></svg>',att:'<svg class="vi-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="#A3A59E" stroke-width="1.5" stroke-dasharray="2.6 2.74"/></svg>',ok:'<svg class="vi-i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#6F8577"/><path d="M6 10.3l2.7 2.7L14 7.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const CHV='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const maj=t=>t.replace(/^./,c=>c.toUpperCase());
const aFaire=x=>`<button type="button" class="vi-r" data-id="${x.id}">${SIG.do}<span><b>${esc(x.nom)}</b><small class="${ecart(x.ech)<0?"late":""}">${ecart(x.ech)<0?"En retard depuis le "+jour(x.ech):ecart(x.ech)===0?"Pour aujourd'hui":ecart(x.ech)===1?"Pour demain":"Avant le "+jour(x.ech)}</small></span><span class="x">${euro(x.mt)}<i class="vi-p" style="font-style:normal">Payer</i></span></button>`;
const attend=x=>`<button type="button" class="vi-r" data-id="${x.id}">${SIG.att}<span><b>${esc(x.nom)}</b><small>${x.ech&&ecart(x.ech)>0?"Vers le "+jour(x.ech):"Document attendu"}</small></span><span class="x">${x.est?"± "+rond(x.mt):euro(x.mt)}</span></button>`;
const regle=x=>{const d=x.paye?+x.paye.slice(8):"",t=`<span class="vi-d">${d||"–"}</span><span><b>${esc(x.nom)}</b></span><span class="x">${euro(x.mt)}</span>`;return credit(x)?`<div class="vi-r">${t}</div>`:`<button type="button" class="vi-r" data-id="${x.id}" aria-label="${esc(x.nom)}, payé le ${jour(x.paye)}">${t}</button>`};
function draw(){const el=S.el;if(!el)return;const V=aVirer(),A=dus().filter(x=>!V.includes(x)),P={};
 S.L.filter(x=>x.paye||credit(x)).forEach(x=>{const k=x.paye?x.paye.slice(0,7):x.mois;(P[k]=P[k]||[]).push(x)});
 const K=Object.keys(P).sort().reverse(),nA=S.tout||A.length<=4?A.length:3;
 el.innerHTML=`<div class="ph"><h1>Virements</h1></div>
 <section><div class="vi-s"><h2>À payer</h2>${V.length>1?`<span>${V.length} · ${euro(som(V))}</span><button type="button" class="vi-lk vi-go">Tout payer à la suite</button>`:""}</div>
 <div class="vi-c ${V.length?"do":""}">${V.length?V.map(aFaire).join(""):`<div class="vi-r">${SIG.ok}<span><b>Rien à payer, tout est réglé</b></span></div>`}</div></section>
 ${A.length?`<section><div class="vi-s"><h2>À venir</h2><span>rien à faire maintenant</span></div><div class="vi-c att">${A.slice(0,nA).map(attend).join("")}</div>${nA<A.length?`<button type="button" class="vi-lk vi-pl">Voir les ${A.length-nA} autres</button>`:""}</section>`:""}
 ${K.length?`<section><div class="vi-s"><h2>Payé</h2></div><div class="vi-c">${K.map(k=>{const L=P[k].sort((a,b)=>(b.paye||"").localeCompare(a.paye||"")),n=L.filter(x=>!credit(x)),o=S.ouverts.has(k);return`<div class="vi-k"><button type="button" class="vi-r" data-k="${k}" aria-expanded="${o}">${SIG.ok}<span><b>${esc(maj(moisNom(k)))}</b><small>${n.length} virement${n.length>1?"s":""}</small></span><span class="x">${rond(som(n))}${CHV}</span></button>${o?`<div class="vi-in">${L.map(regle).join("")}</div>`:""}</div>`}).join("")}</div></section>`:""}
 <p class="vi-b">${esc(S.banque)}</p>`;
 el.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{S.suite=false;const x=S.L.find(y=>y.id===b.dataset.id);if(x)ouvrir(x)});
 el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;S.ouverts.has(k)?S.ouverts.delete(k):S.ouverts.add(k);draw();el.querySelector(`[data-k="${k}"]`).focus({preventScroll:true})});
 const pl=el.querySelector(".vi-pl");if(pl)pl.onclick=()=>{S.tout=true;draw()};
 const go=el.querySelector(".vi-go");if(go)go.onclick=()=>{S.suite=true;ouvrir(V[0])}}
B.page(PID,{charger:async el=>{S.el=el;css();S.L=(await B.lire(T,{},{frais:1})).map(lire1).filter(x=>/^\d{4}-\d{2}$/.test(x.mois));
 S.banque="Lecture du compte BNP…";draw();rapprocher()}});
})();
