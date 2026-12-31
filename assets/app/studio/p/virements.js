/* BEGA · Virements (31 déc. 2026, redessinée le même jour) — Finances › Virements, factures des fournisseurs comprises : ce qu'il y a à virer, à qui, avec quelle communication, et ce qui est vraiment sorti du compte.
   Aucune donnée ici (dépôt public) : tout vient de la table Airtable « Virements » (tblpEvp9ICCykO0j5), une ligne = un virement.
   Payé ou pas : à l'ouverture de la page, le scénario Make « App studio · virements vus en banque » lit les sorties BNP dans Billit (clé de l'app vérifiée).
   Un mouvement qui correspond écrit « Payé le » et « Preuve banque » dans la ligne. Aucun passage périodique. L'app ne fait jamais de virement : elle les prépare. */
(()=>{const B=window.BEGA,PID="virements",T="tblpEvp9ICCykO0j5";
const HOOK="https://hook.eu1.make.com/m2r7s0g4kavklipfvr1p17i8e9ixvr6b";
const F={nom:"fldBxpNZbnjXEqktx",mois:"fldzbelUutRuBGsH1",gr:"fldVg1wsQDIHEK7tO",type:"fldERpuBYblIwktgs",mt:"fldVxbn4qR3pk5B5r",est:"fldsD01VoIPGEKPcR",ben:"fldwmWfKs0ar4v2dJ",iban:"fldbSFusY2ONoah2f",com:"fldHGUZPnzg972v6m",ech:"fldNZ4ZLs4WF2lE8M",doc:"fldTrznsdKKDape5f",paye:"fldMYI6WSWsE86Gi9",preuve:"fldBzbPcuBUaVh8EG",cr:"fldt4T5wdn0kgldBG",note:"fldxDVgUIe20uHqgJ"};
const BIC={"BE90":"GKCCBEBB","BE20":"GEBABEBB","BE50":"KREDBEBB"}; // facultatif dans un QR de paiement européen
const MANUEL="à la main",ORD=["Fournisseurs","Héloïse","Benjamin","Loyer","État"];
// une couleur par famille : fond doux de la palette paysage + ton plein pour les traits et les pastilles
const FAM={"Fournisseurs":["#DCE5D7","#6F8577"],"Héloïse":["#DCE5F0","#5E7F9A"],"Benjamin":["#F4DFD1","#C9784A"],"Loyer":["#E9E4D6","#857850"],"État":["#E8DDEF","#8E6FA6"]};
const fam=g=>FAM[g]||["#ECECE7","#8A8C84"];
const S={el:null,L:[],mois:null,banque:"…",filtre:"",suite:false},esc=s=>B.esc(s);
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
function ouvrir(x){const chp=(l,v,c)=>v?`<div class="vi-f"><span>${l}</span><b>${esc(v)}</b><button type="button" class="btn" data-c="${esc(c||v)}">Copier</button></div>`:"";
 const s=B.sheet(`<div class="vi-hd" style="background:${fam(x.gr)[0]}">${mono(x)}<div><h2>${esc(x.nom)}</h2><div class="meta">${esc(x.gr)} · ${esc(moisNom(x.mois))}${x.ech?" · avant le "+jour(x.ech):""}</div></div></div>
 ${x.est?'<div class="vi-w">Montant estimé : attends le document officiel avant de virer.</div>':""}${x.note?`<div class="vi-w">${esc(x.note)}</div>`:""}
 ${chp("Montant",euro(x.mt),x.mt.toFixed(2).replace(".",","))}${chp("Bénéficiaire",x.ben)}${chp("Compte",x.iban,serre(x.iban))}${chp("Communication",x.com)}
 ${x.iban&&!x.est&&!x.paye?tel()?'<div class="vi-gd" id="vi-gd"></div>':'<div class="vi-q" id="vi-q"></div><div class="meta" style="text-align:center">Depuis l\'ordinateur ou l\'iPad : scanne ce code avec l\'app de ta banque.</div>':""}
 <button type="button" class="btn y vi-ok">${x.paye?(x.preuve===MANUEL?"Remettre à payer":""):"C'est viré"}</button>`);
 s.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>copier(b.dataset.c,b));
 const q=s.querySelector("#vi-q");if(q)qrLib().then(()=>{const c=window.qrcode(0,"M");c.addData(epc(x),"Byte");c.make();q.innerHTML=c.createSvgTag({cellSize:4,margin:8,scalable:true})}).catch(()=>q.remove());
 const ok=s.querySelector(".vi-ok");if(!ok.textContent){ok.remove();return}
 guide(s,x);
 ok.onclick=async()=>{ok.disabled=true;const v=x.paye?"":B.iso(new Date());
  try{await B.ecrire(T,x.id,{[F.paye]:v||null,[F.preuve]:v?MANUEL:null},{label:v?"« "+x.nom+" » viré":"« "+x.nom+" » à payer",prev:{[F.paye]:x.paye||null,[F.preuve]:x.preuve||null}});x.paye=v;x.preuve=v?MANUEL:"";B.closeSheet();draw();const n=S.suite&&v?aVirer()[0]:null;if(n)setTimeout(()=>ouvrir(n),380);else S.suite=false}catch(e){console.error(e);ok.disabled=false;B.toast("Pas enregistré, réessaie")}}}

/* ---------- dessin ---------- */
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-virements .vi-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:14px;margin:0 0 30px}
#p-virements .vi-hero{border-radius:20px;padding:24px 26px;background:#F0C81F;display:flex;flex-direction:column;justify-content:space-between;gap:22px;min-height:196px}
#p-virements .vi-hero.ok{background:#DCE5D7}
#p-virements .vi-hero p{margin:0;font-size:15px;font-weight:600}
#p-virements .vi-hero strong{display:block;font-size:clamp(36px,4vw,50px);font-weight:700;letter-spacing:-.035em;line-height:1.02;font-variant-numeric:tabular-nums;white-space:nowrap;margin-top:4px}
#p-virements .vi-go{align-self:flex-start;border:0;border-radius:999px;background:#fff;color:var(--ink);font-weight:600;font-size:16px;padding:0 24px;min-height:48px;cursor:pointer;transition:transform .2s var(--ease)}#p-virements .vi-go:hover{transform:translateY(-2px)}
#p-virements .vi-an{border-radius:20px;background:#fff;box-shadow:var(--sh);padding:18px 20px;display:flex;align-items:center;gap:20px}
#p-virements .vi-an svg{width:136px;height:136px;flex:none}#p-virements .vi-an circle{transition:stroke-opacity .5s}
#p-virements .vi-an b{display:block;font-size:19px;font-weight:700;line-height:1.2}#p-virements .vi-an span{font-size:14px;color:var(--mut)}
#p-virements h2.vi-h{font-size:20px;font-weight:700;letter-spacing:-.02em;margin:0 0 12px}
#p-virements .vi-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:12px;margin:0 0 32px}
#p-virements .vi-t{border:0;border-radius:20px;padding:16px;text-align:left;font:inherit;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:14px;min-height:172px;transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
#p-virements .vi-t:hover{transform:translateY(-3px);box-shadow:var(--sh2)}
#p-virements .vi-t .h{display:flex;justify-content:space-between;align-items:center;gap:8px}
#p-virements .vi-t .q{font-size:13px;font-weight:600;background:rgba(255,255,255,.72);border-radius:999px;padding:4px 11px;white-space:nowrap}#p-virements .vi-t .q.late{background:#fff;color:var(--red)}
#p-virements .vi-t .n{font-size:15px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#p-virements .vi-t .m{margin-top:auto;font-size:27px;font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-virements .vi-rail{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 4px 12px;margin:0 -4px 24px;scrollbar-width:none}#p-virements .vi-rail::-webkit-scrollbar{display:none}
#p-virements .vi-rail .vi-t{flex:0 0 204px;min-height:138px;scroll-snap-align:start;gap:10px;padding:14px;opacity:.86}#p-virements .vi-rail .q{background:none;padding:0!important;color:var(--f);filter:brightness(.72)}
#p-virements .vi-rail .m{font-size:20px}#p-virements .vi-rail .m small{font-size:12.5px;font-weight:500;color:var(--mut);letter-spacing:0;margin-left:5px}
.vi-gd{margin:18px 0 12px}.vi-gd .meta{margin-top:8px}.vi-bk{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;font-weight:600;text-decoration:none}
.vi-mo{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:13px;font-weight:700;letter-spacing:-.01em;flex:none}
#p-virements .vi-m{display:flex;align-items:center;gap:2px;margin:0 0 12px}#p-virements .vi-m b{font-size:20px;letter-spacing:-.02em;min-width:168px;text-align:center}#p-virements .vi-m b:first-letter{text-transform:uppercase}
#p-virements .vi-m button{width:44px;height:44px;border:0;background:none;font-size:24px;border-radius:50%;cursor:pointer;color:var(--ink)}#p-virements .vi-m button:hover{background:var(--soft)}#p-virements .vi-m button:disabled{opacity:.25}
#p-virements .vi-ch{display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:none}#p-virements .vi-ch::-webkit-scrollbar{display:none}
#p-virements .vi-ch button{flex:none;border:2px solid transparent;border-radius:999px;min-height:44px;padding:0 15px;font:inherit;font-size:14px;font-weight:600;white-space:nowrap;cursor:pointer;color:var(--ink)}#p-virements .vi-ch button em{font-style:normal;font-weight:500;margin-left:7px;font-variant-numeric:tabular-nums}
#p-virements .vi-ch button[aria-pressed=true]{border-color:var(--f)}
#p-virements .vi-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:10px;margin:0 0 18px}
#p-virements .vi-r{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;text-align:left;font:inherit;color:inherit;background:#fff;border:0;border-radius:16px;padding:12px 14px;min-height:66px;cursor:pointer;box-shadow:0 1px 2px rgba(20,22,18,.05)}#p-virements .vi-r:hover{box-shadow:var(--sh)}
#p-virements .vi-r b{display:block;font-size:15px;font-weight:600;line-height:1.3}#p-virements .vi-r small{display:block;font-size:13px;color:var(--mut);line-height:1.35;margin-top:1px}#p-virements .vi-r small.p{color:#4D6553;font-weight:600}#p-virements .vi-r small.late{color:var(--red);font-weight:600}
#p-virements .vi-r .x{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-virements .vi-b{font-size:13px;color:var(--mut);margin:0 0 100px}
#sheet .vi-hd{display:flex;gap:14px;align-items:center;border-radius:16px;padding:16px;margin:0 44px 6px 0}#sheet .vi-hd h2{margin:0!important}
#sheet .vi-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}#sheet .vi-f span{font-size:12.5px;color:var(--mut)}#sheet .vi-f b{grid-row:2;font-size:17px;font-weight:600;overflow-wrap:anywhere}#sheet .vi-f .btn{grid-row:1/3;grid-column:2;min-height:44px;min-width:86px;justify-content:center}
#sheet .vi-w{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;margin-top:12px}
#sheet .vi-q{width:190px;margin:16px auto 6px;background:#fff}#sheet .vi-q svg{display:block;width:100%;height:auto}
#sheet .vi-ok{width:100%;justify-content:center;min-height:48px!important;margin-top:16px}
@media(max-width:820px){#p-virements .vi-hero{min-height:170px;padding:20px}#p-virements .vi-an svg{width:104px;height:104px}}
@media(max-width:560px){#p-virements .vi-g{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#p-virements .vi-g .vi-t{padding:13px;min-height:160px;gap:10px}#p-virements .vi-g .m{font-size:21px}#p-virements .vi-t .q{padding:4px 9px;font-size:12.5px}}
@media(prefers-reduced-motion:reduce){#p-virements *{transition:none!important}}
`;document.head.appendChild(s)}
const sigle=x=>{const b=plat(x.gr==="Fournisseurs"?x.nom.split(",")[0]:x.ben);if(/ucm|secretariat social/.test(b))return"UCM";if(/tva|finances|precompte/.test(b))return"SPF";const w=b.replace(/[^a-z0-9 ]/g," ").split(" ").filter(m=>m&&!/^(sa|srl|sprl|nv|de|des|du|la|le|et|bureau)$/.test(m));return((w[0]||"?")[0]+((w[1]||"")[0]||"")).toUpperCase()};
const mono=x=>`<i class="vi-mo" style="background:${fam(x.gr)[1]};font-style:normal" aria-hidden="true">${esc(sigle(x))}</i>`;
const J0=()=>B.iso(new Date()),ecart=d=>Math.round((Date.parse(d)-Date.parse(J0()))/864e5);
const quand=x=>{if(!x.ech)return"";const n=ecart(x.ech);return n<0?"En retard":n===0?"Aujourd'hui":n===1?"Demain":n<15?"Dans "+n+" jours":jour(x.ech)};
const dus=()=>S.L.filter(x=>!x.paye&&!credit(x)).sort((a,b)=>(a.ech||"9").localeCompare(b.ech||"9"));
const aVirer=()=>dus().filter(x=>x.doc&&!x.est&&x.ech);
const som=L=>L.reduce((a,x)=>a+x.mt,0);
const tuile=(x,petit)=>`<button type="button" class="vi-t" data-id="${x.id}" style="background:${fam(x.gr)[0]};--f:${fam(x.gr)[1]}"><span class="h">${petit?"":mono(x)}<span class="q${x.ech&&ecart(x.ech)<0?" late":""}">${esc(quand(x))}</span></span><span class="n">${esc(x.nom)}</span><span class="m">${euro(x.mt)}${petit&&x.est?"<small>estimé</small>":""}</span></button>`;
const ligne=x=>{const late=!x.paye&&!credit(x)&&x.ech&&ecart(x.ech)<0,e=credit(x)?"En ta faveur":x.paye?"Payé le "+jour(x.paye):x.doc&&!x.est?(late?"En retard":"À virer"):"Attendu"+(x.ech?" pour le "+jour(x.ech):"");
 return `<button type="button" class="vi-r" data-id="${x.id}">${mono(x)}<span><b>${esc(x.nom)}</b><small class="${x.paye?"p":late?"late":""}">${esc(e)}${x.cr?" · "+x.cr+" chèques-repas":""}</small></span><span class="x">${euro(x.mt)}${x.est?"<small>estimé</small>":""}</span></button>`};
// l'anneau : un segment par virement du mois, plein quand il est payé
function anneau(L){const n=L.length;if(!n)return"";const R=52,C=2*Math.PI*R,g=n>1?Math.min(6,C/n*.3):0,seg=C/n-g,ok=L.filter(x=>x.paye).length;
 return `<svg viewBox="0 0 128 128" role="img" aria-label="${ok} virements payés sur ${n}">${L.map((x,i)=>`<circle cx="64" cy="64" r="${R}" fill="none" stroke="${fam(x.gr)[1]}" stroke-opacity="${x.paye?1:.22}" stroke-width="14" stroke-dasharray="${seg.toFixed(2)} ${(C-seg).toFixed(2)}" stroke-dashoffset="${(-(i*(seg+g))).toFixed(2)}" transform="rotate(-90 64 64)"/>`).join("")}<text x="64" y="73" text-anchor="middle" font-size="27" font-weight="700" fill="#151613">${ok}/${n}</text></svg>`}
function draw(){const el=S.el;if(!el)return;const V=aVirer(),A=dus().filter(x=>V.indexOf(x)<0&&(!x.ech||ecart(x.ech)<=45)),K=[...new Set(S.L.map(x=>x.mois))].sort(),i=K.indexOf(S.mois);
 const mm=S.L.filter(x=>x.mois===S.mois).sort((a,b)=>ORD.indexOf(a.gr)-ORD.indexOf(b.gr)),C=mm.filter(x=>!credit(x)),G=ORD.filter(g=>mm.some(x=>x.gr===g));if(S.filtre&&G.indexOf(S.filtre)<0)S.filtre="";
 const reste=C.filter(x=>!x.paye).length,vus=mm.filter(x=>!S.filtre||x.gr===S.filtre);
 el.innerHTML=`<div class="ph"><h1>Virements</h1></div>
 <div class="vi-top">${V.length?`<div class="vi-hero"><p>${V.length>1?V.length+" virements à faire":"1 virement à faire"}<strong>${euro(som(V))}</strong></p><button type="button" class="vi-go">${V.length>1?"Les faire à la suite":"Le faire"}</button></div>`:`<div class="vi-hero ok"><p>Rien à virer<strong>Tout est réglé</strong></p>${A[0]?`<p>Prochain : ${esc(A[0].nom)}${A[0].ech?", "+jour(A[0].ech):""}</p>`:""}</div>`}
 <div class="vi-an">${anneau(C)}<div><b>${esc(moisNom(S.mois).replace(/^./,c=>c.toUpperCase()))}</b><span>${reste?reste+" encore à payer":"Tout est payé"}</span></div></div></div>
 ${V.length?`<h2 class="vi-h">À virer</h2><div class="vi-g">${V.map(x=>tuile(x)).join("")}</div>`:""}
 ${A.length?`<h2 class="vi-h">Bientôt</h2><div class="vi-rail">${A.map(x=>tuile(x,1)).join("")}</div>`:""}
 <div class="vi-m"><button type="button" data-m="-1" aria-label="Mois précédent"${i<=0?" disabled":""}>‹</button><b>${esc(moisNom(S.mois))}</b><button type="button" data-m="1" aria-label="Mois suivant"${i>=K.length-1?" disabled":""}>›</button></div>
 <div class="vi-ch">${G.map(g=>`<button type="button" data-g="${esc(g)}" aria-pressed="${S.filtre===g}" style="background:${fam(g)[0]};--f:${fam(g)[1]}">${esc(g)}<em>${rond(som(mm.filter(x=>x.gr===g&&!credit(x))))}</em></button>`).join("")}</div>
 <div class="vi-l">${vus.map(ligne).join("")||'<div class="empty">Aucun virement pour ce mois.</div>'}</div>
 <p class="vi-b">${esc(S.banque)}</p>`;
 el.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{S.suite=false;const x=S.L.find(y=>y.id===b.dataset.id);if(x&&!credit(x))ouvrir(x)});
 el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{S.mois=K[i+ +b.dataset.m];draw()});
 el.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{S.filtre=S.filtre===b.dataset.g?"":b.dataset.g;draw()});
 const go=el.querySelector(".vi-go");if(go)go.onclick=()=>{S.suite=true;ouvrir(V[0])}}
B.page(PID,{charger:async el=>{S.el=el;css();S.L=(await B.lire(T,{},{frais:1})).map(lire1).filter(x=>/^\d{4}-\d{2}$/.test(x.mois));
 const cur=B.iso(new Date()).slice(0,7),K=[...new Set(S.L.map(x=>x.mois))].sort();if(!S.mois||!K.includes(S.mois))S.mois=K.includes(cur)?cur:K[K.length-1]||cur;
 S.banque="Lecture du compte BNP…";draw();rapprocher()}});
})();
