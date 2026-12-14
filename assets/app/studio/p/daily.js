/* Projets (ex-Au quotidien) — les tâches du studio (table À faire), par projet ou par personne.
   Porté de l'interface Airtable (kDrive › interface_airtable/daily.tsx). Toute écriture passe par B.ecrire / creer / supprimer (annulable). */
(()=>{const B=window.BEGA;
const TA="tbloVXzfGfWUXzs1s",TP="tbl8SvCW4xtd7LtuT",TE="tblG01HrZe3MMSw7N";
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",statut:"fldDuGuSnzx4mA6XM",dossier:"fldapbOYuG64qhLKU",archive:"fldmQtcCQmkKWqvzy",suivi:"fldU0dvyoiviStlW6",depuis:"fldxQWajI0Le7fbNy",gest:"fldCjECgaoGG9zx9W",photos:"fldBkgAi6Se1YqZ3l"};
const E={libelle:"fldrNinhECDGM0KHT",projet:"fldNGhqrruUTWZql9",phase:"fldu2O54lh2K2Orf1",ordre:"fldlG9MaypH8ZFcBm",date:"fldBzltthHgeZYkhO",debut:"fldYwKp31C38VRtDX",fin:"fldHQLP0nTNqlW1U7",montant:"fld0QWi6revjgpkrL",statut:"fldOEtsAuyBwFTPdX",facture:"fldPQp2KhodaevwsZ"};
const A={tache:"fld0lz2Vof4I5RR5Q",dossier:"fldaKecye4WvUyMWs",ben:"fldnMIofUvLenDhLW",helo:"fldvmpGdCvCplx92p",pour:"fld6lczkAXxaWDJUB",fait:"fldhCQKDuj3Wt8FOC",note:"fldLlBod3wrSVFqBO",bloc:"fldSfXJXSxyP2axVQ"};
const ADMIN_BLOCS=["Logiciels & IA","Gestion & compta","Vie du studio"];
/* Idées à l'arrache (table « Projets à l'arrache ») : lues ici en LECTURE SEULE (règle du 13/12/2026 : rien n'est écrit dans les bases). */
const TI="tblXwuCKFqQhog1rQ",I={idee:"fldmBnSIURSZLABjG",ou:"fld1XBt4HKITGO2XN",com:"flddphmge4jM1F6H1",dos:"fldGNA6gIgkZCp9Ip",le:"fldhKKthVk0rWoWuS",range:"fld4ZC0kSgJkbCRKW"};
const HIDDEN=["Terminé","Abandonné","Opportunité"];
const PHASE={"Relevé":["REL","Relevé"],"Faisabilité":["FAIS","Faisabilité"],"Esquisse":["ESQ","Esquisse"],"Avant-projet":["AVP","Avant-projet"],"Permis d'urbanisme":["PU","Permis d'urbanisme"],"Dossier d'exécution":["EXE","Exécution"],"Suivi de chantier":["CH","Chantier"],"Réception":["REC","Réception"]};
const KC=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",benjamin:"#C9784A",heloise:"#5E7F9A",alerte:"#C2410C",neutre:"#C8CBC2",tva:"#8E6FA6"},B.COUL||{});
const CH=KC.heloise,CB=KC.benjamin,CR=KC.alerte,CG=KC.facture,CM=KC.tva;
const esc=B.esc,sel=B.sel;

/* ---------- état de la page (gardé d'un rechargement à l'autre) ---------- */
const LS="bega_daily_ui";let UI={vue:"projet",qui:"a",mode:"c",plies:[],ouverts:[]};
try{Object.assign(UI,JSON.parse(localStorage.getItem(LS)||"{}"))}catch(_){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(UI))}catch(_){}};
const MOB=()=>innerWidth<700&&!/^bk:/.test("");
const isFold=k=>innerWidth<700&&!String(k).startsWith("bk:")?!UI.ouverts.includes("m:"+k):UI.plies.includes(k),isOpen=k=>UI.ouverts.includes(k);
const tog=(arr,k)=>{const i=UI[arr].indexOf(k);if(i>=0)UI[arr].splice(i,1);else UI[arr].push(k);save()};
let PAGE="daily",S=null,EL=null,justDone=new Set(),confirmDel=null,FICHE=null;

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
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>${PAGE==="taches"?"Tâches":"Projets"}</h1></div><div class="sk" style="height:220px"></div><div class="sk" style="height:220px;margin-top:14px"></div>`;
 const [pr,et,ta,so]=await Promise.all([
  B.lire(TP,flds(P)).catch(()=>B.lire(TP,{})),
  B.lire(TE,flds(E)).catch(()=>B.lire(TE,{})),
  B.lire(TA,{},{frais:1}),
  B.lire("tblMhMVgXk3M5lbtN",{"fields[]":["flds3YTrMBZo5uxpy","fldPGdT76EC6NtOrv","fldMLLdxABygl8q1b"]}).catch(()=>[])]);
 const projets=pr.map(r=>{const f=r.fields,ph=f[P.photos];return{id:r.id,code:str(f[P.code]).trim(),nom:str(f[P.nom]).trim(),statut:str(f[P.statut]),dossier:str(f[P.dossier]).trim(),
  archive:f[P.archive]===true,suivi:str(f[P.suivi]),depuis:str(f[P.depuis]).slice(0,10),gest:str(f[P.gest]),
  photo:ph&&ph[0]?(ph[0].thumbnails&&ph[0].thumbnails.large?ph[0].thumbnails.large.url:ph[0].url):""}});
 const etapes=et.map(r=>{const f=r.fields;return{projet:f[E.projet]||[],libelle:str(f[E.libelle]),phase:str(f[E.phase]),ordre:typeof f[E.ordre]==="number"?f[E.ordre]:Number.MAX_SAFE_INTEGER,
  date:str(f[E.date]).slice(0,10),debut:str(f[E.debut]).slice(0,10),fin:str(f[E.fin]).slice(0,10),montant:typeof f[E.montant]==="number"?f[E.montant]:0,statut:str(f[E.statut]),num:str(f[E.facture]).trim()}});
 // marchés publics : les dossiers qui ont des soumissionnaires (table Soumissionnaires) ont leur bouton « Soumission »
 const soum={};so.forEach(r=>{const f=r.fields,at=String(f.fldPGdT76EC6NtOrv||"").split(/\n+/).filter(x=>x.trim()).length,commun=/^(toutes|ma[iî]tre d)/i.test(String(f.fldMLLdxABygl8q1b||""));
  (f.flds3YTrMBZo5uxpy||[]).forEach(id=>{const o=soum[id]||(soum[id]={n:0,att:0});if(!commun)o.n++;o.att+=0})});
 let idees=[];if(PAGE==="taches"){try{idees=(await B.lire(TI,{},{frais:1})).map(r=>{const f=r.fields;return{id:r.id,idee:str(f[I.idee]),ou:str(f[I.ou]),com:str(f[I.com]),dos:str(f[I.dos]),le:str(f[I.le]).slice(0,10),range:f[I.range]===true}}).filter(x=>!x.range&&x.idee).sort((a,b)=>(b.le||"").localeCompare(a.le||""))}catch(_){idees=null}}
 S={projets,etapes,tasks:ta.map(task),soum,idees};
 css();render();
}

/* ---------- règles métier (identiques à la page Airtable) ---------- */
const titleOf=d=>d.dossier||(d.code+" "+d.nom).trim();
const actif=d=>(d.code||d.nom)&&!d.archive&&!HIDDEN.includes(d.statut);
const isPot=d=>/^P[_ ]?\d/i.test(d.code)||d.statut==="Prospect"||d.statut==="Offre en cours"||d.statut==="Potentiel";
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
function render(){if(!S||!EL)return;EL.querySelectorAll("textarea.dl-ta").forEach(x=>{if(TIM.has(x))commitTa(x)});if(PAGE==="taches")return renderTaches();UI.vue="projet";
 if(UI.vue!=="personne"&&UI.qui==="n")UI.qui="a";
 const all=S.tasks.filter(t=>t.nom.trim()||t.note.trim());
 const mine=all.filter(match);
 const nobody=all.filter(t=>!t.fait&&t.pour&&t.nom.trim()&&!t.h&&!t.b).length;
 let h=`<div class="ph qph"><h1>Projets</h1>
 <div class="dl-bar qbar tris">
  <div class="seg" role="group" aria-label="Vue">${[["projet","Descriptif"],["planning","Échéancier"],["flux","Flux"]].map(([k,l])=>`<button data-act="vue" data-v="${k}" aria-pressed="${k==="projet"}">${l}</button>`).join("")}</div>
  <div class="seg" role="group" aria-label="Affichage">${[["c","Condensé"],["d","Détaillé"]].map(([k,l])=>`<button data-act="mode" data-v="${k}" aria-pressed="${UI.mode===k}">${l}</button>`).join("")}</div>
  <div class="seg dl-who-seg" role="group" aria-label="Qui">${[["a","Tous"],["b","Benjamin"],["h","Héloïse"]].concat(UI.vue==="personne"&&nobody?[["n","Sans personne"]]:[]).map(([k,l])=>`<button data-act="qui" data-v="${k}" aria-pressed="${UI.qui===k}">${k==="h"||k==="b"?`<i class="dl-dot" style="background:${k==="h"?CH:CB}"></i>`:""}${l}</button>`).join("")}</div>
 </div></div>`;
 h+=UI.vue==="personne"?byPerson(mine):byProject(all);
 // « Fait récemment » et « Terminés et archivés » ne s'affichent plus (9 déc. 2026)
 const y=window.scrollY;EL.innerHTML=h;window.scrollTo(0,y);
 fitAll();
}
/* page Tâches (L'administratif, 13/12/2026) : une seule carte — à gauche ce qu'il y a à faire (tâches sans dossier, par bloc),
   à droite les idées notées à l'arrache, avec la proposition de rangement de Claude en pastilles. Les tâches de dossier restent dans Projets. */
function idDest(ou){const L=String(ou||"").split(/\n+/).map(x=>x.trim()).filter(Boolean),dest=[],txt=[];
 L.forEach(l=>{const m=l.match(/^\d+[.)]\s*([^:]{2,40}?)\s*:\s*(.*)$/);if(m)dest.push([m[1],m[2]]);else txt.push(l)});return{dest,txt:txt.join(" ")}}
function ideeHTML(a){const o=idDest(a.ou);
 return `<li class="tk-i"><div class="tk-it">${esc(a.idee)}</div>
  <div class="tk-im">${a.dos?`<span class="tk-c">${esc(a.dos)}</span>`:""}${a.le?`<span class="tk-c">${esc(sd(a.le))}</span>`:""}</div>
  ${o.txt?`<p class="tk-ip">${esc(o.txt)}</p>`:""}
  ${o.dest.length?`<div class="tk-id">${o.dest.map(([k,v])=>`<span class="tk-d" title="${esc(v)}"><i>→</i>${esc(k)}</span>`).join("")}</div>`:""}
  ${a.com?`<p class="tk-ip"><b>Toi</b> ${esc(a.com)}</p>`:""}</li>`}
function renderTaches(){
 const T=today(),all=S.tasks.filter(t=>t.nom.trim()||t.note.trim()),hors=all.filter(t=>!t.dossier.length&&match(t));
 const groups=ADMIN_BLOCS.map(b=>[b,hors.filter(t=>t.bloc===b)]);const div=hors.filter(t=>!ADMIN_BLOCS.includes(t.bloc));groups.push(["Divers",div]);
 const ouv=hors.filter(t=>!t.fait),ret=ouv.filter(t=>t.pour&&t.pour<T).length,ID=S.idees;
 let h=`<div class="ph qph"><h1>Tâches</h1><div class="dl-bar qbar tris">
  <div class="seg dl-who-seg" role="group" aria-label="Qui">${[["a","Tous"],["b","Benjamin"],["h","Héloïse"]].map(([k,l])=>`<button data-act="qui" data-v="${k}" aria-pressed="${UI.qui===k}">${k==="h"||k==="b"?`<i class="dl-dot" style="background:${k==="h"?CH:CB}"></i>`:""}${l}</button>`).join("")}</div></div></div>`;
 h+=`<div class="tk-k"><div><b>${ouv.length}</b><span>à faire</span></div><div${ret?' class="late"':""}><b>${ret}</b><span>en retard</span></div><div><b>${ID?ID.length:"–"}</b><span>idées à ranger</span></div></div>`;
 h+=`<div class="tk-map"><div class="tk-col"><div class="tk-ch"><h2>À faire</h2><small>hors dossier</small></div>`+
  groups.filter(([n,l])=>l.length||n!=="Divers").map(([n,l])=>`<section class="card dl-tk"><div class="dl-tkh"><b>${esc(n)}</b><span>${pl(l.filter(t=>!t.fait).length,"tâche")}</span></div>${listHTML(l,{key:"a:"+n,bloc:n==="Divers"?"":n,name:"administratif, "+n})}</section>`).join("")+`</div>`;
 h+=`<div class="tk-col"><div class="tk-ch"><h2>Idées</h2><small>notées à l'arrache</small></div><section class="card dl-tk tk-ideas">`+
  (ID===null?`<p class="tk-v">Les idées ne répondent pas pour le moment.</p>`:ID.length?`<ul class="tk-il">${ID.map(ideeHTML).join("")}</ul>`:`<p class="tk-v">Aucune idée en attente. Le bouton Claude en bas à droite : « note à l'arrache : … ».</p>`)+
  (ID&&ID.length?`<div class="tk-f"><button data-act="ranger">Ranger avec Claude</button></div>`:"")+`</section></div></div>`;
 const y=window.scrollY;EL.innerHTML=h;window.scrollTo(0,y);
 const r=EL.querySelector('[data-act="ranger"]');if(r)r.onclick=e=>{e.stopPropagation();B.claude(`Page « Tâches » de l'app BEGA : propose-moi où ranger chacune des ${ID.length} idées à l'arrache (À faire, Opportunités, Publications, Mémoire d'un dossier, Vision), montre-moi ce que tu vas changer et attends mon « go » avant d'écrire quoi que ce soit.`)};
 fitAll()}
function fitAll(){if(!EL)return;if(!EL.offsetParent){clearTimeout(fitAll.t);fitAll.t=setTimeout(fitAll,120);return}EL.querySelectorAll("textarea.dl-ta").forEach(fit)}
const fit=t=>{t.style.height="auto";if(t.scrollHeight)t.style.height=t.scrollHeight+"px"};

/* une tâche */
function row(t,o){o=o||{};const T=today(),done=t.fait,late=!done&&t.pour&&t.pour<T;
 const ctx=o.context?`<div class="dl-ctx">${esc(o.context)}</div>`:"";
 return `<li class="dl-t${done?" done":""}" data-id="${t.id}">
  <div class="dl-who">${who(t,"h")}${who(t,"b")}</div>
  <button class="dl-chk" data-act="fait" role="checkbox" aria-checked="${done}" aria-label="${done?"Remettre à faire":"Marquer comme faite"}" title="${done?"Fait · toucher pour remettre à faire":"Marquer comme faite"}"><span><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span></button>
  <div class="dl-txt"><textarea class="dl-ta dl-nom" rows="1" data-f="nom" aria-label="Tâche">${esc(t.nom)}</textarea>${done?`<span class="dl-ok">Fait</span>`:""}${ctx}</div>
  <div class="dl-date"><button data-act="date" class="${late?"late":t.pour?"set":"empty"}" aria-label="${t.pour?"Échéance : "+sd(t.pour)+(late?", en retard":""):"Ajouter une échéance"}">${t.pour?esc(sd(t.pour)):"échéance"}</button></div>
  <div class="dl-note${t.note.trim()?"":" empty"}"><textarea class="dl-ta" rows="1" data-f="note" placeholder="remarque" aria-label="Remarque">${esc(t.note)}</textarea></div>
  <div class="dl-end"><button class="dl-del" data-act="del" aria-label="Supprimer la tâche" title="Supprimer (annulable)"><svg viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10.2 10.5v5.6M13.8 10.5v5.6"/></svg></button><button class="dl-more" data-act="edit" aria-label="Modifier la tâche"><svg viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/></svg></button></div>
 </li>`}
const who=(t,k)=>{const on=k==="h"?t.h:t.b;return`<button class="dl-p ${k}" data-act="who" data-k="${k}" aria-pressed="${on}" aria-label="${k==="h"?"Héloïse":"Benjamin"}" title="${k==="h"?"Héloïse":"Benjamin"}">${k.toUpperCase()}</button>`};
function listHTML(tasks,add,o){const key=t=>t.pour||"9999-12-31";
 const rows=tasks.filter(visible).sort((a,b)=>key(a).localeCompare(key(b)));
 return `<ul class="dl-ul">${rows.map(t=>row(t,o)).join("")}</ul>${add?addRow(add):""}`}
// le petit + discret au bas de chaque liste : on écrit, Entrée, la tâche est créée dans ce dossier
const addRow=a=>`<div class="dl-add"><span aria-hidden="true">+</span><input type="text" placeholder="Ajouter une tâche" enterkeyhint="done" data-add="${esc(a.key)}" data-proj="${esc(a.proj||"")}" data-bloc="${esc(a.bloc||"")}" aria-label="Nouvelle tâche${a.name?" pour "+esc(a.name):""}"></div>`;

/* vue Descriptif : les dossiers en cours posés comme des fiches sur une table (les potentiels vivent dans Échéancier et Flux).
   Condensé : chaque fiche fermée, résumé des tâches ; un clic l'ouvre en pleine largeur. Détaillé : toutes ouvertes.
   Héloïse / Benjamin : seules ses fiches, ouvertes d'office sur ses tâches. */
function byProject(all){const T=today();
 const ds=S.projets.filter(d=>actif(d)&&!isPot(d))
  .sort((a,b)=>{const ka=codeKey(a.code),kb=codeKey(b.code);return(ka[0]-kb[0])||(ka[1]-kb[1])||a.code.localeCompare(b.code)});
 const forP=id=>all.filter(t=>t.dossier.includes(id)&&match(t));
 const wk=plusDays(7),vit=d=>forP(d.id).some(t=>!t.fait)||S.etapes.some(e=>e.projet.includes(d.id)&&["Engagé","À facturer"].includes(e.statut)&&(e.debut||e.date||"9999")<=wk&&(e.fin||e.date||"0000")>=T);
 const mien=d=>UI.qui==="h"?/^h/i.test(d.gest):UI.qui==="b"?/^b/i.test(d.gest):true;
 const shown=UI.qui==="a"?ds:ds.filter(d=>forP(d.id).some(t=>!t.fait)||(mien(d)&&vit(d)));
 if(!ds.length)return`<p class="empty">Aucun dossier en cours.</p>`;
 if(!shown.length)return`<p class="empty">Aucune tâche ouverte pour ${UI.qui==="h"?"Héloïse":"Benjamin"} dans les dossiers.</p>`;
 const tile=d=>{const ph=phasesOf(d.id),et=etatOf(d,ph),tk=forP(d.id),title=titleOf(d),gc=gestColor(d.gest);
  const side=`${etatHTML(et)}${timeline(ph,title)}${billing(billsOf(d.id),"fb:"+d.id)}<div class="dl-btns"><button class="dl-fiche" data-act="fiche" data-pid="${d.id}" aria-pressed="${FICHE===d.id}"><svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/></svg>Fiche</button>${S.soum[d.id]?`<button class="dl-fiche" data-act="soum" data-pid="${d.id}"><svg viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg>Soumission<span>${S.soum[d.id].n}</span></button>`:""}</div>`;
  return block("t:"+d.id,title,
   [d.gest?`<span class="dl-g" style="--gc:${gc||"#8C8F86"}">${esc(d.gest)}</span>`:"",d.statut?`<span>${esc(d.statut)}</span>`:""].filter(Boolean).join(""),side,tk,{key:"p:"+d.id,proj:d.id,name:title},gc)};
 let h=`<div class="dl-grid">${shown.map(tile).join("")}`;
 return h+`</div>`}
// une fiche est-elle ouverte ? Condensé : fermée (Héloïse/Benjamin ne fait que filtrer) ; Détaillé : ouverte — un clic inverse, gardé sur l'appareil
function ouverte(k,tasks){if(k==="t:admin")return true;const auto=UI.mode==="d";return auto?!UI.plies.includes(k):UI.ouverts.includes(k)}
function block(k,title,meta,side,tasks,add,gc,custom){const T=today(),fold=!ouverte(k,tasks);
 const op=tasks.filter(t=>!t.fait),late=op.filter(t=>t.pour&&t.pour<T).length,next=op.map(t=>t.pour).filter(Boolean).sort()[0];
 const sum=op.length?`${pl(op.length,"tâche")}${next?` · prochaine le ${sd(next)}`:""}`:"aucune tâche";
 return `<section class="card dl-blk${fold?" fold":""}${k==="t:admin"?" dl-admin":""}${FICHE&&k==="p:"+FICHE?" sel":""}"${gc?` style="--gc:${gc}"`:""} aria-label="${esc(title)}">${gc?`<div class="dl-band"></div>`:""}
 <div class="dl-side"><button class="dl-hd" data-act="tile" data-k="${esc(k)}" data-o="${!fold}" aria-expanded="${!fold}"><div><b>${esc(title).replace(/_/g,"_<wbr>")}</b><div class="dl-meta">${meta}</div></div><svg class="dl-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${side}</div>
 <div class="dl-main">${fold?`<button class="dl-sum${late?" late":""}" data-act="tile" data-k="${esc(k)}" data-o="false">${sum}${late?` · ${late} en retard`:""}</button>`:custom||listHTML(tasks,add)}</div></section>`}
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
 ${op?`<div class="card dl-plist"><ul class="dl-ul">${l.map(t=>`<li class="dl-r" data-id="${t.id}"><div><s>${esc(t.nom||t.note)}</s><small>${esc(t.dossier.map(id=>titleById.get(id)||"").filter(Boolean).join(" · ")||"Administratif")}${t.pour?" · "+sd(t.pour):""}${t.h?" · Héloïse":""}${t.b?" · Benjamin":""}</small></div><button class="btn" data-act="redo">Remettre à faire</button></li>`).join("")}</ul></div>`:""}`}

/* terminés et archivés (replié) */
function archivedHTML(){const act=new Set(S.projets.filter(d=>(d.code||d.nom)&&!d.archive&&!HIDDEN.includes(d.statut)).map(d=>d.id));
 const items=S.projets.filter(d=>!act.has(d.id)&&(d.code||d.nom)).map(d=>({d,bills:billsOf(d.id)}))
  .filter(x=>x.bills.some(b=>b.num||b.status==="Facturé"||b.status==="Payé"))
  .sort((a,b)=>{const ka=codeKey(a.d.code),kb=codeKey(b.d.code);return(ka[0]-kb[0])||(kb[1]-ka[1])});
 if(!items.length)return"";const t=billTotals(items.flatMap(x=>x.bills)),op=isOpen("arch");
 return `<h2 class="sec dl-bk"><button data-act="open" data-k="arch" aria-expanded="${op}"><svg class="dl-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>Terminés et archivés</button><span class="n">${items.length}</span><span class="dl-arch-sum">facturé ${eur(t.paid+t.waiting)}${t.waiting>0?` · ${eur(t.waiting)} non payé`:""}${t.todo>0?` · reste ${eur(t.todo)}`:""}</span></h2>
 ${op?`<div class="grid" style="--min:280px">${items.map(x=>`<div class="card dl-arch"><div><b>${esc(titleOf(x.d))}</b>${billing(x.bills,"fa:"+x.d.id)}</div></div>`).join("")}</div>`:""}`}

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
 let qui=UI.qui;if(qui!=="b"&&qui!=="h"){let m="";try{m=localStorage.getItem("bega_moi")||""}catch(_){}qui=m==="Héloïse"?"h":m==="Benjamin"?"b":""}
 if(qui==="b")f[A.ben]=true;if(qui==="h")f[A.helo]=true;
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
/* 14/12 : une tâche ou sa remarque s'enregistre pendant la frappe (pause de 0,8 s), au changement et en quittant le champ.
   Sur iPhone et iPad, toucher ailleurs ne quitte pas toujours le champ : on n'attend plus ce moment-là pour enregistrer. */
const TIM=new WeakMap();
function commitTa(x){clearTimeout(TIM.get(x));TIM.delete(x);const li=x.closest("[data-id]"),t=li&&S&&S.tasks.find(y=>y.id===li.dataset.id);if(!t)return;const k=x.dataset.f,v=x.value;
 if(v===t[k])return;if(k==="nom"&&!v.trim())return;if(k==="note")x.parentNode.classList.toggle("empty",!v.trim());
 maj(t,{[k]:v},(k==="nom"?"Tâche renommée : ":"Remarque de « ")+short(k==="nom"?v:t.nom)+(k==="nom"?"":" »"),false)}
function wire(el){const ici=()=>{EL=el;PAGE=el.id==="p-taches"?"taches":"daily"};
 el.onclick=e=>{ici();const b=e.target.closest("[data-act]");if(!b||!el.contains(b))return;const act=b.dataset.act,li=b.closest("[data-id]"),t=li&&S.tasks.find(x=>x.id===li.dataset.id);
  if(act!=="del"&&confirmDel){confirmDel=null;const c=el.querySelector(".dl-del.c");if(c){c.textContent="×";c.classList.remove("c")}}
  if(act==="vue"){if(b.dataset.v==="planning"||b.dataset.v==="flux"){BEGA.go(b.dataset.v);return}UI.vue="projet";save();render()}
  else if(act==="qui"){UI.qui=b.dataset.v;save();render()}
  else if(act==="mode"){UI.mode=b.dataset.v;UI.plies=UI.plies.filter(k=>!k.startsWith("t:"));UI.ouverts=UI.ouverts.filter(k=>!k.startsWith("t:"));save();render()}
  else if(act==="tile"){const k=b.dataset.k,o=b.dataset.o==="true";UI.plies=UI.plies.filter(x=>x!==k);UI.ouverts=UI.ouverts.filter(x=>x!==k);if(o)UI.plies.push(k);else UI.ouverts.push(k);save();render()}
  else if(act==="soum"){B.soumId=b.dataset.pid;try{localStorage.setItem("bega_soum",b.dataset.pid)}catch(_){}const sp=document.getElementById("p-soumission");if(sp)delete sp.dataset.ok;B.go("soumission")}
  else if(act==="fiche"){const id=b.dataset.pid;if(FICHE===id&&!document.getElementById("pan").hidden){B.closePanel();return}ouvrirFiche(id)}
  else if(act==="fold"){const k=b.dataset.k;if(innerWidth<700&&!k.startsWith("bk:"))tog("ouverts","m:"+k);else tog("plies",k);render()}
  else if(act==="open"){tog("ouverts",b.dataset.k);render()}
  else if(act==="gantt")B.go("planning");
  else if(act==="fait"&&t){const v=!t.fait;if(v)justDone.add(t.id);else justDone.delete(t.id);maj(t,{fait:v},(v?"Fait : ":"Remise à faire : ")+short(t.nom))}
  else if(act==="redo"&&t){maj(t,{fait:false},"Remise à faire : "+short(t.nom))}
  else if(act==="who"&&t){const k=b.dataset.k;maj(t,{[k]:!t[k]},(t[k]?"Retirée à ":"Confiée à ")+(k==="h"?"Héloïse":"Benjamin")+" : "+short(t.nom))}
  else if(act==="edit"&&t)editSheet(t);
  else if(act==="del"&&t){const li2=b.closest(".dl-t");if(li2){li2.classList.add("out");setTimeout(()=>suppr(t),180)}else suppr(t)}
  else if(act==="date"&&t){const box=b.parentNode,inp=document.createElement("input");inp.type="date";inp.value=t.pour;inp.className="dl-din";inp.setAttribute("aria-label","Échéance");
   box.replaceChildren(inp);inp.focus();try{inp.showPicker()}catch(_){}
   let doneD=false;const fin=()=>{if(doneD)return;doneD=true;const v=inp.value;if(v&&v!==t.pour)maj(t,{pour:v},"Échéance de « "+short(t.nom)+" » : "+sd(v));else render()};
   inp.onchange=()=>{if(inp.value)fin()};inp.onblur=fin;inp.onkeydown=k=>{if(k.key==="Enter")fin();if(k.key==="Escape"){doneD=true;render()}}}
 };
 el.oninput=e=>{ici();const x=e.target;if(x.matches("textarea.dl-ta")){fit(x);clearTimeout(TIM.get(x));TIM.set(x,setTimeout(()=>commitTa(x),800))}};
 el.onchange=e=>{ici();if(e.target.matches("textarea.dl-ta"))commitTa(e.target)};
 el.onfocusout=e=>{ici();const x=e.target;
  if(x.matches("textarea.dl-ta"))commitTa(x)
  else if(x.matches("[data-add]")&&x.value.trim())ajouter(x)};
 el.onkeydown=e=>{ici();const x=e.target;
  if(x.matches("[data-add]")&&e.key==="Enter"){e.preventDefault();ajouter(x)}
  else if(x.matches("textarea.dl-ta")&&e.key==="Enter"&&!(x.dataset.f==="note"&&e.shiftKey)){e.preventDefault();x.blur()}
  else if(x.matches("textarea.dl-ta")&&e.key==="Escape"){const li=x.closest("[data-id]"),t=li&&S.tasks.find(y=>y.id===li.dataset.id);if(t){x.value=t[x.dataset.f];x.blur()}}};
}

/* ---------- fiche du dossier (colonne de droite) : ce que voit le client, et ce qui est partagé avec lui ----------
   Mêmes données que l'app client (studiobega.be/app/clients) : rien n'est recopié, une correction ici se voit chez le client. */
const TCR="tblQmOSbQsfb0gMKk",TFT="tble32gW732qXKWeT",TCO="tbl8azyiLCt376VFn";
const FP={client:"fldYCmHAFXXB0XP0T",nomSite:"fldstrWEqDYt1clsy",adr:"fldpOicULPn9qkAMM",loc:"fld85JRQb7iTxo0Jv",parc:"fldEZRYcjyTCQFZGU",capa:"fld19ITVwt2fFqhKA",affect:"fldLVrG2qWaCHJX4I",
 depart:"fldzj9hHtXRkzHYcH",valide:"fld3jnUuZmoYrsCmP",auj:"fldwyWcRILzrmda3P",budget:"fldFF1CEG9XvV4HgR",espace:"fldA845ApkSAtvZ0t",lien:"fldhfseqRntxZdcsQ",cr:"flduAJF46DoaYtNyY",ft:"fldutPUOPnXe7gAmb"};
const FCR={projet:"fldM0uHAFHPpB9D3p",num:"fld0su0ntUlwVTe9C",date:"fldOrcGKCEa5VY43t",objet:"fldi7Ms9mElgdgNXu",points:"fldsrqWWvx1PF3iJP",prochaine:"fldQTCupDHuyLoARU",statut:"fldMQHqVH8R0GDqPo",type:"flddjUjgPUm5weFh7"};
const FFT={choix:"fldBVRuH6NLbBo6Qh",projet:"fldrfpHeKwIiCNjRb",domaine:"fldfPIdIA3NxxOLdl",rubrique:"fldHu1nrcYBlVgIU7",detail:"fldzhHrRlZ7Skf6Nq",statut:"fldgcWDdZBnfRNHkE",ordre:"fldNFYEY1U0BcfyjQ"};
const FC={prenom:"fld2lk8TMD2VsM2Oy",nom:"flda9l2grlncBC8hs",org:"fld6LpZYDoEBXJP4s",email:"fldOOvuOStWeeyPE7",tel:"fldq42Gzy25OxL7Bj",rue:"fldgCQLj9I1MgJywy",cp:"fldSC9ekmTbo0kvRT",loc:"fldKMsoiAdAb7PRy7",p2:"fldvvGfWqjOP5Rwls",n2:"fldyCrKsUYXLL4njP",valide:"fldFSC9gKhXOnXopm"};
const DOMAINES=["Le projet","Gros œuvre","Charpente, planchers et toiture","Façades et menuiseries extérieures","Techniques spéciales","Parachèvements","Mobilier et aménagement intérieur","Abords","Options et variante (hors total de base)","Encore à trancher"];
let F=null,FED=null; // données de la fiche ouverte ; volet en cours de modification
const lignes=t=>String(t||"").split(/\n+/).map(x=>x.trim()).filter(Boolean);
const lignesHTML=t=>lignes(t).map(x=>{const m=x.match(/^([^:]{2,40}) : (.*)$/);return m?`<li><b>${esc(m[1])}</b> · ${esc(m[2])}</li>`:`<li>${esc(x)}</li>`}).join("");
const manque=t=>`<span class="fi-miss">${esc(t)}</span>`;
const oeil=`<span class="fi-eye" title="Le client voit ce volet dans son app"><svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>client</span>`;
const studio=`<span class="fi-eye off" title="Pas encore dans l'app client">studio</span>`;

async function ouvrirFiche(id){const d=S.projets.find(x=>x.id===id);if(!d)return;FICHE=id;FED=null;
 EL.querySelectorAll(".dl-blk.sel").forEach(x=>x.classList.remove("sel"));
 EL.querySelectorAll(`[data-act="fiche"]`).forEach(x=>x.setAttribute("aria-pressed",x.dataset.pid===id));
 const blk=EL.querySelector(`[data-pid="${id}"]`);if(blk)blk.closest(".dl-blk").classList.add("sel");
 const pan=B.panel(`<div class="fi"><div class="sk" style="height:120px;margin:16px"></div><div class="sk" style="height:220px;margin:16px"></div></div>`,{titre:titleOf(d),onClose:()=>{FICHE=null;FED=null;F=null;if(EL){EL.querySelectorAll(".dl-blk.sel").forEach(x=>x.classList.remove("sel"));EL.querySelectorAll(`[data-act="fiche"]`).forEach(x=>x.setAttribute("aria-pressed","false"))}}});
 wireFiche(pan);
 try{
  const [pr]=await B.lire(TP,{filterByFormula:`RECORD_ID()='${id}'`},{frais:1});
  const f=pr?pr.fields:{};
  const crIds=f[FP.cr]||[],ftIds=f[FP.ft]||[],cIds=f[FP.client]||[];
  const orIds=ids=>ids.length?{filterByFormula:"OR("+ids.map(x=>`RECORD_ID()='${x}'`).join(",")+")"}:null;
  const [cr,ft,co]=await Promise.all([
   B.lire(TCR,{"fields[]":Object.values(FCR)}).catch(()=>[]),
   ftIds.length?B.lire(TFT,orIds(ftIds)).catch(()=>[]):[],
   cIds.length?B.lire(TCO,orIds(cIds)).catch(()=>[]):[]]);
  if(FICHE!==id)return;
  F={id,d,f,cr:cr.filter(r=>(r.fields[FCR.projet]||[]).includes(id)||crIds.includes(r.id)).map(r=>r.fields).sort((a,b)=>String(b[FCR.date]||"").localeCompare(String(a[FCR.date]||""))),
   ft:ft.map(r=>r.fields),co:co.map(r=>r.fields)};
  dessinerFiche();
 }catch(_){if(FICHE===id)pan.innerHTML=`<p class="empty" style="padding:20px">La fiche n'a pas pu se charger. Vérifie la connexion puis rouvre-la.</p>`}
}
function dessinerFiche(){const pan=document.getElementById("panIn");if(!F||!pan)return;const {d,f}=F,y=pan.scrollTop;
 const lien=str(f[FP.lien]),actif=!!lien;
 const adr=[str(f[FP.adr]).replace(/\s*\(.*?\)\s*/g," ").trim(),str(f[FP.loc]).trim()].filter(Boolean).join(", ");
 const ph=(f.fldBkgAi6Se1YqZ3l||[])[0],img=ph?(ph.thumbnails&&ph.thumbnails.large||ph).url:"";
 let h=`<div class="fi">
 <div class="fi-top">${img?`<img src="${esc(img)}" alt="">`:""}<div>
  <div class="fi-nom">${esc(str(f[FP.nomSite])||titleOf(d))}</div>
  <div class="fi-sub">${adr?esc(adr):manque("adresse manquante")}${d.code?" · "+esc(d.code):""}</div>
  <div class="fi-app">${actif?`<i class="on"></i>App client active`:`<i></i>${isPot(d)?"Pas d'app client (dossier potentiel)":"App client pas encore activée"}`}</div>
 </div></div>
 ${actif?`<a class="btn y fi-voir" href="${esc(lien)}" target="_blank" rel="noopener">Voir comme le client</a>`:""}
 <nav class="fi-nav">${[["lieu","Lieu"],["prog","Programme"],["plan","Planning"],["cr","Comptes rendus"],["tech","Technique"],["cli","Client"]].map(([k,l])=>`<button data-fa="ancre" data-k="${k}">${l}</button>`).join("")}</nav>`;
 // Lieu
 h+=volet("lieu","Lieu",oeil,FED==="lieu"?champs([[FP.adr,"Adresse du projet"],[FP.loc,"Localité"],[FP.parc,"Parcelles cadastrales"]],f):
  `<dl class="fi-dl"><dt>Adresse</dt><dd>${str(f[FP.adr]).trim()?esc(str(f[FP.adr])):manque("à compléter")}</dd><dt>Localité</dt><dd>${str(f[FP.loc]).trim()?esc(str(f[FP.loc])):manque("à compléter")}</dd>
  ${str(f[FP.parc]).trim()?`<dt>Parcelle</dt><dd>${esc(str(f[FP.parc]))}</dd>`:""}${str(f[FP.affect]).trim()?`<dt>Plan de secteur</dt><dd>${esc(str(f[FP.affect]))}</dd>`:""}</dl>`,true);
 // Programme
 const dep=str(f[FP.depart]),auj=str(f[FP.auj]),bud=str(f[FP.budget]),val=str(f[FP.valide]).slice(0,10);
 h+=volet("prog","Programme",oeil,FED==="prog"?champs([[FP.depart,"Au départ",5],[FP.valide,"Départ validé le","date"],[FP.auj,"Aujourd'hui",5],[FP.budget,"Budget",2]],f):
  `<div class="fi-h">Au départ${val?` · validé le ${sd(val)}`:""}</div>${dep.trim()?`<ul class="fi-ul">${lignesHTML(dep)}</ul>`:`<p>${manque("à formuler lors de la première rencontre")}</p>`}
  <div class="fi-h">Aujourd'hui</div>${auj.trim()?`<ul class="fi-ul">${lignesHTML(auj)}</ul>`:`<p class="fi-mut">Rien n'a bougé depuis le départ.</p>`}
  <div class="fi-h">Budget</div>${bud.trim()?`<p>${esc(bud)}</p>`:`<p>${manque("pas encore de budget")}</p>`}`,true);
 // Planning (même lecture que l'app client)
 h+=volet("plan","Planning",oeil,planningHTML(d.id),false,`<button class="fi-lk" data-fa="gantt">Planning complet</button>`);
 // Comptes rendus
 h+=volet("cr","Comptes rendus",oeil,crHTML(),false);
 // Fiche technique
 h+=volet("tech","Fiche technique",studio,ftHTML(),false);
 // Client
 h+=volet("cli","Le client",oeil,clientHTML(),false);
 h+=`<p class="fi-foot">Mêmes données que l'app du client. Ce que tu corriges ici, il le voit aussi.</p></div>`;
 pan.innerHTML=h;pan.scrollTop=y;
 pan.querySelectorAll("textarea").forEach(t=>{t.style.height="auto";t.style.height=Math.max(t.scrollHeight,40)+"px"});
}
function volet(k,titre,tag,corps,modifiable,extra){const ed=FED===k;
 return `<section class="fi-v" id="fi-${k}"><div class="fi-vh"><h3>${titre}</h3>${tag}<span class="fi-sp"></span>${extra||""}${modifiable?(ed?`<button class="fi-lk" data-fa="annuler">Annuler</button><button class="btn y fi-ok" data-fa="ok" data-k="${k}">Enregistrer</button>`:`<button class="fi-lk fi-mod" data-fa="mod" data-k="${k}">Modifier</button>`):""}</div>${corps}</section>`}
function champs(L,f){return `<div class="fi-form">${L.map(([id,l,t])=>`<label><span>${l}</span>${t==="date"?`<input type="date" data-ff="${id}" value="${esc(str(f[id]).slice(0,10))}">`:`<textarea data-ff="${id}" rows="${t||1}">${esc(str(f[id]))}</textarea>`}</label>`).join("")}<p class="fi-mut">Une ligne par point. « Étiquette : texte » s'affiche en gras chez le client.</p></div>`}
function planningHTML(id){const DONE=["Réalisé","À facturer","Facturé","Payé"],T=today();
 const L=etapesOf(id).filter(e=>e.statut!=="Abandonné").map(e=>{const a=(e.debut||e.fin||e.date).slice(0,10),b=(e.fin||e.date||e.debut).slice(0,10);return{n:e.phase||e.libelle||"Étape",a,b,s:e.statut}}).filter(x=>x.a);
 // une ligne par phase, comme chez le client
 const ph=[];L.forEach(x=>{const p=ph.find(y=>y.n===x.n);if(p){if(x.a<p.a)p.a=x.a;if(x.b>p.b)p.b=x.b;p.s=p.s&&DONE.includes(p.s)&&DONE.includes(x.s)?p.s:x.s}else ph.push(Object.assign({},x))});
 if(!ph.length)return`<p>${manque("pas encore de planning dans l'Échéancier")}</p>`;
 ph.sort((a,b)=>a.a.localeCompare(b.a));ph.forEach(x=>x.k=DONE.includes(x.s)||x.b<T?"done":x.a<=T?"cur":"next");
 if(!ph.some(x=>x.k==="cur")){const n=ph.find(x=>x.k==="next");if(n)n.k="cur"}
 const t0=dayNum(ph[0].a),t1=Math.max(dayNum(T),...ph.map(x=>dayNum(x.b)))+15,sp=Math.max(1,t1-t0),pc=s=>((dayNum(s)-t0)/sp*100).toFixed(2)+"%";
 const SH={"Permis d'urbanisme":"Permis","Dossier d'exécution":"Exécution","Suivi de chantier":"Chantier"};
 return `<div class="fi-g">${ph.map(x=>`<div class="fi-gr ${x.k}" title="${esc(x.n)} : ${sd(x.a)} – ${sd(x.b)}"><span>${esc(SH[x.n]||x.n)}</span><div><i style="left:${pc(x.a)};width:max(6px,calc(${pc(x.b)} - ${pc(x.a)}))"></i>${dayNum(T)>=t0?`<b style="left:${pc(T)}"></b>`:""}</div><small>${x.k==="done"?"fait":sd(x.a)+" → "+sd(x.b)}</small></div>`).join("")}</div>`}
function crHTML(){const C=F.cr;if(!C.length)return`<p class="fi-mut">Pas encore de compte rendu. Le client voit : « le premier compte rendu apparaîtra ici après notre prochaine réunion ».</p>`;
 let asks=[];
 const out=C.map((c,i)=>{let pts=[];try{pts=JSON.parse(c[FCR.points]||"[]")}catch(_){}if(!Array.isArray(pts))pts=[];
  if(i===0)pts.forEach(p=>{if(/\b(MO|client|maître d'ouvrage)\b/i.test(String(p.qui||""))&&!/clôtur/i.test(p.statut||""))asks.push(p.titre+(p.action?" · "+p.action:""))});
  const st=str(c[FCR.statut]),k="cr:"+FICHE+":"+i,op=i===0?!isOpen(k):isOpen(k);
  return `<div class="fi-cr${op?" op":""}"><button data-fa="cr" data-k="${k}" data-first="${i===0}"><div><b>${str(c[FCR.type])==="Chantier"?"Visite de chantier":"Compte rendu"} n° ${String(c[FCR.num]||"").padStart(2,"0")} · ${sd(str(c[FCR.date]))}</b><small>${esc(str(c[FCR.objet]).replace(/^Réunion client\s*[—-]\s*/,""))}${st&&st!=="Envoyé"?` · <em>${esc(st)}, pas encore envoyé</em>`:""}</small></div><svg class="fi-chev${op?"":" r"}" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
  ${op?`<div class="fi-pts">${pts.map(p=>`<div><b>${esc(p.titre)}</b>${p.statut?` <span class="fi-chip">${esc(p.statut)}</span>`:""}<span>${esc([p.constat,p.action].filter(Boolean).join(" "))}</span></div>`).join("")||`<p class="fi-mut">Le détail est dans le PDF.</p>`}${c[FCR.prochaine]?`<p class="fi-mut">Prochaine rencontre : ${sd(str(c[FCR.prochaine]))}</p>`:""}</div>`:""}</div>`}).join("");
 return (asks.length?`<div class="fi-ask"><b>Le client voit « à faire de votre côté »</b><ul>${asks.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></div>`:"")+out}
function ftHTML(){if(!F.ft.length)return`<p class="fi-mut">Pas encore de choix techniques pour ce dossier.</p>`;
 const L=F.ft.slice().sort((a,b)=>(DOMAINES.indexOf(str(a[FFT.domaine]))-DOMAINES.indexOf(str(b[FFT.domaine])))||((a[FFT.ordre]||0)-(b[FFT.ordre]||0)));
 const G=[];L.forEach(x=>{const k=str(x[FFT.domaine])||"Autres";let g=G.find(y=>y.k===k);if(!g)G.push(g={k,l:[]});g.l.push(x)});
 return G.map(g=>`<div class="fi-h">${esc(g.k)}</div><dl class="fi-dl">${g.l.map(x=>{const st=str(x[FFT.statut]);return`<dt>${esc(str(x[FFT.rubrique])||"·")}</dt><dd>${esc(str(x[FFT.choix]))}${st&&st!=="Retenu"?` <span class="fi-chip${st==="À trancher"?" y":""}">${esc(st)}</span>`:""}${str(x[FFT.detail]).trim()?`<small>${esc(str(x[FFT.detail]))}</small>`:""}</dd>`}).join("")}</dl>`).join("")}
function clientHTML(){if(!F.co.length)return`<p>${manque("aucun contact client lié au dossier")}</p>`;
 return F.co.map(c=>{const v=k=>str(c[FC[k]]).trim(),val=v("valide").slice(0,10);
  const nom=[v("prenom"),v("nom")].filter(Boolean).join(" ")||v("org");
  const adr=[v("rue"),[v("cp"),v("loc")].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return `<dl class="fi-dl"><dt>Demandeur</dt><dd>${nom?esc(nom):manque("nom manquant")}</dd>
   <dt>E-mail</dt><dd>${v("email")?`<a href="mailto:${esc(v("email"))}">${esc(v("email"))}</a>`:manque("manquant")}</dd>
   <dt>Téléphone</dt><dd>${v("tel")?`<a href="tel:${esc(v("tel").replace(/\s/g,""))}">${esc(v("tel"))}</a>`:manque("manquant")}</dd>
   <dt>Adresse</dt><dd>${adr?esc(adr):manque("manquante")}</dd>
   ${v("p2")||v("n2")?`<dt>2e demandeur</dt><dd>${esc([v("p2"),v("n2")].join(" ").trim())}</dd>`:""}
   <dt>Infos</dt><dd>${val?`validées par le client le ${sd(val)}`:manque("pas encore validées par le client")}</dd></dl>`}).join("")}
function wireFiche(pan){
 pan.onclick=async e=>{const b=e.target.closest("[data-fa]");if(!b||!F&&b.dataset.fa!=="gantt")return;const a=b.dataset.fa;
  if(a==="ancre"){const t=pan.querySelector("#fi-"+b.dataset.k);if(t)pan.scrollTo({top:t.offsetTop-54,behavior:"smooth"})}
  else if(a==="gantt"){B.go("planning")}
  else if(a==="mod"){FED=b.dataset.k;dessinerFiche();const t=pan.querySelector("#fi-"+FED+" textarea");if(t)t.focus()}
  else if(a==="annuler"){FED=null;dessinerFiche()}
  else if(a==="cr"){const k=b.dataset.k;tog("ouverts",k);dessinerFiche()}
  else if(a==="ok"){const fields={},prev={};pan.querySelectorAll(`#fi-${b.dataset.k} [data-ff]`).forEach(x=>{const id=x.dataset.ff,old=str(F.f[id]),nv=x.type==="date"?x.value:x.value.replace(/\s+$/,"");
    if(nv!==(x.type==="date"?old.slice(0,10):old)){fields[id]=nv===""?null:nv;prev[id]=F.f[id]===undefined?null:F.f[id]}});
   if(!Object.keys(fields).length){FED=null;dessinerFiche();return}
   b.disabled=true;const old=Object.assign({},F.f);Object.assign(F.f,fields);FED=null;dessinerFiche();
   try{await B.ecrire(TP,F.id,fields,{label:(b.dataset.k==="prog"?"Programme":"Lieu")+" de "+titleOf(F.d)+" modifié",prev})}
   catch(_){F.f=old;dessinerFiche();B.toast("Pas enregistré. Vérifie la connexion puis réessaie.")}}
 }}

/* ---------- style propre à la page ---------- */
function css(){if(document.getElementById("css-daily"))return;const s=document.createElement("style");s.id="css-daily";s.textContent=`
:is(#p-daily,#p-taches) .card{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:none}
:is(#p-daily,#p-taches) .ph{align-items:center}
:is(#p-daily,#p-taches) .dl-dot{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none;margin-right:6px}
:is(#p-daily,#p-taches) .dl-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
:is(#p-daily,#p-taches) .dl-bar .seg button{min-height:34px;display:inline-flex;align-items:center}
:is(#p-daily,#p-taches) .dl-blk{padding:0;overflow:hidden;margin-bottom:12px;display:grid;grid-template-columns:310px minmax(0,1fr);position:relative}
:is(#p-daily,#p-taches) .dl-band{position:absolute;left:0;right:0;top:0;height:4px;background:var(--gc)}
:is(#p-daily,#p-taches) .dl-side{padding:16px 16px 14px;background:#fff;border-right:1px solid var(--line)}
:is(#p-daily,#p-taches) .dl-hd{display:flex;gap:12px;align-items:center;width:100%;border:0;background:none;padding:0;text-align:left}
:is(#p-daily,#p-taches) .dl-hd b{font-size:15.5px;line-height:1.25;word-break:break-word;display:block}
:is(#p-daily,#p-taches) .dl-hd>div{flex:1}
:is(#p-daily,#p-taches) .dl-meta{display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin-top:3px;align-items:center}
:is(#p-daily,#p-taches) .dl-g{display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--gc)}:is(#p-daily,#p-taches) .dl-g:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--gc)}
:is(#p-daily,#p-taches) .dl-chev{width:18px;height:18px;stroke:var(--mut);fill:none;stroke-width:2;flex:none;transition:transform .2s}
:is(#p-daily,#p-taches) .dl-blk.fold .dl-hd .dl-chev,:is(#p-daily,#p-taches) .dl-chev.r{transform:rotate(-90deg)}
:is(#p-daily,#p-taches) .dl-etat{display:flex;gap:6px;align-items:center;font-size:12.5px;margin-top:10px;white-space:nowrap;overflow:hidden}
:is(#p-daily,#p-taches) .dl-etat i{width:9px;height:9px;border-radius:50%;flex:none}:is(#p-daily,#p-taches) .dl-etat span{color:var(--mut);overflow:hidden;text-overflow:ellipsis}
:is(#p-daily,#p-taches) .dl-tl{display:flex;gap:2px;width:100%;border:0;background:none;padding:0;margin-top:12px;text-align:left}
:is(#p-daily,#p-taches) .dl-ph{flex-basis:0;min-width:0}
:is(#p-daily,#p-taches) .dl-phb{height:20px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;position:relative;overflow:hidden}
:is(#p-daily,#p-taches) .dl-phb.done{background:${KC.neutre};color:#151613}:is(#p-daily,#p-taches) .dl-phb.now{background:${KC.facture};color:#fff}:is(#p-daily,#p-taches) .dl-phb.next{background:rgba(21,22,19,.07);color:var(--mut)}
:is(#p-daily,#p-taches) .dl-phb i{position:absolute;top:0;bottom:0;width:2px;background:var(--y)}
:is(#p-daily,#p-taches) .dl-ph span{display:block;font-size:10px;color:var(--mut);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:is(#p-daily,#p-taches) .dl-tl:hover .dl-phb{filter:brightness(1.05)}
:is(#p-daily,#p-taches) .dl-bill{margin-top:12px;font-size:12.5px;color:var(--mut)}
:is(#p-daily,#p-taches) .dl-bill>button{display:flex;gap:4px;align-items:flex-start;border:0;background:none;padding:0;text-align:left;color:inherit;font-size:12.5px}
:is(#p-daily,#p-taches) .dl-bill>button b{color:var(--ink)}:is(#p-daily,#p-taches) .dl-bill .dl-chev{width:15px;height:15px;margin-top:1px}
:is(#p-daily,#p-taches) .dl-bill ul{list-style:none;margin:6px 0 0;padding:0 0 0 19px}
:is(#p-daily,#p-taches) .dl-bill li{padding:5px 0;border-top:1px solid var(--line)}:is(#p-daily,#p-taches) .dl-bill li:first-child{border-top:0}
:is(#p-daily,#p-taches) .dl-bill li div{display:flex;justify-content:space-between;gap:8px;color:var(--ink)}:is(#p-daily,#p-taches) .dl-bill li div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(#p-daily,#p-taches) .dl-main{min-width:0;padding:4px 0}
:is(#p-daily,#p-taches) .dl-sum{border:0;background:none;padding:18px;color:var(--mut);font-size:14px;text-align:left;width:100%;height:100%}:is(#p-daily,#p-taches) .dl-sum.late{color:var(--red)}
:is(#p-daily,#p-taches) .dl-ul{list-style:none;margin:0;padding:0}
:is(#p-daily,#p-taches) .dl-t{display:grid;grid-template-columns:64px 30px minmax(0,1.3fr) 96px minmax(0,1.4fr) 40px;grid-template-areas:"who chk txt date note end";gap:4px 10px;padding:7px 14px;border-bottom:1px solid var(--line);align-items:start;transition:background .2s}
:is(#p-daily,#p-taches) .dl-t:hover{background:rgba(255,255,255,.6)}
:is(#p-daily,#p-taches) .dl-who{grid-area:who;display:flex;gap:4px;padding-top:2px}
:is(#p-daily,#p-taches) .dl-p{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--faint);font-size:11.5px;font-weight:700;padding:0;transition:all .15s}
:is(#p-daily,#p-taches) .dl-p.h[aria-pressed=true]{background:${CH};border-color:${CH};color:#fff}:is(#p-daily,#p-taches) .dl-p.b[aria-pressed=true]{background:${CB};border-color:${CB};color:#fff}
:is(#p-daily,#p-taches) .dl-chk{grid-area:chk;width:30px;height:30px;border:0;background:none;padding:0;display:grid;place-items:center}
:is(#p-daily,#p-taches) .dl-chk span{width:24px;height:24px;border-radius:7px;border:1.6px solid #b9bbb3;display:grid;place-items:center;transition:all .2s;background:#fff}
:is(#p-daily,#p-taches) .dl-chk:hover span{border-color:${CG};background:rgba(77,101,83,.1)}:is(#p-daily,#p-taches) .dl-chk:hover svg{stroke:${CG}}
:is(#p-daily,#p-taches) .dl-chk svg{width:15px;height:15px;stroke:#c9cbc3;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;transition:stroke .2s}:is(#p-daily,#p-taches) .dl-t.done .dl-chk svg{stroke:#fff}:is(#p-daily,#p-taches) .dl-ok{display:inline-block;margin-top:3px;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:${CG}}:is(#p-daily,#p-taches) .dl-t.out{opacity:0;transform:translateX(16px);transition:all .18s}
:is(#p-daily,#p-taches) .dl-t.done .dl-chk span{background:${CG};border-color:${CG};animation:dlpop .3s var(--ease)}
@keyframes dlpop{50%{transform:scale(1.2)}}
:is(#p-daily,#p-taches) .dl-txt{grid-area:txt;padding-top:3px}
:is(#p-daily,#p-taches) .dl-ta{display:block;width:100%;border:0;background:transparent;padding:0;resize:none;overflow:hidden;font-size:15px;line-height:1.4;outline:none;border-radius:4px}
:is(#p-daily,#p-taches) .dl-ta:focus{background:rgba(227,185,21,.09);box-shadow:0 0 0 3px rgba(227,185,21,.09)}
:is(#p-daily,#p-taches) .dl-nom{font-weight:500}
:is(#p-daily,#p-taches) .dl-t.done .dl-nom{text-decoration:line-through;color:var(--faint)}
:is(#p-daily,#p-taches) .dl-t.done{background:rgba(77,101,83,.04)}
:is(#p-daily,#p-taches) .dl-ctx{font-size:12.5px;color:var(--mut);margin-top:1px}
:is(#p-daily,#p-taches) .dl-date{grid-area:date;padding-top:3px}
:is(#p-daily,#p-taches) .dl-date button{border:0;background:none;padding:0;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--ink)}
:is(#p-daily,#p-taches) .dl-date button.late{color:var(--red)}:is(#p-daily,#p-taches) .dl-date button.empty{color:var(--faint);font-weight:400}
:is(#p-daily,#p-taches) .dl-din{width:100%;border:1px solid var(--line);border-radius:8px;padding:3px 5px;font-size:13.5px;background:#fff}
:is(#p-daily,#p-taches) .dl-note{grid-area:note;padding-top:4px}:is(#p-daily,#p-taches) .dl-note .dl-ta:not(:focus){max-height:8.6em;overflow-y:auto}:is(#p-daily,#p-taches) .dl-note .dl-ta{font-size:13.5px;color:var(--mut)}
:is(#p-daily,#p-taches) .dl-end{grid-area:end;text-align:right}
:is(#p-daily,#p-taches) .dl-del{border:0;background:none;padding:0;width:32px;height:32px;display:inline-grid;place-items:center;border-radius:8px}:is(#p-daily,#p-taches) .dl-del svg{width:18px;height:18px;fill:none;stroke:#9a9c94;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}:is(#p-daily,#p-taches) .dl-del:hover{background:rgba(194,65,12,.08)}:is(#p-daily,#p-taches) .dl-del:hover svg{stroke:${CR}}
:is(#p-daily,#p-taches) .dl-del.c{color:var(--red);font-size:13px;font-weight:700}
:is(#p-daily,#p-taches) .dl-more{display:none;border:0;background:none;padding:0;width:40px;height:40px;place-items:center}
:is(#p-daily,#p-taches) .dl-more svg{width:20px;height:20px;fill:var(--mut)}
@media (hover:hover){:is(#p-daily,#p-taches) .dl-date button.empty,:is(#p-daily,#p-taches) .dl-note.empty,:is(#p-daily,#p-taches) .dl-del{opacity:0;transition:opacity .15s}
 :is(#p-daily,#p-taches) .dl-t:hover .dl-date button.empty,:is(#p-daily,#p-taches) .dl-t:focus-within .dl-date button.empty,:is(#p-daily,#p-taches) .dl-t:hover .dl-note.empty,:is(#p-daily,#p-taches) .dl-t:focus-within .dl-note.empty,:is(#p-daily,#p-taches) .dl-t:hover .dl-del,:is(#p-daily,#p-taches) .dl-t:focus-within .dl-del,:is(#p-daily,#p-taches) .dl-del.c{opacity:1}}
:is(#p-daily,#p-taches) .dl-add{display:flex;gap:10px;align-items:center;padding:6px 14px 6px 118px;opacity:0;transition:opacity .15s}:is(#p-daily,#p-taches) .dl-blk:hover .dl-add,:is(#p-daily,#p-taches) .dl-sub:hover .dl-add,:is(#p-daily,#p-taches) .dl-add:focus-within{opacity:1}@media (hover:none){:is(#p-daily,#p-taches) .dl-add{opacity:.6}:is(#p-daily,#p-taches) .dl-add:focus-within{opacity:1}}
:is(#p-daily,#p-taches) .dl-add span{color:var(--faint);font-size:18px;width:20px;text-align:center}
:is(#p-daily,#p-taches) .dl-add input{flex:1;border:0;background:none;padding:8px 0;font-size:15px;outline:none}
:is(#p-daily,#p-taches) .dl-add input::placeholder{color:var(--faint)}
:is(#p-daily,#p-taches) .dl-sub+.dl-sub{border-top:1px solid var(--line)}
:is(#p-daily,#p-taches) .dl-subh{padding:12px 14px 4px;font-size:13px;font-weight:600;color:var(--mut)}:is(#p-daily,#p-taches) .dl-subh span{color:var(--faint);margin-left:4px}
:is(#p-daily,#p-taches) h2.dl-bk button{border:0;background:none;padding:0;display:inline-flex;align-items:center;gap:4px;font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;min-height:32px}
:is(#p-daily,#p-taches) h2.dl-bk.red{color:var(--red)}
:is(#p-daily,#p-taches) .dl-arch-sum{text-transform:none;letter-spacing:0;font-weight:400}
:is(#p-daily,#p-taches) .dl-plist{padding:2px 0}
:is(#p-daily,#p-taches) .dl-plist .dl-t:last-child,:is(#p-daily,#p-taches) .dl-plist .dl-r:last-child{border-bottom:0}
:is(#p-daily,#p-taches) .dl-r{display:flex;gap:12px;align-items:center;padding:9px 14px;border-bottom:1px solid var(--line)}
:is(#p-daily,#p-taches) .dl-r>div{flex:1}:is(#p-daily,#p-taches) .dl-r s{color:var(--mut)}:is(#p-daily,#p-taches) .dl-r small{display:block;color:var(--faint);font-size:12.5px}
:is(#p-daily,#p-taches) .dl-r .btn{font-size:13px;padding:8px 12px;white-space:nowrap}
:is(#p-daily,#p-taches) .dl-arch{display:flex;gap:12px;align-items:flex-start}:is(#p-daily,#p-taches) .dl-arch>div{flex:1}:is(#p-daily,#p-taches) .dl-arch b{font-size:14.5px}
#p-daily{container-type:inline-size}
@container (max-width:980px){:is(#p-daily,#p-taches) .dl-blk{grid-template-columns:1fr}:is(#p-daily,#p-taches) .dl-side{border-right:0!important;border-bottom:1px solid var(--line)}}
.fi-cr .fi-chev{width:18px;height:18px;stroke:var(--mut);fill:none;stroke-width:2;flex:none;transition:transform .2s}.fi-cr .fi-chev.r{transform:rotate(-90deg)}
:is(#p-daily,#p-taches) .dl-n{font-weight:500;color:var(--mut);margin-left:2px;font-size:12.5px}
:is(#p-daily,#p-taches) .dl-fiche{display:flex;align-items:center;gap:8px;width:100%;margin-top:14px;padding:9px 12px;border:.5px solid rgba(60,60,67,.2);border-radius:10px;background:#fff;font-size:13.5px;font-weight:600;text-align:left;transition:background .15s,border-color .15s}
:is(#p-daily,#p-taches) .dl-fiche svg{width:18px;height:18px;stroke:var(--ink);fill:none;stroke-width:1.4;flex:none}
:is(#p-daily,#p-taches) .dl-fiche span{font-weight:400;color:var(--mut);font-size:12.5px;margin-left:auto}
:is(#p-daily,#p-taches) .dl-fiche+.dl-fiche{margin-top:8px}
:is(#p-daily,#p-taches) .dl-fiche:hover{background:#FAFAF7}
:is(#p-daily,#p-taches) .dl-fiche[aria-pressed=true]{border-color:var(--y);box-shadow:0 0 0 2px rgba(227,185,21,.35)}
#p-daily .dl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:28px;grid-auto-flow:row dense;align-items:start;padding-bottom:90px}
#p-daily .dl-grid>.dl-blk.fold .dl-side{padding:22px 24px 20px!important}#p-daily .dl-grid>.dl-blk.fold .dl-sum{padding:14px 24px!important}
#p-taches .tk-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 24px;max-width:640px}
#p-taches .tk-k div{border:1px solid rgba(21,22,19,.09);border-radius:12px;padding:12px 16px;background:#fff}
#p-taches .tk-k b{display:block;font-size:28px;font-weight:700;letter-spacing:-.02em;line-height:1}#p-taches .tk-k span{font-size:13px;color:var(--mut)}
#p-taches .tk-k .late b{color:var(--red)}
#p-taches .tk-map{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:28px;align-items:start;padding-bottom:90px}
#p-taches .tk-ch{display:flex;align-items:baseline;gap:10px;margin:0 0 10px}#p-taches .tk-ch h2{font-size:19px;margin:0;font-weight:650;letter-spacing:-.01em}#p-taches .tk-ch small{color:var(--faint);font-size:12.5px}
#p-taches .tk-il{list-style:none;margin:0;padding:0}
#p-taches .tk-i{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:14px 18px;border-top:1px solid var(--line)}#p-taches .tk-i:first-child{border-top:0}
#p-taches .tk-it{font-weight:560;font-size:15px;line-height:1.35}
#p-taches .tk-im{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:flex-start}
#p-taches .tk-c{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:rgba(21,22,19,.06);white-space:nowrap}
#p-taches .tk-ip{grid-column:1/-1;margin:0;font-size:13.5px;color:var(--mut);line-height:1.45}#p-taches .tk-ip b{color:var(--ink);font-weight:600}
#p-taches .tk-id{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#p-taches .tk-d{display:inline-flex;gap:5px;align-items:center;font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;border:1px solid rgba(21,22,19,.12);background:#fff;cursor:default}#p-taches .tk-d i{font-style:normal;color:var(--y);font-weight:700}
#p-taches .tk-v{padding:16px 18px;margin:0;color:var(--mut);font-size:14px}
#p-taches .tk-f{padding:12px 18px 16px;border-top:1px solid var(--line)}#p-taches .tk-f button{border:0;background:var(--ink);color:#fff;border-radius:999px;padding:8px 16px;font-weight:600;font-size:13.5px}
@media(max-width:900px){#p-taches .tk-map{grid-template-columns:1fr}}
@media(max-width:640px){#p-taches .tk-i{grid-template-columns:1fr}#p-taches .tk-im{justify-content:flex-start}#p-taches .tk-k b{font-size:22px}}
#p-taches .dl-tk{padding:0;margin-bottom:24px;overflow:hidden}#p-taches .dl-tkh{display:flex;align-items:baseline;gap:12px;padding:18px 22px 10px}#p-taches .dl-tkh b{font-size:17px}#p-taches .dl-tkh span{font-size:13px;color:var(--mut)}
#p-daily .dl-grid>.dl-blk{margin:0!important;height:100%}
#p-daily .dl-grid>.dl-blk.fold{grid-template-columns:1fr!important}
#p-daily .dl-grid>.dl-blk.fold .dl-side{border-right:0!important;border-bottom:1px solid rgba(21,22,19,.08)}
#p-daily .dl-grid>.dl-blk.fold .dl-sum{padding:12px 16px;height:auto}
#p-daily .dl-grid>.dl-blk:not(.fold){grid-column:1/-1;height:auto}
#p-daily .dl-grid>.dl-blk.dl-admin{order:9999}
:is(#p-daily,#p-taches) .dl-btns{display:flex;gap:8px;margin-top:12px}
@media (max-width:700px){#p-daily .dl-grid{gap:12px;grid-template-columns:1fr}#p-daily .dl-grid>.dl-blk.fold .dl-tl,#p-daily .dl-grid>.dl-blk.fold .dl-bill,#p-daily .dl-grid>.dl-blk.fold .dl-btns{display:none}
 #p-daily .dl-grid>.dl-blk.fold .dl-side{padding:12px 14px 10px!important}#p-daily .dl-grid>.dl-blk.fold .dl-etat{margin-top:6px}#p-daily .dl-grid>.dl-blk.fold .dl-sum{padding:9px 14px!important;font-size:13px}}
:is(#p-daily,#p-taches) .dl-btns .dl-fiche{margin-top:0!important;width:auto;flex:1}
:is(#p-daily,#p-taches) .dl-blk.sel{border-color:var(--y)!important;box-shadow:0 0 0 2px rgba(227,185,21,.3)!important}
.fi{padding:0 0 30px;font-size:14px}
.fi-top{display:flex;gap:14px;align-items:center;padding:16px 18px 6px}
.fi-top img{width:72px;height:72px;object-fit:cover;border-radius:12px;flex:none}
.fi-nom{font-size:19px;font-weight:700;letter-spacing:-.02em;line-height:1.2}
.fi-sub{color:var(--mut);font-size:13.5px;margin-top:2px}
.fi-app{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mut);margin-top:6px}
.fi-app i{width:8px;height:8px;border-radius:50%;background:#C8CBC2}.fi-app i.on{background:#4D6553}
.fi-voir{display:flex!important;justify-content:center;align-items:center;margin:10px 18px 4px;text-decoration:none}
.fi-nav{position:sticky;top:0;z-index:2;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:10px 18px;background:#fff;border-bottom:.5px solid rgba(60,60,67,.12)}
.fi-nav::-webkit-scrollbar{display:none}
.fi-nav button{flex:none;border:0;border-radius:999px;background:var(--fill,rgba(118,118,128,.12));padding:5px 12px;font-size:13px;font-weight:500;white-space:nowrap}
.fi-nav button:hover{background:rgba(118,118,128,.2)}
.fi-v{padding:16px 18px 6px;border-bottom:.5px solid rgba(60,60,67,.1)}
.fi-vh{display:flex;align-items:center;gap:8px;margin-bottom:8px;min-height:30px}
.fi-vh h3{margin:0;font-size:16px;font-weight:650}
.fi-sp{flex:1}
.fi-eye{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#4D6553;background:rgba(77,101,83,.09);border-radius:6px;padding:1px 7px}
.fi-eye svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.6}
.fi-eye.off{color:var(--mut);background:var(--fill2,rgba(118,118,128,.08))}
.fi-lk{border:0;background:none;color:var(--mut);font-size:13px;padding:4px 6px;border-radius:6px}
.fi-lk:hover{color:var(--ink);background:var(--fill2,rgba(118,118,128,.08))}
.fi-mod{opacity:.75}
.fi-ok{min-height:30px!important;padding:5px 14px!important;font-size:13px!important}
.fi-h{font-size:12.5px;font-weight:600;color:var(--mut);margin:12px 0 4px}
.fi-h:first-child{margin-top:0}
.fi-ul{margin:0;padding:0 0 0 16px}.fi-ul li{margin:2px 0}
.fi p{margin:4px 0}
.fi-mut{color:var(--mut);font-size:13px}
.fi-miss{color:#C2410C;font-weight:500}
.fi-dl{display:grid;grid-template-columns:110px minmax(0,1fr);gap:6px 12px;margin:0 0 8px}
.fi-dl dt{color:var(--mut);font-size:13px}.fi-dl dd{margin:0;word-break:break-word}
.fi-dl dd small{display:block;color:var(--mut);font-size:12.5px}
.fi-dl a{color:inherit}
.fi-chip{display:inline-block;font-size:11.5px;border-radius:6px;padding:0 6px;background:var(--fill2,rgba(118,118,128,.1));color:var(--mut);margin-left:4px}
.fi-chip.y{background:var(--ys);color:#7A5E00}
.fi-form label{display:block;margin-bottom:10px}.fi-form label span{display:block;font-size:12.5px;color:var(--mut);margin-bottom:3px}
.fi-form textarea,.fi-form input{width:100%;resize:none;line-height:1.45}
.fi-g{display:flex;flex-direction:column;gap:7px;margin-bottom:8px}
.fi-gr{display:grid;grid-template-columns:86px minmax(0,1fr) 96px;gap:10px;align-items:center;font-size:13px}
.fi-gr>div{position:relative;height:14px;background:rgba(21,22,19,.05);border-radius:4px}
.fi-gr i{position:absolute;top:0;bottom:0;border-radius:4px;background:#C8CBC2}
.fi-gr.cur i{background:#4D6553}.fi-gr.next i{background:rgba(21,22,19,.16)}
.fi-gr b{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--y)}
.fi-gr small{color:var(--mut);font-size:12px;text-align:right;white-space:nowrap}
.fi-gr.cur span{font-weight:600}
.fi-cr{border:.5px solid rgba(60,60,67,.16);border-radius:12px;margin-bottom:8px;overflow:hidden}
.fi-cr>button{display:flex;gap:10px;align-items:center;width:100%;border:0;background:none;padding:10px 12px;text-align:left}
.fi-cr>button>div{flex:1}.fi-cr b{font-size:13.5px}.fi-cr small{display:block;color:var(--mut);font-size:12.5px}
.fi-cr em{color:#8E6FA6;font-style:normal}
.fi-pts{padding:0 12px 10px}.fi-pts>div{padding:6px 0;border-top:.5px solid rgba(60,60,67,.1)}
.fi-pts>div span:last-child{display:block;color:#3c3e38;font-size:13px}
.fi-ask{background:var(--ys);border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13px}.fi-ask ul{margin:4px 0 0;padding-left:16px}
.fi-foot{color:var(--faint);font-size:12px;padding:14px 18px 0}
@media (max-width:820px){.fi-gr{grid-template-columns:70px minmax(0,1fr) 112px}.fi-gr small{font-size:11.5px}.fi-dl{grid-template-columns:96px minmax(0,1fr)}:is(#p-daily,#p-taches) .dl-fiche{min-height:44px}.fi-nav button{padding:7px 13px}}

@media (max-width:820px){
 :is(#p-daily,#p-taches) .dl-blk{grid-template-columns:1fr}
 :is(#p-daily,#p-taches) .dl-side{border-right:0;border-bottom:1px solid var(--line)}
 :is(#p-daily,#p-taches) .dl-t{grid-template-columns:40px minmax(0,1fr) auto 40px;grid-template-areas:"chk txt txt end" ". who date ." ". note note note";padding:6px 8px 8px 6px;gap:2px 6px}
 :is(#p-daily,#p-taches) .dl-chk{width:40px;height:40px}
 :is(#p-daily,#p-taches) .dl-txt{padding-top:9px}
 :is(#p-daily,#p-taches) .dl-p{width:40px;height:40px;font-size:13px}
 :is(#p-daily,#p-taches) .dl-who{gap:6px;padding:0}
 :is(#p-daily,#p-taches) .dl-date{display:flex;align-items:center;justify-content:flex-end}:is(#p-daily,#p-taches) .dl-date button{min-height:40px;padding:0 8px}
 :is(#p-daily,#p-taches) .dl-note.empty{display:none}
 :is(#p-daily,#p-taches) .dl-more{display:grid}:is(#p-daily,#p-taches) .dl-end{display:flex;flex-direction:column;align-items:center}:is(#p-daily,#p-taches) .dl-del{width:40px;height:36px}
 :is(#p-daily,#p-taches) .dl-add{padding:4px 12px 4px 16px}:is(#p-daily,#p-taches) .dl-add input{min-height:40px}
 :is(#p-daily,#p-taches) .dl-r{flex-wrap:wrap}:is(#p-daily,#p-taches) .dl-r .btn{margin-left:42px;min-height:40px}
 :is(#p-daily,#p-taches) .dl-bar .seg button{min-height:40px}
}`;document.head.appendChild(s)}

B.ficheDossier=id=>ouvrirFiche(id);
B.page("daily",{charger:async(el,Bx)=>{PAGE="daily";wire(el);await charger(el)}});
B.page("taches",{charger:async(el,Bx)=>{PAGE="taches";wire(el);await charger(el)}});
})();
