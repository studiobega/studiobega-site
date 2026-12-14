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
/* docpaysage : voir plus bas (14/12) */
const ECSS=`<style>.emb h1{display:none}.emb .ph .sub{display:none}.emb>.dt-wrap,.emb .at-wrap{max-width:none}.emb{margin-top:6px}</style>`;
async function emb(id,box){box.innerHTML=`<p class="meta">Chargement…</p>`;try{await B.charge(id);const d=B.def(id);if(d)await d.charger(box)}catch(e){box.innerHTML=`<p class="meta">Impossible d'ouvrir (${E(String(e))}).</p>`}}
/* docarchi : voir plus bas (14/12) */
/* 13/12 : les vrais textes d'une esquisse, page par page (une ligne Airtable = un bloc du gabarit Affinity) */
const TES="tbl1AXEF4V2udhbp4",FE={cle:"fldA97Huc8OgNsfb1",proj:"fldxpKjSpwhqxYthX",page:"fldCxzKFQqEryroLf",type:"fldJZ3MhoEsdiLLHe",txt:"fldLr2tzQedZqBCum",ver:"fldoey8lkJmDrkGqa"};

/* Esquisse · le gabarit page par page (référence 25.25 Schul), modules à cocher par projet */
const EGJ="esquisse/gabarit_esquisse.json";
const ESV={garde:`<rect x="14" y="40" width="70" height="5" fill="#151613"/><rect x="14" y="50" width="44" height="3" fill="#C9CAC4"/><circle cx="182" cy="112" r="6" fill="#E3B915"/>`,
 carte:`<rect x="12" y="22" width="120" height="96" fill="#DCE3D6"/><path d="M20 100 C50 70 80 90 120 40" stroke="#fff" stroke-width="3" fill="none"/><path d="M60 60 l14 -6 8 12 -12 8z" fill="none" stroke="#E3B915" stroke-width="2"/><rect x="142" y="30" width="44" height="4" fill="#151613"/><rect x="142" y="40" width="40" height="2.5" fill="#C9CAC4"/><rect x="142" y="46" width="44" height="2.5" fill="#C9CAC4"/><rect x="142" y="52" width="36" height="2.5" fill="#C9CAC4"/>`,
 photo:`<rect x="12" y="22" width="120" height="96" fill="#D9D7CF"/><path d="M12 118 L52 76 L78 98 L100 80 L132 118z" fill="#BDBBB2"/><rect x="142" y="30" width="44" height="4" fill="#151613"/><rect x="142" y="40" width="40" height="2.5" fill="#C9CAC4"/><rect x="142" y="46" width="44" height="2.5" fill="#C9CAC4"/>`,
 triptyque:`${[0,1,2].map(i=>`<g transform="translate(${16+i*58},36)"><path d="M4 4 h36 v48 h-36z" fill="none" stroke="#E3B915" stroke-width="1.4"/><rect x="${12+i*3}" y="${18-i*2}" width="${10+i*4}" height="${12+i*3}" fill="#151613"/>${i?`<path d="M8 50 L${20+i*6} ${30-i*4}" stroke="#151613" stroke-width="1"/>`:""}</g>`).join("")}<path d="M60 62 h8 M118 62 h8" stroke="#151613" stroke-width="1.2"/><rect x="16" y="104" width="40" height="2.5" fill="#C9CAC4"/><rect x="74" y="104" width="40" height="2.5" fill="#C9CAC4"/><rect x="132" y="104" width="40" height="2.5" fill="#C9CAC4"/>`,
 plan:`<rect x="20" y="24" width="160" height="94" fill="#F1F1EC"/><path d="M60 40 h60 v24 h20 v40 h-80z" fill="#fff" stroke="#151613" stroke-width="3"/><path d="M90 40 v30 h30 M60 80 h30" stroke="#151613" stroke-width="1.2"/>`,
 elevation:`<path d="M10 106 Q60 96 100 104 T190 100" stroke="#151613" stroke-width="1" fill="none"/><circle cx="40" cy="82" r="18" fill="#A9B79C"/><circle cx="160" cy="80" r="20" fill="#A9B79C"/><path d="M72 104 V62 L100 44 L128 62 V104z" fill="#6B6D66"/><rect x="92" y="74" width="16" height="30" fill="#E9E7E0"/>`,
 rendu:`<rect x="12" y="22" width="176" height="96" fill="#3F4A3A"/><path d="M70 104 V70 L96 54 L122 70 V104z" fill="#2A2C28"/><rect x="84" y="78" width="12" height="16" fill="#E3B915" opacity=".85"/><path d="M12 118 Q100 98 188 118z" fill="#55634B"/>`,
 moodboard:`<rect x="14" y="26" width="52" height="60" fill="#C8B79E"/><rect x="72" y="26" width="40" height="40" fill="#7E8D74"/><rect x="118" y="26" width="68" height="44" fill="#D8D2C6"/><rect x="72" y="72" width="54" height="44" fill="#B98F6B"/><rect x="132" y="76" width="54" height="40" fill="#E5E1D8"/><rect x="14" y="92" width="52" height="24" fill="#A7A196"/>`};
async function esqGab(box,frais){if(!box)return;let G;try{G=await lireJ(EGJ,frais)}catch(e){box.innerHTML=`<p class="meta">Le kDrive ne répond pas.</p>`;return}
 let on={};try{on=JSON.parse(localStorage.getItem("bega_esq_mod")||"null")||{}}catch(_){}Object.entries(G.modules||{}).forEach(([k,m])=>{if(on[k]==null)on[k]=!!m.defaut});
 const dessiner=()=>{let n=0;const pages=[];(G.chapitres||[]).forEach(ch=>{if(ch.module&&!on[ch.module])return;if(ch.intercalaire)pages.push({inter:ch.titre});
   (ch.pages||[]).forEach(p=>{if(p.module&&!on[p.module])return;const k=Math.max(1,p.nombre||1);pages.push(Object.assign({},p,{ch:ch.titre,k}))})});
  const total=pages.reduce((a,p)=>a+(p.inter?1:p.k),0);
  box.innerHTML=`<div class="dv-top"><div class="dv-grp"><span>Modules</span>${Object.entries(G.modules||{}).map(([k,m])=>`<button class="chip" data-m="${k}" aria-pressed="${!!on[k]}" title="${E(m.quand||"")}">${on[k]?"✓ ":""}${E(m.nom)}</button>`).join("")}</div><span style="flex:1"></span><span class="meta">${total} pages A3 · référence 25.25 Schul</span></div>
  <div class="dv-desk a3" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:16px">${pages.map(p=>{n+=p.inter?1:p.k;
   if(p.inter)return `<figure style="margin:0"><svg viewBox="0 0 200 140" style="width:100%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 20px rgba(0,0,0,.07)"><path d="M0 0 h70 v140 h-70z" fill="#F1F1EC"/><text x="80" y="74" font-family="Lora,serif" font-style="italic" font-size="9" fill="#151613">${E(p.inter)}</text></svg><figcaption class="meta" style="margin-top:6px">intercalaire</figcaption></figure>`;
   return `<figure style="margin:0"><svg viewBox="0 0 200 140" style="width:100%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 20px rgba(0,0,0,.07)"><text x="12" y="13" font-family="Poppins,sans-serif" font-size="5" letter-spacing=".6" fill="#9A9B95">${E(p.ch.toUpperCase())}</text><text x="12" y="20" font-family="Lora,serif" font-style="italic" font-size="7" fill="#151613">${E(p.titre)}</text>${ESV[p.type]||ESV.photo}${p.mot?`<text x="142" y="${p.type==="plan"||p.type==="elevation"||p.type==="rendu"?132:26}" font-family="Poppins,sans-serif" font-weight="600" font-size="5.2" fill="#151613">${E(p.mot)}</text>`:""}<rect x="12" y="132" width="20" height="1" fill="#151613"/><circle cx="188" cy="133" r="1.6" fill="#E3B915"/></svg>
    ${p.type==="triptyque"||p.type==="moodboard"?`<button class="chip go esq-dess" data-at="${p.type==="triptyque"?"croquis":"pages"}" style="margin-top:8px">✎ ${p.type==="triptyque"?"Dessiner le triptyque":"Composer la page"}</button>`:""}<figcaption style="margin-top:6px;font-size:13px"><b style="font-weight:600">${E(p.titre)}</b>${p.k>1?` <span class="meta">× ${p.k}</span>`:""}${p.module?` <span class="meta">· ${E((G.modules[p.module]||{}).nom||"")}</span>`:""}<br><span class="meta">${E(p.source||"")}</span></figcaption></figure>`}).join("")}</div>
  <p class="meta" style="margin-top:10px">kDrive › Le Système/01_Outils/esquisse/gabarit_esquisse.json · on dessine directement dans les pages ✎ (triptyques, pages libres), d'Archicad (plans, coupes, façades) et de Claude (les textes).</p>`;
  box.querySelectorAll("[data-at]").forEach(b=>b.onclick=async()=>{const fig=b.closest("figure"),vue=b.dataset.at;box.querySelectorAll(".esq-at").forEach(x=>x.remove());
   const pan=document.createElement("div");pan.className="esq-at";pan.style.cssText="grid-column:1/-1;background:#fff;border-radius:var(--r);padding:16px;box-shadow:0 0 0 2px #E3B915";
   pan.innerHTML=`<div style="display:flex;align-items:center;gap:10px;margin:0 0 10px"><b>${vue==="croquis"?"Le triptyque · on dessine ici, il se redessine au style BEGA":"La page libre · moodboard"}</b><span style="flex:1"></span><button class="chip" data-x>Fermer</button></div><div class="esq-at-in"><p class="meta">Ouverture…</p></div>`;
   fig.after(pan);pan.querySelector("[data-x]").onclick=()=>pan.remove();pan.scrollIntoView({behavior:"smooth",block:"nearest"});
   try{if(!window.BEGAatelier)await B.charge("atelier");window.BEGAatelier.monter(pan.querySelector(".esq-at-in"),vue)}catch(e){pan.querySelector(".esq-at-in").innerHTML=`<p class="meta">Impossible d'ouvrir le dessin (${E(String(e))}).</p>`}});
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{on[b.dataset.m]=!on[b.dataset.m];try{localStorage.setItem("bega_esq_mod",JSON.stringify(on))}catch(_){}dessiner()})};
 dessiner()}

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
let PJTOP=null,PJX=null;const PJABO=new Set();
async function projetBarre(box,onChange,top){
 if(!top&&PJTOP&&PJTOP.isConnected){box.style.display="none";box.dataset.sh="1";PJABO.add({box,cb:onChange});onChange(PJX);return}
 if(top){PJTOP=box;PJABO.clear()}const cur=projetGet();box.innerHTML=`<div class="gb-pj"><label>Projet</label><select><option value="">Modèle vide</option></select><span class="meta"></span></div>`;
 const sel=box.querySelector("select"),m=box.querySelector(".meta");try{(await projets()).forEach(p=>sel.insertAdjacentHTML("beforeend",`<option value="${p.id}"${p.id===cur?" selected":""}>${E(p.code)} · ${E(p.nom)}</option>`))}catch(_){m.textContent="Airtable ne répond pas"}
 const go=async()=>{try{localStorage.setItem(PJK,sel.value)}catch(_){}m.textContent=sel.value?"lecture…":"";const X=await projetX(sel.value);m.textContent=X?"les données du projet se posent dans les documents (souligné jaune) · rien n'est enregistré":"";PJX=X;onChange(X);
  if(top)PJABO.forEach(a=>{if(!a.box.isConnected)PJABO.delete(a);else try{a.cb(X)}catch(_){}})};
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
 let fam="archi",v="forfait",X=null;try{fam=localStorage.getItem("bega_gab_fam")||fam;v=localStorage.getItem("bega_gab_var")||v}catch(_){}if(!VAR.some(x=>x[0]===v))v="forfait";if(mode==="archi"&&doc==="paysage")doc="archi";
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



/* ===================== Gabarits v3 (13/12, soir) : on voit le document tel qu'il sortira =====================
   Un gabarit = des pages blanches au format réel (A4 pour l'offre, A3 pour le paysage urbain), dans le style du PDF.
   Les cases à remplir par projet sont surlignées en jaune ; avec un projet choisi, elles se remplissent (souligné jaune).
   « Modifier le gabarit » rend les textes éditables ; l'ancienne version part dans _historique (rien n'est écrasé). */
const PREF="offre/_generateur/prealables.json";
const dcss=`<style>@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&family=Lora:ital@1&display=swap');
.dv-top{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;margin:0 0 14px}
.dv-grp{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.dv-grp>span{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);font-weight:600}
.dv-note{font-size:13px;color:var(--mut);margin:-4px 0 14px}
.dv-desk{background:#EDEDEA;border-radius:var(--r);padding:28px 22px;display:flex;flex-direction:column;align-items:center;gap:26px}
.dv-desk.a3{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,440px),1fr));gap:20px;align-items:start}
.dv-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin:12px 0 0}
.a4w{width:100%;max-width:640px;container-type:inline-size}.a3w{width:100%}
.a4{background:#fff;min-height:141.4cqw;position:relative;box-shadow:0 1px 2px rgba(0,0,0,.05),0 12px 34px rgba(0,0,0,.08);font-family:Poppins,system-ui,sans-serif;color:#151613;padding:9cqw 9.5cqw 13cqw;font-size:1.72cqw;line-height:1.6}
.a4 .pied{position:absolute;left:9.5cqw;right:9.5cqw;bottom:5.2cqw;border-top:.15cqw solid #151613;padding-top:1.3cqw;text-align:center;font-size:1.3cqw;color:#9A9B95}
.a4 .lg{display:flex;align-items:center;gap:1.3cqw;font-weight:600;font-size:7.6cqw;letter-spacing:.05em;line-height:1}.a4 .lg i{width:2.3cqw;height:2.3cqw;border-radius:50%;background:#E3B915}
.a4 .lgs{font-size:1.3cqw;color:#9A9B95;margin-top:1.4cqw}
.a4 .ttl{font-weight:300;font-size:5.4cqw;margin:20cqw 0 3cqw;line-height:1.1}
.a4 .lieu{font-weight:600;font-size:2.4cqw;line-height:1.3}.a4 .loc{font-weight:300;font-size:2.4cqw;color:#6B6D66}
.a4 .som{margin:8cqw 0 0;font-size:1.65cqw}.a4 .som div{display:flex;margin:.8cqw 0}.a4 .som span{width:3.6cqw;flex:none}
.a4 .cli{position:absolute;left:9.5cqw;bottom:24cqw;font-size:1.45cqw;line-height:1.5}.a4 .cli b{font-weight:600}
.a4 .dt{position:absolute;left:9.5cqw;right:9.5cqw;bottom:16cqw;display:flex;justify-content:space-between;font-size:1.45cqw}.a4 .dt b{font-weight:600}
.a4 h4{font-weight:400;font-size:4.2cqw;margin:0 0 4cqw;padding-bottom:2cqw;border-bottom:.25cqw solid #E3B915;display:flex;gap:2.4cqw;line-height:1.2}
.a4 h5{font-weight:600;font-size:1.85cqw;margin:4cqw 0 1.2cqw}
.a4 p{margin:0 0 2cqw}
.a4 .rs{display:grid;grid-template-columns:24cqw 1fr;gap:1.6cqw 3cqw;margin:3cqw 0}.a4 .rs b{font-weight:400;color:#6B6D66}
.a4 .img{background:#F4F4F2;border:.15cqw dashed #C9CAC4;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;color:#9A9B95;font-size:1.45cqw;margin:0 0 1cqw;text-align:center;padding:2cqw}
.a4 .cap{font-size:1.3cqw;color:#9A9B95;margin:0 0 3cqw}
.a4 .et{border-top:.15cqw solid #E6E6E1;padding:2.6cqw 0 1cqw}.a4 .eh{display:flex;justify-content:space-between;gap:3cqw;font-weight:600}.a4 .eh em{font-style:normal;white-space:nowrap}
.a4 .fa{font-size:1.45cqw;color:#6B6D66;margin:.4cqw 0 1.2cqw}.a4 ul{margin:0 0 1cqw;padding-left:2.6cqw}.a4 li{margin:0 0 .8cqw}
.a4 .et.pre{background:linear-gradient(90deg,rgba(227,185,21,.10),transparent);margin:0 -2cqw;padding-left:2cqw;padding-right:2cqw}
.a4 .sig{display:grid;grid-template-columns:1fr 1fr;gap:6cqw;margin-top:7cqw}.a4 .sig div{border-top:.15cqw solid #151613;padding-top:1.4cqw;font-size:1.45cqw;color:#6B6D66;min-height:12cqw}
.a4 .gb-ph{background:rgba(227,185,21,.28);color:#151613;font-style:normal;border-radius:.6cqw;padding:0 .5cqw;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.a4 .gb-px{box-shadow:inset 0 -.35cqw 0 #E3B915;background:none}
.a4 [contenteditable=plaintext-only]{outline:1px dashed rgba(21,22,19,.18);outline-offset:2px;border-radius:2px}
.a3p{display:block;width:100%;height:auto;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05),0 12px 34px rgba(0,0,0,.08);cursor:zoom-in}
.a3p.neuf{outline:3px solid #E3B915;outline-offset:6px}
.dv-legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin:10px 0 0}.dv-legend i{display:inline-block;width:22px;height:11px;border-radius:3px;vertical-align:-1px;margin-right:6px}
.g3{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}
.g3 .doc{cursor:pointer}.g3 .th{background:#EDEDEA;border-radius:var(--r);aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:transform .2s}
.g3 .doc:hover .th{transform:translateY(-2px)}.g3 .th img{max-width:72%;max-height:84%;box-shadow:0 1px 2px rgba(0,0,0,.06),0 8px 22px rgba(0,0,0,.10);background:#fff}
.g3 .th.l img{max-width:86%}.g3 h3{font-size:15px;margin:10px 0 2px;font-weight:600}.g3 p{margin:0;font-size:13px;color:var(--mut)}
.g3 .vide{width:34%;aspect-ratio:210/297;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.06),0 8px 22px rgba(0,0,0,.10);padding:9% 7%;display:flex;flex-direction:column;gap:7%}.g3 .vide b{display:block;height:5%;width:40%;background:#151613;border-radius:2px}.g3 .vide i{display:block;height:3%;background:#D9DAD5;border-radius:2px}.g3 .vide i.y{background:#E3B915;width:60%}
.gsec{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);font-weight:600;margin:26px 0 12px}
</style>`;
const dateFR=()=>new Date().toLocaleDateString("fr-BE",{day:"numeric",month:"long",year:"numeric"});
const sansN=t=>String(t||"").replace(/^(Étape|Phase)\s*\d+\s*[—–-]\s*/i,"");
function etapesPre(m,pre,P){let et=(m.etapes||[]).map((e,i)=>({e,p:"m.etapes."+i}));
 if(et.length&&/master ?plan|relev/i.test(et[0].e.titre||""))et=et.slice(1);
 if((pre==="releve"||pre==="masterplan")&&P&&P[pre])et.unshift({e:P[pre],p:"p."+pre,pre:1});
 return et.map((o,i)=>({...o,n:i+1,acompte:pre==="aucun"&&/esquisse/i.test(o.e.titre||"")}))}
function pagesOffre(k,m,c,pre,P){const tous=c.tous||{};
 const pied=`<div class="pied">studiobega.be — Studio BEGA SRL — Rue Simon 43, B-6990 Hotton</div>`;
 const garde=`<div class="a4w"><div class="a4"><div class="lg">BEGA<i></i></div><div class="lgs">Studio BEGA — architecture &amp; stratégie de lieu</div>
  <div class="ttl">Offre de service</div><div class="lieu">${T((m.projet||{}).nom,"m.projet.nom")}</div><div class="loc">${T((m.projet||{}).lieu,"m.projet.lieu")}</div>
  <div class="som"><div><span>1</span>Votre projet</div><div><span>2</span>Notre lecture du lieu</div><div><span>3</span>Notre offre</div></div>
  <div class="cli"><b>${T((m.client||{}).civilite_nom,"m.client.civilite_nom")}</b><br>${((m.client||{}).adresse||[]).map((a,i)=>T(a,"m.client.adresse."+i)).join("<br>")}</div>
  <div class="dt"><span>${E(dateFR())}</span><b class="code">MODELE-${E(String(k).toUpperCase().replace("_"," "))}</b></div>${pied}</div></div>`;
 const d=m.demande||{};
 const p1=`<div class="a4w"><div class="a4"><h4><span>1</span>Votre projet</h4><p>${T(d.intro,"m.demande.intro")}</p>
  <div class="rs">${(d.resume||[]).map((r,i)=>`<b>${T(r[0],"m.demande.resume."+i+".0")}</b><span>${T(r[1],"m.demande.resume."+i+".1")}</span>`).join("")}</div>
  <div class="img">Photo du lieu · 02_LIEU</div><p class="cap">${T(d.legende_photo,"m.demande.legende_photo")}</p>${pied}</div></div>`;
 const cr=m.croquis||{};
 const p2=`<div class="a4w"><div class="a4"><h4><span>2</span>Notre lecture du lieu</h4><div class="img">Croquis d'intention sur l'orthophoto · le croquis de Benjamin</div><p class="cap">${T(cr.legende,"m.croquis.legende")}</p>
  <h5>Ce que nous avons vu</h5>${(cr.texte||[]).map((x,i)=>`<p>${T(x,"m.croquis.texte."+i)}</p>`).join("")}
  <h5>Notre stratégie</h5><p>${T(cr.strategie,"m.croquis.strategie")}</p>
  <h5>À retenir</h5><div class="rs">${(m.lecture_points||[]).map((r,i)=>`<b>${T(r[0],"m.lecture_points."+i+".0")}</b><span>${T(r[1],"m.lecture_points."+i+".1")}</span>`).join("")}</div>
  <p>${T(cr.envoi,"m.croquis.envoi")}</p>${pied}</div></div>`;
 const ET=etapesPre(m,pre,P);
 const etH=ET.map(o=>{const e=o.e,b=o.p;const prix=e.prix!=null?T(e.prix,b+".prix"):E(prixEt(e));
  const fac=o.acompte?T((P.aucun||{}).facturation_esquisse,"p.aucun.facturation_esquisse"):T(e.facturation,b+".facturation");
  return `<div class="et${o.pre?" pre":""}"><div class="eh"><span>Étape ${o.n} — <span data-x="1">${T(sansN(e.titre),b+".titre")}</span></span><em>${prix}</em></div><div class="fa">Facturation : ${fac}</div><ul>${(e.points||[]).map((x,j)=>`<li>${T(x,b+".points."+j)}</li>`).join("")}</ul></div>`}).join("");
 const p3=`<div class="a4w"><div class="a4"><h4><span>3</span>Notre offre</h4><p>${T(c.intro,"c.intro")}</p>
  ${((c.hors_mission||{}).points||[]).map((x,i)=>`<p style="color:#6B6D66">${T(x,"c.hors_mission.points."+i)}</p>`).join("")}${etH}
  ${m.m2?`<h5>Le bâtiment au m²</h5>${(m.m2.espaces||[]).map(s=>`<p>${E(s[0])} · ${E(String(s[1]))} m² × ${E(String(s[2]))} €/m²</p>`).join("")}`:""}
  <h5>Après</h5><p>${T(c.apres,"c.apres")}</p>${pied}</div></div>`;
 const p4=`<div class="a4w"><div class="a4"><h5 style="margin-top:0">Conditions</h5><div class="rs">${(c.conditions||[]).map((r,i)=>`<b>${T(r[0],"c.conditions."+i+".0")}</b><span>${T(r[1],"c.conditions."+i+".1")}</span>`).join("")}</div>
  <h5>Calendrier</h5><div class="rs">${(m.calendrier||[]).map((r,i)=>[r,i]).filter(([r])=>!/master ?plan|relev/i.test(r[0])||(pre==="masterplan"&&/master/i.test(r[0]))||(pre==="releve"&&/relev/i.test(r[0]))).map(([r,i])=>`<b>${T(r[0],"m.calendrier."+i+".0")}</b><span>${T(r[1],"m.calendrier."+i+".1")}</span>`).join("")}</div><p class="cap">${T(c.calendrier_note,"c.calendrier_note")}</p>
  <p>${T(c.mot_de_fin,"c.mot_de_fin")}</p><p class="cap">Offre valable ${E(String(tous.validite_jours||30))} jours. Montants hors TVA (21 %). Jamais de total : chaque étape avec son prix.</p>
  <div class="sig"><div>Pour Studio BEGA<br><span style="display:inline-block;margin-top:2cqw;border:.15cqw dashed #C9CAC4;padding:1.5cqw 3cqw;color:#9A9B95">signature manuscrite · 70 mm</span></div><div>Pour accord, le maître d'ouvrage<br>date et signature</div></div>${pied}</div></div>`;
 return garde+p1+p2+p3+p4}
async function sauverDoc(root,k,D,PJ){const m0=D.f[k],c0=D.f.communs,m=JSON.parse(JSON.stringify(m0)),c=JSON.parse(JSON.stringify(c0)),p=JSON.parse(JSON.stringify(PJ||{}));let dm=0,dc=0,dp=0;
 const get=(o,path)=>path.split(".").reduce((x,y)=>x&&x[y],o);
 root.querySelectorAll("[data-p]").forEach(s=>{const path=s.dataset.p,v=s.innerText.replace(/\s+\n/g,"\n").trim(),q=path.slice(2);
  if(path[0]==="m"){const cur=get(m0,q);const nv=/\.titre$/.test(q)&&/^(Étape|Phase)\s*\d+/i.test(String(cur||""))?String(cur).match(/^(Étape|Phase)\s*\d+\s*[—–-]\s*/i)[0]+v:v;if(String(cur)!==nv){setP(m,q,nv);dm++}}
  else if(path[0]==="c"){if(String(get(c0[k],q))!==v){setP(c[k],q,v);dc++}}
  else if(path[0]==="p"){if(String(get(PJ,q))!==v){setP(p,q,v);dp++}}});
 if(dm)await gabEcrire(k,m0,m);if(dc)await gabEcrire("communs",c0,c);if(dp)await ecrireJ(PREF,PJ,p);
 if(dm)D.f[k]=m;if(dc)D.f.communs=c;try{localStorage.setItem(CK,JSON.stringify(D))}catch(_){}
 return {n:dm+dc+dp,p}}
async function pageOffres3(el,frais,mode){el.innerHTML=GTETE("Offres & contrats","")+dcss+`<div class="dt-body"><p class="meta">Lecture du kDrive…</p></div></div>`;
 const body=el.querySelector(".dt-body");let D,PJ={};try{D=await gabLire(frais)}catch(e){body.innerHTML=`<p class="meta">Le kDrive ne répond pas (${E(String(e))}).</p>`;return}
 try{PJ=await lireJ(PREF,frais)}catch(_){}
 const VAR=[["forfait","Forfait"],["forfait_m2","Au m²"],["pourcentage","Pourcentage"],["regularisation","Régularisation"]];
 const PRE=[["releve","Relevé et mesurage"],["masterplan","Master plan"],["aucun","Acompte"]];
 const st=(k,d)=>{try{return localStorage.getItem(k)||d}catch(_){return d}},sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
 let doc=mode==="paysage"?"paysage":st("bega_gab_doc","archi"),v=st("bega_gab_var","forfait"),pre=st("bega_gab_pre","masterplan"),X=null,edit=false;if(!VAR.some(x=>x[0]===v))v="forfait";if(mode==="archi"&&doc==="paysage")doc="archi";
 const seg=(nm,L,cur)=>`<div class="seg" role="group">${L.map(([k,n])=>`<button data-${nm}="${k}" aria-pressed="${k===cur}">${n}</button>`).join("")}</div>`;
 body.innerHTML=`${ECSS}${REGLE}<div class="dv-top"><div class="dv-grp"${mode==="paysage"?' style="display:none"':""}>${seg("doc",mode==="archi"?[["archi","Offre"],["conv","Convention"]]:[["archi","Offre architecture"],["paysage","Offre paysage urbain"],["conv","Convention"]],doc)}</div><span style="flex:1"></span><div id="gb-pjb" style="margin:0"></div></div><div id="dv"></div>
 <p class="meta" style="margin-top:14px">Lu dans le kDrive le ${new Date(D.at).toLocaleString("fr-BE",{dateStyle:"short",timeStyle:"short"})} · <button id="gb-relire" style="border:0;background:none;text-decoration:underline;cursor:pointer;color:inherit;padding:0">relire</button></p>`;
 const V=body.querySelector("#dv");
 const archi=()=>{const m=D.f[v],c=Object.assign({tous:D.f.communs.tous},D.f.communs[v]);
  V.innerHTML=`<div class="dv-top"><div class="dv-grp"><span>Honoraires</span>${seg("var",VAR,v)}</div><div class="dv-grp"><span>Avant l'esquisse</span>${seg("pre",PRE,pre)}</div></div>
  <p class="dv-note">${E((PJ[pre]||{}).quand||"")}${pre==="aucun"?" · l'acompte de l'esquisse est déduit de l'esquisse":""}</p>
  <details class="gb-off" id="dv-chif" style="margin:0 0 14px"><summary><div><h3>Chiffrer cette offre</h3><p>Heures par étape et par personne → coût → prix de chaque étape. Ce que ça pourrait coûter, avant de fixer les prix.</p></div><span class="gb-ch">›</span></summary><div class="gb-body emb" id="dv-chif-in"></div></details>
  <div class="dv-desk" id="dv-desk">${pagesOffre(v,m,c,pre,PJ)}</div>
  <div class="dv-legend"><span><i style="background:rgba(227,185,21,.28)"></i>à remplir pour chaque projet</span><span><i style="box-shadow:inset 0 -3px 0 #E3B915"></i>rempli depuis le projet choisi</span><span><i style="background:linear-gradient(90deg,rgba(227,185,21,.18),transparent)"></i>l'étape d'avant l'esquisse</span></div>
  <div class="dv-actions"><button class="chip" id="dv-claude">Demander à Claude</button><button class="chip" id="dv-edit">Modifier le gabarit</button></div>`;
  V.querySelectorAll("[data-var]").forEach(b=>b.onclick=()=>{v=b.dataset.var;sv("bega_gab_var",v);archi()});
  V.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>{pre=b.dataset.pre;sv("bega_gab_pre",pre);archi()});
  const desk=V.querySelector("#dv-desk");poser(desk,X);
  const ch=V.querySelector("#dv-chif");ch.addEventListener("toggle",()=>{if(ch.open&&!ch.dataset.ok){ch.dataset.ok=1;try{if(!localStorage.getItem("bega_dt_chiffrer"))localStorage.setItem("bega_dt_chiffrer","maison")}catch(_){}emb("chiffrer",V.querySelector("#dv-chif-in"))}});
  V.querySelector("#dv-claude").onclick=()=>{if(B.claudeIci)B.claudeIci();else B.toast("Le bouton Claude en bas à droite sait que tu es sur ce gabarit")};
  V.querySelector("#dv-edit").onclick=async ev=>{const b=ev.currentTarget;
   if(!edit){edit=true;poser(desk,null);desk.querySelectorAll("[data-p]").forEach(s=>s.contentEditable="plaintext-only");b.textContent="Enregistrer dans le kDrive";b.classList.add("go");return}
   b.disabled=true;b.textContent="Écriture…";try{const r=await sauverDoc(desk,v,D,PJ);PJ=r.p;B.toast(r.n?`${r.n} texte(s) enregistré(s) : vaut pour les prochaines offres. L'ancienne version est gardée dans _historique.`:"Rien n'a changé")}catch(e){B.toast("Pas enregistré : "+e)}
   edit=false;archi()}};
 const PU=Array.from({length:22},(_,i)=>`media/docs/offpu_${i+1}.jpg`);
 const paysage=()=>{V.innerHTML=`<p class="dv-note">Un seul livrable pour la rencontre : la présentation de mission, avec les prix dedans. Les pages 20 et 21 (honoraires, le coût à discuter) s'ajoutent à toute présentation de territoire. Exemple réel : Marche-en-Famenne, 13/12/2026, 22 pages A3.</p>
  <div class="dv-desk a3">${PU.map((u,i)=>`<div class="a3w"><img class="a3p${i===0||i===19||i===20?" neuf":""}" src="${u}" data-big="${u}" loading="lazy" alt="page ${i+1}"></div>`).join("")}</div>
  <div class="dv-legend"><span><i style="outline:2px solid #E3B915;outline-offset:-2px"></i>pages ajoutées le 13/12 : couverture « Offre de mission », honoraires, le coût à discuter</span></div>
  <details class="gb-off" id="gb-hi" style="margin-top:16px"><summary><div><h3>Historique des PDF générés</h3><p>Tour à Tour (Marche), Semois : ce qui est sorti, daté. Rien n'est remplacé.</p></div><span class="gb-ch">›</span></summary><div class="gb-body"></div></details>
  <p class="dt-path" style="margin-top:10px">kDrive › Le Studio/01_Projets/P127_VILLE DE MARCHE (DE LIEU EN LIEU)/01_ADMIN/01_Offre/P127_Offre_de_lieu_en_lieu_20261213.pdf</p>`;
  zoom(V);const hi=V.querySelector("#gb-hi");hi.addEventListener("toggle",()=>{if(hi.open&&!hi.dataset.ok){hi.dataset.ok=1;histoHtml(hi.querySelector(".gb-body"))}})};
 const conv=async()=>{V.innerHTML=`<div id="gb-conv"></div>`;const CV="convention/modele_neutre.json",cb=V.querySelector("#gb-conv"),dj={};
  const gC=[["Parties et objet",["objet_court","mo","objet_mission","adresse_bien","cadastre"]],["La mission",["mission_portee","categorie","mission_intro","mission","hors_mission","piece_etudes","remplace_offre"]],["Budget",["budget_htva","budget_detail","taux_eg"]],["Honoraires et phases",["echelonnement","phases","total_phases","note_phases"]],["Dispositions",["clause_cdms","dispositions"]]];
  const nC="Les textes propres à chaque convention. Les articles fixes du contrat sont dans modele_convention.docx.";
  try{dj[CV]=await lireJ(CV,frais);cb.innerHTML=ficheJ(CV,"Convention architecte · maître d'ouvrage","Après l'offre signée : le contrat, et deux annexes à signer.","ok",dj[CV],gC,CV,nC,1);brancherJ(cb,dj);const o=cb.querySelector(".gb-off");if(o)o.open=true}catch(e){cb.innerHTML=`<p class="meta">Le kDrive ne répond pas.</p>`}};
 const montrer=()=>{body.querySelectorAll("[data-doc]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.doc===doc)));{const pb=body.querySelector("#gb-pjb");if(!pb.dataset.sh)pb.style.display=doc==="archi"?"":"none"}({archi,paysage,conv})[doc]()};
 body.querySelectorAll("[data-doc]").forEach(b=>b.onclick=()=>{doc=b.dataset.doc;sv("bega_gab_doc",doc);montrer()});
 body.querySelector("#gb-relire").onclick=()=>pageOffres3(el,true,mode);
 projetBarre(body.querySelector("#gb-pjb"),x=>{X=x;const d=V.querySelector("#dv-desk");if(d&&!edit)poser(d,X)});montrer()}
/* Sommaire v3 : chaque gabarit montré par sa première page, et c'est tout */
const SOM=[["Offres et contrats",[["Offre architecture","docoffres","media/docs/off_forfait_1.jpg","4 variantes de prix · relevé, master plan ou acompte · chiffrer","archi"],["Offre paysage urbain","docoffres","media/docs/offpu_1.jpg","la présentation avec les prix dedans","paysage",1],["Convention","docoffres","media/docs/conv_1.jpg","architecte · maître d'ouvrage","conv"]]],
 ["Études architecturales",[["Esquisse","docarchi","","le gabarit page par page · l'atelier pour la préparer",null,0,"esquisse"],["Avant-projet","docarchi","","la présentation, les exports Archicad, l'estimatif détaillé",null,0,"avp"],["Permis d'urbanisme","docarchi","","le dossier type",null,0,"permis"],["Suivi","docarchi","","fiche projet, fiche terrain, rapport de chantier, compte rendu",null,0,"suivi"]]],
 ["Études paysagères et identité",[["Étude paysagère","docpaysage","media/docs/etp_1.jpg","plan de paysage, de lieu en lieu",null,1],["Identité","identite","","logo, couleurs, typo, signatures"]]]];
B.page("gabarits",{charger:async el=>{const d=B.def("docarchi");if(d)return d.charger(el)}});

B.page("docoffres",{charger:async el=>pageOffres3(el,false)});

/* ===================== 14/12 : Gabarits = le projet choisi une fois, une preview pour chaque document =====================
   Le projet se choisit en tête (une seule barre) et se pose partout : offre, esquisse, avant-projet, permis, suivi, étude paysagère.
   Previews : A4 vertical (offre, contrat, avant-projet, suivi), A3 (esquisse, paysage). Permis : la liste des pièces, preview à la demande. */
const ACSS=`<style>
.a4 .hd{position:absolute;left:9.5cqw;right:9.5cqw;top:4.2cqw;display:flex;justify-content:space-between;gap:3cqw;font-size:1.2cqw;color:#9A9B95;border-bottom:.15cqw solid #E6E6E1;padding-bottom:1cqw}
.a4 .hd b{font-weight:600;color:#151613;letter-spacing:.06em}
.a4.inter{display:flex;flex-direction:column;justify-content:center}.a4.inter .n{font-weight:300;font-size:16cqw;line-height:1;color:#E3B915}.a4.inter .t{font-weight:400;font-size:6cqw;line-height:1.1;margin:2cqw 0}.a4.inter .s{font-family:Lora,serif;font-style:italic;font-size:2.4cqw;color:#6B6D66}
.a4 .cit{font-family:Lora,serif;font-style:italic;font-size:2.3cqw;line-height:1.45;margin:0 0 4cqw;padding-left:3cqw;border-left:.35cqw solid #E3B915}
.a4 .k{font-size:1.3cqw;letter-spacing:.12em;text-transform:uppercase;font-weight:600;margin:3.2cqw 0 .8cqw}
.a4 table{width:100%;border-collapse:collapse;font-size:1.45cqw;margin:1cqw 0 3cqw}.a4 th{font-weight:600;text-align:left;font-size:1.2cqw;letter-spacing:.08em;text-transform:uppercase;color:#6B6D66;border-bottom:.15cqw solid #151613;padding:.8cqw .6cqw}
.a4 td{border-bottom:.12cqw solid #E6E6E1;padding:.7cqw .6cqw;vertical-align:top}.a4 td.r,.a4 th.r{text-align:right;white-space:nowrap}.a4 tr.tot td{font-weight:600;border-top:.2cqw solid #151613;border-bottom:0}
.a4 .disc{font-size:1.1cqw;color:#9A9B95;line-height:1.45;margin:0 0 3cqw}
.a4 .wf{display:grid;grid-template-columns:1fr auto auto;gap:.8cqw 3cqw;align-items:center;font-size:1.55cqw;margin:2cqw 0 3cqw}.a4 .wf .bar{height:2.4cqw;background:#E9E9E5;border-radius:.4cqw;position:relative}.a4 .wf .bar i{position:absolute;top:0;bottom:0;background:#151613;border-radius:.4cqw}.a4 .wf .bar i.y{background:#E3B915}
.a4 .pl{background:#fff;border:.15cqw solid #151613;aspect-ratio:4/3;margin:0 0 1cqw;position:relative;overflow:hidden}
.a4 .two{display:grid;grid-template-columns:1fr 1fr;gap:3cqw}
.vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:18px}.vg figure{margin:0;cursor:zoom-in}.vg .a4w{max-width:none}.vg figcaption{margin-top:8px;font-size:13.5px}.vg figcaption b{font-weight:600}
.pm{display:flex;flex-direction:column;gap:0}.pm .pc{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:12px 4px;border-bottom:.5px solid var(--sep)}
.pm .pc .no{font-weight:600;font-size:15px;color:var(--mut)}.pm .pc h4{margin:0;font-size:15px;font-weight:600}.pm .pc p{margin:2px 0 0;font-size:13px;color:var(--mut)}
.pm .src{font-size:11px;text-transform:uppercase;letter-spacing:.07em;border-radius:999px;padding:3px 9px;white-space:nowrap;background:rgba(21,22,19,.06)}.pm .src.auto{background:rgba(227,185,21,.22)}.pm .src.tiers{background:#fff;outline:.5px solid var(--sep)}
.pm .prev{grid-column:2/-1}.pm .prev .a4w{max-width:520px}
.imp label{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:10px 0;border-bottom:.5px solid var(--sep);font-size:14.5px}
.imp input[type=number]{width:70px;border:0;background:rgba(21,22,19,.05);border-radius:8px;padding:7px;text-align:right;font:inherit}.imp input[type=email],.imp textarea{width:100%;border:0;background:rgba(21,22,19,.05);border-radius:10px;padding:10px;font:inherit}
.imp textarea{min-height:190px;margin-top:8px;line-height:1.5}
</style>`;
const PIED4=`<div class="pied">studiobega.be — Studio BEGA SRL — Rue Simon 43, B-6990 Hotton</div>`;
const HD=(doc)=>`<div class="hd"><span><b>STUDIO BEGA</b> — ${T("[code]","x.code")} ${T("[titre]","x.titre")}, ${T("[Localité]","x.loc")}</span><span>${E(doc)}</span></div>`;
const PG=(inner,cls)=>`<div class="a4w"><div class="a4${cls?" "+cls:""}">${inner}</div></div>`;
const INTER=(n,t,s)=>PG(`<div class="n">${n}</div><div class="t">${E(t)}</div><div class="s">${E(s)}</div>${PIED4}`,"inter");
const IMGB=t=>`<div class="img">${E(t)}</div>`;
/* ---------- Avant-projet : la structure de l'AVP 25.43 Evens (10/12/2026), en A4 vertical ---------- */
const DISC="Montants et quantités donnés à titre indicatif. Cet estimatif est un travail théorique, établi sur base de prix observés sur d'autres chantiers, dans d'autres contextes : il sert à donner un ordre de grandeur du budget et ne constitue ni un devis ni un engagement de prix. Seules les offres des entreprises, remises sur le dossier d'exécution, fixeront le coût réel des travaux. Les écarts de quantités ou de prix constatés à ce stade n'engagent pas la responsabilité de l'architecte.";
const LOTS=[["00","Installation de chantier"],["01","Terrassements, fondations et réseaux enterrés"],["02","Gros œuvre — maçonneries et structure"],["03","Charpente, plancher bois et couverture"],["04","Façades — pierre et bardage"],["05","Menuiseries extérieures"],["06","Sanitaire et ventilation"],["07","Chauffage et eau chaude sanitaire"],["08","Électricité"],["09","Plafonnage, cloisons et plafonds"],["10","Chapes et revêtements"],["11","Menuiseries intérieures et mobilier sur mesure"],["12","Peinture"],["13","Ferronnerie"],["14","Épuration, eaux pluviales et raccordements"],["15","Abords"]];
function pagesAVP(){const hd=HD("Avant-projet — présentation du "+dateFR()),P=x=>T(x,"x.avp");
 const garde=PG(`<div class="lg">BEGA<i></i></div><div class="lgs">Studio BEGA — architecture &amp; stratégie de lieu</div>
  <div class="ttl">Maison ${T("[titre]","x.titre")}<br><span style="font-weight:600">Avant-projet</span></div><div class="loc">${T("[Localité]","x.loc")}</div>
  <div class="som"><div><span>1</span>Le contexte</div><div><span>2</span>Le projet</div><div><span>3</span>Le programme retenu</div><div><span>4</span>Le budget, étape par étape</div><div><span>5</span>L'estimatif condensé</div><div><span>A</span>Annexe — l'estimatif détaillé</div></div>
  <div class="dt"><span>${E(dateFR())}</span><b class="code">${T("[code]","x.code")}</b></div>${PIED4}`);
 const ctx=PG(`${hd}<h4><span>1</span>Le contexte</h4><div class="cit">« ${P("[La phrase du projet : comment le volume répond au lieu, tirée de l'esquisse]")} »</div>
  <div class="k">Le lieu</div><p>${P("[Le village, le paysage, le tissu bâti, la zone au plan de secteur, ce que dit la fiche terrain]")}</p>
  <div class="k">Ce que le lieu impose</div><p>${P("[Les logiques d'implantation du voisinage, les vues, la pente]")}</p>
  <div class="k">L'implantation</div><p>${P("[Pourquoi le volume se pose là, et pas autrement]")}</p>
  <div class="k">Le volume</div><p>${P("[Faîtage, gabarit, matières en façade]")}</p>${PIED4}`);
 const opt=PG(`${hd}<h4><span>2</span>Les grandes options</h4><p>Cet avant-projet va plus loin qu'un dessin d'intention : la structure, l'enveloppe, les techniques et les abords ont été pensés ensemble, avec l'ingénieur en stabilité, pour que les plans qui suivent soient déjà constructibles et que le budget repose sur un métré réel, poste par poste.</p>
  ${[["La structure","[Dalle, murs porteurs, charpente, portées : établis avec l'ingénieur]"],["Le sol","[Essais de sol : faits ou hypothèse retenue ; le poste est isolé dans l'estimatif]"],["L'enveloppe","[Parements, couverture, menuiseries, isolation]"],["Les techniques","[Chauffage, ventilation, eau chaude, électricité, photovoltaïque]"],["Les abords","[Accès, épuration, eaux pluviales, terrasses]"]].map(([k,v])=>`<div class="k">${k}</div><p>${P(v)}</p>`).join("")}${PIED4}`);
 const plan=(t,c)=>PG(`${hd}<h4><span>2</span>${E(t)}</h4><div class="pl">${ESVA[c]||""}</div><p class="cap">Export Archicad · 04_AVANT-PROJET/01_PLANS/01_ARCHICAD/EXPORT ARCHITECTURE · en noir et blanc</p>${PIED4}`);
 const prog=PG(`${hd}<h4><span>3</span>Le programme retenu</h4><p class="cap">Le point de départ validé le ${P("[date]")}, et ce que le projet est devenu à l'avant-projet.</p>
  <table><tr><th></th><th>Au départ</th><th>Aujourd'hui</th></tr>${["L'usage","La maison","Le rez","L'étage","Dehors","Les matières"].map(r=>`<tr><td><b>${r}</b></td><td>${P("[le programme de départ]")}</td><td>${P("[l'avant-projet]")}</td></tr>`).join("")}</table>
  <div class="k">Ce qui fait monter le chiffre</div><p>${P("[Chaque choix : pourquoi c'est plus cher, et combien en moins si on revient au standard]")}</p>${PIED4}`);
 const bars=[["Maison simple, terrain plat · convention","[€/m²]",0,62,""],["1 · L'architecture du projet","+[€]",62,9,"y"],["2 · Enveloppe et équipements","+[€]",71,8,"y"],["3 · Finitions et aménagements","+[€]",79,21,"y"],["Total de base — le bâtiment seul","[€]",0,100,""]];
 const bud=PG(`${hd}<h4><span>4</span>Le budget, étape par étape</h4><p class="disc">${DISC}</p><p>D'où on vient, où on arrive : trois sauts depuis une maison simple, jamais le total en tête. ${P("[Le départ : première esquisse, programme resserré, estimation de la convention, puis le métré repris élément par élément]")}</p>
  <div class="wf">${bars.map(([l,v,a,w,c])=>`<span>${E(l)}</span><div class="bar" style="width:22cqw"><i class="${c}" style="left:${a}%;width:${w}%"></i></div><b>${P(v)}</b>`).join("")}</div>
  <div class="k">Le détail de chaque saut</div><p>${P("[Poste par poste : ce que le choix apporte, combien, et l'équivalent standard]")}</p>${PIED4}`);
 const cond=PG(`${hd}<h4><span>5</span>L'estimatif condensé</h4><p class="disc">${DISC}</p>
  <table><tr><th>Lot</th><th>Intitulé</th><th class="r">Total HTVA</th><th class="r">€/m²</th></tr>${LOTS.map(([n,t])=>`<tr><td>${n}</td><td>${E(t)}</td><td class="r">${P("[€]")}</td><td class="r">${P("[€]")}</td></tr>`).join("")}
  <tr class="tot"><td></td><td>Total de base HTVA — le bâtiment</td><td class="r">${P("[€]")}</td><td class="r">${P("[€]")}</td></tr></table>
  <div class="k">Les pistes d'économie</div><p>${P("[Ce qui peut être retiré : pierre → bardage, plaquage → plafonnage…, avec le montant en moins]")}</p>
  <div class="k">Les options · hors bâtiment</div><p>${P("[Carport, terrasse, solaire, bien-être : chiffrés à part]")}</p>${PIED4}`);
 const ann=PG(`${hd}<h4><span>A</span>L'estimatif détaillé</h4><p class="disc">${DISC}</p><p class="cap">Ligne par ligne, mêmes codes que les cahiers des charges par lot · métré de 04_AVANT-PROJET/04_ESTIMATION (sans ses en-têtes d'origine).</p>
  <table><tr><th>Code</th><th>Poste</th><th class="r">Qté</th><th class="r">PU</th><th class="r">Total</th></tr>${["01.01.01","01.02.01","02.01.01","03.01.02","04.01.01"].map(c=>`<tr><td>${c}</td><td>${P("[poste du cahier des charges]")}</td><td class="r">${P("[q]")}</td><td class="r">${P("[€]")}</td><td class="r">${P("[€]")}</td></tr>`).join("")}<tr><td colspan="5" class="cap">… toutes les lignes, lot par lot</td></tr></table>${PIED4}`);
 return garde+INTER(1,"Le contexte","Le lieu, ce qu'il impose, et la réponse du projet")+ctx+INTER(2,"Le projet","Plans, coupes et façades de l'avant-projet")+opt+plan("Plan du rez","rez")+plan("Plan de l'étage","etage")+plan("Coupes","coupe")+plan("Façades · élévations rendues","facade")
  +INTER(3,"Le programme retenu","Du point de départ à l'avant-projet")+prog+INTER(4,"Le budget, étape par étape","D'où on vient, où on arrive")+bud+INTER(5,"L'estimatif condensé","Le total de base lot par lot, les pistes d'économie, les options")+cond+INTER("A","Annexe — l'estimatif détaillé","Ligne par ligne, mêmes codes que les cahiers des charges par lot")+ann}
const ESVA={rez:`<svg viewBox="0 0 200 150" style="width:100%;height:100%"><path d="M40 30 h90 v40 h30 v50 h-120z" fill="none" stroke="#151613" stroke-width="2.4"/><path d="M90 30 v55 h40 M40 80 h50 M110 85 v35" stroke="#151613" stroke-width=".9" fill="none"/><text x="44" y="140" font-family="Poppins" font-size="6" letter-spacing="1.5" fill="#151613">REZ-DE-CHAUSSÉE</text></svg>`,
 etage:`<svg viewBox="0 0 200 150" style="width:100%;height:100%"><path d="M40 30 h90 v40 h30 v50 h-120z" fill="none" stroke="#151613" stroke-width="2.4"/><path d="M70 30 v90 M100 30 v40 M40 70 h90 M130 70 v50" stroke="#151613" stroke-width=".9" fill="none"/><text x="44" y="140" font-family="Poppins" font-size="6" letter-spacing="1.5" fill="#151613">ÉTAGE</text></svg>`,
 coupe:`<svg viewBox="0 0 200 150" style="width:100%;height:100%"><path d="M30 120 h140" stroke="#151613" stroke-width="1"/><path d="M50 120 V70 L100 35 L150 70 V120" fill="none" stroke="#151613" stroke-width="2.4"/><path d="M50 90 h100" stroke="#151613" stroke-width="1.6"/><text x="44" y="140" font-family="Poppins" font-size="6" letter-spacing="1.5" fill="#151613">COUPE A</text></svg>`,
 facade:`<svg viewBox="0 0 200 150" style="width:100%;height:100%"><path d="M20 118 Q100 112 180 118" stroke="#151613" stroke-width=".8" fill="none"/><circle cx="34" cy="96" r="15" fill="#A9B79C"/><circle cx="170" cy="94" r="17" fill="#A9B79C"/><path d="M56 118 V74 L100 44 L144 74 V118z" fill="#6B6D66"/><path d="M100 44 L144 74 V118 H122 V70z" fill="#4A4C46"/><rect x="72" y="84" width="22" height="34" fill="#E9E7E0"/><rect x="128" y="86" width="10" height="16" fill="#E3B915" opacity=".8"/><text x="22" y="140" font-family="Poppins" font-size="6" letter-spacing="1.5" fill="#151613">FAÇADE — RENDU AUTOMATIQUE DE L'ÉLÉVATION</text></svg>`};
/* ---------- Suivi : quatre documents, quatre vignettes ---------- */
function pagesSuivi(){const P=x=>T(x,"x.suivi");
 const fp=PG(`<div class="lg" style="font-size:4.6cqw">BEGA<i></i></div><h4 style="margin-top:6cqw"><span>·</span>Fiche projet</h4><p class="cap">${T("[code]","x.code")} · ${T("[titre]","x.titre")} · mise à jour du ${E(dateFR())}</p>
  ${[["Lieu",["Adresse","[Rue, numéro]"],["Localité","[Localité]"],["Cadastre","[division, section, n°]"]],["Administratif",["Maître de l'ouvrage","[Madame, Monsieur Nom]"],["Courriel","[e-mail]"],["Facturation","[note]"]],["Programme",["Le programme","[mots-clés décisionnels]"],["Budget","[€]"]],["Technique",["Zone","[plan de secteur]"],["Contraintes","[fiche terrain]"]]].map(([v,...L])=>`<div class="k">${v}</div><div class="rs" style="margin:1cqw 0">${L.map(([a,b])=>`<b>${a}</b><span>${T(b,"x.fp")}</span>`).join("")}</div>`).join("")}${PIED4}`);
 const ft=PG(`<div class="lg" style="font-size:4.6cqw">BEGA<i></i></div><h4 style="margin-top:6cqw"><span>·</span>Fiche terrain</h4><p class="cap">Scan parcelle · géoservices SPW · ${T("[Localité]","x.loc")}</p>
  <div class="img" style="aspect-ratio:4/3">Carte : la parcelle, le plan de secteur, l'aléa</div>${[["Le terrain","[superficie, dimensions, CaPaKey, GPS]"],["Ce qui s'applique","[affectation, guide, schéma]"],["Ce qui conditionne","[aléa d'inondation, Natura 2000, captage]"],["Ce qui oriente","[relief, vues, voisinage]"]].map(([k,v])=>`<div class="k">${k}</div><p>${P(v)}</p>`).join("")}${PIED4}`);
 const rc=PG(`<div class="hd"><span><b>${T("[code]","x.code")}</b> ${T("[titre]","x.titre")} · Rapport de chantier n° ${P("[05]")}</span><span>${E(dateFR())}</span></div><h4><span>·</span>Rapport de chantier</h4>
  <div class="rs" style="margin:1cqw 0">${RAPPORT.infos.slice(0,5).map(([a,b])=>`<b>${E(a.toLowerCase())}</b><span>${P(b)}</span>`).join("")}</div>
  <table><tr><th>N°</th><th>Constat · action</th><th>Qui</th><th>Statut</th></tr>${[["1","ouvert"],["2","en cours"],["3","clôturé"]].map(([n,st])=>`<tr><td>${n}</td><td>${P("[constat]")} → ${P("[action]")}</td><td>${P("[qui]")}</td><td><span style="${st==="clôturé"?"color:#9A9B95":"box-shadow:inset 0 -.35cqw 0 #E3B915"}">${st}</span></td></tr>`).join("")}</table>
  <div class="two"><div class="img" style="aspect-ratio:4/3">photo · point 1</div><div class="img" style="aspect-ratio:4/3">photo · point 2</div></div><p class="cap">Prochaine visite : ${P("[date]")}</p>${PIED4}`);
 const cr=PG(`<div class="hd"><span><b>${T("[code]","x.code")}</b> ${T("[titre]","x.titre")} · Compte rendu n° ${P("[02]")}</span><span>${E(dateFR())}</span></div><h4><span>·</span>Compte rendu de réunion</h4>
  <div class="rs" style="margin:1cqw 0"><b>objet</b><span>${P("[réunion de choix, avant-projet]")}</span><b>présents</b><span>${P("[Nom — rôle]")}</span><b>lieu</b><span>${P("[lieu]")}</span></div>
  <table><tr><th>N°</th><th>Point</th><th>Décision</th></tr>${[1,2,3,4].map(n=>`<tr><td>${n}</td><td>${P("[le sujet]")}</td><td>${P("[ce qui est décidé · qui · pour quand]")}</td></tr>`).join("")}</table>
  <div class="k">Prochaine réunion</div><p>${P("[date, objet]")}</p>${PIED4}`);
 return [["Fiche projet","un PDF par dossier, volets Lieu · Administratif · Programme · Technique",fp,"fp"],["Fiche terrain","le scan parcelle en une page",ft,"ft"],["Rapport de chantier","une visite, un rapport, les points repris",rc,"rc"],["Compte rendu de réunion","même logique que le rapport, sans photos · à valider",cr,"cr"]]}
/* ---------- Permis : le dossier Airplan, pièce par pièce (étude 14/12 sur 26.48 Bulthez et 25.34 Monfort) ---------- */
const PIECES=[["01","Annexe 4 · demande de permis d'urbanisme avec architecte","CoDT, partie réglementaire : cadres demandeur, architecte, bien, objet, dérogations, pièces jointes. Le cadre architecte est toujours le même (Studio Benjamin Gaspard SRL, BCE, attestation de l'Ordre).","auto","Airtable (projet + contact) · registre national via le formulaire client"],
 ["02","Annexe BDES · état des sols","Les parcelles sont-elles en « pêche » dans la Banque de données de l'état des sols ? Le plus souvent : non, déclaration sur l'honneur.","auto","géoservice BDES (scan parcelle)"],
 ["03","Notice d'évaluation des incidences sur l'environnement","Demandeur, caractéristiques du projet, localisation, incidences (population, biodiversité, sol, eau, air, bruit, mobilité, paysage).","claude","fiche terrain + esquisse : Claude rédige, tu relis"],
 ["04","Annexe statistique · modèle I (Statbel)","Qualité du maître de l'ouvrage, date de début, construction neuve ou transformation, surfaces, logements, volumes.","auto","surfaces de l'avant-projet (estimatif) + Airtable"],
 ["05","Cartes · 20 cartes SPW","Cadastre 50 m, situation 200 et 500 m, plan de secteur, atlas des voiries 1841, affectation des sols, guides communal et régional, permis d'urbanisation, aléa d'inondation, Natura 2000, habitat permanent, PASH, nature du sol, nappes et captages, réseau hydrographique, ruissellement, zones inondées 2021, radon, risque sismique.","auto","géoservices SPW (même source que le scan parcelle)"],
 ["06","PEB · formulaire de déclaration initiale","Établi par le responsable PEB.","tiers","responsable PEB (Misko…)"],
 ["07","PEB · rapport et étude de faisabilité","Établi par le responsable PEB.","tiers","responsable PEB"],
 ["08","Reportage photo","Les photos du lieu, légendées et repérées sur un plan.","auto","02_LIEU"],
 ["09","Compléments selon le dossier","Essais de sol, test de percolation, salubrité, étude d'ensoleillement, avis préalable, réunion avec la commune.","tiers","bureaux d'études, commune"],
 ["99","Plans de permis","Implantation, niveaux, coupes, façades : export Archicad, en A0, plié par l'imprimeur.","archicad","05_PERMIS/ARCHICAD"]];
const SRC={auto:"Automatique",claude:"Claude",tiers:"Tiers",archicad:"Archicad"};
function apercuPiece(no){const p=PIECES.find(x=>x[0]===no);if(!p)return "";const hd=`<div class="hd"><span><b>${E(p[0])}</b> · ${E(p[1])}</span><span>${T("[code]","x.code")}</span></div>`;
 if(no==="01")return PG(`${hd}<h4><span>4</span>Demande de permis d'urbanisme</h4><p class="cap">Annexe 4 au Code du développement territorial · avec concours d'un architecte</p>
  <div class="k">Cadre 1 · Demandeur</div><div class="rs" style="margin:1cqw 0"><b>Nom</b><span>${T("[Madame, Monsieur Nom]","x.p")}</span><b>Adresse</b><span>${T("[Rue, numéro]","x.p")}, ${T("[Code postal Localité]","x.p")}</span><b>Courriel</b><span>${T("[e-mail]","x.p")}</span><b>N° national</b><span>${T("[via le formulaire client]","x.p")}</span></div>
  <div class="k">Architecte</div><div class="rs" style="margin:1cqw 0"><b>Nom</b><span>Gaspard Benjamin</span><b>Société</b><span>Studio Benjamin Gaspard SRL · BE 0799.818.844</span><b>Visa</b><span>attestation de l'Ordre des Architectes</span></div>
  <div class="k">Cadre 2 · Le bien</div><div class="rs" style="margin:1cqw 0"><b>Situation</b><span>${T("[Nom du lieu]","x.p")}, ${T("[Localité]","x.loc")}</span><b>Cadastre</b><span>${T("[division, section, n°]","x.p")}</span></div>
  <div class="k">Cadre 3 · Objet</div><p>${T("[Construction d'une habitation unifamiliale…]","x.p")}</p>${PIED4}`);
 if(no==="05")return PG(`${hd}<h4><span>5</span>Cartes</h4><div class="two">${["Plan cadastral · 50 m","Situation · 200 m","Plan de secteur","Aléa d'inondation","Natura 2000","Ruissellement · LIDAXES"].map(t=>`<div><div class="img" style="aspect-ratio:1;background:#DCE3D6">${t}</div></div>`).join("")}</div><p class="cap">… 20 cartes, crédits SPW sous chacune.</p>${PIED4}`);
 return PG(`${hd}<h4><span>${E(p[0])}</span>${E(p[1])}</h4><p>${E(p[2])}</p><div class="k">D'où ça vient</div><p>${E(p[4])}</p>${IMGB("Le document tel qu'Airplan le sortait · 26.48 Bulthez › 05_PERMIS/A IMPRIMER")}${PIED4}`)}
function permisHtml(){return `<p class="dv-note">Ce qu'Airplan nous sortait, pièce par pièce (26.48 Bulthez, 25.34 Monfort). Rangement inchangé : les originaux dans 05_PERMIS, et un doublon « A IMPRIMER » numéroté 01, 02… et 99 pour les plans. Les pièces « automatique » se branchent une par une sur les géoservices et Airtable.</p>
 <div class="card pm">${PIECES.map(p=>`<div class="pc" data-no="${p[0]}"><span class="no">${p[0]}</span><div><h4>${E(p[1])}</h4><p>${E(p[2])}</p><p style="margin-top:4px"><span class="src ${p[3]==="auto"||p[3]==="claude"?"auto":p[3]==="tiers"?"tiers":""}">${SRC[p[3]]}</span> ${E(p[4])}</p></div><button class="chip" data-ap="${p[0]}">Aperçu</button><div class="prev" hidden></div></div>`).join("")}</div>
 <div class="dv-legend"><span><i style="background:rgba(227,185,21,.22)"></i>sorti par l'app ou rédigé par Claude</span><span><i style="background:#fff;outline:.5px solid #ccc"></i>fourni par un tiers</span></div>
 <div class="dv-actions"><button class="chip go" id="pm-imp">Envoyer à l'imprimeur…</button></div>`}
function imprimeur(X){const st=(k,d)=>{try{return localStorage.getItem(k)||d}catch(_){return d}};const o=JSON.parse(st("bega_imp",'{"plans":3,"admin":4,"couleur":"couleur","admin_on":true,"relie":false,"mail":""}'));
 const code=X?X.code:"[code]",nom=X?X.titre:"[projet]";
 const txt=()=>{const L=[`Salut Mathieu,`,``,`Voici le dossier de permis ${code} · ${nom} à imprimer :`,``,`– les plans (fichiers 99) en ${o.plans} exemplaire${o.plans>1?"s":""}, A0, ${o.couleur==="couleur"?"en couleur":"en noir et blanc"}, pliés`];
  if(o.admin_on)L.push(`– l'administratif (01 à 09) en ${o.admin} exemplaire${o.admin>1?"s":""}, recto verso, ${o.couleur==="couleur"?"en couleur":"en noir et blanc"}, ${o.relie?"reliés":"agrafés"}`);
  L.push(``,`Le lien : [lien kDrive du dossier 05_PERMIS/A IMPRIMER]`,``,`Merci !`,`Benjamin`);return L.join("\n")};
 const s=B.sheet(`<div class="imp"><h2 style="margin:0 0 4px">Envoyer à l'imprimeur</h2><p class="meta" style="margin:0 0 10px">Photo Contraste · ${E(code)} · le mail s'ouvre prêt dans ta messagerie, tu valides l'envoi.</p>
  <label>Plans · exemplaires<input type="number" min="1" data-k="plans" value="${o.plans}"></label>
  <label>Couleur<span class="seg" role="group"><button data-c="couleur" aria-pressed="${o.couleur==="couleur"}">Couleur</button><button data-c="nb" aria-pressed="${o.couleur==="nb"}">Noir et blanc</button></span></label>
  <label>Administratif<span class="seg" role="group"><button data-a="1" aria-pressed="${!!o.admin_on}">Oui</button><button data-a="0" aria-pressed="${!o.admin_on}">Non</button></span></label>
  <label>Administratif · exemplaires<input type="number" min="1" data-k="admin" value="${o.admin}"></label>
  <label>Relié<span class="seg" role="group"><button data-r="1" aria-pressed="${!!o.relie}">Relié</button><button data-r="0" aria-pressed="${!o.relie}">Agrafé</button></span></label>
  <label style="display:block">Adresse de Photo Contraste<input type="email" data-k="mail" value="${E(o.mail)}" placeholder="adresse de Mathieu"></label>
  <textarea></textarea><div class="dv-actions"><button class="chip" id="im-cp">Copier le texte</button><button class="chip go" id="im-go">Préparer le mail</button></div></div>`);
 const ta=s.querySelector("textarea"),maj=()=>{try{localStorage.setItem("bega_imp",JSON.stringify(o))}catch(_){}ta.value=txt();
  s.querySelectorAll("[data-c]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.c===o.couleur)));s.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.a==="1")===!!o.admin_on)));s.querySelectorAll("[data-r]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.r==="1")===!!o.relie)))};
 s.querySelectorAll("[data-k]").forEach(i=>i.oninput=()=>{o[i.dataset.k]=i.type==="number"?Math.max(1,+i.value||1):i.value.trim();maj()});
 s.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{o.couleur=b.dataset.c;maj()});s.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{o.admin_on=b.dataset.a==="1";maj()});s.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{o.relie=b.dataset.r==="1";maj()});
 s.querySelector("#im-cp").onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);B.toast("Texte copié")}catch(_){B.toast("Copie impossible")}};
 s.querySelector("#im-go").onclick=async()=>{const sujet=`Impression permis ${code} · ${nom}`;
  location.href=`mailto:${encodeURIComponent(o.mail)}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(ta.value)}`};
 maj()}
/* ---------- les deux pages ---------- */
function poserX(root,X){const Y=X?Object.assign({},X,{"code":X.code,"titre":X.titre}):null;poser(root,Y)}
function vignettes(box,L){box.innerHTML=`<div class="dv-desk" style="display:block"><div class="vg">${L.map(([t,s,h,id])=>`<figure data-v="${id}">${h}<figcaption><b>${E(t)}</b><br><span class="meta">${E(s)}</span></figcaption></figure>`).join("")}</div></div>`;
 box.querySelectorAll("figure").forEach(f=>f.onclick=()=>{const it=L.find(x=>x[3]===f.dataset.v);const sh=B.sheet(`${dcss}${ACSS}<div class="dv-desk" style="padding:18px 10px">${it[2]}</div>`);poserX(sh,PJX)})}
B.page("docarchi",{charger:async el=>{el.innerHTML=tete("Études architecturales","Choisis le projet une fois : il se pose dans tous les documents. Chaque onglet montre le document tel qu'il sortira.");
 el.querySelector(".dt-wrap .ph").insertAdjacentHTML("afterend",`${gcss}${dcss}${ACSS}${ECSS}<div id="gb-pjt"></div>`);
 let X=null;const reposer=()=>{el.querySelectorAll(".dv-desk.px").forEach(d=>poserX(d,X))};
 projetBarre(el.querySelector("#gb-pjt"),x=>{X=x;ESQP=X?X.code:"";const b=el.querySelector("#gb-esq");if(b)esqTextes(b);reposer()},true);
 seg(el,[["offre","Offre & contrat"],["esquisse","Esquisse"],["avp","Avant-projet"],["permis","Permis d'urbanisme"],["suivi","Suivi"]],"archi",id=>{
  if(id==="offre"){setTimeout(()=>pageOffres3(el.querySelector("#ar-off"),false,"archi"),0);return `<div id="ar-off" class="emb"></div>`}
  if(id==="esquisse"){setTimeout(()=>{esqGab(el.querySelector("#gb-eg"));esqTextes(el.querySelector("#gb-esq"))},0);
   return `<div id="gb-eg"><p class="meta">Lecture du gabarit…</p></div><p class="gb-grp">Les vrais textes · Airtable › Textes des esquisses</p><div class="card" id="gb-esq"><p class="meta">Lecture…</p></div>`}
  if(id==="avp"){setTimeout(()=>{reposer();emb("surmesure",el.querySelector("#avp-est"))},0);
   return `<p class="dv-note">La structure de l'avant-projet 25.43 Evens (10/12/2026) : contexte → plans, coupes, façades (export Archicad, élévations rendues) → programme retenu → budget étape par étape → estimatif condensé → estimatif détaillé. En jaune : ce qui vient du projet.</p>
    <div class="dv-desk px">${pagesAVP()}</div><div class="dv-legend"><span><i style="background:rgba(227,185,21,.28)"></i>à remplir pour chaque projet</span><span><i style="box-shadow:inset 0 -3px 0 #E3B915"></i>rempli depuis le projet choisi</span></div>
    <details class="gb-off" style="margin-top:16px"><summary><div><h3>L'estimatif détaillé</h3><p>Il se construit à l'avant-projet ; les m² se classent comme chez Evens.</p></div><span class="gb-ch">›</span></summary><div class="gb-body emb" id="avp-est"></div></details>`}
  if(id==="permis"){setTimeout(()=>{const b=el.querySelector("#pm");b.querySelectorAll("[data-ap]").forEach(x=>x.onclick=()=>{const pv=x.closest(".pc").querySelector(".prev");if(!pv.hidden){pv.hidden=true;x.textContent="Aperçu";return}
     pv.innerHTML=`<div class="dv-desk px" style="padding:16px">${apercuPiece(x.dataset.ap)}</div>`;poserX(pv.firstChild,X);pv.hidden=false;x.textContent="Fermer"});b.querySelector("#pm-imp").onclick=()=>imprimeur(X)},0);
   return `<div id="pm">${permisHtml()}</div>`}
  if(id==="suivi"){setTimeout(()=>{vignettes(el.querySelector("#sv-v"),pagesSuivi());el.querySelector("#sv-v .dv-desk").classList.add("px");reposer();emb("docsuivi",el.querySelector("#suivi-in"))},0);
   return `<div id="sv-v"></div><p class="gb-grp">Les vrais textes de chaque document</p><div id="suivi-in" class="emb"></div>`}
  return carte(ARCHI[id])})}});
B.page("docpaysage",{charger:async el=>{el.innerHTML=tete("Études paysagères","Plan de paysage, de lieu en lieu : l'offre (la présentation avec les prix), puis l'étude.");
 el.querySelector(".dt-wrap .ph").insertAdjacentHTML("afterend",`${gcss}${dcss}${ACSS}${ECSS}<div id="gb-pjt"></div>`);
 let X=null;projetBarre(el.querySelector("#gb-pjt"),x=>{X=x;const s=el.querySelector(".pa-sub");if(s)s.textContent=X?`${X.code} · ${X.titre}`:"modèle : P127 Marche-en-Famenne"},true);
 seg(el,[["offre","Offre"],["etude","Étude"]],"pays",id=>{
  if(id==="offre"){setTimeout(()=>pageOffres3(el.querySelector("#pu-off"),false,"paysage"),0);return `<div id="pu-off" class="emb"></div>`}
  setTimeout(async()=>{zoom(el.querySelector("#pa-desk"));const box=el.querySelector("#gb-etude");try{const d=await (await fetch("media/docs/etude_P127_textes.json?v=1")).json();box.innerHTML=etudeTextes(d)+`<p class="meta" style="margin-top:10px">Ces textes sont écrits par etude_paysage/etude/build_etude.py ; une nouvelle étude repart de ce script.</p>`}catch(e){box.innerHTML=`<p class="meta">Textes indisponibles.</p>`}},0);
  return `<p class="dv-note">L'étude telle qu'elle sort, en A3 · <span class="pa-sub">${X?E(X.code+" · "+X.titre):"modèle : P127 Marche-en-Famenne"}</span>. Lire · Croiser · Proposer · Développer.</p>
   <div class="dv-desk a3" id="pa-desk">${PAYS[0].img.map((u,i)=>`<div class="a3w"><img class="a3p" src="${u}" data-big="${u}" loading="lazy" alt="page"></div>`).join("")}</div>
   <p class="gb-grp">Les vrais textes · P127 Marche-en-Famenne, 50 pages</p><div class="card" id="gb-etude"><p class="meta">Lecture…</p></div>`})}});

})();
