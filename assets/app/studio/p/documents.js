/* Documents types (11/12/2026) — le visuel de tous les documents que BEGA sait sortir, et le chiffrage d'une mission.
   Quatre pages, un seul fichier : docoffres (Offres & conventions), docpaysage (Études paysagères),
   docarchi (Études architecturales : Esquisse · Avant-projet · Permis d'urbanisme), chiffrer (Chiffrer une mission).
   Les gabarits vivent dans kDrive › Le Système/01_Outils ; ici on montre la nomenclature, un aperçu et la matière à apporter.
   Images : media/docs/ (modèles sans données client uniquement). Chiffrage : Projets › « Mission · Chiffrage (heures) » (JSON). */
(()=>{const B=window.BEGA,E=B.esc;
const TP="tbl8SvCW4xtd7LtuT",FC="fldZJ4DaEf0hhFM6z",FCODE="fldMRMwE81dQc1pdc",FNOM="fldhRDQaai7maHOyF",FARCH="fldmQtcCQmkKWqvzy",FHON="fldX59dmpBfuiMJok";
const IMG=(p,n)=>(Array.isArray(n)?n:Array.from({length:n},(_,i)=>i+1)).map(i=>`media/docs/${p}_${i}.jpg`);
const ST={ok:["Opérationnel","g"],brancher:["Gabarit à brancher","y"],construire:["À construire","m"]};
const css=`<style>
.dt-wrap{max-width:1180px}.dt-strip{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 8px}.dt-strip::-webkit-scrollbar{display:none}
.dt-strip img{height:190px;flex:none;border-radius:6px;box-shadow:var(--sh);background:#fff;cursor:zoom-in}
.dt-card{margin-bottom:16px}.dt-card h3{margin:0 0 4px;font-size:18px}.dt-two{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:10px}
@media(max-width:760px){.dt-two{grid-template-columns:1fr}.dt-strip img{height:150px}}
.dt-list{margin:6px 0 0;padding-left:18px}.dt-list li{margin:3px 0}.dt-k{font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);font-weight:600;margin:12px 0 4px}
.dt-path{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--mut);word-break:break-all}
.dt-nom{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin-top:6px}.dt-nom b{font-weight:600;white-space:nowrap}
.dt-tab{width:100%;border-collapse:collapse;font-size:14px}.dt-tab th{font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);font-weight:600;text-align:left;padding:6px 6px;border-bottom:1px solid rgba(0,0,0,.12)}
.dt-tab td{padding:4px 6px;border-bottom:1px solid rgba(0,0,0,.06);vertical-align:middle}.dt-tab input,.dt-tab select{width:100%;border:0;background:rgba(21,22,19,.04);border-radius:7px;padding:6px 7px;font:inherit}
.dt-tab input.n{width:64px;text-align:right}.dt-tab td.r,.dt-tab th.r{text-align:right;white-space:nowrap}.dt-tab tr.et td{font-weight:600;background:rgba(227,185,21,.10)}
.dt-x{border:0;background:none;color:var(--mut);font-size:16px;cursor:pointer}.dt-rates{display:flex;flex-wrap:wrap;gap:10px 16px;margin:6px 0 14px}.dt-rates label{font-size:13px;color:var(--mut);display:flex;align-items:center;gap:6px}
.dt-rates input{width:70px;border:0;background:rgba(21,22,19,.05);border-radius:7px;padding:6px;text-align:right;font:inherit}.dt-rates .hyp input{outline:2px solid rgba(227,185,21,.6)}
.dt-big{width:100%;max-height:82vh;object-fit:contain;display:block;margin:0 auto;border-radius:6px}
</style>`;
const pill=s=>`<span class="pill ${ST[s][1]}" style="align-self:flex-start;white-space:nowrap">${ST[s][0]}</span>`;
const strip=imgs=>imgs.length?`<div class="dt-strip">${imgs.map(u=>`<img loading="lazy" src="${u}" alt="" data-big="${u}">`).join("")}</div>`:"";
const nom=rows=>`<div class="dt-nom">${rows.map(([a,b])=>`<b>${E(a)}</b><span>${E(b)}</span>`).join("")}</div>`;
const list=(k,arr)=>arr&&arr.length?`<p class="dt-k">${E(k)}</p><ul class="dt-list">${arr.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:"";
function zoom(el){el.querySelectorAll("img[data-big]").forEach(i=>i.onclick=()=>{const L=[...i.parentNode.querySelectorAll("img")].map(x=>x.dataset.big);let k=L.indexOf(i.dataset.big);
 const s=B.sheet(`<img class="dt-big" src="${L[k]}" alt=""><p class="meta" style="text-align:center">Page ${k+1} / ${L.length} · toucher pour la suivante</p>`);
 const im=s.querySelector("img"),m=s.querySelector(".meta");im.onclick=()=>{k=(k+1)%L.length;im.src=L[k];m.textContent=`Page ${k+1} / ${L.length} · toucher pour la suivante`}})}
function carte(d){return `<div class="card dt-card"><div class="ph" style="margin:0"><div><h3>${E(d.titre)}</h3><p class="sub">${E(d.quand)}</p></div>${pill(d.statut)}</div>
 ${strip(d.img||[])}<div class="dt-two"><div>${d.nom?`<p class="dt-k">Nomenclature</p>${nom(d.nom)}`:""}${list("La matière à apporter",d.matiere)}</div>
 <div>${list("Ce que le document dit",d.dit)}<p class="dt-k">Gabarit</p><p class="dt-path">${E(d.gabarit)}</p>${d.exemple?`<p class="dt-k">Exemple réel</p><p class="meta">${E(d.exemple)}</p>`:""}${d.note?`<p class="meta" style="margin-top:10px">${E(d.note)}</p>`:""}</div></div></div>`}
function seg(el,tabs,cle,rendu){let cur=null;try{cur=localStorage.getItem("bega_dt_"+cle)}catch(_){}if(!tabs.find(t=>t[0]===cur))cur=tabs[0][0];
 const go=id=>{cur=id;try{localStorage.setItem("bega_dt_"+cle,id)}catch(_){}el.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===id));const c=el.querySelector(".dt-body");c.innerHTML=rendu(id);zoom(c)};
 el.querySelector(".seg").innerHTML=tabs.map(([id,t])=>`<button data-t="${id}">${E(t)}</button>`).join("");el.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>go(b.dataset.t));go(cur)}
const OUT="Le Système/01_Outils/";
const OFFRES=[
 {titre:"Forfait",quand:"Maison, extension, terrain nu : des étapes à prix fixes jusqu'au permis.",statut:"ok",img:IMG("off_forfait",4),
  nom:[["Garde","logo, « Offre de service », lieu, client, date, code — jamais d'image"],["1","Votre projet : ouverture, votre question, ce que vous obtenez, les honoraires, la suite"],["2","Notre lecture du lieu : croquis, ce que nous voyons, stratégie, à retenir"],["3","Notre offre : étapes à prix fixe, « Après », calendrier, conditions, signature, pour accord"]],
  matiere:["le croquis de Benjamin (02_LIEU)","la fiche projet et la fiche terrain (01_ADMIN)","les étapes retenues et leurs prix"],dit:["jamais de total","acompte 30 % sur l'esquisse si terrain nu","validité 30 jours"],
  gabarit:OUT+"offre/MODELE-FORFAIT.json → _generateur/gen_offre.py",exemple:"P115 Lempereur (Spontin)"},
 {titre:"Pourcentage",quand:"Mission complète : relevé et esquisse à forfait, puis % du coût des travaux.",statut:"ok",img:IMG("off_pourcentage",4),
  nom:[["Garde","idem"],["1","Votre projet"],["2","Notre lecture du lieu"],["3","Deux étapes préliminaires à forfait, puis la mission au % (étapes en % des honoraires)"]],
  matiere:["bâti existant ou pas","le % retenu (repères : ≈ 7 % neuf, 9-12 % rénovation)"],dit:["jamais de budget travaux ni de total","esquisse et relevé déduits de l'avant-projet"],gabarit:OUT+"offre/MODELE-POURCENTAGE.json",exemple:"P126 Clinckemaillie"},
 {titre:"Régularisation",quand:"Mettre en règle l'existant : relevé, dossier, permis.",statut:"ok",img:IMG("off_regularisation",4),nom:[["Garde","idem"],["1","Votre projet"],["2","Notre lecture du lieu"],["3","Relevé, dossier de régularisation, permis"]],
  matiere:["ce qui a été construit sans permis","l'historique des permis"],gabarit:OUT+"offre/MODELE-REGULARISATION.json"},
 {titre:"Plan directeur · étude",quand:"Territoire, site, commune : une étude à prix fixe par chapitre (plan de paysage, plan directeur).",statut:"ok",img:IMG("off_plan_directeur",4),
  nom:[["Garde","idem"],["1","Votre territoire"],["2","Notre lecture du lieu : la coupe ou le croquis"],["3","Une étape par chapitre (Lire · Croiser · Proposer · Développer), 30 % à la commande"]],
  matiere:["la présentation de mission (A3, sans prix)","le tableau des heures (page Chiffrer)","le type de marché public"],dit:["une étape = une remise = une facture"],
  gabarit:OUT+"offre/MODELE-PLAN DIRECTEUR.json",exemple:"P127 Ville de Marche-en-Famenne (11/12/2026)",note:"Texte commun à revoir : l'intro parle encore de « lire, relier, transformer » et du « plan directeur »."},
 {titre:"Forfait au m²",quand:"Grands volumes simples, autoconstruction : honoraires au m² par usage, répartis par étape.",statut:"ok",img:[],nom:[["3","Masterplan au forfait, bâtiment au m² (esquisse 15, AVP 20, permis 25, exécution 40 %), abords à part"]],
  matiere:["les m² estimés par usage (ex. 50 €/m² stockage, 110 €/m² accueil)"],gabarit:OUT+"offre/MODELE-FORFAIT M2.json",exemple:"P117 Bellum Fagetum",note:"Aperçu à ajouter (le PDF modèle n'était pas disponible hors ligne)."}];
const CONV=[{titre:"Convention architecte · maître d'ouvrage",quand:"Après l'offre signée : le contrat (modèle Cfg-OA adapté), + deux annexes à cocher et signer.",statut:"ok",img:IMG("conv",[1]),
  nom:[["1","Parties contractantes"],["2","Objet du contrat"],["3","Pièces contractuelles"],["4","Budget"],["5","Honoraires de l'architecte (échelonnement)"],["6","Droits et obligations des parties"],["7","Réception des travaux"],["8","Fin du contrat"],["Annexes","Tâches · Catégories"]],
  matiere:["l'offre signée","le maître d'ouvrage (formulaire client)","le budget HTVA","l'échelonnement des honoraires"],dit:["la condition « Communication » reprise des offres"],
  gabarit:OUT+"convention/gen_convention.py + modele_convention.docx (exemple neutre : modele_neutre.json)",exemple:"25.43 Evens, v3"}];
const PAYS=[{titre:"Plan de paysage · de lieu en lieu",quand:"Commune, parc, territoire : lire, croiser, proposer, développer. Une étude légère en amont de tout projet, réalisable.",statut:"ok",img:IMG("etp",[1,3,6,7,10,13,21,33,38,45,46]),
  nom:[["Intro","couverture, sommaire, l'étude en chiffres, périmètre, méthode, quatre principes, la coupe, références"],["1 Lire","onze trames sur le même fond : bleue, verte, vues (trame maîtresse = points hauts en ondes), mobilité, jour, nuit, événementielle, à préserver, fréquentation, accueil possible, saisons"],
   ["2 Croiser","superpositions, carte de capacité, grille de 750 m, nœuds (ponctuel, linéaire, éphémère, saisonnier)"],["3 Proposer","pas une tour : des lieux (familles + identité), du nœud au geste, fiches, réserve"],["4 Développer","feuille de route échéance × budget, budget par geste, démarches et financements"],["Fin","conclusion, sources"]],
  matiere:["le périmètre","les données de la commune (événements, fréquentation, terrains publics)","deux jours de terrain","les prix de la banque BEGA pour chaque geste"],
  dit:["réversible","adapté au lieu et au public","une identité commune","selon la saison ou l'événement"],gabarit:OUT+"etude_paysage/ (carto → etude/build_etude.py → pdf.py)",exemple:"P127 Marche-en-Famenne (50 p.) · P79 Île de l'Oneux (Hotton)"},
 {titre:"Présentation de mission",quand:"Ce qu'on montre à la rencontre, sans prix : quelqu'un s'attend à voir des tours, on lui montre des lieux.",statut:"ok",img:IMG("pres",[1,2,6,7,9,12,14,15,18]),
  nom:[["1","couverture"],["2","ce que la Ville reçoit, en chiffres"],["3-5","le mot « tour », le maillage, le constat"],["6-7","la coupe, les quatre principes"],["8-9","ensemble · une méthode éprouvée"],["10-19","la mission, un chapitre par page avec la barre Lire / Croiser / Proposer / Développer"],["20","qui porte l'étude, conclusion"]],
  matiere:["les cartes de l'étude","quatre images d'intention"],gabarit:OUT+"etude_paysage/offre/offre_marche.py",exemple:"P127 Marche (20 p.)"}];
const ARCHI={esquisse:{titre:"Esquisse",quand:"Le concept : lire le lieu, l'intention, trois pistes, le projet en images, avec un prix au m².",statut:"brancher",
  nom:[["Garde","client, titre, date"],["1 Le lieu","p. 3-9 : site, contraintes urbanistiques, implantation, ce qui compte"],["2 L'intention","p. 11-16 : programme, trois pistes, principes"],["3 Le projet","p. 17-37 : plans, coupes, vues, références"]],
  matiere:["le relevé ou le géomètre","les photos du lieu","le programme du client","le scan terrain (urbanisme)"],dit:["un budget au m², pas d'estimatif"],
  gabarit:OUT+"esquisse/modele_esquisse.csv (114 colonnes) + mise en page Affinity (26.67)",exemple:"25.35 Martens (grange en pierre) · 25.43 Evens",note:"À brancher : la mise en page automatique sans Affinity (même gabarit que les études, en HTML → PDF)."},
 avp:{titre:"Avant-projet",quand:"Le projet détaillé avec son estimation sommaire et les pistes d'économie.",statut:"brancher",
  nom:[["Garde","Maison X, avant-projet, lieu, code, date"],["1","Le contexte : le lieu, ce qu'il impose, la réponse"],["2","Le projet : plans, coupes, façades"],["3","Le programme retenu : du point de départ à l'avant-projet"],["4","Le budget, étape par étape"],["5","L'estimatif condensé : lot par lot, pistes d'économie, options"],["Annexe","l'estimatif détaillé, mêmes codes que les cahiers des charges"]],
  matiere:["les plans Archicad (PDF)","l'estimatif (banque de prix Airtable)","les choix du client"],dit:["base = bâtiment seul ; carport, terrasse, solaire en options","pas de « divers et imprévus »"],
  gabarit:"à créer : "+OUT+"avant_projet/ (sur la présentation Evens du 10/12/2026)",exemple:"25.43 Evens (29 p., A3)"},
 permis:{titre:"Permis d'urbanisme",quand:"Le dossier administratif complet, sans passer par Airplan : formulaires, statistiques, cartes, plans.",statut:"construire",
  nom:[["Formulaire","demande de permis (annexe du CoDT selon le cas), complété automatiquement"],["Statistique","formulaire statistique (Statbel)"],["Cartes","plan de situation, extrait cadastral, plan de secteur, orthophoto (géoservices SPW)"],["Plans","implantation, niveaux, coupes, façades (Archicad)"],["Notices","notice d'évaluation des incidences, reportage photo, PEB"]],
  matiere:["un dossier Airplan récent comme modèle","les données du formulaire client (registre national seulement dans le formulaire)"],
  dit:["les pièces exactes se vérifient sur le CoDT avec le skill urbanisme-wallonie"],gabarit:"à créer : "+OUT+"permis/",note:"Prochaine étape : reprendre un dossier sorti par Airplan pièce par pièce et le reproduire en génération automatique."}};
/* ---------- Chiffrer une mission ---------- */
const P127=[["1 Lire",[["Données, 11 trames, 3 fonds, points hauts",24,0,6,"B"],["Deux jours de terrain",16,0,16,"T"],["Cartes commentées et bilan",20,0,8,"B"],["Rencontre 1",6,0,3,"T"]]],
 ["2 Croiser",[["Superpositions, grille, capacité",14,0,6,"B"],["Nœuds et tableau",8,0,4,"B"],["Atelier de choix",6,0,3,"T"]]],
 ["3 Proposer",[["Familles et identité",12,0,6,"B"],["Fiches des gestes",35,0,18,"B"],["Réserve",3,0,0,"B"],["Rencontre Ville + soirée publique",12,0,6,"T"]]],
 ["4 Développer",[["Métré et budget par geste",16,0,6,"B"],["Feuille de route, démarches, appels à projets",12,0,3,"B"],["Document final, couches SIG",14,0,2,"B"],["Rencontre Collège, remise",6,0,2,"T"]]]];
const PRESETS={paysage:{titre:"Étude paysagère (réf. P127)",et:P127},
 maison:{titre:"Maison : esquisse → permis (hypothèse ≈ 60 h, repère du 22/11)",et:[["Esquisse",[["Lecture du lieu et intention",8,4,0,"B"],["Visite",3,0,0,"T"],["Pistes et plans",10,6,0,"B"],["Présentation",2,0,0,"T"]]],["Avant-projet",[["Plans, coupes, façades",8,6,0,"B"],["Estimatif",5,0,0,"B"],["Présentation",2,0,0,"T"]]],["Permis",[["Dossier, formulaires, notices",12,4,0,"B"],["Plans de permis",4,6,0,"B"],["Dépôt et suivi",4,0,0,"B"]]]]},
 vide:{titre:"Mission vierge",et:[["Étape 1",[["Tâche",0,0,0,"B"]]]]}};
const DEFT={b:75,t:95,h:60,p:75,km:0.75,kmn:0,marge:10};
let ST8={preset:"paysage",taux:{...DEFT},et:JSON.parse(JSON.stringify(P127)),projet:""};
const eur=x=>B.eur?B.eur(x):(Math.round(x).toLocaleString("fr-BE")+" €");
function calc(){const t=ST8.taux;return ST8.et.map(([nom,L])=>{let hb=0,hh=0,hp=0,c=0;L.forEach(([_,b,h,p,ty])=>{b=+b||0;h=+h||0;p=+p||0;hb+=b;hh+=h;hp+=p;c+=b*(ty==="T"?t.t:t.b)+h*t.h+p*t.p});
 const prix=Math.ceil(c*(1+(+t.marge||0)/100)/500)*500;return{nom,hb,hh,hp,c,prix}})}
function chiffrer(el,projets){const R=calc(),tot=R.reduce((a,r)=>({h:a.h+r.hb+r.hh+r.hp,c:a.c+r.c,p:a.p+r.prix}),{h:0,c:0,p:0}),km=(+ST8.taux.km||0)*(+ST8.taux.kmn||0);
 const marche=tot.p<30000?"Marché de faible montant (< 30 000 € HTVA)":tot.p<140000?"Procédure négociée sans publication (< 140 000 € HTVA)":tot.p<216000?"Procédure avec publicité belge":"Publicité européenne (≥ 216 000 € HTVA)";
 const t=ST8.taux,inp=(k,l,hyp)=>`<label class="${hyp?"hyp":""}">${l}<input type="number" step="any" data-tx="${k}" value="${t[k]}"></label>`;
 el.querySelector(".dt-body").innerHTML=`<div class="kpis"><div class="kpi"><div><p class="meta">Heures</p><b style="font-size:22px">${Math.round(tot.h)} h</b></div></div><div class="kpi"><div><p class="meta">Coût</p><b style="font-size:22px">${eur(tot.c+km)}</b></div></div><div class="kpi"><div><p class="meta">Prix des étapes (interne)</p><b style="font-size:22px">${eur(tot.p)}</b></div></div><div class="kpi"><div><p class="meta">Type de marché si public</p><b style="font-size:14px">${marche}</b></div></div></div>
 <div class="dt-rates">${inp("b","Benjamin bureau €/h")}${inp("t","Benjamin terrain €/h")}${inp("h","Héloïse / dessin €/h",1)}${inp("p","Paysagiste €/h",1)}${inp("km","€/km")}${inp("kmn","km au total")}${inp("marge","Marge %")}</div>
 <p class="meta" style="margin:-6px 0 12px">Cadres jaunes = hypothèses à confirmer. Taux Benjamin : convention Orthogone, art. 3.3.4. Prix par étape arrondi aux 500 € supérieurs. Jamais de total dans l'offre : il reste ici.</p>
 <div class="card" style="overflow-x:auto"><table class="dt-tab"><tr><th>Étape · tâche</th><th class="r">Benjamin</th><th class="r">Héloïse</th><th class="r">Paysagiste</th><th>Type</th><th class="r">Coût</th><th class="r">Prix</th><th></th></tr>
 ${ST8.et.map(([nom,L],i)=>`<tr class="et"><td><input data-e="${i}" value="${E(nom)}"></td><td class="r">${R[i].hb}</td><td class="r">${R[i].hh}</td><td class="r">${R[i].hp}</td><td></td><td class="r">${eur(R[i].c)}</td><td class="r">${eur(R[i].prix)}</td><td><button class="dt-x" data-de="${i}" title="Retirer l'étape">×</button></td></tr>`+
  L.map((l,j)=>`<tr><td><input data-l="${i},${j},0" value="${E(l[0])}"></td><td class="r"><input class="n" type="number" step="0.5" data-l="${i},${j},1" value="${l[1]}"></td><td class="r"><input class="n" type="number" step="0.5" data-l="${i},${j},2" value="${l[2]}"></td><td class="r"><input class="n" type="number" step="0.5" data-l="${i},${j},3" value="${l[3]}"></td><td><select data-l="${i},${j},4"><option value="B"${l[4]==="B"?" selected":""}>Bureau</option><option value="T"${l[4]==="T"?" selected":""}>Terrain</option></select></td><td></td><td></td><td><button class="dt-x" data-dl="${i},${j}" title="Retirer">×</button></td></tr>`).join("")+
  `<tr><td colspan="8"><button class="chip" data-al="${i}">+ tâche</button></td></tr>`).join("")}
 <tr><td colspan="8"><button class="chip" data-ae="1">+ étape</button></td></tr></table></div>
 <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px"><select id="dt-proj" style="border:0;background:rgba(21,22,19,.05);border-radius:10px;padding:9px;font:inherit;max-width:340px"><option value="">Projet…</option>${projets.map(p=>`<option value="${p.id}"${p.id===ST8.projet?" selected":""}>${E(p.code)} · ${E(p.nom)}</option>`).join("")}</select>
 <button class="btn y" id="dt-save">Enregistrer dans le projet</button><button class="btn" id="dt-load">Reprendre le chiffrage du projet</button><button class="btn" id="dt-csv">Exporter (Excel)</button></div>`;
 const body=el.querySelector(".dt-body"),re=()=>chiffrer(el,projets);
 body.querySelectorAll("[data-tx]").forEach(i=>i.onchange=()=>{ST8.taux[i.dataset.tx]=+i.value;re()});
 body.querySelectorAll("[data-e]").forEach(i=>i.onchange=()=>{ST8.et[+i.dataset.e][0]=i.value});
 body.querySelectorAll("[data-l]").forEach(i=>i.onchange=()=>{const[a,b,k]=i.dataset.l.split(",").map(Number);ST8.et[a][1][b][k]=k===0||k===4?i.value:+i.value;re()});
 body.querySelectorAll("[data-dl]").forEach(x=>x.onclick=()=>{const[a,b]=x.dataset.dl.split(",").map(Number);ST8.et[a][1].splice(b,1);re()});
 body.querySelectorAll("[data-de]").forEach(x=>x.onclick=()=>{ST8.et.splice(+x.dataset.de,1);re()});
 body.querySelectorAll("[data-al]").forEach(x=>x.onclick=()=>{ST8.et[+x.dataset.al][1].push(["Tâche",0,0,0,"B"]);re()});
 body.querySelector("[data-ae]").onclick=()=>{ST8.et.push(["Étape "+(ST8.et.length+1),[["Tâche",0,0,0,"B"]]]);re()};
 const sel=body.querySelector("#dt-proj");sel.onchange=()=>{ST8.projet=sel.value};
 body.querySelector("#dt-save").onclick=async()=>{if(!ST8.projet)return B.toast("Choisis d'abord un projet");const p=projets.find(x=>x.id===ST8.projet);
  await B.ecrire(TP,ST8.projet,{[FC]:JSON.stringify({v:1,date:new Date().toISOString().slice(0,10),preset:ST8.preset,taux:ST8.taux,et:ST8.et,prix:calc().map(r=>[r.nom,r.prix])})},{label:"Chiffrage enregistré : "+p.code});p.raw=JSON.stringify({preset:ST8.preset,taux:ST8.taux,et:ST8.et})};
 body.querySelector("#dt-load").onclick=()=>{const p=projets.find(x=>x.id===ST8.projet);if(!p||!p.raw)return B.toast("Pas encore de chiffrage pour ce projet");
  try{const j=JSON.parse(p.raw);ST8={...ST8,preset:j.preset||"vide",taux:{...DEFT,...j.taux},et:j.et};re()}catch(_){B.toast("Chiffrage illisible")}};
 body.querySelector("#dt-csv").onclick=()=>{const L=[["Étape","Tâche","Benjamin (h)","Héloïse (h)","Paysagiste (h)","Type"]];ST8.et.forEach(([n,T])=>T.forEach(l=>L.push([n,l[0],l[1],l[2],l[3],l[4]==="T"?"Terrain":"Bureau"])));
  calc().forEach(r=>L.push([r.nom,"Prix de l'étape","","","","",r.prix]));const csv="﻿"+L.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="chiffrage_mission.csv";a.click()};}
/* ---------- les pages ---------- */
const tete=(t,s)=>`${css}<div class="dt-wrap"><div class="ph"><div><h1>${t}</h1><p class="sub">${s}</p></div></div><div class="seg"></div><div class="dt-body" style="margin-top:16px"></div></div>`;
B.page("docoffres",{charger:async el=>{el.innerHTML=tete("Offres & conventions","Tous les documents préprogrammés, avec leur aperçu : on change les données, jamais la mise en page.");
 seg(el,[["offres","Offres"],["conv","Conventions"]],"offres",id=>(id==="offres"?OFFRES:CONV).map(carte).join(""))}});
B.page("docpaysage",{charger:async el=>{el.innerHTML=tete("Études paysagères","Plan de paysage, de lieu en lieu : la colonne vertébrale, un exemple, la matière à apporter.");
 seg(el,[["etude","L'étude"],["pres","La présentation"]],"paysage",id=>carte(PAYS[id==="etude"?0:1]))}});
B.page("docarchi",{charger:async el=>{el.innerHTML=tete("Études architecturales","Esquisse, avant-projet, permis d'urbanisme : le document type de chaque étape.");
 seg(el,[["esquisse","Esquisse"],["avp","Avant-projet"],["permis","Permis d'urbanisme"]],"archi",id=>carte(ARCHI[id]))}});
B.page("chiffrer",{charger:async el=>{el.innerHTML=tete("Chiffrer une mission","Heures par étape et par personne → coût → prix de chaque étape. Remplace le tableur Excel.");
 const rows=await B.lire(TP,{},{frais:1}),projets=rows.filter(r=>!r.fields[FARCH]&&r.fields[FCODE]).map(r=>({id:r.id,code:r.fields[FCODE],nom:String(r.fields[FNOM]||"").split("\n")[0].slice(0,60),raw:r.fields[FC]||""})).sort((a,b)=>String(b.code).localeCompare(String(a.code)));
 seg(el,Object.entries(PRESETS).map(([k,v])=>[k,v.titre]),"chiffrer",id=>{if(ST8.preset!==id){ST8.preset=id;ST8.et=JSON.parse(JSON.stringify(PRESETS[id].et))}setTimeout(()=>chiffrer(el,projets));return ""})}});
})();
