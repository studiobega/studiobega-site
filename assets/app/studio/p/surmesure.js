/* Sur mesure — estimatif par habitation (refonte du 9 déc. 2026, retours de Benjamin).
   Ordre de la page : 1. Le projet (caractéristiques, lues dans la Fiche technique du dossier, sinon pré-remplies depuis le
   programme et à confirmer) · 2. type de projet (promotion, résidence principale, rénovation lourde) × mode de réalisation
   (tous corps de métier séparés, gros œuvre fermé + parachèvements séparés, entreprise générale) : on clique le trait · 3. Au m² (fourchette autour du total) · 4. Par lot · 5. Métré détaillé · 6. Imprimer.
   Lots et métré = le même total ; au m² = ce total en fourchette (−5 % / +10 %). Quantités et prix viennent de la maison type
   et de la Banque de prix : on n'y touche pas ici. Le mode de réalisation choisit la colonne de prix (coefficients de la banque) ;
   pas d'autoconstruction (BEGA ne chiffre pas quand le client gère lui-même, 9 déc. 2026).
   Données : caractéristiques → Fiche technique (une ligne par rubrique, jamais en double) ; prix figés et mode → champ
   « Estimatif sur mesure » du dossier. Rien d'autre n'est recréé. */
(()=>{const B=window.BEGA;
const PID="surmesure";
const TB="tbl7F1lMv0lhqRuZK",TP="tbl8SvCW4xtd7LtuT",TF="tble32gW732qXKWeT",TC="tbl8azyiLCt376VFn",FEST="fldh6KZ3de8q4HItm";
const F={nom:"fldbY0lVFYwjDcVu2",dossier:"fld677RYWwiCMfHK1",type:"fldFZVq9N64ge6CjN",code:"fldf1gf02z2rtXXCN",lot:"fld6oGoM3eqUPyksv",
 conf:"fldZIQ1xROgzXwwVQ",gamme:"fldxhxvRygdTfPumW",u:"fldCOSsYpqVgmojv5",q:"fldNMkC55UxcZr7Kw",pu:"fldpkFnBrDyO4cV7I",max:"fldt0gSUVWFUwE1tI",date:"fldW7r5e1t4Pmo8fQ",
 src:"fldC8eNhp5b8xha6l",notes:"fldjsknBgkXh9XwpH",tot:"fldLloUPyYPedRPBS",verif:"fldQhH68gad54OM9w",cc:"fldybTedjRwNDK9EL",ca:"fldG1E6LUDOK7jq8c"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",client:"fldYCmHAFXXB0XP0T",prog:"fldewSEHLOjqMniXn",adr:"fldpOicULPn9qkAMM",loc:"fld85JRQb7iTxo0Jv",
 dprog:"fldwyWcRILzrmda3P",dbud:"fldFF1CEG9XvV4HgR",archive:"fldmQtcCQmkKWqvzy"};
const FT={choix:"fldBVRuH6NLbBo6Qh",projet:"fldrfpHeKwIiCNjRb",dom:"fldfPIdIA3NxxOLdl",rub:"fldHu1nrcYBlVgIU7",det:"fldzhHrRlZ7Skf6Nq",statut:"fldgcWDdZBnfRNHkE",orig:"fldkI4miTUVLDjpFZ"};
const esc=B.esc,sel=B.sel,C=B.COUL||{};
const eur=n=>n==null||isNaN(n)?"—":new Intl.NumberFormat("fr-BE",{maximumFractionDigits:0}).format(Math.round(n))+" €";
const nf=(n,d)=>n==null||isNaN(n)?"":new Intl.NumberFormat("fr-BE",{maximumFractionDigits:d==null?1:d}).format(n);
const num=v=>{const n=parseFloat(String(v==null?"":v).replace(/\s/g,"").replace(",","."));return isNaN(n)?0:n};
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const fDate=d=>d?new Date(d).toLocaleDateString("fr-BE",{day:"2-digit",month:"2-digit",year:"numeric"}):"—";
const BAS=.95,HAUT=1.10; // fourchette au m² autour du total (un prix au m² varie de 10 à 15 %, on penche vers le haut)

const LOTS=[["00","Installation de chantier"],["0D","Démolitions et reprises"],["01","Terrassements et fondations"],["02","Gros œuvre"],["03","Charpente et couverture"],["04","Façades"],
 ["05","Menuiseries extérieures"],["06","Sanitaire et ventilation"],["07","Chauffage"],["08","Électricité et photovoltaïque"],["09","Plafonnage et cloisons"],
 ["10","Chapes et revêtements"],["11","Menuiseries intérieures et cuisine"],["12","Peinture"],["13","Ferronnerie"],["14","Égouttage, épuration, raccordements"],["15","Abords"]];

/* Modes de réalisation, du moins cher au plus cher, et la configuration de la banque qui les chiffre */
const MODES=[{id:"Corps de métier",court:"Tous corps de métier séparés",bref:"Corps de métier",col:C.potentiel||"#9FB0B4"},
 {id:"Gros œuvre fermé",court:"Gros œuvre fermé + parachèvements séparés",bref:"GOF + parachèvements",col:C.heloise||"#5E7F9A"},
 {id:"Entreprise générale",court:"Entreprise générale",bref:"Entreprise générale",col:C.facture||"#4D6553"}];
/* Typologies : facteur « à la louche » sur le métré de la maison type (résidence principale = 1). Recoupé le 9 déc. 2026 :
   promotion = prix de gros, tout est impacté (≈ Mormont 1.960–2.130 €/m²) ; rénovation lourde = prix unitaires un peu plus hauts
   (× 1,05) + le lot 0D démolitions et reprises (curage, déblais, percements, ragréages), ≈ repère BEGA 3.000 €/m². Pas d'autoconstruction. */
const TYPES=[{id:"Promotion",f:.88,aide:"construction simple, en série",conf:["Promoteur, clé sur porte"]},
 {id:"Résidence principale",f:1,aide:"maison sur mesure",conf:["Entreprise générale, tout fini","Gros œuvre fermé + corps de métier séparés"]},
 {id:"Rénovation lourde",f:1.05,aide:"prix un peu plus hauts + démolitions et reprises",conf:["Rénovation lourde"]}];
const RXTYPE=s=>{const t=fold(s);return /renovation|transformation/.test(t)?"Rénovation lourde":/promotion|investissement|locatif|en serie|promoteur/.test(t)?"Promotion":/residence|habitation familiale|maison familiale/.test(t)?"Résidence principale":null};

/* La maison type : géométrie tirée de la fiche. Niveaux : l'emprise (toiture, fondations, dalle) diminue, et on ajoute
   escalier, garde-corps, plancher et chauffage de l'étage. */
function geo(f){const S=Math.max(20,num(f.surface)),niv=Math.max(1,Math.min(3,Math.round(num(f.niveaux)||1))),E=S/niv,w=Math.sqrt(E),Pm=4*w*1.08;
 const pign=niv>1?.35*E:0,Fb=Pm*2.75*niv+pign,Bw=.16*S,Fn=Math.max(0,Fb-Bw),T=E*1.15/Math.cos(35*Math.PI/180),nb=Math.max(4,Math.round(Bw/2.2));
 const ch=Math.max(1,Math.round(num(f.chambres)||1)),sdb=Math.max(1,Math.round(num(f.sdb)||1));
 return{S,niv,E,w,Pm,Fb,Fn,Bw,T,nb,ch,sdb,cl:.65*E}}
const GAB=[
 ["00.1","00","Installation de chantier","fft","00.01.01",()=>1,"ch"],
 ["00.2","00","Alimentations provisoires eau et électricité","fft","00.01.02",()=>1,"ch"],
 ["00.3","00","Tracé et implantation","fft","00.01.03",()=>1,"ch"],
 ["00.4","00","Échafaudages","fft","00.01.04",()=>1],
 ["00.5","00","Gestion des déchets (conteneurs triés)","fft","00.02.01",()=>1],
 ["00.6","00","Nettoyage de fin de chantier","fft","00.02.02",()=>1],
 ["0D.1","0D","Curage intérieur complet","m²","0D.01.01",g=>g.S,0,f=>f.type==="Rénovation lourde"],
 ["0D.2","0D","Démolition de cloisons et maçonneries intérieures","m²","0D.01.02",g=>g.cl*g.niv*.6,0,f=>f.type==="Rénovation lourde"],
 ["0D.3","0D","Évacuation des déblais","m³","0D.01.03",g=>g.S*.3,0,f=>f.type==="Rénovation lourde"],
 ["0D.4","0D","Désamiantage, provision","fft","0D.01.04",()=>1,0,f=>f.type==="Rénovation lourde"],
 ["0D.5","0D","Percements dans murs porteurs","p","0D.02.01",()=>3,0,f=>f.type==="Rénovation lourde"],
 ["0D.6","0D","Reprises de maçonnerie et rebouchages","fft","0D.02.02",()=>1,0,f=>f.type==="Rénovation lourde"],
 ["0D.7","0D","Ragréage et redressage des murs","m²","0D.02.03",g=>g.Pm*2.6*g.niv+2*g.cl,0,f=>f.type==="Rénovation lourde"],
 ["0D.8","0D","Ragréage et mise à niveau des sols","m²","0D.02.04",g=>g.S,0,f=>f.type==="Rénovation lourde"],
 ["0D.10","0D","Protections, étais et étançonnements provisoires","fft","0D.01.05",()=>1,0,f=>f.type==="Rénovation lourde"],
 ["0D.11","0D","Dépose des installations techniques existantes","fft","0D.01.06",()=>1,0,f=>f.type==="Rénovation lourde"],
 ["0D.12","0D","Renforcement des planchers existants","m²","0D.02.06",g=>g.E*(g.niv-1),0,f=>f.type==="Rénovation lourde"],
 ["0D.9","0D","Traitement de l'humidité ascensionnelle","m","0D.02.05",g=>g.Pm,0,f=>f.type==="Rénovation lourde"],
 ["01.1","01","Décapage et mise en dépôt de la terre arable","m²","01.01.01",g=>g.E*1.8],
 ["01.2","01","Déblais généraux (plate-forme)","m³","01.01.02",g=>g.E*.3],
 ["01.3","01","Fouilles en rigole pour semelles","m³","01.01.03",g=>g.Pm*1.1*.6*.8],
 ["01.4","01","Évacuation des terres excédentaires","m³","01.01.04",g=>g.Pm*1.1*.6*.8*.6+g.E*.3],
 ["01.5","01","Remblais compactés autour des fondations","m³","01.01.05",g=>g.Pm*.3],
 ["01.6","01","Béton de propreté","m²","01.02.01",g=>g.Pm*1.1*.75],
 ["01.7","01","Semelles filaires en béton armé 75 × 25 cm","m³","01.02.02",g=>g.Pm*1.1*.75*.25],
 ["01.8","01","Maçonnerie de fondation, 3 rangs de blocs pleins","m²","01.02.03",g=>g.Pm*1.1*.6],
 ["01.9","01","Isolation périphérique des fondations (XPS)","m²","01.02.04",g=>g.Pm*.6],
 ["01.10","01","Étanchéité des maçonneries enterrées","m²","01.02.05",g=>g.Pm*.6],
 ["01.11","01","Drain de fondation","m","01.02.06",g=>g.Pm],
 ["01.12","01","Boucle de terre","fft","01.02.07",()=>1],
 ["01.13","01","Empierrement sous dalle","m²","01.03.01",g=>g.E],
 ["01.14","01","Film polyéthylène","m²","01.03.02",g=>g.E],
 ["01.15","01","Dalle de sol en béton armé (ép. 15 cm)","m²","01.03.03",g=>g.E],
 ["02.1","02","Murs extérieurs en blocs béton 19 cm","m²","02.01.01",g=>g.Fn],
 ["02.2","02","Murs porteurs intérieurs en blocs 14 cm (rez)","m²","02.01.02",g=>g.cl],
 ["02.3","02","Membranes d'étanchéité (DIBA, bavettes)","m","02.01.03",g=>g.Pm*g.niv],
 ["02.4","02","Linteaux et cornières","p","02.02.01",g=>g.nb],
 ["02.5","02","Ceintures et sommiers en béton armé","m","02.02.03",g=>g.Pm*g.niv],
 ["02.6","02","Isolation PIR 12 cm des murs extérieurs","m²","02.03.01",g=>g.Fn],
 ["02.8","02","Isolation par l'intérieur des murs existants","m²","02.05.01",g=>g.Pm*2.6*g.niv,0,f=>f.type==="Rénovation lourde"],
 ["02.7","02","Seuils de portes en pierre bleue","m","02.04.01",()=>2.2],
 ["03.1","03","Gîtage bois de l'étage","m²","03.01.01",g=>g.E*(g.niv-1)],
 ["03.2","03","Panneau OSB 18 mm (étage)","m²","03.01.02",g=>g.E*(g.niv-1)],
 ["03.3","03","Isolation acoustique entre gîtes","m²","03.01.03",g=>g.E*(g.niv-1)],
 ["03.4","03","Gîtage bois du grenier","m²","03.01.05",g=>g.E],
 ["03.5","03","Panneau OSB sur une partie du grenier","m²","03.01.06",g=>g.E*.5],
 ["03.6","03","Trappe d'accès au grenier avec échelle","p","03.01.07",()=>1],
 ["03.7","03","Charpente en chevrons porteurs","m²","03.02.01",g=>g.T],
 ["03.8","03","Isolation entre chevrons","m²","03.02.02",g=>g.T],
 ["03.9","03","Frein-vapeur (étanchéité à l'air)","m²","03.02.03",g=>g.T],
 ["03.10","03","Sous-toiture, contre-lattes et lattes","m²","03.02.04",g=>g.T],
 ["03.11a","03","Couverture en tuiles","m²","03.03.10",g=>g.T,0,f=>f.toiture!=="Ardoises"],
 ["03.11b","03","Couverture en ardoises naturelles","m²","03.03.01",g=>g.T,0,f=>f.toiture==="Ardoises"],
 ["03.20","03","Dépose de la couverture existante","m²","03.04.01",g=>g.T,0,f=>f.type==="Rénovation lourde"],
 ["03.21","03","Reprises et renforts de la charpente existante","m²","03.04.02",g=>g.T,0,f=>f.type==="Rénovation lourde"],
 ["03.22","03","Montages et échafaudage de toiture","fft","03.04.03",()=>1,0,f=>f.type==="Rénovation lourde"],
 ["03.12","03","Faîtage","m","03.03.02",g=>g.w*1.15],
 ["03.13","03","Rives","m","03.03.03",g=>4*(g.w/2/Math.cos(35*Math.PI/180)+.4)],
 ["03.14","03","Gouttières en zinc","m","03.03.05",g=>2*g.w*1.15],
 ["03.15","03","Tuyaux de descente en zinc","p","03.03.06",()=>2],
 ["03.16","03","Solins, abergements et traversées de toiture","fft","03.03.07",()=>1],
 ["04.2","04","Ravalement de façade","m²","04.03.01",g=>g.Fn,0,f=>f.type==="Rénovation lourde"],
 ["04.1a","04","Parement de briques","m²","04.01.10",g=>g.Fn,0,f=>f.facade==="Brique"],
 ["04.1b","04","Bardage bois, posé","m²","Bardage bois, posé",g=>g.Fn,0,f=>f.facade==="Bardage bois"],
 ["04.1c","04","Parement en moellons","m²","04.01.01",g=>g.Fn,0,f=>f.facade==="Pierre"],
 ["04.1d","04","Enduit sur isolant","m²","04.01.11",g=>g.Fn,0,f=>f.facade==="Enduit"],
 ["05.6","05","Dépose des châssis existants et reprises de baies","p","05.04.01",g=>g.nb+2,0,f=>f.type==="Rénovation lourde"],
 ["05.1","05","Fenêtres alu (fixes et ouvrantes)","m²","05.01.01",g=>Math.max(0,g.Bw-6.6-2.4)],
 ["05.2","05","Baie coulissante (terrasse)","m²","05.01.02",()=>6.6],
 ["05.3","05","Porte d'entrée","p","05.02.01",()=>1],
 ["05.4","05","Tablettes extérieures en aluminium","m","05.03.01",g=>g.nb*1.3],
 ["05.5","05","Étanchéité à l'air et à la pluie des raccords","m","05.03.02",g=>g.Bw*2.2],
 ["06.1","06","Distribution eau froide / eau chaude","fft","06.01.01",()=>1],
 ["06.2","06","Circuit eau de pluie avec groupe de pompage","fft","06.01.02",()=>1],
 ["06.3","06","Décharges intérieures","fft","06.01.03",()=>1],
 ["06.4","06","WC suspendu avec bâti-support, fourniture","p","06.02.01",g=>g.sdb+1],
 ["06.5","06","Lave-mains, fourniture","p","06.02.02",()=>1],
 ["06.6","06","Vasque et robinetterie, fourniture","p","06.02.03",g=>g.sdb],
 ["06.7","06","Douche à l'italienne, fourniture","p","06.02.05",g=>g.sdb],
 ["06.8","06","Raccordements cuisine et buanderie","fft","06.02.06",()=>1],
 ["06.9","06","Robinet extérieur antigel","p","06.02.07",()=>1],
 ["06.10","06","Pose des WC","p","06.02.20",g=>g.sdb+1],
 ["06.11","06","Pose du lave-mains","p","06.02.21",()=>1],
 ["06.12","06","Pose des vasques","p","06.02.22",g=>g.sdb],
 ["06.13","06","Pose des douches","p","06.02.25",g=>g.sdb],
 ["06.14","06","Ventilation double flux, groupe","p","06.03.01",()=>1],
 ["06.15","06","Réseau de gaines et plénums","fft","06.03.02",()=>1],
 ["06.16","06","Bouches d'insufflation et d'extraction","p","06.03.03",g=>g.ch+g.sdb+4],
 ["06.17","06","Prise et rejet d'air en toiture","fft","06.03.04",()=>1],
 ["06.18","06","Réglage et rapport de mesure des débits","fft","06.03.05",()=>1],
 ["07.1","07","Pompe à chaleur air/eau","p","07.01.01",()=>1],
 ["07.2","07","Ballon thermodynamique ECS","p","07.01.02",()=>1],
 ["07.3","07","Plancher chauffant du rez","m²","07.02.01",g=>g.E*.85],
 ["07.4","07","Régulation par zones","fft","07.02.02",()=>1],
 ["07.5","07","Radiateurs basse température de l'étage","p","07.02.05",g=>g.niv>1?g.ch+1:0],
 ["07.6","07","Sèche-serviettes","p","07.02.06",g=>g.sdb],
 ["07.7","07","Calcul de déperditions et mise en service","fft","07.03.01",()=>1],
 ["08.1","08","Tableau général","fft","08.01.01",()=>1],
 ["08.2","08","Prises de courant","p","08.01.03",g=>Math.round(g.S*.3)],
 ["08.3","08","Circuits spécialisés","p","08.01.04",()=>8],
 ["08.4","08","Réseau data et vidéophone","fft","08.01.05",()=>1],
 ["08.5","08","Détecteurs incendie","p","08.01.06",g=>g.niv*2+1],
 ["08.6","08","Points lumineux à 1 direction","p","08.01.22",g=>Math.round(g.S*.12)],
 ["08.7","08","Points lumineux à 2 directions","p","08.01.20",()=>6],
 ["08.8","08","Points lumineux à 3 directions (escalier)","p","08.01.28",g=>g.niv-1],
 ["08.9","08","Contrôle de conformité RGIE","fft","08.01.09",()=>1],
 ["08.10","08","Panneaux photovoltaïques","kWc","08.02.01",(g,f)=>num(f.pv),0,f=>num(f.pv)>0],
 ["08.11","08","Onduleur","p","08.02.02",()=>1,0,f=>num(f.pv)>0],
 ["09.1","09","Enduit plâtre sur maçonneries","m²","09.01.01",g=>g.Pm*2.6*g.niv+2*g.cl],
 ["09.2","09","Faux plafonds (sous gîtage)","m²","Faux plafond (sous gîtage ou sous rampants)",g=>g.E*g.niv],
 ["09.3","09","Cloisons légères de l'étage","m²","09.02.01",g=>g.cl*(g.niv-1)],
 ["09.4","09","Tablettes de fenêtre intérieures","m","09.02.04",g=>g.nb*1.3],
 ["10.1","10","Isolation PU projeté 10 cm (rez)","m²","10.01.01",g=>g.E],
 ["10.2","10","Chape sur plancher chauffant (rez)","m²","10.01.02",g=>g.E*.85],
 ["10.3","10","Carrelage de sol du rez, posé","m²","10.03.01",g=>g.E*.85],
 ["10.4","10","Revêtement de sol de l'étage, posé","m²","10.03.02",g=>g.E*.85*(g.niv-1)-6*g.sdb],
 ["10.5","10","Chape des salles d'eau","m²","10.02.03",g=>6*g.sdb],
 ["10.6","10","Étanchéité sous carrelage","m²","10.02.04",g=>12*g.sdb],
 ["10.7","10","Faïence murale des salles d'eau, posée","m²","10.03.03",g=>14*g.sdb],
 ["10.8","10","Plinthes","m","10.02.02",g=>g.S*.7],
 ["11.1","11","Portes intérieures","p","11.01.10",g=>g.ch+g.sdb+3],
 ["11.2","11","Escalier en bois","fft","11.01.11",g=>g.niv-1],
 ["11.3","11","Cuisine équipée, luminaires compris","fft","11.02.20",()=>1],
 ["12.1","12","Peinture murs et plafonds","m²","12.01.01",g=>g.Pm*2.6*g.niv+2*g.cl+g.E*g.niv+2*g.cl*(g.niv-1)],
 ["12.2","12","Peinture des boiseries intérieures","p","12.01.02",g=>g.ch+g.sdb+3],
 ["13.1","13","Garde-corps intérieur (trémie d'escalier)","m","13.01.01",g=>g.niv>1?3:0],
 ["14.1","14","Égouttage enterré (EU/EV et EP séparés)","m","14.01.01",()=>30],
 ["14.2","14","Chambres de visite","p","14.01.02",()=>3],
 ["14.3a","14","Raccordement à l'égout public","fft","14.03.10",()=>1,0,f=>f.epuration!=="Microstation"],
 ["14.3b","14","Microstation d'épuration","p","14.02.01",()=>1,0,f=>f.epuration==="Microstation"],
 ["14.3c","14","Massif de dispersion","fft","14.02.02",()=>1,0,f=>f.epuration==="Microstation"],
 ["14.4","14","Citerne eaux pluviales","p","14.02.03",()=>1],
 ["14.5","14","Tranchées et fourreaux impétrants","m","14.03.01",()=>20],
 ["14.6","14","Raccordement eau (SWDE)","fft","14.03.02",()=>1],
 ["14.7","14","Raccordement électricité (ORES)","fft","14.03.03",()=>1],
 ["14.8","14","Raccordement télécom","fft","14.03.04",()=>1],
 ["15.1","15","Accès et stationnement en empierrement","m²","15.01.01",()=>40],
 ["15.2","15","Cheminement d'entrée","m²","15.01.02",()=>8],
 ["15.3","15","Remise en forme des terres et engazonnement","m²","15.02.01",()=>200],
 ["15.4","15","Plantations, provision","fft","15.02.02",()=>1],
 ["15.10","15","Carport : structure","fft","OPT.01.02",()=>1,0,f=>num(f.carport)>0,"Carport"],
 ["15.11","15","Carport : toiture plate, membrane","m²","OPT.01.03",(g,f)=>num(f.carport)*1.1,0,f=>num(f.carport)>0,"Carport"],
 ["15.12","15","Carport : gouttière","m","03.03.05",(g,f)=>Math.sqrt(num(f.carport))+1,0,f=>num(f.carport)>0,"Carport"],
 ["15.13","15","Carport : tuyau de descente","p","03.03.06",()=>1,0,f=>num(f.carport)>0,"Carport"],
 ["15.14","15","Carport : égouttage vers le réseau","m","14.01.01",()=>8,0,f=>num(f.carport)>0,"Carport"],
 ["15.15","15","Carport : sol en empierrement","m²","15.01.01",(g,f)=>num(f.carport),0,f=>num(f.carport)>0,"Carport"],
 ["15.20","15","Terrasse : dalle béton armé","m²","OPT.04.03",(g,f)=>num(f.terrasse),0,f=>num(f.terrasse)>0,"Terrasse"],
 ["15.21","15","Terrasse : carrelage extérieur","m²","OPT.04.04",(g,f)=>num(f.terrasse),0,f=>num(f.terrasse)>0,"Terrasse"]];

/* ---------- la fiche : chaque caractéristique, sa source et sa rubrique de la Fiche technique ---------- */
const CAR=[
 {k:"logements",l:"Logements",t:"n",d:1,rub:"Programme",dom:"Le projet"},
 {k:"surface",l:"m² bruts par logement",t:"n",d:124,rub:"Surfaces",dom:"Le projet"},
 {k:"niveaux",l:"Niveaux",t:"n",d:2,rub:"Programme",dom:"Le projet",aide:"Moins d'emprise et de toiture, plus un escalier"},
 {k:"chambres",l:"Chambres",t:"n",d:3,rub:"Programme",dom:"Le projet"},
 {k:"sdb",l:"Salles de bain",t:"n",d:1,rub:"Programme",dom:"Le projet"},
 {k:"facade",l:"Façade",t:["Brique","Enduit","Bardage bois","Pierre"],d:"Brique",rub:"Façades",dom:"Façades et menuiseries extérieures"},
 {k:"toiture",l:"Toiture",t:["Tuiles","Ardoises"],d:"Tuiles",rub:"Couverture",dom:"Charpente, planchers et toiture"},
 {k:"epuration",l:"Eaux usées",t:["Égout public","Microstation"],d:"Égout public",rub:"Égouttage et épuration",dom:"Techniques spéciales"},
 {k:"carport",l:"Carport, m² par logement",t:"n",d:0,rub:"Accès et stationnement",dom:"Abords"},
 {k:"terrasse",l:"Terrasse, m² par logement",t:"n",d:15,rub:"Jardin",dom:"Abords"},
 {k:"pv",l:"Photovoltaïque, kWc",t:"n",d:0,rub:"Énergie renouvelable",dom:"Techniques spéciales"}];
const RX={
 logements:s=>{const m=fold(s).match(/(\d+)\s*(logements?|maisons?|habitations?|unites?)/);return m?+m[1]:/\b(une|un)\s+(maison|habitation|logement)/.test(fold(s))?1:null},
 surface:s=>{const t=fold(s),m=t.match(/(\d+)\s*[x×]\s*(\d+[.,]?\d*)\s*m/);if(m)return num(m[2]);const n=t.match(/(\d+[.,]?\d*)\s*m(²|2)\s*(bruts?)?/);return n?num(n[1]):null},
 niveaux:s=>{const t=fold(s);if(/plain[- ]pied/.test(t))return 1;const m=t.match(/r\s*\+\s*(\d)/);if(m)return 1+(+m[1]);const n=t.match(/(\d)\s*niveaux/);return n?+n[1]:/etage/.test(t)?2:null},
 chambres:s=>{const m=fold(s).match(/(\d+)\s*(chambres|ch\b)/);return m?+m[1]:null},
 sdb:s=>{const m=fold(s).match(/(\d+)\s*(salles? de bains?|sdb|salles? d'eau)/);return m?+m[1]:null},
 facade:s=>{const t=fold(s);return /brique/.test(t)?"Brique":/bardage|bois/.test(t)?"Bardage bois":/moellon|pierre/.test(t)?"Pierre":/enduit|crepi/.test(t)?"Enduit":null},
 toiture:s=>{const t=fold(s);return /ardoise/.test(t)?"Ardoises":/tuile/.test(t)?"Tuiles":null},
 epuration:s=>{const t=fold(s);return /microstation|epuration individuelle|station d'epuration/.test(t)?"Microstation":/egout/.test(t)?"Égout public":null},
 carport:s=>{const t=fold(s);if(/carport|car-port/.test(t)){const m=t.match(/carport[^0-9]{0,20}(\d+[.,]?\d*)\s*m/);return m?num(m[1]):20}return null},
 terrasse:s=>{const m=fold(s).match(/terrasse[^0-9]{0,20}(\d+[.,]?\d*)\s*m/);return m?num(m[1]):null},
 pv:s=>{const m=fold(s).match(/(\d+[.,]?\d*)\s*kwc/);return m?num(m[1]):/photovolta/.test(fold(s))&&!/sans photovolta/.test(fold(s))?5:null}};
const RXMODE=s=>{const t=fold(s);return /gros oeuvre ferme|gof/.test(t)?"Gros œuvre fermé":/corps de metier|lots? separes|par lots/.test(t)?"Corps de métier":/entreprise generale|cle sur porte/.test(t)?"Entreprise générale":null};

/* ---------- état ---------- */
let EL=null,S=null,FI={};const D={ref:[],met:[],proj:[],pu:{},puSrc:{},co:{},ft:[]};const V={vue:"est",q:"",type:"Tous",dossier:"",ferme:{},mod:false};
const ETAT0=()=>({v:4,type:"",fiche:{},mode:"",pu:{},cree:new Date().toISOString(),maj:null,offre:null});
function cle(){return"bega_sm3_"+(V.dossier||"type")}
function brouillon(){try{localStorage.setItem(cle(),JSON.stringify(S));localStorage.setItem("bega_sm2_dos",V.dossier)}catch(_){}}
function puBanque(ref){const r=D.pu[ref],co=D.co[ref]||{};return r!=null?{pu:r,src:D.puSrc[ref]||"Banque",c:co.c||1,a:co.a||0}:{pu:0,src:"Introuvable",c:1,a:0}}
function figer(s){s.pu={};GAB.forEach(l=>{const b=puBanque(l[4]);s.pu[l[0]]={v:b.pu,src:b.src,c:b.c,a:b.a}})}
function projet(){return D.proj.find(x=>x.code===V.dossier)}
/* la fiche affichée = saisi > Fiche technique > texte du programme > défaut ; FI[k]={v,src} */
function fiche(){const p=projet(),ft=D.ft,txt=p?[p.prog,p.dprog,p.dbud,p.nom].join(" · "):"";FI={};
 CAR.forEach(c=>{let v=null,src="défaut";
  if(S.fiche[c.k]!=null&&S.fiche[c.k]!==""){v=S.fiche[c.k];src="saisi"}
  else{const rs=ft.filter(r=>sel(r.fields[FT.rub])===c.rub);for(const r of rs){const x=RX[c.k]([r.fields[FT.choix],r.fields[FT.det]].join(" "));if(x!=null){v=x;src="fiche";break}}
   if(v==null&&txt){const x=RX[c.k](txt);if(x!=null){v=x;src="programme"}}}
  if(v==null)v=c.d;FI[c.k]={v,src}});
 let m=S.mode,ms=m?"saisi":"défaut";if(!m){const r=ft.find(r=>sel(r.fields[FT.rub])==="Mode de réalisation"&&RXMODE([r.fields[FT.choix],r.fields[FT.det]].join(" ")));
  if(r){m=RXMODE([r.fields[FT.choix],r.fields[FT.det]].join(" "));ms="fiche"}else{const x=RXMODE(txt);if(x){m=x;ms="programme"}}}
 FI.mode={v:MODES.some(x=>x.id===m)?m:"Entreprise générale",src:MODES.some(x=>x.id===m)?ms:"défaut"};
 let ty=S.type,ts=ty?"saisi":"défaut";if(!ty){const r=ft.find(r=>sel(r.fields[FT.rub])==="Programme"&&RXTYPE([r.fields[FT.choix],r.fields[FT.det]].join(" ")));
  if(r){ty=RXTYPE([r.fields[FT.choix],r.fields[FT.det]].join(" "));ts="fiche"}else{const x=RXTYPE(txt);if(x){ty=x;ts="programme"}}}
 FI.type={v:ty||"Résidence principale",src:ts};
 const o={};Object.keys(FI).forEach(k=>o[k]=FI[k].v);return o}
function charger(){let s=null;try{s=JSON.parse(localStorage.getItem(cle())||"null")}catch(_){}
 const p=projet();let a=null;if(p&&p.est){try{a=JSON.parse(p.est)}catch(_){}}
 if(a&&(!s||String(a.maj||"")>=String(s.maj||"")))s=a;
 if(!s||s.v!==4){const o=s||{};s=ETAT0();if(o.pu&&Object.keys(o.pu).length)s.pu=o.pu;if(o.offre)s.offre=o.offre;if(o.cree)s.cree=o.cree}
 if(!Object.keys(s.pu).length)figer(s);s.fiche=s.fiche||{};S=s;V.mod=false}

/* ---------- calculs ---------- */
function calc(modeX,typeX){const f=fiche();if(modeX)f.mode=modeX;if(typeX)f.type=typeX;const g=geo(f),n=Math.max(1,Math.round(num(f.logements)||1)),surf=num(f.surface)*n,mi=MODES.findIndex(m=>m.id===f.mode),tf=(TYPES.find(t=>t.id===f.type)||TYPES[1]).f;
 const L=GAB.filter(l=>!l[7]||l[7](f)).map(l=>{const q=Math.max(0,(l[5](g,f)||0)*(l[6]==="ch"?1:n));
  const pz=S.pu[l[0]]||(()=>{const b=puBanque(l[4]);return{v:b.pu,src:b.src,c:b.c,a:b.a}})();
  const pu=num(pz.v)*tf,c=num(pz.c)||1,a=num(pz.a)||c,soi=false,fa=mi===2?1:mi===1?a:c;
  return{k:l[0],bc:l[4],lot:l[1],nom:l[2],u:l[3],q,pu:pu*fa,src:pz.src,tot:q*pu*fa,soi,grp:l[8]||""}}).filter(x=>x.q>0);
 const lots=LOTS.map(([c,nom])=>{const ls=L.filter(x=>x.lot===c),t=ls.reduce((a,x)=>a+x.tot,0),soi=ls.filter(x=>x.soi).reduce((a,x)=>a+x.tot,0);return{c,nom,ls,tot:t,soi,ent:t-soi}}).filter(x=>x.ls.length);
 const tot=lots.reduce((a,x)=>a+x.tot,0),soi=lots.reduce((a,x)=>a+x.soi,0),annexe=L.filter(x=>x.grp).reduce((a,x)=>a+x.tot,0);
 return{f,n,surf,L,lots,tot,soi,ent:tot-soi,annexe,m2:surf?(tot-annexe)/surf:0,mi,tf}}

/* ---------- styles ---------- */
function css(){const o=document.getElementById("css-sm");if(o)o.remove();const s=document.createElement("style");s.id="css-sm";s.textContent=`
#p-surmesure .sm-box{border:1px solid rgba(21,22,19,.09);border-radius:14px;background:#fff;padding:16px 18px;margin-bottom:14px}
#p-surmesure .sm-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px}
#p-surmesure .sm-h h2{font-size:16px;font-weight:600;margin:0}
#p-surmesure .sm-h small,.sm-note{color:var(--mut);font-size:12.5px}
.sm-note{margin:8px 0 0}
.sm-fiche{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px 12px}
.sm-fiche label{display:grid;gap:4px;font-size:12px;color:var(--mut);align-content:start}
.sm-fiche input,.sm-fiche select{box-sizing:border-box;width:100%;min-height:36px;border:1px solid rgba(21,22,19,.14);border-radius:10px;padding:6px 9px;background:#fff;font-size:14.5px;color:#151613;font-variant-numeric:tabular-nums;outline:none}
.sm-fiche input:focus,.sm-fiche select:focus{border-color:#E3B915;box-shadow:0 0 0 3px rgba(227,185,21,.25)}
.sm-fiche .cf input,.sm-fiche .cf select{border-color:rgba(194,65,12,.45);color:#C2410C}
.sm-fiche small{font-size:11px;color:var(--mut)}.sm-fiche .cf small{color:#C2410C}
.sm-line{position:relative;margin:4px 0 0;user-select:none}
.sm-line svg{display:block;width:100%;overflow:visible}
.sm-line .seg{cursor:pointer}
.sm-tip{position:absolute;pointer-events:none;background:#151613;color:#fff;font-size:12px;line-height:1.45;padding:7px 10px;border-radius:9px;max-width:280px;z-index:5;display:none}
.sm-big{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:2px 0 8px}
.sm-big b{font-size:26px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.sm-big span{color:var(--mut);font-size:14px}
.sm-tb{overflow-x:auto;-webkit-overflow-scrolling:touch}
.sm-tb table{width:100%;border-collapse:collapse;font-size:13.5px}
.sm-tb th,.sm-tb td{padding:7px 10px;border-top:1px solid rgba(21,22,19,.07);vertical-align:middle}
.sm-tb thead th{border-top:0;font-size:12px;color:var(--mut);font-weight:500;text-align:right;white-space:nowrap}
.sm-tb thead th:first-child,.sm-tb thead th.l{text-align:left}
.sm-tb td.v{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.sm-tb td small{display:block;color:var(--mut);font-size:11.5px}
.sm-tb tr.tot td{font-weight:700;font-size:15px;border-top:1px solid rgba(21,22,19,.5)}
.sm-tb tr.sec td{font-size:11.5px;color:var(--mut);border-top:0;padding-top:14px}
.sm-tb tr.lot td{background:#FAFAF8;font-weight:600;cursor:pointer}
.sm-tb tr.lot td .chev{display:inline-block;width:14px;color:var(--mut)}
.sm-tb .grp td{font-size:11.5px;color:var(--mut);padding-bottom:0;border-top:0}
.sm-tb .c{color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:12px}
.sm-bar{display:inline-block;height:6px;border-radius:3px;background:#C8CBC2;vertical-align:middle}
.sm-chip{display:inline-block;font-size:10.5px;font-weight:600;padding:1px 6px;border-radius:6px;white-space:nowrap;vertical-align:middle;margin-left:4px}
.sm-chip.cf{color:#C2410C;background:rgba(194,65,12,.08)}.sm-chip.soi{color:#5E7F9A;background:rgba(94,127,154,.1)}.sm-chip.ia{color:#8E6FA6;background:rgba(142,111,166,.12)}
.sm-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.sm-top select,.sm-top input{min-height:40px;border:1px solid rgba(21,22,19,.14);border-radius:12px;padding:7px 12px;background:#fff;font-size:14.5px;outline:none}
.sm-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.sm-print{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.sm-old{color:#C2410C;font-size:11.5px;font-weight:600;white-space:nowrap}
.sm-bq tr.r{cursor:pointer}.sm-bq tr.r:hover td{background:#F7F7F5}
.sm-ta{width:100%;box-sizing:border-box;min-height:100px;border:1px solid rgba(21,22,19,.14);border-radius:10px;padding:9px 11px;font:inherit;font-size:13.5px;outline:none}
@media(max-width:600px){.sm-bq .hm,.sm-tb .hm{display:none}}
`;document.head.appendChild(s)}

/* ---------- 1. le projet ---------- */
function vueFiche(){const aConf=Object.keys(FI).filter(k=>FI[k].src==="défaut"||FI[k].src==="programme").length;
 const champ=c=>{const x=FI[c.k],cf=x.src==="défaut"||x.src==="programme",tag=x.src==="fiche"?"fiche technique":x.src==="programme"?"lu dans le programme":x.src==="défaut"?"à confirmer":"";
  const inp=Array.isArray(c.t)?`<select data-f="${c.k}">${c.t.map(o=>`<option ${x.v===o?"selected":""}>${o}</option>`).join("")}</select>`:`<input data-f="${c.k}" inputmode="decimal" value="${esc(x.v)}">`;
  return`<label class="${cf?"cf":""}">${c.l}${inp}${tag||c.aide?`<small>${tag}${tag&&c.aide?" · ":""}${c.aide&&c.k==="niveaux"?c.aide:""}</small>`:""}</label>`};
 const p=projet();
 return`<div class="sm-box"><div class="sm-h"><h2>Le projet</h2><small>${p?esc(p.prog||p.nom||""):"Maison type, sans dossier"}</small></div>
 <div class="sm-fiche">${CAR.map(champ).join("")}</div>
 ${p?`<p class="sm-note" style="margin-top:10px">En orange : lu dans le programme ou valeur type. À valider avec « Valider pour le dossier », dans la barre du bas.</p>`:""}</div>`}

/* ---------- 2. la ligne des prix au m² ---------- */
function refs(t,m){return D.ref.filter(r=>sel(r.fields[F.type])==="Ratio au m²"&&t.conf.includes(sel(r.fields[F.conf]))&&(m.id!=="Entreprise générale"||!/corps de metier/.test(fold(sel(r.fields[F.conf])))))}
function ligne(c){const W=1000,LW=180,rows=TYPES.map(t=>({t,seg:MODES.map(m=>{const k=calc(m.id,t.id);return{m,lo:k.m2*BAS,hi:k.m2*HAUT,mid:k.m2}})}));
 const all=rows.flatMap(r=>r.seg.flatMap(x=>[x.lo,x.hi])),X0=Math.floor((Math.min(...all)-50)/250)*250,X1=Math.ceil((Math.max(...all)+50)/250)*250,x=v=>LW+(v-X0)/(X1-X0)*(W-LW);
 let s="",y=30;for(let v=X0;v<=X1;v+=250)s+=`<line x1="${x(v)}" x2="${x(v)}" y1="18" y2="${18+rows.length*38}" stroke="rgba(21,22,19,.05)"/>${v%500===0?`<text x="${x(v)}" y="${30+rows.length*38}" text-anchor="middle" font-size="11" fill="#8a8c85">${nf(v,0)}</text>`:""}`;
 rows.forEach(r=>{const onT=r.t.id===c.f.type;s+=`<text x="0" y="${y+4}" font-size="13" font-weight="${onT?600:400}" fill="#151613">${esc(r.t.id)}</text>`;
  s+=`<line x1="${LW}" x2="${W}" y1="${y}" y2="${y}" stroke="rgba(21,22,19,.08)" stroke-width="1.5"/>`;
  r.seg.forEach((g,i)=>{const on=onT&&g.m.id===c.f.mode,a=x(g.lo),b=x(g.hi),yy=y+(i-1)*7;
   s+=`<g class="seg" data-type="${esc(r.t.id)}" data-mode="${esc(g.m.id)}"><rect x="${a}" y="${yy-6}" width="${b-a}" height="12" fill="transparent"/>
   <line x1="${a}" x2="${b}" y1="${yy}" y2="${yy}" stroke="${on?"#E3B915":g.m.col}" stroke-width="${on?7:4}" stroke-linecap="round" opacity="${on?1:.8}"/>${on?`<circle cx="${x(g.mid)}" cy="${yy}" r="5" fill="#151613"/>`:""}</g>`});y+=38});
 const leg=MODES.map(m=>`<span style="white-space:nowrap"><span style="display:inline-block;width:14px;height:4px;border-radius:2px;background:${m.col};vertical-align:middle;margin-right:5px"></span>${esc(m.court)}</span>`).join(" · ");
 return`<div class="sm-box"><div class="sm-h"><h2>Type de projet et mode de réalisation</h2><small>€/m² HTVA de ce projet · clique un trait${FI.mode.src==="défaut"||FI.type.src==="défaut"?' · <span style="color:#C2410C">à confirmer</span>':""}</small></div>
 <div class="sm-line" data-line><svg viewBox="0 0 ${W} ${40+rows.length*38}">${s}</svg><div class="sm-tip" data-tip></div></div>
 <p class="sm-note" style="margin-top:2px">${leg}</p></div>`}
function lierLigne(){const box=EL.querySelector("[data-line]");if(!box)return;const tip=box.querySelector("[data-tip]");
 box.querySelectorAll(".seg").forEach(g=>{const m=MODES.find(x=>x.id===g.dataset.mode),t=TYPES.find(x=>x.id===g.dataset.type),k=calc(m.id,t.id),R=refs(t,m);
  g.onclick=()=>{S.mode=m.id;S.type=t.id;touche();draw()};
  g.onmousemove=e=>{const b=box.getBoundingClientRect();tip.style.display="block";tip.style.left=Math.max(0,Math.min(b.width-290,e.clientX-b.left+12))+"px";tip.style.top=(e.clientY-b.top+14)+"px";
   tip.innerHTML=`<b>${esc(t.id)} · ${esc(m.court)}</b><br>${nf(k.m2*BAS,0)} – ${nf(k.m2*HAUT,0)} €/m² · ${eur(k.tot*BAS)} – ${eur(k.tot*HAUT)}`+(R.length?`<br><span style="opacity:.7">Repères de la banque :</span>`+R.map(r=>`<br>${eur(r.fields[F.pu])}${r.fields[F.max]?" – "+eur(r.fields[F.max]):""} · <span style="opacity:.7">${esc(r.fields[F.src]||r.fields[F.nom])}</span>`).join(""):"")};
  g.onmouseleave=()=>tip.style.display="none"})}

/* ---------- 3. au m² ---------- */
function vueM2(c){const a=c.tot*BAS,b=c.tot*HAUT,O=S.offre;
 return`<div class="sm-box"><div class="sm-h"><h2>Au m²</h2><small>${nf(c.surf,0)} m² bruts · ${esc(c.f.type.toLowerCase())} · ${esc(MODES.find(m=>m.id===c.f.mode).court.toLowerCase())}</small></div>
 <div class="sm-big"><b>${eur(a)} – ${eur(b)}</b><span>HTVA · ${nf(c.m2*BAS,0)} – ${nf(c.m2*HAUT,0)} €/m²${c.n>1?` · ${eur(a/c.n)} – ${eur(b/c.n)} par logement`:""}</span></div>
 ${c.annexe?`<p class="sm-note" style="margin:0">Dont carport et terrasse : ${eur(c.annexe)} (hors prix au m² de la maison).</p>`:""}
 ${c.soi?`<p class="sm-note" style="margin:4px 0 0">Dont fait soi-même (matériaux) : ${eur(c.soi)} · par les entreprises : ${eur(c.ent)}.</p>`:""}
 <p class="sm-note">Fourchette autour du métré (−5 % / +10 %). Terrain, droits d'enregistrement, frais et TVA : <span class="sm-chip cf" style="margin:0">à confirmer</span></p>
 ${O?`<p class="sm-note">Offre reçue <span class="sm-chip ia">via Claude</span> ${esc(O.nom||"")} : ${eur(O.prix)} HTVA${O.m2?` · ${nf(O.m2,0)} €/m²`:""}${O.inclus?" · "+esc(O.inclus):""}. ${esc(O.note||"")} <a href="#" data-offx>retirer</a></p>`:""}</div>`}

/* ---------- 4. par lot ---------- */
function vueLots(c){const mx=Math.max(1,...c.lots.map(x=>x.tot)),soi=c.soi>0;
 return`<div class="sm-box"><div class="sm-h"><h2>Par lot</h2><small>Le métré regroupé</small></div>
 <div class="sm-tb"><table><thead><tr><th>Lot</th>${soi?"<th>Entreprises</th><th>Soi-même</th>":""}<th>Montant</th><th>€/m²</th><th class="hm">Part</th></tr></thead><tbody>
 ${c.lots.map(l=>`<tr><td><span class="c">${l.c}</span> ${esc(l.nom)}</td>${soi?`<td class="v c">${l.ent>0?eur(l.ent):""}</td><td class="v c">${l.soi>0?eur(l.soi):""}</td>`:""}<td class="v">${eur(l.tot)}</td><td class="v c">${nf(l.tot/c.surf,0)}</td>
 <td class="hm"><span class="sm-bar" style="width:${Math.round(l.tot/mx*90)}px"></span> <span class="c">${nf(l.tot/c.tot*100,0)} %</span></td></tr>`).join("")}
 <tr class="tot"><td>Total HTVA</td>${soi?`<td class="v">${eur(c.ent)}</td><td class="v">${eur(c.soi)}</td>`:""}<td class="v">${eur(c.tot)}</td><td class="v">${nf(c.tot/c.surf,0)}</td><td class="hm"></td></tr></tbody></table></div></div>`}

/* ---------- 5. métré détaillé ---------- */
function vueMetre(c){let h="";c.lots.forEach(l=>{const fe=V.ferme[l.c];
  h+=`<tr class="lot" data-lot="${l.c}"><td colspan="4"><span class="chev">${fe?"▸":"▾"}</span>${l.c} ${esc(l.nom)}</td><td class="v">${eur(l.tot)}</td></tr>`;
  if(fe)return;let g="";l.ls.forEach(x=>{if(x.grp!==g){g=x.grp;if(g)h+=`<tr class="grp"><td colspan="5">${esc(g)}</td></tr>`}
   h+=`<tr><td>${esc(x.nom)}${/confirmer/i.test(x.src)?'<span class="sm-chip cf">à confirmer</span>':""}</td><td class="c">${esc(x.u)}</td><td class="v">${nf(x.q,x.u==="p"||x.u==="fft"?0:1)}</td><td class="v c">${eur(x.pu)}</td><td class="v">${eur(x.tot)}</td></tr>`})});
 return`<div class="sm-box"><div class="sm-h"><h2>Métré détaillé</h2><small>Quantités de la maison type, prix de la banque${c.tf!==1?` × ${nf(c.tf,2)} (${esc(c.f.type.toLowerCase())})`:""} · <a href="#" data-tout>${Object.values(V.ferme).some(Boolean)?"tout déplier":"tout replier"}</a></small></div>
 <div class="sm-tb"><table><thead><tr><th class="l">Poste</th><th class="l">U</th><th>Quantité</th><th>PU HTVA</th><th>Total</th></tr></thead><tbody>${h}
 <tr class="tot"><td colspan="4">Total HTVA</td><td class="v">${eur(c.tot)}</td></tr></tbody></table></div>
 <p class="sm-note">Prix figés le ${fDate(S.cree)} · <a href="#" data-puraz>reprendre les prix actuels de la banque</a></p></div>`}

/* ---------- 6. imprimer · valider pour le dossier ---------- */
const PROG=["logements","niveaux","chambres","sdb"];
function aValider(){const p=projet();if(!p)return[];const f=fiche(),n=Math.max(1,Math.round(num(f.logements)||1)),L=[];
 if(PROG.some(k=>FI[k].src!=="fiche"))L.push({id:"programme",rub:"Programme",txt:`${n} logement${n>1?"s":""} · ${f.chambres} ch. · ${f.sdb} sdb · ${f.niveaux} niveau${f.niveaux>1?"x":""}`,src:PROG.some(k=>FI[k].src==="saisi")?"saisi":"programme"});
 CAR.forEach(c=>{if(PROG.includes(c.k)||FI[c.k].src==="fiche"||(["carport","terrasse","pv"].includes(c.k)&&!num(f[c.k])))return;L.push({id:c.k,rub:c.rub,txt:phrase(c.k,f,n),src:FI[c.k].src})});
 if(FI.type.src!=="fiche")L.push({id:"type",rub:"Programme",txt:f.type,src:FI.type.src});
 if(FI.mode.src!=="fiche")L.push({id:"mode",rub:"Mode de réalisation",txt:MODES.find(m=>m.id===f.mode).court,src:FI.mode.src});
 return L}
function feuilleValider(){const A=aValider(),p=projet(),src={saisi:"saisi ici",programme:"lu dans le programme","défaut":"valeur type"};
 if(!A.length){if(V.mod)confirmer([]);else B.toast("Le dossier est à jour");return}
 const el=B.sheet(`<h2 style="margin:0 0 4px">Valider pour le dossier ${esc(p.code)}</h2><p class="sm-note" style="margin:0 0 10px">Coche ce qui vaut pour le dossier : chaque ligne entre dans sa Fiche technique.</p>
 ${A.map(a=>`<label style="display:flex;gap:10px;align-items:baseline;padding:6px 0;font-size:14.5px;cursor:pointer"><input type="checkbox" data-vk="${a.id}" ${a.src==="défaut"?"":"checked"} style="accent-color:#E3B915;width:17px;height:17px"><span><span style="color:var(--mut)">${esc(a.rub)}</span> · ${esc(a.txt)} <span class="sm-note">${src[a.src]||""}</span></span></label>`).join("")}
 <div class="sm-actions" style="margin-top:12px"><button class="btn y" data-vgo>Valider la sélection</button></div>`);
 el.querySelector("[data-vgo]").onclick=()=>{const k=[...el.querySelectorAll("[data-vk]:checked")].map(x=>x.dataset.vk);B.closeSheet();confirmer(k)}}
function feuilleOffre(){const el=B.sheet(`<h2 style="margin:0 0 4px">Comparer à une offre reçue</h2><p class="sm-note" style="margin:0 0 10px">Promoteur, terrain, entreprise : colle le texte, Claude en tire le prix et ce qui manque.</p>
 <textarea class="sm-ta" data-offt placeholder="Colle ici l'offre reçue…"></textarea><div class="sm-actions" style="margin-top:10px"><button class="btn y" data-offgo>Lire avec Claude</button></div>`);
 el.querySelector("[data-offgo]").onclick=()=>{const t=el.querySelector("[data-offt]").value.trim();if(t){B.closeSheet();lireOffre(t)}}}
async function imprimer(niv){const c=calc(),p=projet(),today=new Date().toLocaleDateString("fr-BE",{day:"numeric",month:"long",year:"numeric"});
 let client="";if(p&&p.client){try{const r=await B.lire(TC,{"fields[]":["fldU1i1GYRrQMYd0k"],filterByFormula:`RECORD_ID()='${p.client}'`});client=(r[0]&&r[0].fields.fldU1i1GYRrQMYd0k)||""}catch(_){}}
 const f=c.f,a=c.tot*BAS,b=c.tot*HAUT;
 const car=[["Programme",`${c.n} logement${c.n>1?"s":""}, ${f.chambres} chambre${f.chambres>1?"s":""}, ${f.sdb} salle${f.sdb>1?"s":""} de bain, ${f.niveaux} niveau${f.niveaux>1?"x":""}`],
  ["Surface",`${c.n>1?c.n+" × ":""}${nf(num(f.surface),0)} m² bruts${c.n>1?" = "+nf(c.surf,0)+" m²":""}`],["Façade",f.facade],["Toiture",f.toiture],["Eaux usées",f.epuration],
  ["Type de projet",f.type],["Mode de réalisation",MODES.find(m=>m.id===f.mode).court]].concat(num(f.carport)?[["Carport",nf(num(f.carport)*c.n,0)+" m²"]]:[]).concat(num(f.terrasse)?[["Terrasse",nf(num(f.terrasse)*c.n,0)+" m²"]]:[]).concat(num(f.pv)?[["Photovoltaïque",nf(num(f.pv))+" kWc"]]:[]);
 const lots=`<table class="t"><thead><tr><th>Lot</th>${c.soi?"<th class='v'>Entreprises</th><th class='v'>Soi-même</th>":""}<th class="v">Montant HTVA</th><th class="v">€/m²</th></tr></thead><tbody>${c.lots.map(l=>`<tr><td>${l.c} · ${esc(l.nom)}</td>${c.soi?`<td class="v">${l.ent>0?eur(l.ent):""}</td><td class="v">${l.soi>0?eur(l.soi):""}</td>`:""}<td class="v">${eur(l.tot)}</td><td class="v">${nf(l.tot/c.surf,0)}</td></tr>`).join("")}
  <tr class="tt"><td>Total HTVA</td>${c.soi?`<td class="v">${eur(c.ent)}</td><td class="v">${eur(c.soi)}</td>`:""}<td class="v">${eur(c.tot)}</td><td class="v">${nf(c.tot/c.surf,0)}</td></tr></tbody></table>`;
 const met=`<table class="t"><thead><tr><th>Poste</th><th>U</th><th class="v">Quantité</th><th class="v">PU HTVA</th><th class="v">Total</th></tr></thead><tbody>${c.lots.map(l=>`<tr class="g"><td colspan="4">${l.c} · ${esc(l.nom)}</td><td class="v">${eur(l.tot)}</td></tr>`+l.ls.map(x=>`<tr><td>${esc(x.nom)}${x.soi?" <i>(soi-même)</i>":""}</td><td>${esc(x.u)}</td><td class="v">${nf(x.q,x.u==="p"||x.u==="fft"?0:1)}</td><td class="v">${eur(x.pu)}</td><td class="v">${eur(x.tot)}</td></tr>`).join("")).join("")}
  <tr class="tt"><td colspan="4">Total HTVA</td><td class="v">${eur(c.tot)}</td></tr></tbody></table>`;
 const titre={m2:"Estimatif au m²",lots:"Estimatif par lot",metre:"Estimatif détaillé"}[niv];
 const w=window.open("","_blank");if(!w){B.toast("Autorise les fenêtres pour imprimer");return}
 w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc((V.dossier?V.dossier+"_":"")+titre)}</title>
 <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&family=Bodoni+Moda:ital,opsz,wght@1,6..96,500&display=swap" rel="stylesheet">
 <style>@page{size:A4;margin:17mm 18mm 20mm}*{box-sizing:border-box}body{font-family:Poppins,sans-serif;font-weight:300;color:#1A1A1A;font-size:10pt;line-height:1.5;margin:0;background:#fff}
 .top{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:5mm;margin-bottom:10mm;border-bottom:.5pt solid #D9DAD5}
 .logo{font-weight:500;font-size:18pt;letter-spacing:-.01em}.logo i{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;background:#F5C800;margin-left:1.2mm}
 .top span{font-size:8pt;color:#6B6D66;text-align:right;line-height:1.6}h1{font-family:'Bodoni Moda',serif;font-style:italic;font-weight:500;font-size:24pt;margin:0 0 1mm;line-height:1.15}
 .sub{color:#6B6D66;margin:0 0 8mm}h2{font-weight:500;font-size:10.5pt;margin:8mm 0 2.5mm}
 .car{display:grid;grid-template-columns:42mm 1fr;gap:1.2mm 6mm;font-size:9.5pt}.car dt{color:#6B6D66}.car dd{margin:0}
 .big{border:.6pt solid #D9DAD5;border-radius:2mm;padding:5mm 6mm;margin:2mm 0}.big b{font-weight:500;font-size:19pt;letter-spacing:-.01em}.big p{margin:1.5mm 0 0;color:#6B6D66;font-size:9pt}
 table.t{width:100%;border-collapse:collapse;font-size:8.8pt}table.t th{font-weight:500;text-align:left;color:#6B6D66;font-size:8pt;padding:1.6mm 2.4mm;border-bottom:.6pt solid #1A1A1A}
 table.t td{padding:1.4mm 2.4mm;border-top:.4pt solid #E6E7E2;vertical-align:top}.v{text-align:right!important;white-space:nowrap}tr.g td{font-weight:500;background:#FAFAF8;border-top:.6pt solid #D9DAD5}tr.tt td{font-weight:500;font-size:10pt;border-top:.8pt solid #1A1A1A}
 table.t tr{break-inside:avoid}.m{color:#6B6D66;font-size:8pt;margin-top:6mm}.sig{margin-top:12mm;break-inside:avoid}.sig .s{height:22mm;width:70mm}.sig p{margin:0;font-size:9pt}
 .foot{text-align:center;font-size:7pt;color:#6B6D66;margin-top:10mm}@media print{.foot{position:fixed;bottom:0;left:0;right:0;margin:0}}</style></head><body>
 <div class="top"><div class="logo">BEGA<i></i></div><span>Studio BEGA · Hotton<br>${V.dossier?esc(V.dossier)+" · ":""}${today}</span></div>
 <h1>${titre}</h1><p class="sub">${esc([client,p&&(p.prog||p.nom),p&&p.loc].filter(Boolean).join(" · ")||"Maison type")}</p>
 <h2>Le projet</h2><dl class="car">${car.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
 <h2>Estimation</h2><div class="big"><b>${eur(a)} – ${eur(b)}</b> <span style="color:#6B6D66">HTVA</span>
 <p>${nf(c.m2*BAS,0)} à ${nf(c.m2*HAUT,0)} €/m² brut${c.n>1?` · ${eur(a/c.n)} à ${eur(b/c.n)} par logement`:""}${c.annexe?` · carport et terrasse compris (${eur(c.annexe)})`:""}${c.soi?` · dont ${eur(c.soi)} de matériaux pour les finitions faites soi-même`:""}</p></div>
 ${niv==="lots"?`<h2>Par lot</h2>${lots}`:""}${niv==="metre"?`<h2>Métré détaillé</h2>${met}`:""}
 <p class="m">Montants hors TVA, établis de bonne foi le ${today} sur la base des prix de référence de BEGA (devis et métrés de chantiers récents). Un prix au m² varie de 10 à 15 % d'un projet à l'autre : la fourchette en tient compte. Terrain, droits d'enregistrement, frais d'acte, études (géomètre, sol, stabilité, PEB) et honoraires ne sont pas compris. Ce document est une estimation, il ne constitue pas une offre d'entreprise.</p>
 <div class="sig"><p>Benjamin Gaspard, architecte</p><div class="s"></div></div>
 <div class="foot">Studio BEGA · 43, rue Simon · 6990 Hotton · studiobega.be</div><script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);w.document.close()}

/* ---------- cahier des charges : arbre de nœuds (table « Cahier des charges »), généré depuis le métré ----------
   Règle : on prend les nœuds chiffrés du métré, tous leurs ancêtres, et les branches « pour mémoire » de ces ancêtres
   (généralités, prescriptions communes). Un texte de dossier (Dossier = ce dossier) remplace le nœud de référence indiqué. */
const TN="tblobvnZ7FIn1d5Fm",N={code:"fld80y0YbaVz7THDp",tit:"fldk8jn3wmIpB3ftH",niv:"fldUlM77cpcyuCYk9",nat:"fldzQwk3cSUz6pPZq",u:"fldcXCO2aYxBGux94",st:"fld9IX15CJV1HehT7",tx:"fldposQw7VttXmrmY",ref:"fldOmPMZuKuf2gC5D",dos:"fld3t6EYLYnpo1wbM",rem:"fldjt2ul1B3rP3tCe"},FART="fldIgkF8eJwIfDyga";
const cmpCode=(a,b)=>{const x=a.split("."),y=b.split(".");for(let i=0;i<Math.max(x.length,y.length);i++){if(x[i]==null)return-1;if(y[i]==null)return 1;const d=(parseInt(x[i],10)||0)-(parseInt(y[i],10)||0);if(d)return d;if(x[i]!==y[i])return x[i]<y[i]?-1:1}return 0};
async function arbreCCH(c,p){
 const [R,BQ]=await Promise.all([B.lire(TN,{"fields[]":Object.values(N)},{frais:true}),B.lire(TB,{"fields[]":[F.code,F.nom,FART],filterByFormula:"LEN(ARRAYJOIN({Article CCH}))>0"},{frais:true})]);
 const ref=R.filter(r=>!(r.fields[N.dos]||[]).length&&sel(r.fields[N.ref])!=="CCTB marchés publics");
 const byId={},byCode={};ref.forEach(r=>{const f=r.fields,n={id:r.id,code:f[N.code]||"",tit:f[N.tit]||"",niv:sel(f[N.niv]),nat:sel(f[N.nat]),u:sel(f[N.u]),st:sel(f[N.st])||"Base",tx:f[N.tx]||"",lines:[]};byId[r.id]=n;byCode[n.code]=n});
 if(p)R.filter(r=>(r.fields[N.dos]||[]).includes(p.id)).forEach(r=>{const t=byId[(r.fields[N.rem]||[])[0]];if(t){if(r.fields[N.tx])t.tx=r.fields[N.tx];if(r.fields[N.tit])t.tit=r.fields[N.tit];t.propre=true}});
 const art={};BQ.forEach(r=>{const f=r.fields,id=(f[FART]||[])[0];[f[F.code],f[F.nom]].forEach(k=>{if(k&&id&&!art[k])art[k]=id})});
 const sans=[];c.L.forEach(x=>{const n=byId[art[x.bc]]||byId[art[x.nom]];if(n)n.lines.push(x);else sans.push(x.nom)});
 const par=code=>code.includes(".")?code.slice(0,code.lastIndexOf(".")):"";
 const kids={};Object.values(byCode).forEach(n=>{const pc=par(n.code);(kids[pc]=kids[pc]||[]).push(n)});
 const chiffre=n=>/^(QF|QP|PG)$/.test(n.nat)||(kids[n.code]||[]).some(chiffre);
 const garde=new Set();const monte=n=>{while(n&&!garde.has(n.code)){garde.add(n.code);n=byCode[par(n.code)]}};
 Object.values(byCode).filter(n=>n.lines.length).forEach(monte);
 const pm=n=>{garde.add(n.code);(kids[n.code]||[]).forEach(pm)};
 [...garde].forEach(code=>(kids[code]||[]).forEach(k=>{if(!garde.has(k.code)&&!chiffre(k)&&k.st==="Base")pm(k)}));
 const L=[...garde].map(k=>byCode[k]).sort((a,b)=>cmpCode(a.code,b.code));
 return{L,sans,n:Object.values(byCode).filter(n=>n.lines.length).length}}
async function imprimerCCH(){const c=calc(),p=projet(),today=new Date().toLocaleDateString("fr-BE",{day:"numeric",month:"long",year:"numeric"});
 const w=window.open("","_blank");if(!w){B.toast("Autorise les fenêtres pour imprimer");return}w.document.write("<p style='font-family:sans-serif;color:#6B6D66'>Le cahier des charges se prépare…</p>");
 let A;try{A=await arbreCCH(c,p)}catch(e){console.error(e);w.close();B.toast("Pas pu lire le cahier des charges");return}
 const para=t=>{const brk=(a,b)=>a.length<50&&!/[,(]$/.test(a)||/[.:;!?]$/.test(a)||/^[A-ZÉÈÀ0-9 '’()\-–.,/]{4,}$/.test(a)||/^\s*([-–•_·]|\d+[.)] |[A-Z]\. )/.test(b);
  return String(t||"").replace(/[\uF000-\uF8FF]\s*/g,"• ").split(/\n{2,}/).map(x=>{const L=x.split("\n").map(y=>y.trim()).filter(Boolean);let o="";L.forEach((y,i)=>{o+=i===0?esc(y):(brk(L[i-1],y)?"<br>":(/-$/.test(L[i-1])?"":" "))+esc(y)});return o?`<p>${o}</p>`:""}).join("")};
 const ORD=["","PREMIÈRE","DEUXIÈME","TROISIÈME","QUATRIÈME"];
 const num=n=>{const s=n.code.split(".");if(n.niv==="Article")return"ART. "+s[s.length-1];
  let k=s.length-1;while(k>0&&NIV[s.slice(0,k).join(".")]!=="Article")k--;return k>0?s.slice(k-1).join("."):s[s.length-1]};
 const NIV={};A.L.forEach(n=>NIV[n.code]=n.niv);const byNiv=c=>NIV[c];
 const met=n=>{if(n.nat==="PM")return`<p class="mt">Métré : <span>Pour mémoire</span></p>`;if(!n.lines.length)return"";
  const one=n.lines.length===1;const tot=n.lines.reduce((a,x)=>a+x.q,0);
  return`<div class="mt">Métré :${one?` <span>${esc(n.nat)} ${nf(tot,2)} ${esc(n.u||n.lines[0].u)}</span>`:""}</div>${one?"":n.lines.map(x=>`<div class="ml"><span>${esc(x.nom)}</span><span>${esc(n.nat)} ${nf(x.q,2)} ${esc(x.u)}</span></div>`).join("")}`};
 let h="";A.L.forEach(n=>{const opt=n.st!=="Base"?` <em class="st">${esc(n.st)}</em>`:"";
  if(n.niv==="Lot")h+=`<h2 class="lot">LOT ${esc(n.code)} · ${esc(n.tit)}</h2>${para(n.tx)}`;
  else if(n.niv==="Partie")h+=`<h3 class="pa">${ORD[+n.code.split(".").pop()]||""} PARTIE : ${esc(n.tit)}</h3>${para(n.tx)}`;
  else if(n.niv==="Section")h+=`<h3 class="se">SECTION ${esc(n.code.split(".").pop())}. ${esc(n.tit)}</h3>${para(n.tx)}`;
  else h+=`<div class="art${n.niv==="Article"?" a":" s"}"><h4><span>${esc(num(n))}</span>${esc(n.tit)}${opt}${n.propre?' <em class="st">texte du dossier</em>':""}</h4><div class="tx">${para(n.tx)}</div>${met(n)}</div>`});
 w.document.open();w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc((V.dossier?V.dossier+"_":"")+"Cahier des charges")}</title>
 <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&family=Bodoni+Moda:ital,opsz,wght@1,6..96,500&display=swap" rel="stylesheet">
 <style>@page{size:A4;margin:17mm 18mm 20mm}*{box-sizing:border-box}body{font-family:Poppins,sans-serif;font-weight:300;color:#1A1A1A;font-size:9.5pt;line-height:1.5;margin:0;background:#fff}
 .top{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:5mm;margin-bottom:10mm;border-bottom:.5pt solid #D9DAD5}
 .logo{font-weight:500;font-size:18pt}.logo i{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;background:#F5C800;margin-left:1.2mm}.top span{font-size:8pt;color:#6B6D66;text-align:right;line-height:1.6}
 h1{font-family:'Bodoni Moda',serif;font-style:italic;font-weight:500;font-size:24pt;margin:0 0 1mm}.sub{color:#6B6D66;margin:0 0 6mm}
 h2.lot{font-weight:500;font-size:13pt;margin:0 0 4mm;padding-bottom:1.5mm;border-bottom:.6pt solid #1A1A1A;break-before:page}h2.lot:first-of-type{break-before:auto}
 h3{font-weight:500;break-after:avoid}h3.pa{font-size:10.5pt;margin:7mm 0 2mm;letter-spacing:.02em}h3.se{font-size:10pt;margin:6mm 0 2mm;padding-bottom:1mm;border-bottom:.4pt solid #D9DAD5}
 h4{font-weight:500;font-size:9.5pt;margin:4.5mm 0 1.2mm;display:flex;gap:3mm;align-items:baseline;break-after:avoid}h4 span{color:#6B6D66;font-weight:400;min-width:15mm;white-space:nowrap}.s h4{font-weight:400}
 .st{font-style:normal;font-size:7.5pt;color:#6B6D66;border:.4pt solid #D9DAD5;border-radius:1mm;padding:0 1.4mm;margin-left:2mm}
 .tx p,p{margin:0 0 1.8mm}.mt{display:flex;justify-content:space-between;color:#1A1A1A;font-weight:400;margin:1mm 0 0;border-top:.4pt dotted #D9DAD5;padding-top:1mm}.mt span{white-space:nowrap}
 .ml{display:flex;justify-content:space-between;gap:6mm;font-size:9pt;padding-left:6mm}.ml span:last-child{white-space:nowrap}.m{color:#6B6D66;font-size:8pt}
 .foot{text-align:center;font-size:7pt;color:#6B6D66;margin-top:10mm}@media print{.foot{position:fixed;bottom:0;left:0;right:0;margin:0}}</style></head><body>
 <div class="top"><div class="logo">BEGA<i></i></div><span>Studio BEGA · Hotton<br>${V.dossier?esc(V.dossier)+" · ":""}${today}</span></div>
 <h1>Cahier des charges</h1><p class="sub">${esc([p&&(p.prog||p.nom),p&&p.loc].filter(Boolean).join(" · ")||"Maison type")} · ${esc(c.f.type)} · ${esc(MODES.find(m=>m.id===c.f.mode).court)}</p>
 <p class="m">${A.n} articles chiffrés tirés du métré, avec leurs généralités. Quantités de l'estimatif du ${today}.${A.sans.length?` Sans article : ${A.sans.map(esc).join(", ")}.`:""}</p>
 ${h}<div class="foot">Studio BEGA · 43, rue Simon · 6990 Hotton · studiobega.be</div><script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);w.document.close()}

/* ---------- écrire : Fiche technique + estimatif du dossier ---------- */
function touche(){S.maj=new Date().toISOString();V.mod=true;brouillon()}
function phrase(k,f,n){return{logements:null,chambres:null,sdb:null,niveaux:null,
 surface:`${n>1?n+" × ":""}${nf(num(f.surface),0)} m² bruts`,facade:`Façade en ${({"Brique":"brique","Enduit":"enduit sur isolant","Bardage bois":"bardage bois","Pierre":"pierre"})[f.facade]}`,
 toiture:`Couverture en ${f.toiture.toLowerCase()}`,epuration:f.epuration==="Microstation"?"Microstation d'épuration":"Raccordement à l'égout public",
 carport:num(f.carport)?`Carport ${nf(num(f.carport),0)} m² par logement`:"Pas de carport",terrasse:num(f.terrasse)?`Terrasse ${nf(num(f.terrasse),0)} m² par logement`:"Pas de terrasse",
 pv:num(f.pv)?`Photovoltaïque ${nf(num(f.pv))} kWc`:"Sans photovoltaïque"}[k]}
async function confirmer(choix){const p=projet();if(!p)return;const f=fiche(),n=Math.max(1,Math.round(num(f.logements)||1));B.toast("J'écris dans le dossier…");const ok=k=>!choix||choix.includes(k);
 try{let nb=0;const ecr=async(rub,dom,choix,det,rx)=>{const ex=D.ft.find(r=>sel(r.fields[FT.rub])===rub&&(!rx||rx.test(fold(r.fields[FT.choix]||""))));
   const fl={[FT.choix]:choix,[FT.det]:det||choix,[FT.statut]:"Retenu"};
   if(ex){if((ex.fields[FT.choix]||"")===choix)return;await B.ecrire(TF,ex.id,fl,{silence:true,label:"Fiche technique "+p.code})}
   else await B.creer(TF,Object.assign(fl,{[FT.projet]:[p.id],[FT.dom]:dom,[FT.rub]:rub,[FT.orig]:["Programme"]}),{silence:true,label:"Fiche technique "+p.code});nb++};
  const prog=PROG;
  if(ok("programme")&&prog.some(k=>FI[k].src!=="fiche"))await ecr("Programme","Le projet",`${n} logement${n>1?"s":""} · ${f.chambres} ch. · ${f.sdb} sdb · ${f.niveaux} niveau${f.niveaux>1?"x":""}`,
   `${n} logement${n>1?"s":""} de ${f.chambres} chambre${f.chambres>1?"s":""} et ${f.sdb} salle${f.sdb>1?"s":""} de bain, sur ${f.niveaux} niveau${f.niveaux>1?"x":""}`,/logement|chambre/);
  if(ok("type")&&FI.type.src!=="fiche")await ecr("Programme","Le projet",f.type,`Type de projet : ${f.type.toLowerCase()}`,/promotion|residence|renovation/);
  for(const c of CAR){if(!ok(c.k)||prog.includes(c.k)||FI[c.k].src==="fiche"||(["carport","terrasse","pv"].includes(c.k)&&!num(f[c.k])))continue;await ecr(c.rub,c.dom,phrase(c.k,f,n))}
  if(ok("mode")&&FI.mode.src!=="fiche")await ecr("Mode de réalisation","Le projet",MODES.find(m=>m.id===f.mode).court,`Estimatif établi en ${MODES.find(m=>m.id===f.mode).court.toLowerCase()}`);
  S.maj=new Date().toISOString();const t=JSON.stringify(S);await B.ecrire(TP,p.id,{[FEST]:t},{silence:true,label:"Estimatif "+p.code});p.est=t;
  D.ft=await lireFT(p);(choix||Object.keys(S.fiche)).forEach(k=>{if(k==="programme")PROG.forEach(x=>delete S.fiche[x]);else if(k==="mode")S.mode="";else if(k==="type")S.type="";else delete S.fiche[k]});V.val=false;V.mod=false;brouillon();B.toast(nb?`Fiche technique : ${nb} ligne${nb>1?"s":""} écrite${nb>1?"s":""}`:"Estimatif enregistré");draw()}
 catch(e){console.error(e);B.toast("Pas pu écrire dans Airtable")}}
async function lireFT(p){if(!p)return[];try{return await B.lire(TF,{"fields[]":Object.values(FT),filterByFormula:`FIND("${p.code}",ARRAYJOIN({Projet}))`},{frais:true})}catch(_){return[]}}
async function lireOffre(txt){B.toast("Claude lit l'offre…");
 try{const r=await B.ia(`Tu lis une offre de prix pour une ou plusieurs habitations neuves (Belgique). Réponds UNIQUEMENT par un objet JSON :
{"nom":"qui propose, court","prix":prix total HTVA en euros (nombre),"tva":taux de TVA en %,"surface":m² bruts totaux (nombre ou null),"logements":nombre,"inclus":"ce que le prix comprend, 12 mots max","note":"ce qui manque ou reste flou, 25 mots max"}
Si le prix est donné TVAC, ramène-le HTVA. Offre :\n"""${txt.slice(0,9000)}"""`);
  const j=JSON.parse(r.slice(r.indexOf("{"),r.lastIndexOf("}")+1));j.m2=j.surface?num(j.prix)/num(j.surface):null;S.offre=j;touche();draw();B.toast("Offre ajoutée")}
 catch(_){B.toast("Claude n'a pas pu lire l'offre")}}

/* ---------- banque de prix (onglet) ---------- */
function vueBanque(){const q=fold(V.q);
 let L=V.type==="Métrés"?D.met:D.ref.filter(r=>V.type==="Tous"||(V.type==="Ratios")===(sel(r.fields[F.type])==="Ratio au m²"));
 if(q)L=L.filter(r=>fold([r.fields[F.nom],r.fields[F.code],sel(r.fields[F.lot]),r.fields[F.src],sel(r.fields[F.conf])].join(" ")).includes(q));
 const groupe=r=>V.type==="Métrés"?(D.dos[(r.fields[F.dossier]||[])[0]]||"Dossier"):sel(r.fields[F.type])==="Ratio au m²"?"Ratios au m² · "+(sel(r.fields[F.conf])||"—"):(sel(r.fields[F.lot])||"Sans lot");
 L=L.slice().sort((a,b)=>groupe(a).localeCompare(groupe(b))||String(a.fields[F.code]||a.fields[F.nom]).localeCompare(String(b.fields[F.code]||b.fields[F.nom])));
 let g=null,h="";L.forEach(r=>{const f=r.fields,gg=groupe(r);if(gg!==g){g=gg;h+=`<tr class="lot"><td colspan="5">${esc(g)}</td></tr>`}
  const prix=f[F.max]?`${eur(f[F.pu])} – ${eur(f[F.max])}`:eur(f[F.pu]);
  h+=`<tr class="r" data-id="${r.id}"><td class="c">${esc(f[F.code]||"")}</td><td>${esc(f[F.nom])}${f[F.verif]?' <span class="sm-old">À vérifier</span>':""}<small>${esc(f[F.src]||"")}</small></td>
  <td class="v">${V.type==="Métrés"?(f[F.q]||"")+" "+esc(sel(f[F.u])):esc(sel(f[F.u]))}</td><td class="v">${V.type==="Métrés"?eur(f[F.tot]):prix}</td><td class="c hm">${fDate(f[F.date])}</td></tr>`});
 return`<div class="sm-top"><input data-bq placeholder="Chercher un poste, un code, une source…" value="${esc(V.q)}" style="flex:1 1 260px;max-width:420px"><span class="sm-note" style="margin:0">${L.length} ligne${L.length>1?"s":""}</span></div>
 <div class="sm-box sm-tb sm-bq" style="padding:0"><table><thead><tr><th class="l">Code</th><th class="l">Intitulé</th><th>Unité</th><th>${V.type==="Métrés"?"Total":"Prix HTVA"}</th><th class="hm">Daté du</th></tr></thead><tbody>${h||`<tr><td colspan="5" class="sm-note">Rien ici pour l'instant.</td></tr>`}</tbody></table></div>`}
function ficheBanque(id){const r=D.ref.concat(D.met).find(x=>x.id===id);if(!r)return;const f=r.fields;
 const l=(k,v)=>v?`<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;padding:5px 0"><span style="color:var(--mut);font-size:13px">${k}</span><span>${v}</span></div>`:"";
 B.panel(`${l("Code",esc(f[F.code]))}${l("Lot",esc(sel(f[F.lot])))}${l("Configuration",esc(sel(f[F.conf])))}${l("Gamme",esc(sel(f[F.gamme])))}
 ${l("Prix HTVA",(f[F.max]?eur(f[F.pu])+" – "+eur(f[F.max]):eur(f[F.pu]))+" / "+esc(sel(f[F.u])||"u"))}${l("Corps de métier",f[F.cc]?"× "+nf(f[F.cc],2):"")}${l("Soi-même",f[F.ca]?"× "+nf(f[F.ca],2):"")}
 ${l("Daté du",fDate(f[F.date])+(f[F.verif]?' <span class="sm-old">À vérifier</span>':""))}${l("Source",esc(f[F.src]))}${l("Notes",esc(f[F.notes]))}`,{titre:f[F.nom]})}

/* ---------- dessin ---------- */
function barre(){const p=projet(),n=V.vue==="est"&&p?aValider().length:0;
 return`<div class="qbar tris"><div class="seg" role="group" aria-label="Vue">${[["est","Estimatif"],["banque","Banque de prix"]].map(([v,l])=>`<button data-vue="${v}" aria-pressed="${V.vue===v}">${l}</button>`).join("")}</div>
 ${V.vue==="est"?`<div class="seg" role="group" aria-label="Imprimer"><button data-pr="m2" title="Imprimer l'estimatif au m²">Imprimer m²</button><button data-pr="lots">Lots</button><button data-pr="metre">Détaillé</button><button data-pr="cch" title="Cahier des charges qui suit les lignes du métré">CCH</button></div>
 ${p?`<button class="btn ${n||V.mod?"y":""}" data-val title="Valider les nouvelles données pour le dossier">${n?`Valider · ${n}`:V.mod?"Enregistrer":"Validé"}</button>`:""}<button class="btn" data-off>Comparer</button>`:""}
 ${V.vue==="banque"?`<div class="seg" role="group">${["Tous","Ratios","Postes","Métrés"].map(t=>`<button data-ty="${t}" aria-pressed="${V.type===t}">${t}</button>`).join("")}</div>`:""}</div>`}
function vueEst(){const c=calc(),dos=`<option value="">Maison type (sans dossier)</option>`+D.proj.map(p=>`<option value="${esc(p.code)}" ${V.dossier===p.code?"selected":""}>${esc(p.code)} ${esc(p.nom||"")}</option>`).join("");
 return`<div class="sm-top"><select data-dos style="max-width:360px">${dos}</select></div>${vueFiche()}${ligne(c)}${vueM2(c)}${vueLots(c)}${vueMetre(c)}`}
function draw(){const el=EL,y=window.scrollY;
 el.innerHTML=`<div class="ph"><div><h1>Sur mesure</h1><div class="sub">${V.vue==="est"?"Estimatif par habitation":"Les prix de BEGA, datés"}</div></div></div>${V.vue==="est"?vueEst():vueBanque()}${barre()}`;
 window.scrollTo(0,y);
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{V.vue=b.dataset.vue;draw()});
 el.querySelectorAll("[data-ty]").forEach(b=>b.onclick=()=>{V.type=b.dataset.ty;draw()});
 const bq=el.querySelector("[data-bq]");if(bq)bq.oninput=()=>{V.q=bq.value;const p=bq.selectionStart;draw();const n=EL.querySelector("[data-bq]");n.focus();n.setSelectionRange(p,p)};
 el.querySelectorAll(".sm-bq tr.r").forEach(t=>t.onclick=()=>ficheBanque(t.dataset.id));
 if(V.vue!=="est")return;
 lierLigne();
 const dsel=el.querySelector("[data-dos]");dsel.onchange=async()=>{V.dossier=dsel.value;D.ft=await lireFT(projet());charger();brouillon();draw()};
 el.querySelectorAll("[data-f]").forEach(i=>i.addEventListener("change",()=>{const c=CAR.find(x=>x.k===i.dataset.f);S.fiche[c.k]=Array.isArray(c.t)?i.value:num(i.value);touche();draw()}));
 const vb=el.querySelector("[data-val]");if(vb)vb.onclick=feuilleValider;
 const of=el.querySelector("[data-off]");if(of)of.onclick=feuilleOffre;
 el.querySelectorAll("[data-pr]").forEach(b=>b.onclick=()=>b.dataset.pr==="cch"?imprimerCCH():imprimer(b.dataset.pr));
 el.querySelectorAll("tr.lot[data-lot]").forEach(t=>t.onclick=()=>{V.ferme[t.dataset.lot]=!V.ferme[t.dataset.lot];draw()});
 const tt=el.querySelector("[data-tout]");if(tt)tt.onclick=e=>{e.preventDefault();const open=Object.values(V.ferme).some(Boolean);V.ferme={};if(!open)LOTS.forEach(([c])=>V.ferme[c]=true);draw()};
 const pr=el.querySelector("[data-puraz]");if(pr)pr.onclick=e=>{e.preventDefault();figer(S);S.cree=new Date().toISOString();touche();draw();B.toast("Prix repris de la banque")};
 const ox=el.querySelector("[data-offx]");if(ox)ox.onclick=e=>{e.preventDefault();S.offre=null;touche();draw()}}

B.page(PID,{charger:async(el)=>{EL=el;css();
 const [R,PR]=await Promise.all([B.lire(TB,{"fields[]":Object.values(F)},{frais:true}),B.lire(TP,{"fields[]":[P.code,P.nom,P.client,P.prog,P.adr,P.loc,P.dprog,P.dbud,P.archive,FEST]},{frais:true}).catch(()=>[])]);
 D.proj=PR.filter(p=>!p.fields[P.archive]).map(p=>({id:p.id,code:p.fields[P.code]||"",nom:p.fields[P.nom]||"",client:(p.fields[P.client]||[])[0]||"",prog:p.fields[P.prog]||"",
  adr:p.fields[P.adr]||"",loc:p.fields[P.loc]||"",dprog:p.fields[P.dprog]||"",dbud:p.fields[P.dbud]||"",est:p.fields[FEST]||""})).filter(p=>p.code&&!/^OP/i.test(p.code)).sort((a,b)=>b.code.localeCompare(a.code));
 D.dos={};PR.forEach(p=>D.dos[p.id]=(p.fields[P.code]||"")+" "+(p.fields[P.nom]||""));
 D.ref=R.filter(r=>!(r.fields[F.dossier]||[]).length);D.met=R.filter(r=>(r.fields[F.dossier]||[]).length);
 D.pu={};D.puSrc={};D.co={};D.ref.forEach(r=>{const f=r.fields,v=num(f[F.pu]),co={c:num(f[F.cc])||1,a:num(f[F.ca])||0};
  [f[F.code],f[F.nom]].forEach(k=>{if(k&&D.pu[k]==null){D.pu[k]=v;D.puSrc[k]=f[F.src]||"Banque";D.co[k]=co}})});
 if(!S){try{V.dossier=localStorage.getItem("bega_sm2_dos")||""}catch(_){}if(V.dossier&&!D.proj.some(p=>p.code===V.dossier))V.dossier=""}
 D.ft=await lireFT(projet());if(!S)charger();
 draw()}});
})();
