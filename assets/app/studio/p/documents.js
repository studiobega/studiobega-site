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
B.page("docpaysage",{charger:async el=>{el.innerHTML=GTETE("Études paysagères","Plan de paysage, de lieu en lieu : le résumé, puis la vraie étude page par page (exemple P127 Marche). La présentation de mission est passée dans Offres.")+`<div class="dt-body"></div></div>`;
 const box=el.querySelector(".dt-body");box.innerHTML=carte(PAYS[0])+`<p class="gb-grp">Les vrais textes · P127 Marche-en-Famenne, 50 pages</p><div class="card" id="gb-etude"><p class="meta">Lecture…</p></div>`;zoom(box);
 try{const d=await (await fetch("media/docs/etude_P127_textes.json?v=1")).json();box.querySelector("#gb-etude").innerHTML=etudeTextes(d)+`<p class="meta" style="margin-top:10px">Ces textes sont écrits par etude_paysage/etude/build_etude.py ; une nouvelle étude repart de ce script.</p>`}catch(e){box.querySelector("#gb-etude").innerHTML=`<p class="meta">Textes indisponibles.</p>`}}});
B.page("docarchi",{charger:async el=>{el.innerHTML=tete("Études architecturales","Esquisse, avant-projet, permis d'urbanisme : le document type de chaque étape.");
 el.querySelector(".dt-wrap .ph").insertAdjacentHTML("afterend",`${gcss}<div id="gb-pjb"></div><div class="card" style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><b>Atelier esquisse</b><p class="meta" style="margin:2px 0 0">Préparer l'esquisse d'un projet dans l'app : croquis au stylet, moodboard, brouillon puis publication.</p></div><button class="chip go" id="gb-atel">Ouvrir l'atelier</button></div>`);
 el.querySelector("#gb-atel").onclick=()=>B.go("atelier");
 projetBarre(el.querySelector("#gb-pjb"),X=>{ESQP=X?X.code:"";const b=el.querySelector("#gb-esq");if(b)esqTextes(b)});
 seg(el,[["esquisse","Esquisse"],["avp","Avant-projet"],["permis","Permis d'urbanisme"]],"archi",id=>{if(id==="esquisse")setTimeout(()=>esqTextes(el.querySelector("#gb-esq")),0);return carte(ARCHI[id])+(id==="esquisse"?`<p class="gb-grp">Les vrais textes · Airtable › Textes des esquisses</p><div class="card" id="gb-esq"><p class="meta">Lecture…</p></div>`:"")})}});
/* 13/12 : les vrais textes d'une esquisse, page par page (une ligne Airtable = un bloc du gabarit Affinity) */
const TES="tbl1AXEF4V2udhbp4",FE={cle:"fldA97Huc8OgNsfb1",proj:"fldxpKjSpwhqxYthX",page:"fldCxzKFQqEryroLf",type:"fldJZ3MhoEsdiLLHe",txt:"fldLr2tzQedZqBCum",ver:"fldoey8lkJmDrkGqa"};
let ESQP="";const CHE=[["Garde",0,2],["1 · Le lieu",3,9],["2 · L'intention",10,16],["3 · Le projet",17,99]];
async function esqTextes(box,choix){if(!box)return;let R;try{R=await B.lire(TES,{})}catch(e){box.innerHTML=`<p class="meta">Airtable ne répond pas.</p>`;return}
 let PJ={};try{(await B.lire(TP,{})).forEach(r=>PJ[r.id]=r.fields[FCODE]||"")}catch(_){}
 const nomP=r=>{const x=r.fields[FE.proj];const y=Array.isArray(x)&&x[0]?(x[0].name||x[0]):"?";return PJ[y]||y},vs=v=>v&&v.name?v.name:(v||"");
 const par={};R.forEach(r=>{const k=nomP(r)+" · "+vs(r.fields[FE.ver]);(par[k]||(par[k]=[])).push(r)});
 const cles=Object.keys(par).sort().reverse();if(!cles.length){box.innerHTML=`<p class="meta">Pas encore de textes d'esquisse.</p>`;return}
 const k=choix&&par[choix]?choix:(ESQP&&cles.find(c=>c.startsWith(ESQP+" ")))||cles[0],L=par[k].filter(r=>r.fields[FE.txt]).sort((a,b)=>(a.fields[FE.page]||0)-(b.fields[FE.page]||0)||String(a.fields[FE.cle]).localeCompare(String(b.fields[FE.cle])));
 box.innerHTML=`<div class="seg" role="group" aria-label="Esquisse" style="margin-bottom:10px">${cles.map(c=>`<button data-esq="${E(c)}" aria-pressed="${c===k}">${E(c)}</button>`).join("")}</div>`
  +CHE.map(([t,a,b],i)=>{const P=L.filter(r=>{const n=r.fields[FE.page]||0;return n>=a&&n<=b});if(!P.length)return"";const pages=[...new Set(P.map(r=>r.fields[FE.page]||0))];
   return `<details class="gb-chap"${i===1?" open":""}><summary><i>${i||"·"}</i>${E(t)}<small>${pages.length} page${pages.length>1?"s":""}</small></summary><div class="gb-in">${pages.map(n=>`<div class="gb-et"><div class="gb-eh"><b>${n?"Page "+n:"Document"}</b></div>${P.filter(r=>(r.fields[FE.page]||0)===n).map(r=>{const ty=vs(r.fields[FE.type]);return `<div class="gb-f"${/titre/.test(ty)?' style="color:var(--ink);font-weight:600"':' style="color:var(--ink)"'}><span class="meta" style="font-size:11px;margin-right:6px">${E(ty)}</span>${E(r.fields[FE.txt])}</div>`}).join("")}</div>`).join("")}</div></details>`}).join("")
  +`<p class="meta" style="margin-top:8px">Les textes sont écrits avec Claude après l'entretien (skill esquisse) puis versés dans le gabarit Affinity.</p>`;
 box.querySelectorAll("[data-esq]").forEach(b=>b.onclick=()=>esqTextes(box,b.dataset.esq))}
B.page("chiffrer",{charger:async el=>{el.innerHTML=tete("Chiffrer une mission","Heures par étape et par personne → coût → prix de chaque étape. Remplace le tableur Excel.");
 const rows=await B.lire(TP,{},{frais:1}),projets=rows.filter(r=>!r.fields[FARCH]&&r.fields[FCODE]).map(r=>({id:r.id,code:r.fields[FCODE],nom:String(r.fields[FNOM]||"").split("\n")[0].slice(0,60),raw:r.fields[FC]||""})).sort((a,b)=>String(b.code).localeCompare(String(a.code)));
 seg(el,Object.entries(PRESETS).map(([k,v])=>[k,v.titre]),"chiffrer",id=>{if(ST8.preset!==id){ST8.preset=id;ST8.et=JSON.parse(JSON.stringify(PRESETS[id].et))}setTimeout(()=>chiffrer(el,projets));return ""})}});
/* ---------- Gabarits (12/12/2026) : la machine BEGA d'un coup d'œil ----------
   Les gabarits ne vivent qu'à un endroit : kDrive › Le Système/01_Outils (les générateurs les lisent là).
   L'app les lit et les écrit par le scénario Make « app studio · gabarits kDrive » : pas de copie, pas de doublon.
   Modifier un gabarit = vaut pour les PROCHAINS documents. Un document déjà généré n'est jamais remis à jour.
   Avant chaque écriture, l'ancienne version part dans offre/_historique/ : rien n'est effacé. */
const HOOK="https://hook.eu1.make.com/9d7f1nd0pghbqplm2j9bmw2q5abj3isv";
const KEYK=()=>{try{return localStorage.getItem("bega_studio_k")||""}catch(_){return ""}};
async function kd(params){const r=await fetch(HOOK,{method:"POST",body:new URLSearchParams(Object.assign({k:KEYK()},params))});if(r.status===403)throw"cle";if(!r.ok)throw"kDrive "+r.status;return r}
const b64=s=>btoa(unescape(encodeURIComponent(s)));
const FICH={communs:"offre/_generateur/textes_communs.json",forfait:"offre/MODELE-FORFAIT.json",forfait_m2:"offre/MODELE-FORFAIT M2.json",pourcentage:"offre/MODELE-POURCENTAGE.json",regularisation:"offre/MODELE-REGULARISATION.json",plan_directeur:"offre/MODELE-PLAN DIRECTEUR.json"};
const enc=p=>p.split("/").map(encodeURIComponent).join("/");
const CK="bega_gab_v1";
async function gabLire(frais){let c=null;try{c=JSON.parse(localStorage.getItem(CK)||"null")}catch(_){}
 if(!frais&&c&&Date.now()-c.at<864e5)return c;
 const out={at:Date.now(),f:{}};await Promise.all(Object.entries(FICH).map(async([k,p])=>{out.f[k]=await (await kd({op:"lire",chemin:enc(p)})).json()}));
 try{localStorage.setItem(CK,JSON.stringify(out))}catch(_){}return out}
async function gabEcrire(cle,ancien,neuf){const st=new Date().toISOString().slice(0,16).replace(/[-:T]/g,"").replace(/^(\d{8})/,"$1-");
 const nom=FICH[cle].split("/").pop().replace(/\.json$/,"");
 await kd({op:"ecrire",chemin:enc("offre/_historique/"+nom+"__"+st+".json"),data:b64(JSON.stringify(ancien,null,1))}); // l'ancienne version d'abord
 const r=await (await kd({op:"ecrire",chemin:enc(FICH[cle]),data:b64(JSON.stringify(neuf,null,1))})).json();if(!(r.ok>=200&&r.ok<300))throw"écriture refusée ("+r.ok+")"}
const REGLE=`<div class="gb-regle"><b>Règle</b> Un gabarit modifié ne vaut que pour les prochains documents. Un document déjà généré (offre, contrat, PDF) ne se remet jamais à jour.</div>`;
const gcss=`<style>
.dt-wrap>.ph .sub{display:none} /* 13/12 : comme les autres pages, un titre seul en tête */
.gb-regle{border:1px solid var(--line);border-left:3px solid var(--y);background:#fff;border-radius:10px;padding:10px 14px;font-size:13.5px;margin:0 0 16px}.gb-regle b{font-weight:600;margin-right:8px;text-transform:uppercase;font-size:11.5px;letter-spacing:.08em}
.gb-memo{width:100%;border-collapse:collapse;font-size:13.5px}.gb-memo th{font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);font-weight:600;text-align:left;padding:7px 8px;border-bottom:1px solid var(--line)}
.gb-memo td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}.gb-memo tr{cursor:pointer}.gb-memo tr:hover td{background:var(--soft)}.gb-memo td b{font-weight:600}
.gb-grp{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);font-weight:600;margin:22px 0 8px}
.gb-off{background:#fff;border:1px solid var(--line);border-radius:16px;margin-bottom:12px;overflow:hidden}
.gb-off>summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;gap:12px;align-items:flex-start}.gb-off>summary::-webkit-details-marker{display:none}
.gb-off>summary>div{flex:1;min-width:0}.gb-off>summary h3{margin:0;font-size:16.5px}.gb-off>summary p{margin:3px 0 0;color:var(--mut);font-size:13px}.gb-off>summary .gb-ch{margin-left:auto;color:var(--faint);transition:transform .2s}.gb-off[open]>summary .gb-ch{transform:rotate(90deg)}
.gb-body{padding:0 16px 14px}.gb-mots{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.gb-mots span{font-size:12px;background:var(--soft);border-radius:999px;padding:3px 10px}
.gb-chap{border-top:1px solid var(--line)}.gb-chap>summary{list-style:none;cursor:pointer;padding:10px 0;font-weight:600;font-size:14px;display:flex;gap:10px}.gb-chap>summary::-webkit-details-marker{display:none}
.gb-chap>summary i{font-style:normal;color:var(--mut);font-weight:500;min-width:22px}.gb-chap>summary small{margin-left:auto;color:var(--faint);font-weight:400}
.gb-in{padding:0 0 12px 32px;font-size:13.5px;line-height:1.5}.gb-in .gb-l{display:grid;grid-template-columns:150px 1fr;gap:3px 12px;margin:4px 0}.gb-in .gb-l b{font-weight:600;color:var(--mut);font-size:12.5px}
@media(max-width:640px){.gb-in{padding-left:0}.gb-in .gb-l{grid-template-columns:1fr}.gb-memo .gb-hide{display:none}}
.gb-et{border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin:7px 0}.gb-et .gb-eh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.gb-et .gb-eh b{font-weight:600}.gb-et .gb-eh em{font-style:normal;margin-left:auto;font-weight:600}
.gb-et .gb-f{color:var(--mut);font-size:12.5px}.gb-et ul{margin:5px 0 0;padding-left:18px}
.gb-ph{color:var(--mut);font-style:italic}.gb-px{color:var(--ink)!important;font-style:normal!important;box-shadow:inset 0 -2px 0 var(--y)}.gb-pj{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}.gb-pj label{font-size:11.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);font-weight:600}.gb-pj select{font:inherit;font-size:14px;border:.5px solid var(--sep);border-radius:999px;padding:7px 12px;background:#fff;max-width:100%}.gb-k{font-size:11.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);font-weight:600;margin:12px 0 4px}
.gb-edit [data-p]{outline:1px dashed rgba(227,185,21,.7);outline-offset:2px;border-radius:3px;background:rgba(251,241,199,.35);-webkit-user-select:text;user-select:text}
.gb-bar{position:sticky;bottom:10px;display:flex;gap:8px;justify-content:flex-end;margin-top:10px}.gb-bar .chip{background:#fff;box-shadow:var(--sh)}.gb-bar .chip.go{background:var(--y)}
.gb-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.gb-tile{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;cursor:pointer}.gb-tile h3{margin:0 0 6px;font-size:15px}
.gb-tile ul{margin:0;padding:0;list-style:none}.gb-tile li{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:4px 0;border-top:1px solid var(--line)}.gb-tile li:first-child{border-top:0}
.gb-dot{width:8px;height:8px;border-radius:50%;flex:none;margin-top:6px}.gb-dot.ok{background:#7d9270}.gb-dot.brancher{background:var(--y)}.gb-dot.construire{background:#c9c9c4}
.gb-logo{font-family:Poppins,system-ui,sans-serif;font-weight:600;font-size:46px;letter-spacing:.01em}.gb-logo i{display:inline-block;width:.24em;height:.24em;border-radius:50%;background:#E3B915;margin-left:.08em}
.gb-sw{display:flex;flex-wrap:wrap;gap:10px}.gb-sw div{width:92px;font-size:11.5px}.gb-sw i{display:block;height:46px;border-radius:10px;border:1px solid var(--line);margin-bottom:4px}
.gb-imgs{display:flex;gap:10px;flex-wrap:wrap}.gb-imgs figure{margin:0;width:150px}.gb-imgs img{width:150px;height:110px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:10px;display:block}.gb-imgs figcaption{font-size:11px;color:var(--mut);word-break:break-all;margin-top:3px}
</style>`;
const GTETE=(t,s)=>`${css}${gcss}<div class="dt-wrap"><div class="ph"><div><h1>${t}</h1><p class="sub">${s}</p></div></div>`;
/* chaque texte du gabarit porte son adresse dans le JSON (data-p) : m. = modèle, c. = textes communs */
const T=(txt,p)=>{const s=String(txt==null?"":txt);return `<span data-p="${p}"${/^\[.*\]$/.test(s.trim())?' class="gb-ph"':""}>${E(s)}</span>`};
const prixEt=e=>e.prix!=null?e.prix:(e.part!=null?e.part+" % des honoraires du bâtiment":"");
const META={forfait:{t:"Forfait",g:"prive",mots:["étapes à prix fixe","jusqu'au permis","jamais de total"]},forfait_m2:{t:"Forfait au m²",g:"prive",mots:["bâtiment au m² par usage","masterplan et abords à prix fixe"]},
 pourcentage:{t:"Pourcentage",g:"prive",mots:["2 étapes à forfait","puis % des travaux","esquisse déduite"]},regularisation:{t:"Régularisation",g:"prive",mots:["relevé + dossier","obligation de moyens"]},
 plan_directeur:{t:"Plan directeur · étude",g:"public",mots:["une étape = une remise = une facture","30 % à la commande"]}};
const OIMG={forfait:"Forfait",forfait_m2:"Forfait au m²",pourcentage:"Pourcentage",regularisation:"Régularisation",plan_directeur:"Plan directeur · étude"};
function offreHtml(k,m,c){const me=META[k],o=(OFFRES.find(x=>x.titre===OIMG[k])||{}),et=m.etapes||[];
 const ch=(n,t,inner,sm)=>`<details class="gb-chap"><summary><i>${n}</i>${t}${sm?`<small>${sm}</small>`:""}</summary><div class="gb-in">${inner}</div></details>`;
 const lignes=(arr,base)=>(arr||[]).map((r,i)=>`<div class="gb-l"><b>${T(r[0],base+"."+i+".0")}</b>${T(r[1],base+"."+i+".1")}</div>`).join("");
 return `<details class="gb-off" data-k="${k}"><summary><div><h3>${E(me.t)}</h3><p>${E(o.quand||"")}</p></div>${pill(o.statut||"ok")}<span class="gb-ch">›</span></summary><div class="gb-body">
 <div class="gb-mots">${me.mots.map(x=>`<span>${E(x)}</span>`).join("")}<span>${et.length} étapes</span><span>validité ${E(String((c.tous||{}).validite_jours||30))} j</span></div>
 ${ch("·","Garde","logo BEGA, « Offre de service », lieu, client, date, code — jamais d'image.")}
 ${ch("1","Votre projet",`<p>${T(m.demande.intro,"m.demande.intro")}</p>${lignes(m.demande.resume,"m.demande.resume")}<p class="gb-k">Images</p><p>${T(m.demande.legende_photo,"m.demande.legende_photo")} · ${T(m.demande.legende_modele,"m.demande.legende_modele")}</p>`,"ouverture · question · budget · honoraires · suite")}
 ${ch("2","Notre lecture du lieu",`${(m.croquis.texte||[]).map((x,i)=>`<p>${T(x,"m.croquis.texte."+i)}</p>`).join("")}<p class="gb-k">Stratégie</p><p>${T(m.croquis.strategie,"m.croquis.strategie")}</p><p class="gb-k">À retenir</p>${lignes(m.lecture_points,"m.lecture_points")}<p class="gb-k">Fin de page</p><p>${T(m.croquis.envoi,"m.croquis.envoi")}</p><p class="gb-ph">${T(m.croquis.legende,"m.croquis.legende")}</p>`,"croquis · stratégie · à retenir")}
 ${ch("3","Notre offre",`<p>${T(c.intro,"c.intro")}</p>${et.map((e,i)=>`<div class="gb-et"><div class="gb-eh"><b>${T(e.titre,"m.etapes."+i+".titre")}</b><em>${e.prix!=null?T(e.prix,"m.etapes."+i+".prix"):E(prixEt(e))}</em></div><div class="gb-f">Facturation : ${T(e.facturation,"m.etapes."+i+".facturation")}</div><ul>${(e.points||[]).map((p,j)=>`<li>${T(p,"m.etapes."+i+".points."+j)}</li>`).join("")}</ul></div>`).join("")}
  ${m.m2?`<p class="gb-k">Usages au m²</p>${(m.m2.espaces||[]).map(s=>`<p>${E(s[0])} · ${E(String(s[1]))} m² × ${E(String(s[2]))} €/m²</p>`).join("")}`:""}
  <p class="gb-k">Hors mission</p>${((c.hors_mission||{}).points||[]).map((x,i)=>`<p>${T(x,"c.hors_mission.points."+i)}</p>`).join("")}<p class="gb-k">Après</p><p>${T(c.apres,"c.apres")}</p>`,et.length+" étapes, chacune son prix")}
 ${ch("4","Conditions, calendrier, signature",`${lignes(c.conditions,"c.conditions")}<p class="gb-k">Calendrier</p>${lignes(m.calendrier,"m.calendrier")}<p class="gb-ph">${T(c.calendrier_note,"c.calendrier_note")}</p><p class="gb-k">Mot de fin</p><p>${T(c.mot_de_fin,"c.mot_de_fin")}</p><p class="gb-k">Signature</p><p>la manuscrite (00_Identité/SIGNATURE), 70 mm de large · « Pour accord » du client</p>`,"conditions · délais · pour accord")}
 ${(o.img||[]).length?ch("▢","Aperçu du PDF modèle",strip(o.img)):""}
 ${ch("⌂","Fichiers",`<p class="dt-path">kDrive › Le Système/01_Outils/${E(FICH[k])}</p><p class="dt-path">textes communs : ${E(FICH.communs)} › « ${E(k)} »</p><p class="dt-path">générateur : offre/_generateur/gen_offre.py</p>${o.exemple?`<p class="meta">Exemple réel : ${E(o.exemple)}</p>`:""}`)}
 <div class="gb-bar"><button class="chip" data-claude>Demander à Claude</button><button class="chip" data-edit>Modifier le gabarit</button></div></div></details>`}
function memo(D){const rows=Object.keys(META).map(k=>{const m=D.f[k],e=m.etapes||[];return `<tr data-go="${k}"><td><b>${E(META[k].t)}</b></td><td class="gb-hide">${E((OFFRES.find(x=>x.titre===OIMG[k])||{}).quand||"")}</td><td>${e.map(x=>E(String(x.titre).replace(/^Étape \d+ — /,""))).join(" · ")}</td></tr>`}).join("");
 return `<div class="card" style="overflow-x:auto"><table class="gb-memo"><tr><th>Modèle</th><th class="gb-hide">Quand</th><th>Étapes</th></tr>${rows}</table></div>`}
function setP(o,path,v){const ks=path.split(".");let x=o;for(let i=0;i<ks.length-1;i++)x=x[ks[i]];x[ks[ks.length-1]]=v}
function brancher(el,D){
 el.querySelectorAll(".gb-off").forEach(d=>{const k=d.dataset.k;zoom(d);
  d.querySelector("[data-claude]").onclick=()=>{if(B.claudeIci)B.claudeIci();else B.toast("Le bouton Claude en bas à droite sait que tu es sur ce gabarit")};
  d.querySelector("[data-edit]").onclick=async ev=>{const b=ev.currentTarget;
   if(!d.classList.contains("gb-edit")){d.classList.add("gb-edit");d.querySelectorAll(".gb-chap").forEach(x=>x.open=true);d.querySelectorAll("[data-p]").forEach(s=>s.contentEditable="plaintext-only");b.textContent="Enregistrer dans le kDrive";b.classList.add("go");return}
   const m0=D.f[k],c0=D.f.communs,m=JSON.parse(JSON.stringify(m0)),c=JSON.parse(JSON.stringify(c0));let dm=0,dc=0;
   d.querySelectorAll("[data-p]").forEach(s=>{const p=s.dataset.p,v=s.innerText.replace(/\s+\n/g,"\n").trim();const cur=p[0]==="m"?p.slice(2).split(".").reduce((o,x)=>o&&o[x],m0):p.slice(2).split(".").reduce((o,x)=>o&&o[x],c0[k]);
    if(String(cur)===v)return;if(p[0]==="m"){setP(m,p.slice(2),v);dm++}else{setP(c[k],p.slice(2),v);dc++}});
   b.disabled=true;b.textContent="Écriture…";
   try{if(dm)await gabEcrire(k,m0,m);if(dc)await gabEcrire("communs",c0,c);if(dm)D.f[k]=m;if(dc)D.f.communs=c;try{localStorage.setItem(CK,JSON.stringify(D))}catch(_){}
    B.toast(dm+dc?`${dm+dc} texte(s) enregistré(s) : vaut pour les prochaines offres. L'ancienne version est gardée dans _historique.`:"Rien n'a changé")}
   catch(e){B.toast("Pas enregistré : "+e)}
   d.classList.remove("gb-edit");d.querySelectorAll("[data-p]").forEach(s=>s.contentEditable="false");b.disabled=false;b.textContent="Modifier le gabarit";b.classList.remove("go")}})}
/* ---------- Projet type (13/12) : on choisit un projet, ses données se posent dans les gabarits ----------
   Affichage seulement : les [crochets] du gabarit sont remplacés à l'écran par les données du projet (soulignées jaune).
   Le gabarit lui-même ne change pas : « Modifier le gabarit » remet d'abord les crochets. */
const PJK="bega_gab_proj",FPJ={adr:"fldpOicULPn9qkAMM",loc:"fld85JRQb7iTxo0Jv",client:"fldYCmHAFXXB0XP0T",site:"fldstrWEqDYt1clsy"},TCT="tbl8azyiLCt376VFn",FCT={nom:"fldU1i1GYRrQMYd0k",prenom:"fld2lk8TMD2VsM2Oy",org:"fld6LpZYDoEBXJP4s",email:"fldOOvuOStWeeyPE7",adr:"fldgCQLj9I1MgJywy",cp:"fldSC9ekmTbo0kvRT",loc:"fldKMsoiAdAb7PRy7"};
let PJL=null;
async function projets(){if(PJL)return PJL;const rows=await B.lire(TP,{});PJL=rows.filter(r=>r.fields[FCODE]&&!r.fields[FARCH]).map(r=>({id:r.id,code:String(r.fields[FCODE]).split("\n")[0].trim(),nom:String(r.fields[FNOM]||"").split("\n")[0].slice(0,60),f:r.fields})).sort((a,b)=>b.code.localeCompare(a.code,"fr",{numeric:true}));return PJL}
async function projetX(id){if(!id)return null;const L=await projets(),p=L.find(x=>x.id===id);if(!p)return null;const f=p.f,v=x=>String(x||"").split("\n")[0].trim();
 let c={};const cl=f[FPJ.client];if(Array.isArray(cl)&&cl[0]){try{const [r]=await B.lire(TCT,{filterByFormula:`RECORD_ID()='${cl[0].id||cl[0]}'`});c=(r||{}).fields||{}}catch(_){}}
 const nom=[v(c[FCT.prenom]),v(c[FCT.nom])].filter(Boolean).join(" ")||v(c[FCT.org]);
 return {id,code:p.code,titre:p.nom,"Nom du lieu":v(f[FPJ.site])||p.nom,"Localité":v(f[FPJ.loc]),"Madame, Monsieur Nom":nom,"Rue, numéro":v(c[FCT.adr])||v(f[FPJ.adr]),"Code postal Localité":[v(c[FCT.cp]),v(c[FCT.loc])].filter(Boolean).join(" "),"e-mail":v(c[FCT.email])}}
function projetGet(){try{return localStorage.getItem(PJK)||""}catch(_){return ""}}
async function projetBarre(box,onChange){const cur=projetGet();box.innerHTML=`<div class="gb-pj"><label>Projet</label><select><option value="">Modèle vide</option></select><span class="meta"></span></div>`;
 const sel=box.querySelector("select"),m=box.querySelector(".meta");try{(await projets()).forEach(p=>sel.insertAdjacentHTML("beforeend",`<option value="${p.id}"${p.id===cur?" selected":""}>${E(p.code)} · ${E(p.nom)}</option>`))}catch(_){m.textContent="Airtable ne répond pas"}
 const go=async()=>{try{localStorage.setItem(PJK,sel.value)}catch(_){}m.textContent=sel.value?"lecture…":"";const X=await projetX(sel.value);m.textContent=X?"les données du projet se posent dans le gabarit (souligné jaune) · rien n'est enregistré":"";onChange(X)};
 sel.onchange=go;if(cur)go();else onChange(null)}
function poser(root,X){root.querySelectorAll("[data-p]").forEach(s=>{if(s.dataset.o!=null){s.textContent=s.dataset.o;delete s.dataset.o;s.classList.remove("gb-px")}
  if(!X)return;const t=s.textContent;let n=t.replace(/\[([^\]]+)\]/g,(m,k)=>X[k]?X[k]:m);if(n!==t){s.dataset.o=t;s.textContent=n;s.classList.add("gb-px")}})}
window.BEGAgab={projetBarre,projetX,projetGet,projets,kd:p=>kd(p),enc:p=>p.split("/").map(encodeURIComponent).join("/"),b64};
/* ---------- Offres (13/12, v2) : deux familles qui ne se mélangent pas ----------
   Architecture : une structure, quatre variantes de prix ; l'étape 1 est toujours le master plan, avant l'esquisse.
   Paysage urbain : l'offre de territoire (Marche, Semois) = la présentation de mission + les prix par remise. */
const P121={id:"52565",nom:"P121 Parc national de la Vallée de la Semois"},HISTO=[["OP02 Tour à Tour · Marche",51212],["P121 Semois · offre",52555]];
const deb=t=>JSON.parse(decodeURIComponent(escape(atob(String(t).trim()))));
function exempleHtml(J){const L=(a)=>(a||[]).map(r=>`<div class="gb-l"><b>${E(r[0])}</b>${E(r[1])}</div>`).join(""),ch=(n,t,i,o)=>`<details class="gb-chap"${o?" open":""}><summary><i>${n}</i>${E(t)}</summary><div class="gb-in">${i}</div></details>`,d=J.demande||{},c=J.croquis||{};
 return ch("·","Garde",`<p>${E((J.projet||{}).nom||"")} · ${E((J.projet||{}).lieu||"")}<br>${E((J.client||{}).civilite_nom||"")}</p>`)
 +ch("1","Votre territoire",`<p>${E(d.intro||"")}</p>${L(d.resume)}`,1)
 +ch("2","Ce que nous voyons",`${(c.texte||[]).map(x=>`<p>${E(x)}</p>`).join("")}<p class="gb-k">Stratégie</p><p>${E(c.strategie||"")}</p>${L(J.lecture_points)}`)
 +(J.apercu?ch("▢",J.apercu.titre||"Aperçu",`<p>${E(J.apercu.texte||"")}</p>${L(J.apercu.chiffres)}`):"")
 +ch("3","Notre offre · les prix",`<p>${E(J.intro||"")}</p>${(J.etapes||[]).map(e=>`<div class="gb-et"><div class="gb-eh"><b>${E(e.titre)}</b><em>${E(e.prix||"")}</em></div><div class="gb-f">Facturation : ${E(e.facturation||"")}</div><ul>${(e.points||[]).map(p=>`<li>${E(p)}</li>`).join("")}</ul></div>`).join("")}<p class="gb-k">Après</p><p>${E(J.apres||"")}</p>`,1)
 +ch("4","Calendrier, mot de fin",`${L(J.calendrier)}<p>${E(J.mot_de_fin||"")}</p>`)}
async function histoHtml(box){box.innerHTML=`<p class="meta">Lecture…</p>`;let h="";for(const[n,id]of HISTO){try{const j=await (await kd({op:"liste",id:String(id)})).json();const F=(j.data||[]).filter(f=>f.type==="file"&&/\.pdf$/i.test(f.name)).sort((a,b)=>b.last_modified_at-a.last_modified_at);
  h+=`<p class="gb-k">${E(n)}</p>`+F.map(f=>{const re=f.last_modified_at-f.created_at>60;return `<div class="gb-l"><b>${new Date(f.last_modified_at*1e3).toLocaleDateString("fr-BE")}</b>${E(f.name)}${re?` <span class="meta">· régénéré le même jour : les versions précédentes sont gardées dans le kDrive (Versions)</span>`:""}</div>`}).join("")}catch(e){h+=`<p class="meta">${E(n)} : le kDrive ne répond pas.</p>`}}
 box.innerHTML=h+`<p class="meta" style="margin-top:8px">Règle : un PDF généré porte sa date dans le nom et n'est jamais remplacé. Une nouvelle génération = un nouveau fichier daté à côté.</p>`}
async function pageOffres(el,frais){el.innerHTML=GTETE("Offres & contrats","")+`<div class="dt-body"><p class="meta">Lecture du kDrive…</p></div></div>`;
 const body=el.querySelector(".dt-body");let D;try{D=await gabLire(frais)}catch(e){body.innerHTML=`<p class="meta">Le kDrive ne répond pas (${E(String(e))}).</p>`;return}
 const VAR=[["forfait","Forfait"],["forfait_m2","Au m²"],["pourcentage","Pourcentage"],["regularisation","Régularisation"]];
 let fam="archi",v="forfait",X=null;try{fam=localStorage.getItem("bega_gab_fam")||fam;v=localStorage.getItem("bega_gab_var")||v}catch(_){}if(!VAR.some(x=>x[0]===v))v="forfait";
 body.innerHTML=`${REGLE}<div id="gb-pjb"></div>
 <div class="seg gb-fam" role="group" aria-label="Famille" style="margin:4px 0 14px">${[["archi","Architecture"],["paysage","Paysage urbain"]].map(([k,n])=>`<button data-fam="${k}" aria-pressed="${k===fam}">${n}</button>`).join("")}</div>
 <div id="gb-f"></div>
 <p class="gb-grp">Contrats</p>${CONV.map(carte).join("")}<div id="gb-conv"></div>
 <p class="meta" style="margin-top:14px">Lu dans le kDrive le ${new Date(D.at).toLocaleString("fr-BE",{dateStyle:"short",timeStyle:"short"})} · <button class="lien" id="gb-relire" style="border:0;background:none;text-decoration:underline;cursor:pointer;color:inherit">relire</button></p>`;
 const F=body.querySelector("#gb-f");
 const une=k=>{const h=offreHtml(k,D.f[k],Object.assign({tous:D.f.communs.tous},D.f.communs[k]));return h};
 const brancherUne=box=>{const o=box.querySelector(".gb-off");if(o)o.open=true;zoom(box);brancher(box,D);poser(box,X);box.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{if(!b.closest(".gb-off").classList.contains("gb-edit"))poser(box,null)},true))};
 const archi=()=>{F.innerHTML=`<p class="gb-grp">Architecture · une structure, quatre variantes de prix</p>
  <div class="card" style="overflow-x:auto"><table class="gb-memo"><tr><th>Variante</th><th>Étapes</th></tr>${VAR.map(([k])=>`<tr data-go="${k}"><td><b>${E(META[k].t)}</b></td><td>${(D.f[k].etapes||[]).map(x=>E(String(x.titre).replace(/^Étape \d+ — /,""))).join(" · ")}</td></tr>`).join("")}</table>
  <p class="meta" style="margin:8px 0 0">Le master plan vient toujours avant l'esquisse : c'est l'étape 1, quand le lieu le demande. Le plan directeur de territoire est une autre offre (Paysage urbain).</p></div>
  <div class="seg gb-var" role="group" aria-label="Variante" style="margin:14px 0 10px">${VAR.map(([k,n])=>`<button data-var="${k}" aria-pressed="${k===v}">${n}</button>`).join("")}</div><div id="gb-une"></div>`;
  const U=F.querySelector("#gb-une"),montrer=k=>{v=k;try{localStorage.setItem("bega_gab_var",k)}catch(_){}F.querySelectorAll("[data-var]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.var===k)));U.innerHTML=une(k);brancherUne(U)};
  F.querySelectorAll("[data-var]").forEach(b=>b.onclick=()=>montrer(b.dataset.var));F.querySelectorAll("tr[data-go]").forEach(tr=>tr.onclick=()=>{montrer(tr.dataset.go);U.scrollIntoView({behavior:"smooth",block:"start"})});montrer(v)};
 const paysage=async()=>{F.innerHTML=`<p class="gb-grp">Paysage urbain · plan de paysage, territoire</p>
  <div class="card"><p style="margin:0;line-height:1.55">Un seul livrable pour la rencontre : <b>la présentation de mission, avec les prix de chaque remise dedans</b>. Le client reçoit l'offre en même temps que le document qui la porte.</p><p class="meta" style="margin:6px 0 0">Structure : Lire · Croiser · Proposer · Développer. Chaque remise à prix fixe, commandable séparément, sans total.</p></div>
  <div id="gb-une"></div>${carte(Object.assign({},PAYS[1],{titre:"La présentation de mission · Marche-en-Famenne",quand:"Les pages de la présentation (de lieu en lieu). Les prix par remise y prennent place, à la suite de « La mission »."}))}
  <details class="gb-off" id="gb-ex"><summary><div><h3>Exemple réel · ${E(P121.nom)}</h3><p>Une offre de territoire envoyée le 8/12/2026, avec ses prix. Lecture seule.</p></div><span class="gb-ch">›</span></summary><div class="gb-body"><p class="meta">Lecture…</p></div></details>
  <details class="gb-off" id="gb-hi"><summary><div><h3>Historique des PDF générés</h3><p>Tour à Tour (Marche), Semois : ce qui est sorti, daté. Rien n'est remplacé.</p></div><span class="gb-ch">›</span></summary><div class="gb-body"></div></details>`;
  const U=F.querySelector("#gb-une");U.innerHTML=une("plan_directeur").replace(/<h3>[^<]*<\/h3>/,"<h3>Offre paysage urbain · le gabarit</h3>");brancherUne(U);zoom(F);
  const ex=F.querySelector("#gb-ex");ex.addEventListener("toggle",async()=>{if(!ex.open||ex.dataset.ok)return;ex.dataset.ok=1;const b=ex.querySelector(".gb-body");try{b.innerHTML=exempleHtml(deb(await (await kd({op:"fichier",id:P121.id})).text()))}catch(e){b.innerHTML=`<p class="meta">Le kDrive ne répond pas.</p>`}});
  const hi=F.querySelector("#gb-hi");hi.addEventListener("toggle",()=>{if(hi.open&&!hi.dataset.ok){hi.dataset.ok=1;histoHtml(hi.querySelector(".gb-body"))}})};
 const famille=k=>{fam=k;try{localStorage.setItem("bega_gab_fam",k)}catch(_){}body.querySelectorAll("[data-fam]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.fam===k)));(k==="paysage"?paysage:archi)()};
 body.querySelectorAll("[data-fam]").forEach(b=>b.onclick=()=>famille(b.dataset.fam));
 projetBarre(body.querySelector("#gb-pjb"),x=>{X=x;poser(F,X)});famille(fam);
 body.querySelector("#gb-relire").onclick=()=>pageOffres(el,true);

 const CV="convention/modele_neutre.json",cb=body.querySelector("#gb-conv"),dj={};const gC=[["Parties et objet",["objet_court","mo","objet_mission","adresse_bien","cadastre"]],["La mission",["mission_portee","categorie","mission_intro","mission","hors_mission","piece_etudes","remplace_offre"]],["Budget",["budget_htva","budget_detail","taux_eg"]],["Honoraires et phases",["echelonnement","phases","total_phases","note_phases"]],["Dispositions",["clause_cdms","dispositions"]]];
 const nC="Les textes propres à chaque convention (le modèle neutre, copié pour chaque dossier). Les articles fixes du contrat sont dans modele_convention.docx.";
 cb.innerHTML=ficheJ(CV,"Convention · les textes du modèle","Ce que Claude remplit pour chaque dossier, avec les textes par défaut.","ok",null,gC,CV,nC,1);
 try{dj[CV]=await lireJ(CV,frais);cb.innerHTML=ficheJ(CV,"Convention · les textes du modèle","Ce que Claude remplit pour chaque dossier, avec les textes par défaut.","ok",dj[CV],gC,CV,nC,1);brancherJ(cb,dj)}catch(e){cb.querySelector(".gb-body").insertAdjacentHTML("afterbegin",`<p class="meta">Le kDrive ne répond pas (${E(String(e))}).</p>`)}}
/* Sommaire : toute la machine, par famille, avec l'état de chaque gabarit */
const FAM=[["Offres & contrats","docoffres",[["Offre architecture · 4 variantes","ok"],["Offre paysage urbain","brancher"],["Convention architecte · MO","ok"],["Avenant","ok"]]],
 ["Études paysagères","docpaysage",[["Plan de paysage","ok"]]],
 ["Études architecturales","docarchi",[["Atelier esquisse (app)","brancher"],["Esquisse","brancher"],["Avant-projet","brancher"],["Permis d'urbanisme","construire"]]],
 ["Suivi","docsuivi",[["Fiche projet","ok"],["Fiche terrain (scan parcelle)","ok"],["Rapport de chantier","ok"],["Compte rendu de réunion","construire"]]],
 ["Chiffrer","chiffrer",[["Heures → prix par étape","ok"]]],
 ["Identité","identite",[["Logo, couleurs, typo","ok"],["Signature manuscrite","ok"],["Signature mail","ok"]]]];
B.page("gabarits",{charger:async el=>{el.innerHTML=GTETE("Gabarits","La machine BEGA : tout ce qui sert à produire un document, au même endroit. On lit ici, on modifie ici, les prochains documents suivent.")+`${REGLE}
 <div class="gb-tiles">${FAM.map(([t,go,L])=>`<div class="gb-tile"${go?` data-go="${go}"`:""}><h3>${E(t)}</h3><ul>${L.map(([n,s])=>`<li><span>${E(n)}</span><span class="gb-dot ${s}" title="${E(ST[s][0])}"></span></li>`).join("")}</ul></div>`).join("")}</div>
 <p class="meta" style="margin-top:14px"><span class="gb-dot ok" style="display:inline-block;margin:0 5px 0 0"></span>opérationnel · <span class="gb-dot brancher" style="display:inline-block;margin:0 5px 0 8px"></span>à brancher · <span class="gb-dot construire" style="display:inline-block;margin:0 5px 0 8px"></span>à construire</p>
 <div class="card" style="margin-top:16px"><p class="gb-k" style="margin-top:0">Le principe</p><p style="margin:0;line-height:1.55">1. Les gabarits vivent dans le kDrive (Le Système/01_Outils) : c'est là que les générateurs les prennent.<br>2. L'app les montre et permet de les corriger : le texte part dans le kDrive, l'ancienne version reste dans _historique.<br>3. Une génération prend le gabarit tel qu'il est à cet instant. Ce qui a déjà été généré ne bouge plus.</p></div></div>`;
 el.querySelectorAll(".gb-tile[data-go]").forEach(t=>t.onclick=()=>B.go(t.dataset.go))}});
/* Identité : la marque telle qu'elle est utilisée, images lues dans le kDrive (Le Studio/00_Identité) */
const IDDOS=[["Logo",14851],["Signature",14854],["Police",14853],["Carte de visite",14855],["Bandeau réseaux sociaux",52662]];
const PAL=[["Fond","#F4F4F2"],["Texte","#151613"],["Gris","#6B6D66"],["Traits","#D9DAD5"],["Jaune BEGA","#E3B915"],["Collines","#4D6553"],["Eau","#C8D4D6"],["Champs","#8FA27F"],["Bâti","#D9D3C6"]];
B.page("identite",{charger:async el=>{el.innerHTML=GTETE("Identité","Ce que la marque utilise vraiment : logo, couleurs, typo, signatures. Les fichiers restent dans le kDrive.")+`
 <div class="card dt-card"><p class="gb-k" style="margin-top:0">Logo</p><div class="gb-logo">BEGA<i></i></div><p class="meta">BEGA + le point jaune, sur fond blanc. Se dit « Béga ».</p>
 <p class="gb-k">Couleurs</p><div class="gb-sw">${PAL.map(([n,c])=>`<div><i style="background:${c}"></i>${n}<br><span class="meta">${c}</span></div>`).join("")}</div>
 <p class="gb-k">Typo</p><p style="font-family:'Bodoni Moda',Didot,serif;font-style:italic;font-size:24px;margin:2px 0">Le lieu d'abord</p><p class="meta">Bodoni Moda italique : titres, lieux, phrase forte · Poppins : texte et étiquettes en capitales espacées</p>
 <p class="gb-k">Règles</p><ul class="dt-list"><li>fond blanc, jamais de bandeau ni de surface noire</li><li>noir, gris, et le jaune comme seul accent (les graphiques peuvent prendre de la couleur douce)</li><li>signature manuscrite à 70 mm de large, jamais moins de 60 mm, jamais le nom en toutes lettres</li><li>signature mail contact@ : BEGA + point jaune · Stratégie & architecture des lieux · Studio BEGA - 43, rue Simon – 6990 Hotton · 0474 63 43 09 · studiobega.be</li></ul></div>
 <div id="gb-ids"></div><p class="meta">kDrive › Le Studio/00_Identité · <button id="gb-idrel" style="border:0;background:none;text-decoration:underline;cursor:pointer;color:inherit">relire</button></p></div>`;
 const box=el.querySelector("#gb-ids");
 const montrer=async frais=>{box.innerHTML=`<p class="meta">Lecture du kDrive…</p>`;let c=null;try{c=JSON.parse(localStorage.getItem("bega_gab_id")||"null")}catch(_){}
  if(frais||!c||Date.now()-c.at>864e5){c={at:Date.now(),d:[]};for(const[n,id]of IDDOS){try{const j=await (await kd({op:"liste",id:String(id)})).json();c.d.push([n,(j.data||[]).filter(f=>f.type==="file").map(f=>({id:f.id,nom:f.name,img:/^image\//.test(f.mime_type||"")&&f.size<3e6}))])}catch(_){c.d.push([n,[]])}}
   try{localStorage.setItem("bega_gab_id",JSON.stringify(c))}catch(_){}}
  box.innerHTML=c.d.map(([n,L],i)=>`<div class="card dt-card"><p class="gb-k" style="margin-top:0">${E(n)}</p>${L.length?`<div class="gb-imgs">${L.map(f=>`<figure>${f.img?`<img data-id="${f.id}" alt="">`:`<div style="height:110px;border:1px solid var(--line);border-radius:10px;display:grid;place-items:center" class="meta">${E((f.nom.split(".").pop()||"").toUpperCase())}</div>`}<figcaption>${E(f.nom)}</figcaption></figure>`).join("")}</div>`:`<p class="meta">Rien lu dans ce dossier.</p>`}</div>`).join("");
  // vignettes : chargées une à une, gardées en mémoire de session
  for(const im of box.querySelectorAll("img[data-id]")){const id=im.dataset.id,ks="bega_gab_img_"+id;let u=null;try{u=sessionStorage.getItem(ks)}catch(_){}
   if(!u){try{const t=await (await kd({op:"fichier",id})).text();const n=(im.nextElementSibling||{}).textContent||"";u="data:image/"+(/\.png$/i.test(n)?"png":/\.svg$/i.test(n)?"svg+xml":"jpeg")+";base64,"+t.trim();try{sessionStorage.setItem(ks,u)}catch(_){}}catch(_){continue}}im.src=u}};
 el.querySelector("#gb-idrel").onclick=()=>montrer(true);montrer(false)}});
/* ---------- Gabarits · les vrais textes (13/12/2026) ----------
   Sous chaque résumé, le gabarit lui-même, chapitre par chapitre, avec ses vrais textes :
   lus dans le kDrive (Le Système/01_Outils) quand le gabarit est un fichier de données (convention, fiches, esquisse),
   ou dans l'exemple réel quand le document est écrit par un script (étude paysagère P127).
   Ce qui vient d'un fichier de données se corrige ici (même règle que les offres : l'ancienne version part dans _historique). */
const LAB={objet_court:"Objet (court)",mo:"Maître de l'ouvrage",objet_mission:"Objet de la mission",adresse_bien:"Adresse du bien",cadastre:"Cadastre",mission_portee:"Portée de la mission",
 categorie:"Catégorie",mission_intro:"La mission",mission:"Ce qu'elle comprend",hors_mission:"Hors mission",programme:"Programme",adresse:"Adresse",carte:"Carte",note_facturation:"Facturation",
 affectation:"Affectation (plan de secteur)",conditionne:"Ce qui conditionne",oriente:"Ce qui oriente",capakey:"CaPaKey",gps:"GPS",dimensions:"Dimensions",nom:"Nom",date:"Date",
 noms:"Noms",domicile:"Domicile",qualite:"Qualité",telephones:"Téléphones",emails:"E-mails",propriete:"Propriété",telephone:"Téléphone",email:"E-mail",zone:"Zone",article:"Article",plan:"Plan",lecture:"Lecture"};
const lab=k=>LAB[k]||k.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
const CACHE_J="bega_gab_j1";
async function lireJ(chemin,frais){let c={};try{c=JSON.parse(localStorage.getItem(CACHE_J)||"{}")}catch(_){}
 if(!frais&&c[chemin]&&Date.now()-c[chemin].at<864e5)return c[chemin].d;
 const r=await kd({op:"lire",chemin:enc(chemin)}),t=await r.text();const d=/\.json$/.test(chemin)?JSON.parse(t):t;
 c[chemin]={at:Date.now(),d};try{localStorage.setItem(CACHE_J,JSON.stringify(c))}catch(_){}return d}
async function ecrireJ(chemin,ancien,neuf){const st=new Date().toISOString().slice(0,16).replace(/[-:T]/g,"").replace(/^(\d{8})/,"$1-");
 const dos=chemin.split("/")[0],nom=chemin.split("/").pop().replace(/\.json$/,"");
 await kd({op:"ecrire",chemin:enc(dos+"/_historique/"+nom+"__"+st+".json"),data:b64(JSON.stringify(ancien,null,1))});
 const r=await (await kd({op:"ecrire",chemin:enc(chemin),data:b64(JSON.stringify(neuf,null,1))})).json();if(!(r.ok>=200&&r.ok<300))throw"écriture refusée ("+r.ok+")";
 let c={};try{c=JSON.parse(localStorage.getItem(CACHE_J)||"{}")}catch(_){}c[chemin]={at:Date.now(),d:neuf};try{localStorage.setItem(CACHE_J,JSON.stringify(c))}catch(_){}}
// une valeur JSON → html, chaque texte porte son adresse (data-p="j.chemin.dans.le.json")
function val(v,p){if(v==null)return"";if(typeof v!=="object")return `<p>${T(v,p)}</p>`;
 if(Array.isArray(v)){if(v.every(x=>typeof x!=="object"))return `<ul>${v.map((x,i)=>`<li>${T(x,p+"."+i)}</li>`).join("")}</ul>`;
  if(v.every(x=>Array.isArray(x)&&x.length===2))return v.map((x,i)=>`<div class="gb-l"><b>${T(x[0],p+"."+i+".0")}</b>${T(x[1],p+"."+i+".1")}</div>`).join("");
  return v.map((x,i)=>`<div class="gb-et">${x&&x.titre!=null?`<div class="gb-eh"><b>${T(x.titre,p+"."+i+".titre")}</b></div>`:""}${Object.entries(x||{}).filter(([k])=>k!=="titre").map(([k,y])=>typeof y==="object"?`<p class="gb-k">${E(lab(k))}</p>`+val(y,p+"."+i+"."+k):`<div class="gb-f">${T(y,p+"."+i+"."+k)}</div>`).join("")}</div>`).join("")}
 return Object.entries(v).map(([k,y])=>typeof y==="object"?`<p class="gb-k">${E(lab(k))}</p>${val(y,p+"."+k)}`:`<div class="gb-l"><b>${E(lab(k))}</b>${T(y,p+"."+k)}</div>`).join("")}
const SAUTE=["_lisezmoi","code","version","annee","modele"];
function chapsJ(d,groupes){ // groupes : [[titre, [clés]], …] ; les clés non citées vont dans « Autres »
 const vu=new Set(groupes.flatMap(g=>g[1])),reste=Object.keys(d).filter(k=>!vu.has(k)&&!SAUTE.includes(k)&&d[k]!==""&&d[k]!=null);
 const G=reste.length?[...groupes,["Autres",reste]]:groupes;
 return G.map(([t,ks],i)=>{const ok=ks.filter(k=>d[k]!=null&&d[k]!=="");if(!ok.length)return"";
  return `<details class="gb-chap"><summary><i>${i+1}</i>${E(t)}<small>${ok.map(lab).join(" · ")}</small></summary><div class="gb-in">${ok.map(k=>`<p class="gb-k">${E(lab(k))}</p>`+val(d[k],"j."+k)).join("")}</div></details>`}).join("")}
// une fiche gabarit complète : résumé + vrais textes + bouton modifier (si fichier de données)
function ficheJ(id,titre,quand,statut,d,groupes,chemin,note,ed){return `<details class="gb-off" data-j="${id}"><summary><div><h3>${E(titre)}</h3><p>${E(quand)}</p></div>${pill(statut)}<span class="gb-ch">›</span></summary><div class="gb-body">
 ${note?`<p class="meta" style="margin:0 0 8px">${note}</p>`:""}${d?chapsJ(d,groupes):`<p class="meta">Lecture du kDrive…</p>`}
 <details class="gb-chap"><summary><i>⌂</i>Fichier</summary><div class="gb-in"><p class="dt-path">kDrive › Le Système/01_Outils/${E(chemin)}</p></div></details>
 ${d&&ed?`<div class="gb-bar"><button class="chip" data-claude>Demander à Claude</button><button class="chip" data-editj="${E(chemin)}">Modifier le gabarit</button></div>`:""}</div></details>`}
function brancherJ(box,datas){box.querySelectorAll("[data-editj]").forEach(b=>{const d=b.closest(".gb-off"),chemin=b.dataset.editj;
 const c=d.querySelector("[data-claude]");if(c)c.onclick=()=>{if(B.claudeIci)B.claudeIci();else B.toast("Le bouton Claude en bas à droite sait que tu es sur ce gabarit")};
 b.onclick=async()=>{if(!d.classList.contains("gb-edit")){d.classList.add("gb-edit");d.querySelectorAll(".gb-chap").forEach(x=>x.open=true);d.querySelectorAll("[data-p]").forEach(s=>s.contentEditable="plaintext-only");b.textContent="Enregistrer dans le kDrive";b.classList.add("go");return}
  const a=datas[chemin],n=JSON.parse(JSON.stringify(a));let k=0;
  d.querySelectorAll("[data-p]").forEach(s=>{const p=s.dataset.p.slice(2),v=s.innerText.trim(),cur=p.split(".").reduce((o,x)=>o&&o[x],a);if(String(cur)!==v){setP(n,p,v);k++}});
  b.disabled=true;b.textContent="Écriture…";
  try{if(k){await ecrireJ(chemin,a,n);datas[chemin]=n}B.toast(k?`${k} texte(s) enregistré(s) : vaut pour les prochains documents. L'ancienne version est gardée dans _historique.`:"Rien n'a changé")}catch(e){B.toast("Pas enregistré : "+e)}
  d.classList.remove("gb-edit");d.querySelectorAll("[data-p]").forEach(s=>s.contentEditable="false");b.disabled=false;b.textContent="Modifier le gabarit";b.classList.remove("go")}})}
// les textes de l'étude réelle, page par page
function etudeTextes(d){return d.chapitres.map((c,i)=>`<details class="gb-chap"><summary><i>${i?i:"·"}</i>${E(c.titre)}<small>${c.pages.length} pages</small></summary><div class="gb-in">${c.pages.map(p=>`<div class="gb-et"><div class="gb-eh"><b>${E(p.titre)}</b><em class="meta" style="font-weight:400">p. ${p.n}</em></div>${p.textes.map(t=>`<div class="gb-f" style="color:var(--ink)">${E(t)}</div>`).join("")}</div>`).join("")}</div></details>`).join("")}
// structure du rapport de chantier (écrit par gen_rapport.py : pas de fichier de données, on montre ses rubriques réelles)
const RAPPORT={en_tete:"RAPPORT DE CHANTIER N° 05 · [Projet]",infos:[["ADRESSE","[adresse du chantier]"],["MAÎTRE DE L'OUVRAGE","[nom]"],["DATE DE VISITE","[1er octobre 2026]"],["OBJET","Visite de chantier — [objet]"],["PRÉSENTS","[Nom — rôle (entreprise)], un par ligne"],["STATUT DU CHANTIER","[Chantier en cours]"]],
 precedent:"Rappel du rapport précédent (n°, date, remarques) : les points ouverts sont repris.",
 points:[["N°","numéro du point, repris d'un rapport à l'autre"],["Titre","[le sujet]"],["Constat","[ce qu'on a vu]"],["Action","[ce qu'il faut faire]"],["Qui","[entreprise ou personne]"],["Échéance","[date]"],["Statut","nouveau · ouvert · en cours · clôturé (jaune = à traiter, gris = clôturé)"]],
 fin:[["Photos","légendées, rattachées à leur point"],["Prochaine visite","[date]"],["En-tête de page","code + projet · Rapport de chantier n° · date"],["Pied de page","Page n"]]};
B.page("docsuivi",{charger:async el=>{el.innerHTML=GTETE("Suivi","Les documents du suivi d'un dossier : fiche projet, fiche terrain, rapport de chantier, compte rendu.")+`${REGLE}<div class="dt-body"></div></div>`;
 const box=el.querySelector(".dt-body"),datas={};
 const F=[["fiche_projet/exemple.json","Fiche projet","Une page, en tête de dossier : le lieu, le maître de l'ouvrage, la facturation. Exemple réel : 25.43 Evens.","ok",[["Le projet",["nom","date","programme"]],["Le lieu",["adresse","cadastre","carte"]],["Le maître de l'ouvrage",["mo","note_facturation"]]]],
  ["fiche_terrain/exemple.json","Fiche terrain","Le scan d'une parcelle (géoservices SPW) en une page. Exemple réel : P115 Spontin.","ok",[["Le terrain",["nom","date","programme","adresse","cadastre","capakey","gps","dimensions"]],["Ce qui s'applique",["affectation"]],["Ce qui conditionne",["conditionne"]],["Ce qui oriente",["oriente"]]]]];
 const dessiner=()=>{box.innerHTML=F.map(([ch,t,q,s,g])=>ficheJ(ch,t,q,s,datas[ch],g,ch,"Les vrais textes de l'exemple. Le script garde la mise en page ; ici, on voit et on corrige le contenu type.")).join("")
  +`<details class="gb-off"><summary><div><h3>Rapport de chantier</h3><p>Une visite = un rapport ; il reprend les points ouverts du précédent. Exemple réel : 25.19 Hanot.</p></div>${pill("ok")}<span class="gb-ch">›</span></summary><div class="gb-body">
   <details class="gb-chap"><summary><i>1</i>En-tête<small>projet · adresse · présents · statut</small></summary><div class="gb-in"><p><b>${E(RAPPORT.en_tete)}</b></p>${val(RAPPORT.infos,"x")}</div></details>
   <details class="gb-chap"><summary><i>2</i>Rapport précédent</summary><div class="gb-in"><p>${E(RAPPORT.precedent)}</p></div></details>
   <details class="gb-chap"><summary><i>3</i>Les points<small>un tableau, un point par ligne</small></summary><div class="gb-in">${val(RAPPORT.points,"x")}</div></details>
   <details class="gb-chap"><summary><i>4</i>Photos et suite</summary><div class="gb-in">${val(RAPPORT.fin,"x")}</div></details>
   <details class="gb-chap"><summary><i>⌂</i>Fichier</summary><div class="gb-in"><p class="dt-path">kDrive › Le Système/01_Outils/rapport_chantier/gen_rapport.py</p><p class="meta">Les rubriques sont écrites dans le script : pour les changer, demande à Claude.</p></div></details></div></details>`
  +`<details class="gb-off"><summary><div><h3>Compte rendu de réunion</h3><p>Pas encore de gabarit : aujourd'hui les comptes rendus s'écrivent au cas par cas.</p></div>${pill("construire")}<span class="gb-ch">›</span></summary><div class="gb-body"><p class="meta">Proposition : le même gabarit que le rapport de chantier (en-tête, présents, points numérotés repris d'une réunion à l'autre, décisions, prochaine réunion), sans les photos. À valider.</p></div></details>`;
  zoom(box);brancherJ(box,datas)};
 dessiner();
 for(const [ch] of F){try{datas[ch]=await lireJ(ch)}catch(e){datas[ch]=null}}dessiner()}});

B.page("docoffres",{charger:async el=>pageOffres(el,false)});

})();
