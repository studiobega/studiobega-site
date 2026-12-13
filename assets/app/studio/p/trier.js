/* À trier (13/12/2026) — la table de tri de Benjamin, juste sous Tâches.
   Trois bandes, rien d'autre :
   1. Idées à l'arrache : la table Airtable « Projets à l'arrache », lue en direct (lecture seule).
   2. Vite fait : les petites tâches (≤ 15-20 min) repérées par Claude dans « À faire », à liquider d'un coup.
   3. À retrier : ce qui traîne ou n'est pas à sa place, avec la proposition de Claude.
   RÈGLE (13/12/2026) : cette page n'écrit RIEN dans les bases (Airtable, kDrive). Les « oui / non / plus tard »
   restent sur l'appareil (localStorage) ; « Envoyer à Claude » prépare le message, c'est Claude qui range ensuite,
   une fois la règle levée. Les bandes 2 et 3 sont une photo prise le 13/12/2026 : à refaire quand Benjamin le demande. */
(()=>{const B=window.BEGA,E=B.esc;
const TA="tblXwuCKFqQhog1rQ",FA={idee:"fldmBnSIURSZLABjG",ou:"fld1XBt4HKITGO2XN",com:"flddphmge4jM1F6H1",dos:"fldGNA6gIgkZCp9Ip",le:"fldhKKthVk0rWoWuS",range:"fld4ZC0kSgJkbCRKW"};
const PHOTO="13/12/2026";
// 2. Vite fait — tâches courtes, ouvertes au 13/12 (table À faire). min = estimation Claude.
const VITE=[
 {t:"Lenelle : que fait-on des firmes non manifestées (Apruzzese, Sacrotalux, Houyoux) ?",d:"26.60",q:"B",min:10,le:"2026-12-14",c:"Un mail court, avant la visite du 16/12."},
 {t:"Mail de confirmation de visite à chaque soumissionnaire",d:"26.60",q:"B",min:15,le:"2026-12-15",c:"Brouillons à relire et envoyer : HPS, Ecodream, Kaiser, Picard, DS Stoffels, Tasia."},
 {t:"Proposer une 3e visite (janvier) à Picard et Stoffels",d:"26.60",q:"B",min:10,c:"Un mail par entreprise."},
 {t:"Monsieur Lobet : précompte et versements",d:"",q:"B",min:5,le:"2026-12-12",c:"Échu d'un jour. Une question, un mail."},
 {t:"Suivi du compte rendu MISKO",d:"26.54",q:"?",min:10,le:"2026-12-14",c:"Personne n'est coché sur la tâche : un appel à Gérôme suffit."},
 {t:"Mail de Noël aux clients (récap de l'année)",d:"",q:"B+H",min:15,le:"2026-12-14",c:"Claude écrit le brouillon, vous relisez à deux."},
 {t:"Commander les pins jaunes",d:"",q:"B",min:10,c:"Ronds, plats, mats, jaune BEGA."},
 {t:"Valider 3 sujets de conférence + la bio",d:"",q:"B",min:15,c:"Lecture et oui / non."},
 {t:"Relire le document type « étude par trames » (Oneux, v1)",d:"P79",q:"B",min:20,le:"2026-12-14",c:"Gabarit d'étude transmissible aux communes."},
 {t:"Copier le kDrive sur le SSD BEGAOFF",d:"",q:"B",min:5,le:"2026-12-06",c:"Brancher le SSD et lancer la copie : elle tourne seule."}
];
// 3. À retrier — propositions de Claude. k = verbe court, p = la proposition.
const TRI=[
 {g:"Probablement faits, pas cochés",i:[
  {t:"Réunion du 30/11 : 14 tâches datées du 1er au 11/12 (25.30, 25.34, 25.38, 25.42, 25.43, 26.50, 26.57, 26.63, 26.65, 26.68, 26.69, 26.73, 26.74, 26.75)",k:"Confirmer",p:"Les passer en revue lundi en 5 minutes : fait / redater. Je prépare la liste dans l'ordre des dossiers."},
  {t:"Plaza : appeler Lambert + envoyer à Lenelle la réponse au forum (09/12)",k:"Clore",p:"Le forum et l'addendum ont avancé depuis : à cocher faites si l'addendum est parti."},
  {t:"« Valider les photos chantier auto » (17/11), « Installer kDrive sur l'iPhone » (19/11)",k:"Clore",p:"Les deux sont en place dans les faits."}]},
 {g:"Plus à leur place",i:[
  {t:"« test » (26.60)",k:"Supprimer",p:"Une ligne d'essai."},
  {t:"Valider les pages Charge de travail, Publications, heures par étape (Airtable)",k:"Fusionner",p:"Les pages Airtable sont débranchées : tout tient dans « Valider l'app BEGA page par page »."},
  {t:"« Mails entrants : Claude lit et prépare », « Dates clés dans l'agenda », « Contacts vers les iPhone »",k:"Déplacer",p:"Ce sont des chantiers d'outils, pas des tâches : vers Vision BEGA · étapes (ligne Outils)."},
  {t:"Plaza : note RR06 « points à ajouter » (longue)",k:"Déplacer",p:"C'est de la mémoire de dossier : vers 26.60 › Mémoire, la tâche devient « Rédiger le rapport final de soumission »."},
  {t:"Prospection indépendants : le mail type est dans la tâche",k:"Déplacer",p:"Le texte va dans Gabarits › Offres & contrats (mails types). La tâche devient « Choisir 5 établissements »."}]},
 {g:"Des idées, pas des tâches",i:[
  {t:"Traduire le site en anglais · Fiche Google Maps 1re place · Post « scène dans la scène » · Vidéo sur site (le lieu + la clé) · Paperjam sur 6 mois · Une clé et une image par lieu",k:"Idées",p:"Sans date ni dossier : vers « Idées à l'arrache », à piocher quand il y a du creux."},
  {t:"Mentors (Marvin, Mathilde Mottet) · Soirée entrepreneurs · Podcast Arnaud Ruyssen",k:"Garder",p:"Déjà bien rangés en Pistes dans Vision BEGA. Rien à faire, juste choisir la première à activer."}]},
 {g:"Dates à recaler",i:[
  {t:"Générer le permis · les cahiers des charges · données client vers Archicad · rendus Magnific (tous au 15/04/2027)",k:"Étaler",p:"Quatre gros chantiers le même jour : un par mois de janvier à avril."},
  {t:"« Trancher : honoraires depuis l'offre » (22/11) · « Revoir la nomenclature des dossiers » (01/12)",k:"Trancher",p:"Échus depuis 3 semaines : soit 10 minutes ensemble, soit on les retire."}]}
];
const LS="bega_trier_v1";
let M={};try{M=JSON.parse(localStorage.getItem(LS)||"{}")||{}}catch(_){M={}}
const garder=()=>{try{localStorage.setItem(LS,JSON.stringify(M))}catch(_){}};
const jour=s=>s?B.fShort(s):"";
const passe=s=>s&&s<new Date().toISOString().slice(0,10);
const str=v=>v==null?"":Array.isArray(v)?v.map(x=>x&&x.name?x.name:B.sel(x)).join(", "):typeof v==="object"?B.sel(v):String(v);

const css=`<style>
.tr{max-width:1080px}
.tr-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 26px}
.tr-k div{border:1px solid rgba(21,22,19,.09);border-radius:12px;padding:14px 16px;background:#fff}
.tr-k b{display:block;font-size:30px;font-weight:700;letter-spacing:-.02em;line-height:1}.tr-k span{font-size:13px;color:var(--mut)}
.tr-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:30px 0 10px}
.tr-h h2{font-size:19px;margin:0;font-weight:650;letter-spacing:-.01em}.tr-h small{color:var(--faint);font-size:12.5px}
.tr-l{border:1px solid rgba(21,22,19,.09);border-radius:12px;background:#fff;overflow:hidden}
.tr-r{display:grid;grid-template-columns:1fr auto;gap:6px 14px;padding:13px 16px;border-top:1px solid rgba(21,22,19,.06);align-items:start}
.tr-r:first-child{border-top:0}
.tr-t{font-weight:560;font-size:15px;line-height:1.35}
.tr-p{grid-column:1/-1;font-size:13.5px;color:var(--mut);line-height:1.45}
.tr-p i{font-style:normal;color:var(--ink);font-weight:600;margin-right:6px}
.tr-m{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.tr-d{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:rgba(21,22,19,.06);white-space:nowrap}
.tr-d.late{background:#FDE7DC;color:var(--red)}
.tr-g{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--faint);padding:14px 16px 4px;border-top:1px solid rgba(21,22,19,.06)}
.tr-g:first-child{border-top:0}
.tr-b{grid-column:1/-1;display:flex;gap:6px}
.tr-b button{white-space:nowrap;border:1px solid rgba(21,22,19,.12);background:#fff;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:550;color:var(--ink)}
.tr-b button[aria-pressed=true].oui{background:var(--y);border-color:var(--y)}
.tr-b button[aria-pressed=true].non{background:var(--ink);border-color:var(--ink);color:#fff}
.tr-b button[aria-pressed=true].tard{background:rgba(21,22,19,.08)}
.tr-r.vu{opacity:.55}
.tr-r.vu .tr-t{text-decoration:line-through;text-decoration-color:rgba(21,22,19,.3)}
.tr-c{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-top:28px;padding:14px 16px;border:1px dashed rgba(21,22,19,.18);border-radius:12px;font-size:13.5px;color:var(--mut)}
.tr-c button{border:0;background:var(--ink);color:#fff;border-radius:999px;padding:9px 16px;font-weight:600;font-size:14px}
.tr-vide{padding:16px;color:var(--mut);font-size:14px}
@media(max-width:640px){.tr-k b{font-size:24px}.tr-r{grid-template-columns:1fr}.tr-m{justify-content:flex-start}}
</style>`;

function choix(id,opts){const v=M[id]||"";return `<div class="tr-b" data-id="${E(id)}">${opts.map(([k,l])=>`<button class="${k}" data-v="${k}" aria-pressed="${v===k}">${l}</button>`).join("")}</div>`}

async function charger(el){
 el.innerHTML=css+`<div class="tr"><div class="ph"><div><h1>À trier</h1><p class="sub">Les idées notées en vol, les petites choses à liquider, et ce qui mérite une autre place.</p></div></div><div class="sk" style="height:300px"></div></div>`;
 let A=[];try{A=(await B.lire(TA,{},{frais:1})).map(r=>{const f=r.fields;return{id:r.id,idee:str(f[FA.idee]),ou:str(f[FA.ou]),com:str(f[FA.com]),dos:str(f[FA.dos]),le:str(f[FA.le]).slice(0,10),range:f[FA.range]===true}}).filter(x=>!x.range&&x.idee)}catch(_){A=null}
 if(A)A.sort((a,b)=>(b.le||"").localeCompare(a.le||""));
 const nTri=TRI.reduce((s,g)=>s+g.i.length,0),minTot=VITE.reduce((s,x)=>s+x.min,0);
 const idees=A===null?`<div class="tr-vide">La table « Projets à l'arrache » ne répond pas pour le moment.</div>`:A.length?A.map(a=>{const ou=a.ou.split(/\n+/).filter(Boolean);return `<div class="tr-r${M["a"+a.id]==="non"||M["a"+a.id]==="oui"?" vu":""}">
  <div class="tr-t">${E(a.idee)}</div><div class="tr-m">${a.dos?`<span class="tr-d">${E(a.dos)}</span>`:""}${a.le?`<span class="tr-d">${jour(a.le)}</span>`:""}</div>
  <div class="tr-p">${ou.map((l,j)=>`${j===0?'<i>Claude</i>':""}${E(l)}`).join("<br>")}</div>
  ${a.com?`<div class="tr-p"><i>Toi</i>${E(a.com)}</div>`:""}
  ${choix("a"+a.id,[["oui","On range"],["tard","On en parle"],["non","On oublie"]])}</div>`}).join(""):`<div class="tr-vide">Rien en attente. Une idée ? Le bouton Claude en bas à droite : « note à l'arrache : … ».</div>`;
 const vite=VITE.map((x,i)=>{const id="v"+i;return `<div class="tr-r${M[id]==="oui"?" vu":""}"><div class="tr-t">${E(x.t)}</div>
  <div class="tr-m">${x.d?`<span class="tr-d">${E(x.d)}</span>`:""}<span class="tr-d">${x.min} min</span>${x.le?`<span class="tr-d${passe(x.le)?" late":""}">${jour(x.le)}</span>`:""}<span class="tr-d">${E(x.q)}</span></div>
  <div class="tr-p">${E(x.c)}</div>${choix(id,[["oui","Fait"],["tard","Plus tard"]])}</div>`}).join("");
 const tri=TRI.map((g,gi)=>`<div class="tr-g">${E(g.g)}</div>`+g.i.map((x,i)=>{const id=`t${gi}_${i}`;return `<div class="tr-r${M[id]==="oui"||M[id]==="non"?" vu":""}"><div class="tr-t">${E(x.t)}</div><div class="tr-m"><span class="tr-d">${E(x.k)}</span></div>
  <div class="tr-p"><i>Claude</i>${E(x.p)}</div>${choix(id,[["oui","D'accord"],["non","Non"],["tard","On en parle"]])}</div>`}).join("")).join("");
 el.innerHTML=css+`<div class="tr"><div class="ph"><div><h1>À trier</h1><p class="sub">Les idées notées en vol, les petites choses à liquider, et ce qui mérite une autre place.</p></div></div>
 <div class="tr-k"><div><b>${A?A.length:"–"}</b><span>idées à l'arrache</span></div><div><b>${VITE.length}</b><span>vite faits · ${String(Math.round(minTot/6)/10).replace(".",",")} h en tout</span></div><div><b>${nTri}</b><span>propositions de rangement</span></div></div>
 <div class="tr-h"><h2>Idées à l'arrache</h2><small>en direct</small></div><div class="tr-l">${idees}</div>
 <div class="tr-h"><h2>Vite fait</h2><small>moins de 20 min chacune</small></div><div class="tr-l">${vite}</div>
 <div class="tr-h"><h2>À retrier</h2><small>propositions de Claude · photo du ${PHOTO}</small></div><div class="tr-l">${tri}</div>
 <div class="tr-c"><span>Tes choix restent sur cet appareil : rien n'est écrit dans la base tant que tu ne l'as pas dit.</span><button id="trEnv">Envoyer mes choix à Claude</button></div></div>`;
 el.querySelectorAll(".tr-b").forEach(b=>b.onclick=e=>{const t=e.target.closest("button");if(!t)return;const id=b.dataset.id,v=t.dataset.v;M[id]=M[id]===v?"":v;garder();
  b.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===M[id]));b.parentElement.classList.toggle("vu",M[id]==="oui"||(M[id]==="non"&&!id.startsWith("v")))});
 el.querySelector("#trEnv").onclick=()=>{const L=[],lab={oui:"OK",non:"NON",tard:"À en parler"};
  (A||[]).forEach(a=>{const v=M["a"+a.id];if(v)L.push(`Idée « ${a.idee} » : ${lab[v]}`)});
  VITE.forEach((x,i)=>{const v=M["v"+i];if(v)L.push(`Vite fait « ${x.t} » : ${v==="oui"?"FAIT":"plus tard"}`)});
  TRI.forEach((g,gi)=>g.i.forEach((x,i)=>{const v=M[`t${gi}_${i}`];if(v)L.push(`${x.k} — ${x.t} : ${lab[v]}`)}));
  if(!L.length){B.toast("Aucun choix pour l'instant");return}
  B.claude(`Page « À trier » de l'app BEGA, mes choix :\n- ${L.join("\n- ")}\n\nPrépare le rangement dans Airtable, montre-moi ce que tu vas changer, et attends mon « go » avant d'écrire.`)};
}
B.page("trier",{charger});
})();
