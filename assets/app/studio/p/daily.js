/* Au quotidien — les tâches du studio (table À faire), par projet ou par personne.
   Porté de l'interface Airtable (kDrive › interface_airtable/daily.tsx). Toute écriture passe par B.ecrire / creer / supprimer (annulable). */
(()=>{const B=window.BEGA;
const TA="tbloVXzfGfWUXzs1s",TP="tbl8SvCW4xtd7LtuT",TE="tblG01HrZe3MMSw7N";
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",dossier:"fldapbOYuG64qhLKU",archive:"fldmQtcCQmkKWqvzy",suivi:"fldU0dvyoiviStlW6",depuis:"fldxQWajI0Le7fbNy",gest:"fldCjECgaoGG9zx9W",photos:"fldBkgAi6Se1YqZ3l"};
const E={libelle:"fldrNinhECDGM0KHT",projet:"fldNGhqrruUTWZql9",phase:"fldu2O54lh2K2Orf1",ordre:"fldlG9MaypH8ZFcBm",date:"fldBzltthHgeZYkhO",debut:"fldYwKp31C38VRtDX",fin:"fldHQLP0nTNqlW1U7",montant:"fld0QWi6revjgpkrL",statut:"fldOEtsAuyBwFTPdX",facture:"fldPQp2KhodaevwsZ"};
const A={tache:"fld0lz2Vof4I5RR5Q",dossier:"fldaKecye4WvUyMWs",ben:"fldnMIofUvLenDhLW",helo:"fldvmpGdCvCplx92p",pour:"fld6lczkAXxaWDJUB",fait:"fldhCQKDuj3Wt8FOC",note:"fldLlBod3wrSVFqBO",bloc:"fldSfXJXSxyP2axVQ"};
const ADMIN_BLOCS=["Logiciels & IA","Gestion & compta","Vie du studio"];
const HIDDEN=["Terminé","Abandonné","Référence"];
const PHASE={"Relevé":["REL","Relevé"],"Faisabilité":["FAIS","Faisabilité"],"Esquisse":["ESQ","Esquisse"],"Avant-projet":["AVP","Avant-projet"],"Permis d'urbanisme":["PU","Permis d'urbanisme"],"Dossier d'exécution":["EXE","Exécution"],"Suivi de chantier":["CH","Chantier"],"Réception":["REC","Réception"]};
const CH="#5E7F9A",CB="#D4823A",C2="#8E6FA6",C0="#C8CBC2",CR="#C2410C",CG="#4D6553",CM="#8E6FA6";
const esc=B.esc,sel=B.sel;

/* ---------- état de la page (gardé d'un rechargement à l'autre) ---------- */
const LS="bega_daily_ui";let UI={vue:"projet",qui:"a",horizon:14,plies:[],ouverts:[]};
try{Object.assign(UI,JSON.parse(localStorage.getItem(LS)||"{}"))}catch(_){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(UI))}catch(_){}};
const isFold=k=>UI.plies.includes(k),isOpen=k=>UI.ouverts.includes(k);
const tog=(arr,k)=>{const i=UI[arr].indexOf(k);if(i>=0)UI[arr].splice(i,1);else UI[arr].push(k);save()};
let S=null,EL=null,justDone=new Set(),confirmDel=null;

/* ---------- outils ---------- */
const today=()=>B.iso(new Date());
const plusDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return B.iso(d)};
const dayNum=s=>{const [y,m,d]=s.slice(0,10).split("-").map(Number);return Math.round(Date.UTC(y,(m||1)-1,d||1)/864e5)};
const sd=s=>{if(!s)return"";const [y,m,d]=s.slice(0,10).split("-").map(Number);if(!y)return s;return d+" "+B.Ms[m-1]+(y!==new Date().getFullYear()?" "+String(y).slice(2):"")};
const monthLab=(s,yr)=>{const [y,m]=s.slice(0,10).split("-").map(Number);return B.Ms[m-1].replace(".","")+(yr?" "+String(y).slice(2):"")};
const str=v=>v==null?"":typeof v==="number"?String(v):typeof v==="string"?v:Array.isArray(v)?v.map(sel).join(", "):sel(v);
const codeKey=c=>{c=c.trim();if(/^\d/.test(c))return[0,parseFloat(c)||0];const m=c.match(/^P[_ ]?(\d+)/i);return m?[1,parseInt(m[1],10)]:[2,0]};
const eur=n=>Math.round(n).toLocaleString("fr-BE")+" €";
const pl=(n,w)=>n+" "+w+(n>1?"s":"");
const gestColor=g=>/^h/i.test(g)?CH:/^b/i.test(g)?CB:"";

/* ---------- données ---------- */
const flds=o=>{const q={};Object.values(o).forEach((f,i)=>q["fields["+i+"]"]=f);return q};
function task(r){const f=r.fields;return{id:r.id,raw:Object.assign({},f),created:(r.createdTime||"").slice(0,10),faitLe:String(f.fldXhtryIJdj7TAK9||"").slice(0,10),
 nom:str(f[A.tache]),dossier:f[A.dossier]||[],b:f[A.ben]===true,h:f[A.helo]===true,pour:str(f[A.pour]).slice(0,10),fait:f[A.fait]===true,note:str(f[A.note]),bloc:str(f[A.bloc])}}
async function charger(el){
 EL=el;justDone=new Set();confirmDel=null;
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><div><h1>Au quotidien</h1><div class="sub">Chargement des tâches…</div></div></div><div class="sk" style="height:84px"></div><div class="sk" style="height:220px;margin-top:14px"></div><div class="sk" style="height:220px;margin-top:14px"></div>`;
 const [pr,et,ta]=await Promise.all([
  B.lire(TP,flds(P)).catch(()=>B.lire(TP,{})),
  B.lire(TE,flds(E)).catch(()=>B.lire(TE,{})),
  B.lire(TA,{},{frais:1})]);
 const projets=pr.map(r=>{const f=r.fields,ph=f[P.photos];return{id:r.id,code:str(f[P.code]).trim(),nom:str(f[P.nom]).trim(),statut:str(f[P.statut]),dossier:str(f[P.dossier]).trim(),
  archive:f[P.archive]===true,suivi:str(f[P.suivi]),depuis:str(f[P.depuis]).slice(0,10),gest:str(f[P.gest]),
  photo:ph&&ph[0]?(ph[0].thumbnails&&ph[0].thumbnails.large?ph[0].thumbnails.large.url:ph[0].url):""}});
 const etapes=et.map(r=>{const f=r.fields;return{projet:f[E.projet]||[],libelle:str(f[E.libelle]),phase:str(f[E.phase]),ordre:typeof f[E.ordre]==="number"?f[E.ordre]:Number.MAX_SAFE_INTEGER,
  date:str(f[E.date]).slice(0,10),debut:str(f[E.debut]).slice(0,10),fin:str(f[E.fin]).slice(0,10),montant:typeof f[E.montant]==="number"?f[E.montant]:0,statut:str(f[E.statut]),num:str(f[E.facture]).trim()}});
 S={projets,etapes,tasks:ta.map(task)};
 css();render();
}

/* ---------- règles métier (identiques à la page Airtable) ---------- */
const titleOf=d=>d.dossier||(d.code+" "+d.nom).trim();
function etapesOf(id){return S.etapes.filter(e=>e.projet.includes(id)).sort((a,b)=>(a.ordre-b.ordre)||(a.date||"9999").localeCompare(b.date||"9999"))}
function phasesOf(id){const out=[];
 for(const e of etapesOf(id)){
  const label=e.libelle.replace(/^.*?Facture\s*[–-]\s*/,"").trim()||"Étape";
  const known=PHASE[e.phase]||[label.slice(0,3).toUpperCase(),label];
  const end=(e.fin||e.date||e.debut).slice(0,10),start=(e.debut||end).slice(0,10);if(!end)continue;
  const same=out.find(x=>x.abbr===known[0]);
  if(same){if(start<same.start)same.start=start;if(end>same.end)same.end=end}
  else out.push({abbr:known[0],name:known[1],start:start<=end?start:end,end});
 }return out.sort((a,b)=>a.start.localeCompare(b.start))}
const billsOf=id=>etapesOf(id).map(e=>({label:e.libelle.replace(/^.*?Facture\s*[–-]\s*/,"").trim()||e.phase||"Étape",amount:e.montant,status:e.statut,num:e.num,date:e.date}));
function billTotals(bills){let paid=0,waiting=0,todo=0,pot=0;
 for(const b of bills){if(b.status==="Payé")paid+=b.amount;else if(b.status==="Facturé")waiting+=b.amount;else if(b.status==="Potentiel")pot+=b.amount;else if(b.status!=="Abandonné")todo+=b.amount}
 return{paid,waiting,todo,pot}}
const tasksOfProj=id=>S.tasks.filter(t=>t.dossier.includes(id));
function etatOf(d,phases){const T=today();
 if(d.statut==="Litige")return{w:"Litige",why:"statut du dossier"};
 if(d.suivi==="En attente")return{w:"En attente",why:d.depuis?`notre mail du ${sd(d.depuis)} sans réponse`:"réponse attendue"};
 const late=tasksOfProj(d.id).filter(t=>!t.fait&&t.pour&&t.pour<T);
 if(late.length)return{w:"En retard",why:pl(late.length,"tâche")+" à échéance dépassée"};
 const now=phases.find(x=>x.start<=T&&T<=x.end);if(now)return{w:"En cours",why:`${now.name} jusqu'au ${sd(now.end)}`};
 const prospect=d.statut==="Prospect"||d.statut==="Offre en cours"||/^P\d/.test(d.code);
 if(prospect)return d.statut==="Offre en cours"?{w:"En attente",why:"offre envoyée, réponse du client"}:{w:"En cours",why:"offre à préparer et envoyer"};
 const next=phases.find(x=>x.start>T);
 if(next){const started=phases.some(x=>x.end<T);return{w:"En attente",why:`${next.name} ${started?"reprend":"démarre"} le ${sd(next.start)}`}}
 if(phases.length){const l=phases[phases.length-1];return{w:"En retard",why:`${l.name} prévu jusqu'au ${sd(l.end)}, à replanifier`}}
 return{w:"En retard",why:"pas encore de planning dans l'Échéancier"}}
const etatColor=w=>w==="En cours"?CG:w==="En attente"?CM:CR;
const match=t=>UI.qui==="h"?t.h:UI.qui==="b"?t.b:UI.qui==="n"?(!t.h&&!t.b):true;
const visible=t=>!t.fait||justDone.has(t.id);
// « Fait récemment » : cochées dans les 7 derniers jours (champ « Fait le », rempli tout seul par Airtable)
const recent=t=>t.fait&&!justDone.has(t.id)&&(t.faitLe||t.pour||t.created)>=plusDays(-7);

/* ---------- dessin ---------- */
function render(){if(!S||!EL)return;const T=today(),week=plusDays(7);
 if(UI.vue!=="personne"&&UI.qui==="n")UI.qui="a";
 const all=S.tasks.filter(t=>t.nom.trim()||t.note.trim());
 const mine=all.filter(match),open=mine.filter(t=>!t.fait);
 const nLate=open.filter(t=>t.pour&&t.pour<T).length,nToday=open.filter(t=>t.pour===T).length,nWeek=open.filter(t=>t.pour>T&&t.pour<=week).length;
 const nDone=mine.filter(t=>recent(t)||justDone.has(t.id)).length;
 const nobody=all.filter(t=>!t.fait&&t.pour&&t.nom.trim()&&!t.h&&!t.b).length;
 const whoName={a:"tout le studio",h:"Héloïse",b:"Benjamin",n:"sans personne"}[UI.qui];
 let h=`<div class="ph"><div><h1>Au quotidien</h1><div class="sub">${esc(B.cap(B.fDay(T)))} · les tâches de ${whoName}</div></div>
 <div class="dl-leg"><span><i style="background:${CG}"></i>En cours</span><span><i style="background:${CM}"></i>En attente</span><span><i style="background:${CR}"></i>En retard ou litige</span></div></div>
 <div class="kpis">
  ${kpi("alerte",nLate,"en retard",nLate?"dl-kr":"")}${kpi("soleil",nToday,"pour aujourd'hui")}${kpi("cal",nWeek,"dans les 7 jours")}${kpi("check",nDone,"faites cette semaine")}
 </div>
 <div class="dl-bar">
  <div class="seg" role="group" aria-label="Vue">${[["projet","Par projet"],["personne","Par personne"]].map(([k,l])=>`<button data-act="vue" data-v="${k}" aria-pressed="${UI.vue===k}">${l}</button>`).join("")}</div>
  <div class="seg dl-who-seg" role="group" aria-label="Qui">${[["a","Tous"],["h","Héloïse"],["b","Benjamin"]].concat(UI.vue==="personne"&&nobody?[["n","Sans personne"]]:[]).map(([k,l])=>`<button data-act="qui" data-v="${k}" aria-pressed="${UI.qui===k}">${k==="h"||k==="b"?`<i class="dl-dot" style="background:${k==="h"?CH:CB}"></i>`:""}${l}</button>`).join("")}</div>
 </div>`;
 h+=chart(open);
 h+=UI.vue==="personne"?byPerson(mine):byProject(all);
 h+=recentHTML(mine);
 if(UI.vue==="projet")h+=archivedHTML();
 const y=window.scrollY;EL.innerHTML=h;window.scrollTo(0,y);
 fitAll();
}
function fitAll(){if(!EL)return;if(!EL.offsetParent){clearTimeout(fitAll.t);fitAll.t=setTimeout(fitAll,120);return}EL.querySelectorAll("textarea.dl-ta").forEach(fit)}
const kpi=(g,n,l,c)=>`<div class="kpi ${c||""}">${B.vig(g,{taille:40})}<div><b>${n}</b><span>${l}</span></div></div>`;
const fit=t=>{t.style.height="auto";if(t.scrollHeight)t.style.height=t.scrollHeight+"px"};

/* graphique : charge à venir, par jour ou par semaine, couleurs par personne */
function chart(open){const T=today(),H=UI.horizon,byWeek=H>31;const cols=[];
 const late=open.filter(t=>t.pour&&t.pour<T);
 cols.push({lab:"retard",tip:"En retard",tasks:late,late:true});
 if(byWeek){const d0=new Date();d0.setDate(d0.getDate()-((d0.getDay()+6)%7));
  for(let w=0;w<Math.ceil(H/7);w++){const a=new Date(d0);a.setDate(a.getDate()+w*7);const b=new Date(a);b.setDate(b.getDate()+6);const ai=B.iso(a)<T?T:B.iso(a),bi=B.iso(b);
   cols.push({lab:a.getDate()+"/"+(a.getMonth()+1),tip:`Semaine du ${sd(B.iso(a))}`,tasks:open.filter(t=>t.pour>=ai&&t.pour<=bi),now:w===0})}}
 else for(let i=0;i<H;i++){const d=plusDays(i),x=B.dd(d);cols.push({lab:i===0?"auj.":String(x.getDate()),tip:B.cap(B.fDay(d)),tasks:open.filter(t=>t.pour===d),now:i===0,we:x.getDay()===0||x.getDay()===6,mon:x.getDay()===1})}
 const max=Math.max(3,...cols.map(c=>c.tasks.length));
 const parts=c=>{if(c.late)return[[CR,c.tasks.length]];const n=k=>c.tasks.filter(k).length;return[[CH,n(t=>t.h&&!t.b)],[CB,n(t=>t.b&&!t.h)],[C2,n(t=>t.h&&t.b)],[C0,n(t=>!t.h&&!t.b)]]};
 const total=cols.slice(1).reduce((s,c)=>s+c.tasks.length,0);
 let bars=cols.map((c,i)=>`<div class="dl-col${c.late?" late":""}${c.we?" we":""}${c.now?" now":""}" data-i="${i}">
  <div class="dl-stk" style="height:${Math.round(c.tasks.length/max*100)}%">${parts(c).filter(p=>p[1]).map(p=>`<i style="background:${p[0]};flex:${p[1]}"></i>`).join("")}</div>
  <span class="dl-n">${c.tasks.length||""}</span><span class="dl-lab">${esc(c.lab)}</span></div>`).join("");
 chart.cols=cols;
 return `<div class="card dl-chart"><div class="dl-ch-hd"><div><b>Charge à venir</b><span class="meta">${pl(total,"tâche")} sur ${H<=14?"2 semaines":H<=31?"1 mois":"3 mois"}${late.length?` · <span style="color:${CR}">${late.length} en retard</span>`:""}</span></div>
  <div class="seg" role="group" aria-label="Horizon">${[[14,"2 sem."],[30,"1 mois"],[91,"3 mois"]].map(([v,l])=>`<button data-act="hor" data-v="${v}" aria-pressed="${UI.horizon===v}">${l}</button>`).join("")}</div></div>
  <div class="dl-bars" style="--n:${cols.length}">${bars}</div>
  <div class="dl-leg dl-leg2"><span><i style="background:${CH}"></i>Héloïse</span><span><i style="background:${CB}"></i>Benjamin</span><span><i style="background:${C2}"></i>À deux</span><span><i style="background:${C0}"></i>Personne</span><span><i style="background:${CR}"></i>En retard</span></div>
  <div class="dl-tip" hidden></div></div>`}

/* une tâche */
function row(t,o){o=o||{};const T=today(),done=t.fait,late=!done&&t.pour&&t.pour<T;
 const ctx=o.context?`<div class="dl-ctx">${esc(o.context)}</div>`:"";
 return `<li class="dl-t${done?" done":""}" data-id="${t.id}">
  <div class="dl-who">${who(t,"h")}${who(t,"b")}</div>
  <button class="dl-chk" data-act="fait" role="checkbox" aria-checked="${done}" aria-label="${done?"Remettre à faire":"Marquer comme faite"}"><span>${done?'<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>':""}</span></button>
  <div class="dl-txt"><textarea class="dl-ta dl-nom" rows="1" data-f="nom" aria-label="Tâche">${esc(t.nom)}</textarea>${ctx}</div>
  <div class="dl-date"><button data-act="date" class="${late?"late":t.pour?"set":"empty"}" aria-label="${t.pour?"Échéance : "+sd(t.pour)+(late?", en retard":""):"Ajouter une échéance"}">${t.pour?esc(sd(t.pour)):"échéance"}</button></div>
  <div class="dl-note${t.note.trim()?"":" empty"}"><textarea class="dl-ta" rows="1" data-f="note" placeholder="remarque" aria-label="Remarque">${esc(t.note)}</textarea></div>
  <div class="dl-end"><button class="dl-del" data-act="del" aria-label="Supprimer la tâche">${confirmDel===t.id?"sûr ?":"×"}</button><button class="dl-more" data-act="edit" aria-label="Modifier la tâche"><svg viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/></svg></button></div>
 </li>`}
const who=(t,k)=>{const on=k==="h"?t.h:t.b;return`<button class="dl-p ${k}" data-act="who" data-k="${k}" aria-pressed="${on}" aria-label="${k==="h"?"Héloïse":"Benjamin"}" title="${k==="h"?"Héloïse":"Benjamin"}">${k.toUpperCase()}</button>`};
function listHTML(tasks,add,o){const key=t=>t.pour||"9999-12-31";
 const rows=tasks.filter(visible).sort((a,b)=>key(a).localeCompare(key(b)));
 return `<ul class="dl-ul">${rows.map(t=>row(t,o)).join("")}</ul>${add?addRow(add):""}`}
const addRow=a=>`<div class="dl-add"><span>+</span><input type="text" placeholder="Nouvelle tâche" enterkeyhint="done" data-add="${esc(a.key)}" data-proj="${esc(a.proj||"")}" data-bloc="${esc(a.bloc||"")}" aria-label="Nouvelle tâche${a.name?" pour "+esc(a.name):""}"></div>`;

/* vue par projet */
function byProject(all){const T=today();
 const ds=S.projets.filter(d=>(d.code||d.nom)&&!d.archive&&!HIDDEN.includes(d.statut))
  .sort((a,b)=>{const ka=codeKey(a.code),kb=codeKey(b.code);return(ka[0]-kb[0])||(ka[1]-kb[1])||a.code.localeCompare(b.code)});
 const forP=id=>all.filter(t=>t.dossier.includes(id)&&match(t));
 const shown=UI.qui==="a"?ds:ds.filter(d=>forP(d.id).some(t=>!t.fait));
 let h="";
 if(!ds.length)h+=`<p class="empty">Aucun dossier en cours dans Projets.</p>`;
 else if(!shown.length)h+=`<p class="empty">Aucune tâche ouverte pour ${UI.qui==="h"?"Héloïse":"Benjamin"} dans les dossiers.</p>`;
 const busy=shown.filter(d=>forP(d.id).some(t=>visible(t))),calm=shown.filter(d=>!busy.includes(d));
 const blk=d=>{const ph=phasesOf(d.id),et=etatOf(d,ph),tk=forP(d.id),title=titleOf(d),gc=gestColor(d.gest);
  const side=`${etatHTML(et)}${timeline(ph,title)}${billing(billsOf(d.id),"fb:"+d.id)}`;
  return block("p:"+d.id,title,B.vig("projet",d.photo?{img:d.photo,taille:46}:{taille:46}),
   [d.gest?`<span class="dl-g" style="--gc:${gc||"#8C8F86"}">${esc(d.gest)}</span>`:"",d.statut?`<span>${esc(d.statut)}</span>`:""].filter(Boolean).join(""),side,tk,{key:"p:"+d.id,proj:d.id,name:title},gc)};
 h+=`<h2 class="sec">Dossiers avec des tâches <span class="n">${busy.length}</span></h2>`+busy.map(blk).join("");
 if(calm.length){const op=isOpen("calm");
  h+=`<h2 class="sec dl-bk"><button data-act="open" data-k="calm" aria-expanded="${op}"><svg class="dl-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>Dossiers sans tâche ouverte</button><span class="n">${calm.length}</span><span class="dl-arch-sum">${esc(calm.map(titleOf).slice(0,6).join(" · "))}${calm.length>6?" …":""}</span></h2>`+(op?calm.map(blk).join(""):"")}
 // Administratif : tâches sans dossier, en sous-blocs
 const hors=all.filter(t=>!t.dossier.length&&match(t));
 const groups=ADMIN_BLOCS.map(b=>[b,hors.filter(t=>t.bloc===b)]);const div=hors.filter(t=>!ADMIN_BLOCS.includes(t.bloc));if(div.length)groups.push(["Divers",div]);
 const adm=groups.map(([n,l])=>`<div class="dl-sub"><div class="dl-subh">${esc(n)} <span>${l.filter(t=>!t.fait).length}</span></div>${listHTML(l,{key:"a:"+n,bloc:n==="Divers"?"":n,name:"administratif, "+n})}</div>`).join("");
 h+=`<h2 class="sec">Administratif <span class="n">${hors.filter(t=>!t.fait).length}</span></h2>`;
 h+=block("admin","Administratif",B.vig("grille",{taille:46}),`<span>logiciels & IA · gestion & compta · vie du studio</span>`,"",hors,null,"",adm);
 return h}
function block(k,title,vg,meta,side,tasks,add,gc,custom){const T=today(),fold=isFold(k);
 const op=tasks.filter(t=>!t.fait),late=op.filter(t=>t.pour&&t.pour<T).length,next=op.map(t=>t.pour).filter(Boolean).sort()[0];
 const sum=op.length?`${pl(op.length,"tâche")}${next?` · prochaine le ${sd(next)}`:""}`:"aucune tâche";
 return `<section class="card dl-blk${fold?" fold":""}"${gc?` style="--gc:${gc}"`:""} aria-label="${esc(title)}">${gc?`<div class="dl-band"></div>`:""}
 <div class="dl-side"><button class="dl-hd" data-act="fold" data-k="${esc(k)}" aria-expanded="${!fold}">${vg}<div><b>${esc(title).replace(/_/g,"_<wbr>")}</b><div class="dl-meta">${meta}</div></div><svg class="dl-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${side}</div>
 <div class="dl-main">${fold?`<button class="dl-sum${late?" late":""}" data-act="fold" data-k="${esc(k)}">${sum}${late?` · ${late} en retard`:""}</button>`:custom||listHTML(tasks,add)}</div></section>`}
function etatHTML(e){const c=etatColor(e.w);return`<div class="dl-etat" title="${esc(e.why)}"><i style="background:${c}"></i><b style="color:${c}">${esc(e.w)}</b><span>· ${esc(e.why)}</span></div>`}
function timeline(ph,title){if(!ph.length)return"";const T=today(),t=dayNum(T);
 return `<button class="dl-tl" data-act="gantt" aria-label="Planning de ${esc(title)} : ouvrir le planning">${ph.map((x,i)=>{
  const s=dayNum(x.start),e=dayNum(x.end),st=x.end<T?"done":x.start<=T?"now":"next",w=Math.min(3,Math.max(1,(e-s)/45));
  const prevY=i>0?ph[i-1].start.slice(0,4):"",pos=st==="now"&&e>s?Math.min(96,Math.max(4,(t-s)/(e-s)*100)):null;
  return `<div class="dl-ph" style="flex-grow:${w}" title="${esc(x.name)} : ${sd(x.start)} – ${sd(x.end)}"><div class="dl-phb ${st}">${esc(x.abbr)}${pos!==null?`<i style="left:${pos}%"></i>`:""}</div><span>${monthLab(x.start,x.start.slice(0,4)!==prevY)}</span></div>`}).join("")}</button>`}
function billing(bills,k){const T=today(),shown=bills.filter(b=>b.status!=="Abandonné"&&(b.amount>0||b.num));if(!shown.length)return"";
 const t=billTotals(shown),parts=[];
 if(t.paid+t.waiting>0)parts.push("facturé "+eur(t.paid+t.waiting));if(t.waiting>0)parts.push(eur(t.waiting)+" non payé");if(t.todo>0)parts.push("reste "+eur(t.todo));
 if(!parts.length&&t.pot>0)parts.push("potentiel "+eur(t.pot));
 const word=b=>b.status==="Payé"?["payé",CG]:b.status==="Facturé"?["en attente de paiement",CM]:b.status==="Potentiel"?["potentiel","#A3A59E"]:(b.status==="À facturer"||b.status==="Réalisé"||(b.date&&b.date<T))?["à facturer",CR]:["à venir","#6B6D66"];
 const op=isOpen(k);
 return `<div class="dl-bill"><button data-act="open" data-k="${esc(k)}" aria-expanded="${op}"><svg class="dl-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg><span><b>Facturation</b> · ${parts.join(" · ")}</span></button>
 ${op?`<ul>${shown.map(b=>{const [w,c]=word(b);return`<li><div><span>${esc(b.label)}</span><b>${eur(b.amount)}</b></div><small><b style="color:${c}">${w}</b>${b.num?" · "+esc(b.num):""}${b.date?" · "+sd(b.date):""}</small></li>`}).join("")}</ul>`:""}</div>`}

/* vue par personne : tâches datées, de la plus urgente à la plus lointaine */
function byPerson(mine){const T=today(),week=plusDays(7);
 const dated=mine.filter(t=>visible(t)&&t.pour&&t.nom.trim()).sort((a,b)=>a.pour.localeCompare(b.pour));
 const titleById=new Map(S.projets.map(d=>[d.id,titleOf(d)]));
 const ctx=t=>t.dossier.length?t.dossier.map(id=>titleById.get(id)||"").filter(Boolean).join(" · "):"Administratif"+(t.bloc?" · "+t.bloc:"");
 const bks=[["En retard",d=>d<T,true],["Aujourd'hui",d=>d===T],["Cette semaine",d=>d>T&&d<=week],["Plus tard",d=>d>week]];
 if(!dated.length)return`<h2 class="sec">Tâches datées</h2><div class="card empty" style="padding:18px">Rien de daté.</div>`;
 return bks.map(([lab,m,red])=>{const l=dated.filter(t=>m(t.pour));if(!l.length)return"";const k="bk:"+lab,fold=lab==="Plus tard"?!isOpen(k):isFold(k);
  return `<h2 class="sec dl-bk${red?" red":""}"><button data-act="${lab==="Plus tard"?"open":"fold"}" data-k="${k}" aria-expanded="${!fold}"><svg class="dl-chev${fold?" r":""}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>${lab}</button><span class="n">${l.length}</span></h2>
  ${fold?"":`<div class="card dl-plist"><ul class="dl-ul">${l.map(t=>row(t,{context:ctx(t)})).join("")}</ul></div>`}`}).join("")}

/* fait récemment (replié) */
function recentHTML(mine){const l=mine.filter(recent).sort((a,b)=>(b.faitLe||b.pour||b.created).localeCompare(a.faitLe||a.pour||a.created));if(!l.length)return"";
 const op=isOpen("recent"),titleById=new Map(S.projets.map(d=>[d.id,titleOf(d)]));
 return `<h2 class="sec dl-bk"><button data-act="open" data-k="recent" aria-expanded="${op}"><svg class="dl-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>Fait récemment</button><span class="n">${l.length}</span></h2>
 ${op?`<div class="card dl-plist"><ul class="dl-ul">${l.map(t=>`<li class="dl-r" data-id="${t.id}">${B.vig("check",{taille:30})}<div><s>${esc(t.nom||t.note)}</s><small>${esc(t.dossier.map(id=>titleById.get(id)||"").filter(Boolean).join(" · ")||"Administratif")}${t.pour?" · "+sd(t.pour):""}${t.h?" · Héloïse":""}${t.b?" · Benjamin":""}</small></div><button class="btn" data-act="redo">Remettre à faire</button></li>`).join("")}</ul></div>`:""}`}

/* terminés et archivés (replié) */
function archivedHTML(){const act=new Set(S.projets.filter(d=>(d.code||d.nom)&&!d.archive&&!HIDDEN.includes(d.statut)).map(d=>d.id));
 const items=S.projets.filter(d=>!act.has(d.id)&&(d.code||d.nom)).map(d=>({d,bills:billsOf(d.id)}))
  .filter(x=>x.bills.some(b=>b.num||b.status==="Facturé"||b.status==="Payé"))
  .sort((a,b)=>{const ka=codeKey(a.d.code),kb=codeKey(b.d.code);return(ka[0]-kb[0])||(kb[1]-ka[1])});
 if(!items.length)return"";const t=billTotals(items.flatMap(x=>x.bills)),op=isOpen("arch");
 return `<h2 class="sec dl-bk"><button data-act="open" data-k="arch" aria-expanded="${op}"><svg class="dl-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>Terminés et archivés</button><span class="n">${items.length}</span><span class="dl-arch-sum">facturé ${eur(t.paid+t.waiting)}${t.waiting>0?` · ${eur(t.waiting)} non payé`:""}${t.todo>0?` · reste ${eur(t.todo)}`:""}</span></h2>
 ${op?`<div class="grid" style="--min:280px">${items.map(x=>`<div class="card dl-arch">${B.vig("projet",x.d.photo?{img:x.d.photo,taille:36}:{taille:36})}<div><b>${esc(titleOf(x.d))}</b>${billing(x.bills,"fa:"+x.d.id)}</div></div>`).join("")}</div>`:""}`}

/* ---------- écritures (toutes annulables) ---------- */
const FK={nom:A.tache,note:A.note,pour:A.pour,fait:A.fait,h:A.helo,b:A.ben};
const short=s=>{s=(s||"").trim();return s.length>38?s.slice(0,37)+"…":s||"tâche"};
async function maj(t,ch,label,redraw){const fields={},prev={},old={};
 for(const k in ch){fields[FK[k]]=ch[k]===""?null:ch[k];prev[FK[k]]=t.raw[FK[k]]===undefined?(typeof ch[k]==="boolean"?false:null):t.raw[FK[k]];old[k]=t[k]}
 Object.assign(t,ch);for(const f in fields)t.raw[f]=fields[f];if(redraw!==false)render();
 try{await B.ecrire(TA,t.id,fields,{label,prev})}
 catch(_){Object.assign(t,old);for(const f in prev)t.raw[f]=prev[f];render();B.toast("Pas enregistré. Vérifie la connexion puis réessaie.")}}
async function ajouter(inp){const text=inp.value.trim();if(!text||inp.dataset.busy)return;inp.dataset.busy=1;inp.value="";
 const f={[A.tache]:text,[A.pour]:plusDays(7)};
 if(inp.dataset.proj)f[A.dossier]=[inp.dataset.proj];if(inp.dataset.bloc)f[A.bloc]=inp.dataset.bloc;
 if(UI.qui==="b")f[A.ben]=true;if(UI.qui==="h")f[A.helo]=true;
 const key=inp.dataset.add;
 try{const r=await B.creer(TA,f,{label:"Tâche ajoutée : "+short(text)});if(r){S.tasks.push(task(r));render();const n=EL.querySelector(`[data-add="${CSS.escape(key)}"]`);if(n)n.focus({preventScroll:true})}}
 catch(_){inp.value=text;B.toast("La tâche n'a pas été ajoutée. Vérifie la connexion puis réessaie.")}
 delete inp.dataset.busy}
async function suppr(t){S.tasks=S.tasks.filter(x=>x!==t);confirmDel=null;render();
 try{await B.supprimer(TA,t.id,{label:"Tâche supprimée : "+short(t.nom),prev:t.raw})}
 catch(_){S.tasks.push(t);render();B.toast("La tâche n'a pas été supprimée.")}}
function editSheet(t){const s=B.sheet(`<h2>La tâche</h2><div class="meta">${t.dossier.length?esc(t.dossier.map(id=>{const d=S.projets.find(x=>x.id===id);return d?titleOf(d):""}).join(" · ")):"Administratif"+(t.bloc?" · "+esc(t.bloc):"")}</div>
 <label class="field"><span>Tâche</span><input id="dl-e-nom" value="${esc(t.nom)}"></label>
 <label class="field"><span>Remarque</span><textarea id="dl-e-note" rows="3">${esc(t.note)}</textarea></label>
 <label class="field"><span>Pour le</span><input id="dl-e-pour" type="date" value="${esc(t.pour)}"></label>
 <div class="field"><span>Qui</span><div class="row" style="margin-top:4px"><button class="chip" id="dl-e-h" aria-pressed="${t.h}"><i style="width:9px;height:9px;border-radius:50%;display:inline-block;background:${CH}"></i>Héloïse</button><button class="chip" id="dl-e-b" aria-pressed="${t.b}"><i style="width:9px;height:9px;border-radius:50%;display:inline-block;background:${CB}"></i>Benjamin</button></div></div>
 <div class="row" style="margin-top:22px;justify-content:space-between"><button class="btn" id="dl-e-del" style="color:${CR}">Supprimer</button><button class="btn y" id="dl-e-ok">Enregistrer</button></div>`);
 const hb=s.querySelector("#dl-e-h"),bb=s.querySelector("#dl-e-b");
 [hb,bb].forEach(b=>b.onclick=()=>b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true"));
 s.querySelector("#dl-e-del").onclick=()=>{B.closeSheet();suppr(t)};
 s.querySelector("#dl-e-ok").onclick=()=>{const ch={},n=s.querySelector("#dl-e-nom").value,no=s.querySelector("#dl-e-note").value,p=s.querySelector("#dl-e-pour").value,
  h=hb.getAttribute("aria-pressed")==="true",b=bb.getAttribute("aria-pressed")==="true";
  if(n!==t.nom)ch.nom=n;if(no!==t.note)ch.note=no;if(p&&p!==t.pour)ch.pour=p;if(h!==t.h)ch.h=h;if(b!==t.b)ch.b=b;
  B.closeSheet();if(Object.keys(ch).length)maj(t,ch,"Tâche modifiée : "+short(n))}}

/* ---------- interactions (délégation) ---------- */
function wire(el){
 el.onclick=e=>{const b=e.target.closest("[data-act]");if(!b||!el.contains(b))return;const act=b.dataset.act,li=b.closest("[data-id]"),t=li&&S.tasks.find(x=>x.id===li.dataset.id);
  if(act!=="del"&&confirmDel){confirmDel=null;const c=el.querySelector(".dl-del.c");if(c){c.textContent="×";c.classList.remove("c")}}
  if(act==="vue"){UI.vue=b.dataset.v;save();render()}
  else if(act==="qui"){UI.qui=b.dataset.v;save();render()}
  else if(act==="hor"){UI.horizon=+b.dataset.v;save();render()}
  else if(act==="fold"){tog("plies",b.dataset.k);render()}
  else if(act==="open"){tog("ouverts",b.dataset.k);render()}
  else if(act==="gantt")B.go("planning");
  else if(act==="fait"&&t){const v=!t.fait;if(v)justDone.add(t.id);else justDone.delete(t.id);maj(t,{fait:v},(v?"Fait : ":"Remise à faire : ")+short(t.nom))}
  else if(act==="redo"&&t){maj(t,{fait:false},"Remise à faire : "+short(t.nom))}
  else if(act==="who"&&t){const k=b.dataset.k;maj(t,{[k]:!t[k]},(t[k]?"Retirée à ":"Confiée à ")+(k==="h"?"Héloïse":"Benjamin")+" : "+short(t.nom))}
  else if(act==="edit"&&t)editSheet(t);
  else if(act==="del"&&t){if(confirmDel!==t.id){confirmDel=t.id;b.textContent="sûr ?";b.classList.add("c");return}suppr(t)}
  else if(act==="date"&&t){const box=b.parentNode,inp=document.createElement("input");inp.type="date";inp.value=t.pour;inp.className="dl-din";inp.setAttribute("aria-label","Échéance");
   box.replaceChildren(inp);inp.focus();try{inp.showPicker()}catch(_){}
   let doneD=false;const fin=()=>{if(doneD)return;doneD=true;const v=inp.value;if(v&&v!==t.pour)maj(t,{pour:v},"Échéance de « "+short(t.nom)+" » : "+sd(v));else render()};
   inp.onchange=()=>{if(inp.value)fin()};inp.onblur=fin;inp.onkeydown=k=>{if(k.key==="Enter")fin();if(k.key==="Escape"){doneD=true;render()}}}
 };
 el.onmouseover=e=>{const c=e.target.closest(".dl-col");const tip=c&&c.closest(".dl-chart")?.querySelector(".dl-tip");if(!c||!tip)return;showTip(c,tip)};
 el.onmouseout=e=>{const c=e.target.closest(".dl-bars");if(c&&!c.contains(e.relatedTarget)){const tip=c.parentNode.querySelector(".dl-tip");if(tip)tip.hidden=true}};
 el.addEventListener("touchstart",e=>{const c=e.target.closest&&e.target.closest(".dl-col");if(c){const tip=c.closest(".dl-chart").querySelector(".dl-tip");showTip(c,tip)}},{passive:true});
 el.oninput=e=>{if(e.target.matches("textarea.dl-ta"))fit(e.target)};
 el.onfocusout=e=>{const x=e.target;
  if(x.matches("textarea.dl-ta")){const li=x.closest("[data-id]"),t=li&&S.tasks.find(y=>y.id===li.dataset.id);if(!t)return;const k=x.dataset.f,v=x.value;
   if(v!==t[k]){if(k==="note")x.parentNode.classList.toggle("empty",!v.trim());maj(t,{[k]:v},(k==="nom"?"Tâche renommée : ":"Remarque de « ")+short(k==="nom"?v:t.nom)+(k==="nom"?"":" »"),false)}}
  else if(x.matches("[data-add]")&&x.value.trim())ajouter(x)};
 el.onkeydown=e=>{const x=e.target;
  if(x.matches("[data-add]")&&e.key==="Enter"){e.preventDefault();ajouter(x)}
  else if(x.matches("textarea.dl-ta")&&e.key==="Enter"&&!(x.dataset.f==="note"&&e.shiftKey)){e.preventDefault();x.blur()}
  else if(x.matches("textarea.dl-ta")&&e.key==="Escape"){const li=x.closest("[data-id]"),t=li&&S.tasks.find(y=>y.id===li.dataset.id);if(t){x.value=t[x.dataset.f];x.blur()}}};
}
function showTip(c,tip){const col=chart.cols&&chart.cols[+c.dataset.i];if(!col)return;
 const n=k=>col.tasks.filter(k).length,parts=col.late?[]:[["Héloïse",CH,n(t=>t.h&&!t.b)],["Benjamin",CB,n(t=>t.b&&!t.h)],["À deux",C2,n(t=>t.h&&t.b)],["Personne",C0,n(t=>!t.h&&!t.b)]].filter(p=>p[2]);
 tip.innerHTML=`<b>${esc(col.tip)}</b> · ${pl(col.tasks.length,"tâche")}${parts.length?`<div class="dl-tip-p">${parts.map(p=>`<span><i style="background:${p[1]}"></i>${p[0]} ${p[2]}</span>`).join("")}</div>`:""}${col.tasks.slice(0,5).map(t=>`<div class="dl-tip-t">${esc(short(t.nom))}</div>`).join("")}${col.tasks.length>5?`<div class="dl-tip-t" style="color:var(--mut)">+ ${col.tasks.length-5} autres</div>`:""}`;
 tip.hidden=false;const box=c.closest(".dl-chart").getBoundingClientRect(),r=c.getBoundingClientRect();
 const x=Math.min(Math.max(8,r.left-box.left+r.width/2-110),box.width-228);tip.style.left=x+"px";tip.style.top=(r.top-box.top-tip.offsetHeight-6)+"px"}

/* ---------- style propre à la page ---------- */
function css(){if(document.getElementById("css-daily"))return;const s=document.createElement("style");s.id="css-daily";s.textContent=`
#p-daily .dl-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut)}
#p-daily .dl-leg span{display:inline-flex;align-items:center;gap:6px}#p-daily .dl-leg i,#p-daily .dl-dot{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none}
#p-daily .dl-dot{margin-right:6px}
#p-daily .kpi.dl-kr b{color:var(--red)}
#p-daily .dl-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 16px}
#p-daily .dl-bar .seg button{min-height:34px;display:inline-flex;align-items:center}
#p-daily .dl-chart{position:relative;padding:14px 18px 12px}
#p-daily .dl-ch-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}
#p-daily .dl-ch-hd b{font-size:15px}#p-daily .dl-ch-hd .meta{display:block}
#p-daily .dl-bars{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px;height:120px;margin-top:12px;align-items:end;padding-bottom:18px;position:relative}
#p-daily .dl-col{height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative;border-radius:6px;cursor:default}
#p-daily .dl-col:hover{background:rgba(21,22,19,.04)}
#p-daily .dl-col.we{background:rgba(21,22,19,.025)}
#p-daily .dl-col.late{margin-right:8px}
#p-daily .dl-stk{width:min(70%,26px);display:flex;flex-direction:column-reverse;border-radius:5px;overflow:hidden;min-height:0;transition:height .4s var(--ease)}
#p-daily .dl-stk i{display:block;min-height:3px}
#p-daily .dl-n{font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums;order:-1;height:15px}
#p-daily .dl-lab{position:absolute;bottom:-18px;font-size:10.5px;color:var(--faint);white-space:nowrap}
#p-daily .dl-col.now .dl-lab{color:var(--ink);font-weight:700}#p-daily .dl-col.late .dl-lab{color:var(--red);font-weight:600}
#p-daily .dl-leg2{margin-top:10px;font-size:12px}
#p-daily .dl-tip{position:absolute;z-index:5;width:220px;background:rgba(255,255,255,.96);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--sh2);border-radius:12px;padding:9px 11px;font-size:12.5px;pointer-events:none}
#p-daily .dl-tip-p{display:flex;flex-wrap:wrap;gap:4px 10px;margin:4px 0;color:var(--mut)}#p-daily .dl-tip-p i{width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:4px}
#p-daily .dl-tip-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink);margin-top:2px}
#p-daily .dl-blk{padding:0;overflow:hidden;margin-bottom:12px;display:grid;grid-template-columns:310px minmax(0,1fr);position:relative}
#p-daily .dl-band{position:absolute;left:0;right:0;top:0;height:4px;background:var(--gc)}
#p-daily .dl-side{padding:16px 16px 14px;background:rgba(21,22,19,.025);border-right:1px solid var(--line)}
#p-daily .dl-hd{display:flex;gap:12px;align-items:center;width:100%;border:0;background:none;padding:0;text-align:left}
#p-daily .dl-hd b{font-size:15.5px;line-height:1.25;word-break:break-word;display:block}
#p-daily .dl-hd>div{flex:1}
#p-daily .dl-meta{display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin-top:3px;align-items:center}
#p-daily .dl-g{display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--gc)}#p-daily .dl-g:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--gc)}
#p-daily .dl-chev{width:18px;height:18px;stroke:var(--mut);fill:none;stroke-width:2;flex:none;transition:transform .2s}
#p-daily .dl-blk.fold .dl-hd .dl-chev,#p-daily .dl-chev.r{transform:rotate(-90deg)}
#p-daily .dl-etat{display:flex;gap:6px;align-items:center;font-size:12.5px;margin-top:10px;white-space:nowrap;overflow:hidden}
#p-daily .dl-etat i{width:9px;height:9px;border-radius:50%;flex:none}#p-daily .dl-etat span{color:var(--mut);overflow:hidden;text-overflow:ellipsis}
#p-daily .dl-tl{display:flex;gap:2px;width:100%;border:0;background:none;padding:0;margin-top:12px;text-align:left}
#p-daily .dl-ph{flex-basis:0;min-width:0}
#p-daily .dl-phb{height:20px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;position:relative;overflow:hidden}
#p-daily .dl-phb.done{background:#F2D45C;color:#4a3d00}#p-daily .dl-phb.now{background:#4D6553;color:#fff}#p-daily .dl-phb.next{background:rgba(21,22,19,.07);color:var(--mut)}
#p-daily .dl-phb i{position:absolute;top:0;bottom:0;width:2px;background:var(--y)}
#p-daily .dl-ph span{display:block;font-size:10px;color:var(--mut);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-daily .dl-tl:hover .dl-phb{filter:brightness(1.05)}
#p-daily .dl-bill{margin-top:12px;font-size:12.5px;color:var(--mut)}
#p-daily .dl-bill>button{display:flex;gap:4px;align-items:flex-start;border:0;background:none;padding:0;text-align:left;color:inherit;font-size:12.5px}
#p-daily .dl-bill>button b{color:var(--ink)}#p-daily .dl-bill .dl-chev{width:15px;height:15px;margin-top:1px}
#p-daily .dl-bill ul{list-style:none;margin:6px 0 0;padding:0 0 0 19px}
#p-daily .dl-bill li{padding:5px 0;border-top:1px solid var(--line)}#p-daily .dl-bill li:first-child{border-top:0}
#p-daily .dl-bill li div{display:flex;justify-content:space-between;gap:8px;color:var(--ink)}#p-daily .dl-bill li div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#p-daily .dl-main{min-width:0;padding:4px 0}
#p-daily .dl-sum{border:0;background:none;padding:18px;color:var(--mut);font-size:14px;text-align:left;width:100%;height:100%}#p-daily .dl-sum.late{color:var(--red)}
#p-daily .dl-ul{list-style:none;margin:0;padding:0}
#p-daily .dl-t{display:grid;grid-template-columns:64px 30px minmax(0,1.3fr) 96px minmax(0,1.4fr) 40px;grid-template-areas:"who chk txt date note end";gap:4px 10px;padding:7px 14px;border-bottom:1px solid var(--line);align-items:start;transition:background .2s}
#p-daily .dl-t:hover{background:rgba(255,255,255,.6)}
#p-daily .dl-who{grid-area:who;display:flex;gap:4px;padding-top:2px}
#p-daily .dl-p{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--faint);font-size:11.5px;font-weight:700;padding:0;transition:all .15s}
#p-daily .dl-p.h[aria-pressed=true]{background:${CH};border-color:${CH};color:#fff}#p-daily .dl-p.b[aria-pressed=true]{background:${CB};border-color:${CB};color:#fff}
#p-daily .dl-chk{grid-area:chk;width:30px;height:30px;border:0;background:none;padding:0;display:grid;place-items:center}
#p-daily .dl-chk span{width:21px;height:21px;border-radius:50%;border:1.6px solid #9a9c94;display:grid;place-items:center;transition:all .2s}
#p-daily .dl-chk:hover span{border-color:${CG};background:rgba(77,101,83,.08)}
#p-daily .dl-chk svg{width:14px;height:14px;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#p-daily .dl-t.done .dl-chk span{background:${CG};border-color:${CG};animation:dlpop .3s var(--ease)}
@keyframes dlpop{50%{transform:scale(1.2)}}
#p-daily .dl-txt{grid-area:txt;padding-top:3px}
#p-daily .dl-ta{display:block;width:100%;border:0;background:transparent;padding:0;resize:none;overflow:hidden;font-size:15px;line-height:1.4;outline:none;border-radius:4px}
#p-daily .dl-ta:focus{background:rgba(227,185,21,.09);box-shadow:0 0 0 3px rgba(227,185,21,.09)}
#p-daily .dl-nom{font-weight:500}
#p-daily .dl-t.done .dl-nom{text-decoration:line-through;color:var(--faint)}
#p-daily .dl-t.done{background:rgba(77,101,83,.04)}
#p-daily .dl-ctx{font-size:12.5px;color:var(--mut);margin-top:1px}
#p-daily .dl-date{grid-area:date;padding-top:3px}
#p-daily .dl-date button{border:0;background:none;padding:0;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--ink)}
#p-daily .dl-date button.late{color:var(--red)}#p-daily .dl-date button.empty{color:var(--faint);font-weight:400}
#p-daily .dl-din{width:100%;border:1px solid var(--line);border-radius:8px;padding:3px 5px;font-size:13.5px;background:#fff}
#p-daily .dl-note{grid-area:note;padding-top:4px}#p-daily .dl-note .dl-ta:not(:focus){max-height:8.6em;overflow-y:auto}#p-daily .dl-note .dl-ta{font-size:13.5px;color:var(--mut)}
#p-daily .dl-end{grid-area:end;text-align:right}
#p-daily .dl-del{border:0;background:none;color:var(--faint);font-size:18px;line-height:1;padding:4px 6px;border-radius:8px}
#p-daily .dl-del.c{color:var(--red);font-size:13px;font-weight:700}
#p-daily .dl-more{display:none;border:0;background:none;padding:0;width:40px;height:40px;place-items:center}
#p-daily .dl-more svg{width:20px;height:20px;fill:var(--mut)}
@media (hover:hover){#p-daily .dl-date button.empty,#p-daily .dl-note.empty,#p-daily .dl-del{opacity:0;transition:opacity .15s}
 #p-daily .dl-t:hover .dl-date button.empty,#p-daily .dl-t:focus-within .dl-date button.empty,#p-daily .dl-t:hover .dl-note.empty,#p-daily .dl-t:focus-within .dl-note.empty,#p-daily .dl-t:hover .dl-del,#p-daily .dl-t:focus-within .dl-del,#p-daily .dl-del.c{opacity:1}}
#p-daily .dl-add{display:flex;gap:10px;align-items:center;padding:6px 14px 6px 118px}
#p-daily .dl-add span{color:var(--faint);font-size:18px;width:20px;text-align:center}
#p-daily .dl-add input{flex:1;border:0;background:none;padding:8px 0;font-size:15px;outline:none}
#p-daily .dl-add input::placeholder{color:var(--faint)}
#p-daily .dl-sub+.dl-sub{border-top:1px solid var(--line)}
#p-daily .dl-subh{padding:12px 14px 4px;font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--mut)}#p-daily .dl-subh span{color:var(--faint);margin-left:4px}
#p-daily h2.dl-bk button{border:0;background:none;padding:0;display:inline-flex;align-items:center;gap:4px;font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;min-height:32px}
#p-daily h2.dl-bk.red{color:var(--red)}
#p-daily .dl-arch-sum{text-transform:none;letter-spacing:0;font-weight:400}
#p-daily .dl-plist{padding:2px 0}
#p-daily .dl-plist .dl-t:last-child,#p-daily .dl-plist .dl-r:last-child{border-bottom:0}
#p-daily .dl-r{display:flex;gap:12px;align-items:center;padding:9px 14px;border-bottom:1px solid var(--line)}
#p-daily .dl-r>div{flex:1}#p-daily .dl-r s{color:var(--mut)}#p-daily .dl-r small{display:block;color:var(--faint);font-size:12.5px}
#p-daily .dl-r .btn{font-size:13px;padding:8px 12px;white-space:nowrap}
#p-daily .dl-arch{display:flex;gap:12px;align-items:flex-start}#p-daily .dl-arch>div{flex:1}#p-daily .dl-arch b{font-size:14.5px}
@media (max-width:820px){
 #p-daily .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
 #p-daily .dl-blk{grid-template-columns:1fr}
 #p-daily .dl-side{border-right:0;border-bottom:1px solid var(--line)}
 #p-daily .dl-bars{height:100px;gap:2px}#p-daily .dl-lab{font-size:9.5px}#p-daily .dl-col.late{margin-right:12px}#p-daily .dl-n{font-size:10px}
 #p-daily .dl-t{grid-template-columns:40px minmax(0,1fr) auto 40px;grid-template-areas:"chk txt txt end" ". who date ." ". note note note";padding:6px 8px 8px 6px;gap:2px 6px}
 #p-daily .dl-chk{width:40px;height:40px}
 #p-daily .dl-txt{padding-top:9px}
 #p-daily .dl-p{width:40px;height:40px;font-size:13px}
 #p-daily .dl-who{gap:6px;padding:0}
 #p-daily .dl-date{display:flex;align-items:center;justify-content:flex-end}#p-daily .dl-date button{min-height:40px;padding:0 8px}
 #p-daily .dl-note.empty{display:none}
 #p-daily .dl-del{display:none}#p-daily .dl-more{display:grid}
 #p-daily .dl-add{padding:4px 12px 4px 16px}#p-daily .dl-add input{min-height:40px}
 #p-daily .dl-r{flex-wrap:wrap}#p-daily .dl-r .btn{margin-left:42px;min-height:40px}
 #p-daily .dl-bar .seg button{min-height:40px}
}`;document.head.appendChild(s)}

B.page("daily",{charger:async(el,Bx)=>{wire(el);await charger(el)}});
})();
