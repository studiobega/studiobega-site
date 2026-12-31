/* BEGA · Virements (31 déc. 2026) — Finances › Virements : ce qu'il y a à virer, à qui, avec quelle communication, et ce qui est vraiment sorti du compte.
   Aucune donnée ici (dépôt public) : tout vient de la table Airtable « Virements » (tblpEvp9ICCykO0j5), une ligne = un virement.
   Payé ou pas : à l'ouverture de la page, le scénario Make « App studio · virements vus en banque » lit les sorties BNP dans Billit (clé de l'app vérifiée).
   Un mouvement qui correspond écrit « Payé le » et « Preuve banque » dans la ligne. Aucun passage périodique. L'app ne fait jamais de virement : elle les prépare. */
(()=>{const B=window.BEGA,PID="virements",T="tblpEvp9ICCykO0j5";
const HOOK="https://hook.eu1.make.com/m2r7s0g4kavklipfvr1p17i8e9ixvr6b";
const F={nom:"fldBxpNZbnjXEqktx",mois:"fldzbelUutRuBGsH1",gr:"fldVg1wsQDIHEK7tO",type:"fldERpuBYblIwktgs",mt:"fldVxbn4qR3pk5B5r",est:"fldsD01VoIPGEKPcR",ben:"fldwmWfKs0ar4v2dJ",iban:"fldbSFusY2ONoah2f",com:"fldHGUZPnzg972v6m",ech:"fldNZ4ZLs4WF2lE8M",doc:"fldTrznsdKKDape5f",paye:"fldMYI6WSWsE86Gi9",preuve:"fldBzbPcuBUaVh8EG",cr:"fldt4T5wdn0kgldBG",note:"fldxDVgUIe20uHqgJ"};
const BIC={"BE90":"GKCCBEBB","BE20":"GEBABEBB","BE50":"KREDBEBB"}; // facultatif dans un QR de paiement européen
const MANUEL="à la main",ORD=["Héloïse","Benjamin","Loyer","État"];
const S={el:null,L:[],mois:null,banque:"…"},esc=s=>B.esc(s);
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
function ouvrir(x){const chp=(l,v,c)=>v?`<div class="vi-f"><span>${l}</span><b>${esc(v)}</b><button type="button" class="btn" data-c="${esc(c||v)}">Copier</button></div>`:"";
 const s=B.sheet(`<h2>${esc(x.nom)}</h2><div class="meta">${esc(moisNom(x.mois))}${x.ech?" · avant le "+jour(x.ech):""}</div>
 ${x.est?'<div class="vi-w">Montant estimé : attends le document officiel avant de virer.</div>':""}${x.note?`<div class="vi-w">${esc(x.note)}</div>`:""}
 ${chp("Montant",euro(x.mt),x.mt.toFixed(2).replace(".",","))}${chp("Bénéficiaire",x.ben)}${chp("Compte",x.iban,serre(x.iban))}${chp("Communication",x.com)}
 ${x.iban&&!x.est&&!x.paye?'<div class="vi-q" id="vi-q"></div><div class="meta" style="text-align:center">Depuis l\'ordinateur ou l\'iPad : scanne ce code avec l\'app de ta banque.</div>':""}
 <button type="button" class="btn y vi-ok">${x.paye?(x.preuve===MANUEL?"Remettre à payer":""):"C'est viré"}</button>`);
 s.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>copier(b.dataset.c,b));
 const q=s.querySelector("#vi-q");if(q)qrLib().then(()=>{const c=window.qrcode(0,"M");c.addData(epc(x),"Byte");c.make();q.innerHTML=c.createSvgTag({cellSize:4,margin:8,scalable:true})}).catch(()=>q.remove());
 const ok=s.querySelector(".vi-ok");if(!ok.textContent){ok.remove();return}
 ok.onclick=async()=>{ok.disabled=true;const v=x.paye?"":B.iso(new Date());
  try{await B.ecrire(T,x.id,{[F.paye]:v||null,[F.preuve]:v?MANUEL:null},{label:v?"« "+x.nom+" » viré":"« "+x.nom+" » à payer",prev:{[F.paye]:x.paye||null,[F.preuve]:x.preuve||null}});x.paye=v;x.preuve=v?MANUEL:"";B.closeSheet();draw()}catch(e){console.error(e);ok.disabled=false;B.toast("Pas enregistré, réessaie")}}}

/* ---------- dessin ---------- */
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-virements .vi-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 14px}
#p-virements .vi-c{background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;padding:14px 16px;min-width:0}
#p-virements .vi-k span{display:block;font-size:12.5px;color:var(--mut);line-height:1.3}
#p-virements .vi-k b{display:block;font-size:25px;font-weight:700;letter-spacing:-.02em;line-height:1.25;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-virements .vi-t{padding:0;overflow:hidden;margin-bottom:26px}
#p-virements h2.vi-h{font-size:17px;font-weight:700;margin:0 0 10px}
#p-virements .vi-r{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px 16px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;border-top:1px solid var(--line);padding:12px 16px;min-height:58px;cursor:pointer}
#p-virements .vi-r:first-child{border-top:0}#p-virements .vi-r:hover{background:var(--soft)}
#p-virements .vi-r b{display:block;font-size:15px;font-weight:600;line-height:1.3}#p-virements .vi-r small{display:block;font-size:13px;color:var(--mut);line-height:1.35;margin-top:1px}
#p-virements .vi-r small.late{color:var(--red);font-weight:600}
#p-virements .vi-n{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}#p-virements .vi-n small{font-weight:400}
#p-virements .vi-s{display:grid;grid-template-columns:92px 118px;gap:8px;font-size:13px;color:var(--mut)}
#p-virements .vi-s i{font-style:normal;display:flex;align-items:center;gap:6px;white-space:nowrap}
#p-virements .vi-s i:before{content:"";width:10px;height:10px;border-radius:50%;border:1.5px solid rgba(21,22,19,.35);flex:none}
#p-virements .vi-s i.o{color:#4D6553;font-weight:600}#p-virements .vi-s i.o:before{background:#4D6553;border-color:#4D6553}
#p-virements .vi-s i.r{color:var(--red);font-weight:600}#p-virements .vi-s i.r:before{border-color:var(--red)}
#p-virements .vi-g{font-size:12.5px;color:var(--mut);font-weight:600;padding:12px 16px 4px;border-top:1px solid var(--line)}#p-virements .vi-g:first-child{border-top:0}#p-virements .vi-g+.vi-r{border-top:0}
#p-virements .vi-m{display:flex;align-items:center;gap:4px;margin:0 0 10px;flex-wrap:wrap}#p-virements .vi-m b{font-size:17px;min-width:150px;text-align:center}
#p-virements .vi-m button{width:44px;height:44px;border:0;background:none;font-size:22px;border-radius:10px;cursor:pointer;color:var(--ink)}#p-virements .vi-m button:disabled{opacity:.25}
#p-virements .vi-b{font-size:13px;color:var(--mut);margin:0 0 100px}
#sheet .vi-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}#sheet .vi-f span{font-size:12.5px;color:var(--mut)}#sheet .vi-f b{grid-row:2;font-size:17px;font-weight:600;overflow-wrap:anywhere}#sheet .vi-f .btn{grid-row:1/3;grid-column:2;min-height:44px;min-width:86px;justify-content:center}
#sheet .vi-w{background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;margin-top:12px}
#sheet .vi-q{width:190px;margin:16px auto 6px;background:#fff}#sheet .vi-q svg{display:block;width:100%;height:auto}
#sheet .vi-ok{width:100%;justify-content:center;min-height:48px!important;margin-top:16px}
@media(max-width:700px){#p-virements .vi-k{gap:8px}#p-virements .vi-c{padding:11px 12px}#p-virements .vi-t{padding:0}#p-virements .vi-k b{font-size:17px}
 #p-virements .vi-r{grid-template-columns:minmax(0,1fr) auto;padding:12px}#p-virements .vi-s{grid-column:1/3;grid-template-columns:auto auto;justify-content:start;gap:16px}#p-virements .vi-r.av{grid-template-columns:minmax(0,1fr) auto auto;gap:4px 10px}#p-virements .vi-r.av .btn{padding:8px 12px;font-size:14px}#p-virements .vi-g{padding-left:12px}}
`;document.head.appendChild(s)}
const ligne=(x,etat)=>{const auj=B.iso(new Date()),late=!x.paye&&!credit(x)&&x.ech&&x.ech<auj;
 const sous=credit(x)?"En ta faveur, rien à payer":(x.ech&&!x.paye?(late?"En retard, c'était pour le ":"Avant le ")+jour(x.ech):x.ben)+(x.cr?" · "+x.cr+" chèques-repas":"");
 return `<button type="button" class="vi-r${etat?"":" av"}" data-id="${x.id}"><span><b>${esc(x.nom)}${etat?"":" · "+esc(B.Ms[+x.mois.slice(5)-1])}</b><small${late?' class="late"':""}>${esc(sous)}</small></span><span class="vi-n">${euro(x.mt)}${x.est?"<small>estimé</small>":""}</span>`
 +(etat?`<span class="vi-s"><i class="${x.doc?"o":""}">${x.doc?"Reçu":"Pas reçu"}</i><i class="${x.paye?"o":late?"r":""}">${credit(x)?"Rien à payer":x.paye?"Payé le "+jour(x.paye):"Pas payé"}</i></span>`:'<span class="btn">Virer</span>')+`</button>`};
function draw(){const el=S.el;if(!el)return;const auj=B.iso(new Date()),d30=B.iso(new Date(Date.now()+30*864e5));
 const du=S.L.filter(x=>!x.paye&&x.mt>0&&x.ech&&x.ech<=d30).sort((a,b)=>a.ech.localeCompare(b.ech)),pret=du.filter(x=>x.doc&&!x.est),att=du.filter(x=>!x.doc||x.est);
 const som=L=>L.reduce((a,x)=>a+x.mt,0),K=[...new Set(S.L.map(x=>x.mois))].sort(),i=K.indexOf(S.mois),mm=S.L.filter(x=>x.mois===S.mois);
 el.innerHTML=`<div class="ph"><h1>Virements</h1></div>
 <div class="vi-k"><div class="vi-c"><span>Prêt à virer</span><b>${euro(som(pret))}</b></div><div class="vi-c"><span>Attendu sous 30 jours</span><b>${rond(som(att))}</b></div><div class="vi-c"><span>Mes chèques-repas, ${esc(B.Ms[+S.mois.slice(5)-1])}</span><b>${(mm.find(x=>x.type==="paye-benjamin")||{}).cr||"—"}</b></div></div>
 <h2 class="vi-h">À virer</h2><div class="vi-c vi-t">${pret.map(x=>ligne(x)).join("")||'<div class="empty" style="padding:14px 16px">Rien à virer pour le moment.</div>'}</div>
 <div class="vi-m"><button type="button" data-m="-1" aria-label="Mois précédent"${i<=0?" disabled":""}>‹</button><b>${esc(moisNom(S.mois))}</b><button type="button" data-m="1" aria-label="Mois suivant"${i>=K.length-1?" disabled":""}>›</button></div>
 <div class="vi-c vi-t">${ORD.map(g=>{const L=mm.filter(x=>x.gr===g);return L.length?`<div class="vi-g">${esc(g)}</div>`+L.map(x=>ligne(x,1)).join(""):""}).join("")||'<div class="empty" style="padding:14px 16px">Aucun virement pour ce mois.</div>'}</div>
 <p class="vi-b">${esc(S.banque)}</p>`;
 el.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{const x=S.L.find(y=>y.id===b.dataset.id);if(x&&!credit(x))ouvrir(x)});
 el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{S.mois=K[i+ +b.dataset.m];draw()})}
B.page(PID,{charger:async el=>{S.el=el;css();S.L=(await B.lire(T,{},{frais:1})).map(lire1).filter(x=>/^\d{4}-\d{2}$/.test(x.mois));
 const cur=B.iso(new Date()).slice(0,7),K=[...new Set(S.L.map(x=>x.mois))].sort();if(!S.mois||!K.includes(S.mois))S.mois=K.includes(cur)?cur:K[K.length-1]||cur;
 S.banque="Lecture du compte BNP…";draw();rapprocher()}});
})();
