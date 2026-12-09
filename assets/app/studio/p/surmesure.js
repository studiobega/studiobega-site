/* Sur mesure — estimatif par habitation, en trois stades (9 déc. 2026, refonte demandée par Benjamin).
   1. Échelle des prix au m² : toutes les références de la Banque de prix, classées du moins cher au plus cher,
      deux curseurs (bas / haut) qui fixent la fourchette du stade « au m² ».
   2. Fiche du projet : surface, niveaux, chambres, façade, toiture, épuration, carport, terrasse…
   3. Le triptyque : au m² (fourchette × surface + forfaits) · par lot (= le métré regroupé, sans magie) · métré détaillé
      (quantités potentielles calculées depuis la fiche, prix du métré Evens 25.43 de la banque, tout modifiable ; un devis
      reçu remplace le montant de son lot). On affine au fil du projet, le stade « en cours » dit sur quoi on travaille.
   Comparer n'est pas le but : une offre reçue (promoteur, terrain…) s'ajoute au besoin, lue par Claude, en colonne à part.
   Terrain, droits, notaire : marqués « à confirmer ».
   Stockage : brouillon sur l'appareil + bouton Enregistrer → champ « Estimatif sur mesure » du dossier (Projets).
   Règle : un estimatif est une photo de l'instant T. Les prix sont figés à la création ; « Reprendre les prix de la banque » les rafraîchit. */
(()=>{const B=window.BEGA;
const PID="surmesure";
const TB="tbl7F1lMv0lhqRuZK",TP="tbl8SvCW4xtd7LtuT",FEST="fldh6KZ3de8q4HItm";
const F={nom:"fldbY0lVFYwjDcVu2",dossier:"fld677RYWwiCMfHK1",type:"fldFZVq9N64ge6CjN",code:"fldf1gf02z2rtXXCN",lot:"fld6oGoM3eqUPyksv",gof:"fldhkLK8yGACIjyad",
 conf:"fldZIQ1xROgzXwwVQ",gamme:"fldxhxvRygdTfPumW",u:"fldCOSsYpqVgmojv5",q:"fldNMkC55UxcZr7Kw",pu:"fldpkFnBrDyO4cV7I",max:"fldt0gSUVWFUwE1tI",date:"fldW7r5e1t4Pmo8fQ",
 src:"fldC8eNhp5b8xha6l",surf:"fldek6MraChd4PrXT",notes:"fldjsknBgkXh9XwpH",opt:"fldBAb5ascwlAydKt",tot:"fldLloUPyYPedRPBS",verif:"fldQhH68gad54OM9w",cc:"fldybTedjRwNDK9EL",ca:"fldG1E6LUDOK7jq8c"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF"};
const esc=B.esc,sel=B.sel;
const eur=n=>n==null||isNaN(n)?"—":new Intl.NumberFormat("fr-BE",{maximumFractionDigits:0}).format(Math.round(n))+" €";
const nf=(n,d)=>n==null||isNaN(n)?"":new Intl.NumberFormat("fr-BE",{maximumFractionDigits:d==null?1:d}).format(n);
const num=v=>{const n=parseFloat(String(v==null?"":v).replace(/\s/g,"").replace(",","."));return isNaN(n)?0:n};
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const fDate=d=>d?new Date(d).toLocaleDateString("fr-BE",{day:"2-digit",month:"2-digit",year:"numeric"}):"—";
const C=B.COUL||{};

/* ---------- lots ---------- */
const LOTS=[["00","Installation de chantier"],["01","Terrassements et fondations"],["02","Gros œuvre"],["03","Charpente et couverture"],["04","Façades"],
 ["05","Menuiseries extérieures"],["06","Sanitaire et ventilation"],["07","Chauffage"],["08","Électricité et photovoltaïque"],["09","Plafonnage et cloisons"],
 ["10","Chapes et revêtements"],["11","Menuiseries intérieures et cuisine"],["12","Peinture"],["13","Ferronnerie"],["14","Égouttage, épuration, raccordements"],["15","Abords"]];

/* ---------- la maison type : géométrie tirée de la fiche ----------
   S = m² bruts par logement, niv = niveaux, E = emprise, Pm = périmètre, w = largeur, Fb/Fn = façade brute/nette, Bw = baies, T = toiture (35°). */
function geo(f){const S=Math.max(20,num(f.surface)),niv=Math.max(1,Math.min(3,Math.round(num(f.niveaux)||1))),E=S/niv,w=Math.sqrt(E),Pm=4*w*1.08;
 const pign=niv>1?.35*E:0,Fb=Pm*2.75*niv+pign,Bw=.16*S,Fn=Math.max(0,Fb-Bw),T=E*1.15/Math.cos(35*Math.PI/180),nb=Math.max(4,Math.round(Bw/2.2));
 const ch=Math.max(1,Math.round(num(f.chambres)||1)),sdb=Math.max(1,Math.round(num(f.sdb)||1));
 return{S,niv,E,w,Pm,Fb,Fn,Bw,T,nb,ch,sdb,cl:.65*E}}

/* Gabarit : [clé, lot, intitulé, unité, prix (code de la banque | nombre), quantité(g,f) par logement, portée ("ch" = une fois par chantier), condition(f)]
   Un nombre en prix = repère à confirmer (pas encore dans la banque) : il s'affiche en orange. */
const GAB=[
 ["00.1","00","Installation de chantier","fft","00.01.01",()=>1,"ch"],
 ["00.2","00","Alimentations provisoires eau et électricité","fft","00.01.02",()=>1,"ch"],
 ["00.3","00","Tracé et implantation","fft","00.01.03",()=>1,"ch"],
 ["00.4","00","Échafaudages","fft","00.01.04",()=>1],
 ["00.5","00","Gestion des déchets (conteneurs triés)","fft","00.02.01",()=>1],
 ["00.6","00","Nettoyage de fin de chantier","fft","00.02.02",()=>1],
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
 ["03.12","03","Faîtage","m","03.03.02",g=>g.w*1.15],
 ["03.13","03","Rives","m","03.03.03",g=>4*(g.w/2/Math.cos(35*Math.PI/180)+.4)],
 ["03.14","03","Gouttières en zinc","m","03.03.05",g=>2*g.w*1.15],
 ["03.15","03","Tuyaux de descente en zinc","p","03.03.06",()=>2],
 ["03.16","03","Solins, abergements et traversées de toiture","fft","03.03.07",()=>1],
 ["04.1a","04","Parement de briques","m²","04.01.10",g=>g.Fn,0,f=>f.facade==="Brique"],
 ["04.1b","04","Bardage bois, posé","m²","Bardage bois, posé",g=>g.Fn,0,f=>f.facade==="Bardage bois"],
 ["04.1c","04","Parement en moellons","m²","04.01.01",g=>g.Fn,0,f=>f.facade==="Pierre"],
 ["04.1d","04","Enduit sur isolant","m²","04.01.11",g=>g.Fn,0,f=>f.facade==="Enduit"],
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

const MODES=["Entreprise générale","Corps de métier","Corps de métier + finitions soi-même"];
const FICHE0={mode:"Entreprise générale",surface:124,logements:1,niveaux:2,chambres:3,sdb:1,facade:"Brique",toiture:"Tuiles",epuration:"Égout public",carport:0,terrasse:15,pv:0};
const ETAT0=()=>({v:2,fiche:Object.assign({},FICHE0),m2:{bas:2300,haut:2500,carport:450,terrasse:180},stade:"m2",
 frais:{terrain:0,droits:12.5,notaire:3000,etudes:6000,hon:6,tva:21},q:{},pu:{},devis:{},offre:null,cree:new Date().toISOString(),maj:null});

/* ---------- état ---------- */
let EL=null,D={ref:[],met:[],proj:[],pu:{},puSrc:{},co:{}},V={vue:"est",q:"",type:"Tous",dossier:"",ferme:{},mod:false};
let S=null;
function cle(){return"bega_sm2_"+(V.dossier||"type")}
function brouillon(){try{localStorage.setItem(cle(),JSON.stringify(S));localStorage.setItem("bega_sm2_dos",V.dossier)}catch(_){}}
function charger(){let s=null;try{s=JSON.parse(localStorage.getItem(cle())||"null")}catch(_){}
 const p=D.proj.find(x=>x.code===V.dossier);let a=null;if(p&&p.est){try{a=JSON.parse(p.est)}catch(_){}}
 if(a&&(!s||String(a.maj||"")>=String(s.maj||"")))s=a;
 if(!s){s=ETAT0();figer(s);V.mod=!!V.dossier}else V.mod=false;
 s.fiche=Object.assign({},FICHE0,s.fiche);s.m2=Object.assign({},ETAT0().m2,s.m2);s.frais=Object.assign({},ETAT0().frais,s.frais);
 ["q","pu","devis"].forEach(k=>s[k]=s[k]||{});if(!Object.keys(s.pu).length)figer(s);S=s}
/* prix de la banque au moment T, figés dans l'estimatif */
function puBanque(ref){if(typeof ref==="number")return{pu:ref,src:"À confirmer",c:1,a:0};const r=D.pu[ref],co=D.co[ref]||{};return r!=null?{pu:r,src:D.puSrc[ref]||"Banque",c:co.c||1,a:co.a||0}:{pu:0,src:"Introuvable",c:1,a:0}}
function figer(s){GAB.forEach(l=>{const b=puBanque(l[4]);s.pu[l[0]]={v:b.pu,src:b.src,c:b.c,a:b.a,auto:1}})}

/* ---------- calculs ---------- */
function lignes(){const f=S.fiche,g=geo(f),n=Math.max(1,Math.round(num(f.logements)||1));
 return GAB.filter(l=>!l[7]||l[7](f)).map(l=>{const k=l[0],auto=Math.max(0,(l[5](g,f)||0)*(l[6]==="ch"?1:n)),qo=S.q[k],q=qo!=null&&qo!==""?num(qo):auto;
  const pz=S.pu[k]||(()=>{const b=puBanque(l[4]);return{v:b.pu,src:b.src,c:b.c,a:b.a,auto:1}})();
  if(pz.c==null){const b=puBanque(l[4]);pz.c=b.c;pz.a=b.a}
  const pu=num(pz.v),c=num(pz.c)||1,a=num(pz.a)||c,mi=MODES.indexOf(f.mode),fa=mi===1?c:mi===2?a:1;
  return{k,lot:l[1],nom:l[2],u:l[3],q,auto,qMod:qo!=null&&qo!=="",pu,puR:pu*fa,src:pz.src,puMod:!pz.auto,tEG:q*pu,tCM:q*pu*c,tAU:q*pu*a,tot:q*pu*fa,grp:l[8]||""}}).filter(x=>x.auto>0||x.qMod)}
function calc(){const f=S.fiche,n=Math.max(1,Math.round(num(f.logements)||1)),surf=num(f.surface)*n,L=lignes();
 const lots=LOTS.map(([c,nom])=>{const ls=L.filter(x=>x.lot===c),met=ls.reduce((a,x)=>a+x.tot,0),sm=k=>ls.reduce((a,x)=>a+x[k],0),dv=S.devis[c];
  const dvm=dv&&num(dv.montant)>0?num(dv.montant):null;return{c,nom,ls,met,eg:sm("tEG"),cm:sm("tCM"),au:sm("tAU"),dv:dvm!=null?dv:null,tot:dvm!=null?dvm:met}}).filter(x=>x.ls.length||x.dv);
 const metre=lots.reduce((a,x)=>a+x.tot,0),annexe=L.filter(x=>x.grp&&!(S.devis[x.lot]&&num(S.devis[x.lot].montant)>0)).reduce((a,x)=>a+x.tot,0),m=S.m2,ext=num(f.carport)*n*num(m.carport)+num(f.terrasse)*n*num(m.terrasse);
 const bas=num(m.bas)*surf+ext,haut=Math.max(num(m.haut),num(m.bas))*surf+ext;
 const fr=S.frais,terr=num(fr.terrain)*(1+num(fr.droits)/100)+(num(fr.terrain)?num(fr.notaire):0);
 const cc=t=>terr+t*(1+num(fr.tva)/100)+num(fr.etudes)*1.21+t*num(fr.hon)/100*1.21;
 return{f,n,surf,L,lots,metre,ext,bas,haut,m2met:surf?(metre-annexe)/surf:0,terr,cc,nDevis:lots.filter(x=>x.dv).length}}

/* ---------- styles ---------- */
function css(){if(document.getElementById("css-sm"))document.getElementById("css-sm").remove();const s=document.createElement("style");s.id="css-sm";s.textContent=`
#p-surmesure .sm-box{border:1px solid rgba(21,22,19,.09);border-radius:14px;background:#fff;padding:16px 18px;margin-bottom:16px}
#p-surmesure .sm-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px}
#p-surmesure .sm-h h2{font-size:16px;font-weight:600;margin:0}
#p-surmesure .sm-h small,.sm-note{color:var(--mut);font-size:12.5px}
.sm-note{margin:8px 0 0}
.sm-tl{position:relative;user-select:none;-webkit-user-select:none;touch-action:pan-y}
.sm-tl svg{display:block;width:100%;overflow:visible}
.sm-tl .bar{cursor:pointer}.sm-tl .bar:hover rect{opacity:1}
.sm-tl .hdl{cursor:ew-resize}
.sm-tip{position:absolute;pointer-events:none;background:#151613;color:#fff;font-size:12px;line-height:1.4;padding:7px 10px;border-radius:9px;max-width:260px;z-index:5;display:none}
.sm-lect{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px 18px;margin-top:10px;font-size:13px}
.sm-lect b{font-variant-numeric:tabular-nums}
.sm-fiche{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px 12px}
.sm-fiche label{display:grid;gap:4px;font-size:12px;color:var(--mut)}
.sm-fiche input,.sm-fiche select,.sm-i{box-sizing:border-box;width:100%;min-height:36px;border:1px solid rgba(21,22,19,.14);border-radius:10px;padding:6px 9px;background:#fff;font-size:14.5px;color:var(--ink,#151613);font-variant-numeric:tabular-nums;outline:none}
.sm-fiche input:focus,.sm-fiche select:focus,.sm-i:focus{border-color:#E3B915;box-shadow:0 0 0 3px rgba(227,185,21,.25)}
.sm-i{min-height:30px;padding:3px 7px;font-size:13.5px;text-align:right;width:86px}
.sm-i.w{width:110px}.sm-i.t{text-align:left;width:150px}
.sm-tri{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 16px}
@media(max-width:760px){.sm-tri{grid-template-columns:1fr}}
.sm-k{border:1px solid rgba(21,22,19,.09);border-radius:14px;background:#fff;padding:12px 15px;cursor:pointer;text-align:left;font:inherit;color:inherit}
.sm-k.on{border-color:#E3B915;box-shadow:0 0 0 3px rgba(227,185,21,.18)}
.sm-k small{display:block;color:var(--mut);font-size:12px}.sm-k b{display:block;font-size:21px;font-weight:600;font-variant-numeric:tabular-nums;margin:2px 0}
.sm-k .st{font-size:11px;color:var(--mut)}.sm-k.on .st{color:#151613;font-weight:600}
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
.sm-tb tr.off td{color:var(--mut)}
.sm-tb .c{color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:12px}
.sm-tb .grp td{font-size:11.5px;color:var(--mut);padding-bottom:0;border-top:0}
.sm-bar{display:inline-block;height:6px;border-radius:3px;background:#C8CBC2;vertical-align:middle}
.sm-chip{display:inline-block;font-size:10.5px;font-weight:600;padding:1px 6px;border-radius:6px;white-space:nowrap;vertical-align:middle;margin-left:4px}
.sm-chip.cf{color:#C2410C;background:rgba(194,65,12,.08)}.sm-chip.md{color:#5E7F9A;background:rgba(94,127,154,.1)}.sm-chip.dv{color:#4D6553;background:rgba(77,101,83,.12)}.sm-chip.ia{color:#8E6FA6;background:rgba(142,111,166,.12)}
.sm-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.sm-top select,.sm-top input{min-height:40px;border:1px solid rgba(21,22,19,.14);border-radius:12px;padding:7px 12px;background:#fff;font-size:14.5px;outline:none}
.sm-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.sm-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:middle}
.sm-old{color:#C2410C;font-size:11.5px;font-weight:600;white-space:nowrap}
.sm-bq tr.r{cursor:pointer}.sm-bq tr.r:hover td{background:#F7F7F5}
.sm-ta{width:100%;box-sizing:border-box;min-height:110px;border:1px solid rgba(21,22,19,.14);border-radius:10px;padding:9px 11px;font:inherit;font-size:13.5px;outline:none}
@media(max-width:600px){.sm-bq .hm{display:none}}
`;document.head.appendChild(s)}

/* ---------- 1. échelle des prix au m² ---------- */
const PAL=[C.facture||"#4D6553",C.heloise||"#5E7F9A",C.potentiel||"#9FB0B4",C.benjamin||"#C9784A",C.tva||"#8E6FA6","#7A8B5C","#A0896B"];
function classes(){const R=D.ref.filter(r=>sel(r.fields[F.type])==="Ratio au m²"),g={};
 R.forEach(r=>{const k=sel(r.fields[F.conf])||"Autre";(g[k]=g[k]||[]).push(r)});
 return Object.keys(g).map(k=>({nom:k,refs:g[k].sort((a,b)=>num(a.fields[F.pu])-num(b.fields[F.pu])),min:Math.min(...g[k].map(r=>num(r.fields[F.pu])))}))
  .sort((a,b)=>a.min-b.min).map((c,i)=>Object.assign(c,{col:PAL[i%PAL.length]}))}
let X0=1500,X1=4200,DRAG=false;
function echelle(){const K=classes(),c=calc();if(!K.length)return`<div class="sm-box"><p class="sm-note" style="margin:0">Aucun ratio au m² dans la banque.</p></div>`;
 const all=K.flatMap(k=>k.refs.flatMap(r=>[num(r.fields[F.pu]),num(r.fields[F.max])||num(r.fields[F.pu])]));
 if(!DRAG){X0=Math.floor((Math.min(...all,num(S.m2.bas))-150)/250)*250;X1=Math.ceil((Math.max(...all,num(S.m2.haut))+150)/250)*250}
 const W=1000,LW=210,PW=W-LW-10,rh=12,gap=10;let y=26;const x=v=>LW+(v-X0)/(X1-X0)*PW;
 let svg="";K.forEach(k=>{const h=k.refs.length*rh+gap;
  svg+=`<text x="0" y="${y+h/2}" dominant-baseline="middle" font-size="12.5" fill="#151613"><tspan fill="${k.col}">●</tspan> ${esc(k.nom.length>30?k.nom.slice(0,29)+"…":k.nom)}</text>`;
  svg+=`<line x1="${LW}" x2="${W-10}" y1="${y+h}" y2="${y+h}" stroke="rgba(21,22,19,.06)"/>`;
  k.refs.forEach((r,i)=>{const f=r.fields,a=num(f[F.pu]),b=num(f[F.max])||a,yy=y+gap/2+i*rh;
   svg+=`<g class="bar" data-r="${r.id}"><rect x="${x(a)-(a===b?3:0)}" y="${yy+1}" width="${Math.max(6,x(b)-x(a))}" height="${rh-4}" rx="4" fill="${k.col}" opacity=".78"/></g>`});
  y+=h});
 const yb=y;for(let v=X0;v<=X1;v+=250){const xx=x(v),maj=v%500===0;svg+=`<line x1="${xx}" x2="${xx}" y1="20" y2="${yb}" stroke="rgba(21,22,19,${maj?.08:.035})"/>`+(maj?`<text x="${xx}" y="${yb+16}" text-anchor="middle" font-size="11" fill="#8a8c85">${nf(v,0)}</text>`:"")}
 svg+=`<text x="${W-10}" y="${yb+16}" text-anchor="end" font-size="11" fill="#8a8c85" dx="0" dy="14">€ HTVA / m² brut</text>`;
 const lo=num(S.m2.bas),hi=Math.max(lo,num(S.m2.haut));
 svg+=`<rect x="${x(lo)}" y="20" width="${Math.max(1,x(hi)-x(lo))}" height="${yb-20}" fill="rgba(227,185,21,.13)"/>`;
 if(c.m2met>0)svg+=`<line x1="${x(c.m2met)}" x2="${x(c.m2met)}" y1="14" y2="${yb}" stroke="#151613" stroke-width="1.2" stroke-dasharray="3 3"/><text x="${x(c.m2met)}" y="10" text-anchor="middle" font-size="11" fill="#151613">métré ${nf(c.m2met,0)}</text>`;
 if(S.offre&&S.offre.m2)svg+=`<line x1="${x(S.offre.m2)}" x2="${x(S.offre.m2)}" y1="14" y2="${yb}" stroke="${C.tva||"#8E6FA6"}" stroke-width="1.2" stroke-dasharray="2 2"/><text x="${x(S.offre.m2)}" y="${yb+30}" text-anchor="middle" font-size="11" fill="${C.tva||"#8E6FA6"}">offre ${nf(S.offre.m2,0)}</text>`;
 [["bas",lo],["haut",hi]].forEach(([k,v])=>svg+=`<g class="hdl" data-h="${k}"><line x1="${x(v)}" x2="${x(v)}" y1="20" y2="${yb}" stroke="#E3B915" stroke-width="2.5"/><rect x="${x(v)-24}" y="${yb-1}" width="48" height="0" fill="none"/><circle cx="${x(v)}" cy="20" r="7" fill="#E3B915"/><rect x="${x(v)-14}" y="16" width="28" height="${yb-12}" fill="transparent"/></g>`);
 const dans=v=>K.filter(k=>k.refs.some(r=>{const a=num(r.fields[F.pu]),b=num(r.fields[F.max])||a;return v>=a-60&&v<=b+60})).map(k=>`<span><span class="sm-dot" style="background:${k.col}"></span>${esc(k.nom)}</span>`).join(", ")||"<span style='color:var(--mut)'>aucune référence de la banque</span>";
 return`<div class="sm-box"><div class="sm-h"><h2>Échelle des prix au m²</h2><small>Du moins cher au plus cher · clique une barre ou glisse les curseurs jaunes</small></div>
 <div class="sm-tl" data-tl><svg viewBox="0 0 ${W} ${yb+36}" data-svg>${svg}</svg><div class="sm-tip" data-tip></div></div>
 <div class="sm-lect"><div>Curseur bas <b>${eur(lo)}/m²</b> : ${dans(lo)}</div><div>Curseur haut <b>${eur(hi)}/m²</b> : ${dans(hi)}</div></div></div>`}
function lierEchelle(){const tl=EL.querySelector("[data-tl]");if(!tl)return;const svg=tl.querySelector("svg"),tip=tl.querySelector("[data-tip]");
 const W=1000,LW=210,PW=W-LW-10,toV=cx=>{const r=EL.querySelector("[data-svg]").getBoundingClientRect(),xx=(cx-r.left)/r.width*W;return Math.round((X0+(xx-LW)/PW*(X1-X0))/10)*10};
 tl.querySelectorAll(".bar").forEach(g=>{const r=D.ref.find(x=>x.id===g.dataset.r),f=r.fields;
  g.onmousemove=e=>{const b=tl.getBoundingClientRect();tip.style.display="block";tip.style.left=Math.min(b.width-270,e.clientX-b.left+12)+"px";tip.style.top=(e.clientY-b.top+12)+"px";
   tip.innerHTML=`<b>${esc(f[F.nom])}</b><br>${eur(f[F.pu])}${f[F.max]?" – "+eur(f[F.max]):""} /m² HTVA${sel(f[F.gamme])?" · "+esc(sel(f[F.gamme])):""}<br><span style="opacity:.7">${esc(f[F.src]||"")}${f[F.verif]?" · à vérifier":""}</span>`};
  g.onmouseleave=()=>tip.style.display="none";
  g.onclick=()=>{const a=num(f[F.pu]),b=num(f[F.max]);S.m2.bas=a;S.m2.haut=b||Math.round(a*1.1/10)*10;S.m2.ref=r.id;touche();draw()}});
 tl.querySelectorAll(".hdl").forEach(h=>{h.onpointerdown=e=>{e.preventDefault();DRAG=true;const k=h.dataset.h;h.setPointerCapture&&h.setPointerCapture(e.pointerId);
  const mv=ev=>{let v=Math.max(X0,Math.min(X1,toV(ev.clientX)));if(k==="bas")v=Math.min(v,num(S.m2.haut));else v=Math.max(v,num(S.m2.bas));S.m2[k]=v;S.m2.ref=null;
   redessinerEchelle()};
  const up=()=>{DRAG=false;window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);touche();draw()};
  window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up)}})}
function redessinerEchelle(){const box=EL.querySelector("[data-tl]").closest(".sm-box"),n=document.createElement("div");n.innerHTML=echelle();box.replaceWith(n.firstChild);
 lierEchelle()}

/* ---------- 2. fiche ---------- */
function fiche(){const f=S.fiche,i=(k,l,o)=>`<label>${l}<input data-f="${k}" inputmode="decimal" value="${esc(f[k])}"${o||""}></label>`,
 s=(k,l,ops)=>`<label>${l}<select data-f="${k}">${ops.map(o=>`<option ${f[k]===o?"selected":""}>${o}</option>`).join("")}</select></label>`;
 return`<div class="sm-box"><div class="sm-h"><h2>Le projet</h2><small>Maison seule : carport, terrasse et options à part</small></div><div class="sm-fiche">
 ${s("mode","Qui exécute",MODES)}${i("surface","m² bruts par logement")}${i("logements","Logements")}${i("niveaux","Niveaux")}${i("chambres","Chambres")}${i("sdb","Salles de bain")}
 ${s("facade","Façade",["Brique","Enduit","Bardage bois","Pierre"])}${s("toiture","Toiture",["Tuiles","Ardoises"])}${s("epuration","Eaux usées",["Égout public","Microstation"])}
 ${i("carport","Carport, m² par logement")}${i("terrasse","Terrasse, m² par logement")}${i("pv","Photovoltaïque, kWc")}</div></div>`}

/* ---------- 3. triptyque ---------- */
function tri(c){const st=S.stade,k=(id,lab,val,sub)=>`<button class="sm-k ${st===id?"on":""}" data-st="${id}"><small>${lab}</small><b>${val}</b><span class="st">${st===id?"● Stade en cours":"○ passer à ce stade"}</span>${sub?`<small>${sub}</small>`:""}</button>`;
 return`<div class="sm-tri">
 ${k("m2","Au m²",`${eur(c.bas)}${c.haut>c.bas?" – "+eur(c.haut).replace(" €","")+" €":""}`,`${nf(num(S.m2.bas),0)}${num(S.m2.haut)>num(S.m2.bas)?" – "+nf(num(S.m2.haut),0):""} €/m² × ${nf(c.surf,0)} m²`)}
 ${k("lots","Par lot",eur(c.metre),`${esc(c.f.mode)}${c.nDevis?` · ${c.nDevis} lot${c.nDevis>1?"s":""} sur devis`:""}`)}
 ${k("metre","Métré détaillé",eur(c.metre),`${c.L.length} postes · ${nf(c.m2met,0)} €/m²`)}</div>`}

function stadeM2(c){const f=c.f,m=S.m2,fr=S.frais,n=c.n,O=S.offre,R=c.haut>c.bas,v=(a,b)=>R?`${eur(a)} – ${eur(b)}`:eur(a);
 const r=m.ref&&D.ref.find(x=>x.id===m.ref);
 const oc=(t)=>O?`<td class="v">${t}</td>`:"";
 const rows=[
  `<tr><td>Construction, maison toute finie<small>${nf(num(m.bas),0)}${R?" – "+nf(num(m.haut),0):""} €/m² × ${nf(c.surf,0)} m²${r?" · "+esc(r.fields[F.nom]):""}</small></td><td class="v">${v(num(m.bas)*c.surf,Math.max(num(m.haut),num(m.bas))*c.surf)}</td>${oc(O?eur(O.prix)+`<small>${esc(O.inclus||"")}</small>`:"")}</tr>`,
  num(f.carport)>0?`<tr><td>Carport<small>forfait <input class="sm-i" data-m="carport" value="${esc(m.carport)}"> €/m² × ${nf(num(f.carport)*n,0)} m²</small></td><td class="v">${eur(num(f.carport)*n*num(m.carport))}</td>${oc("")}</tr>`:"",
  num(f.terrasse)>0?`<tr><td>Terrasse<small>forfait <input class="sm-i" data-m="terrasse" value="${esc(m.terrasse)}"> €/m² × ${nf(num(f.terrasse)*n,0)} m²</small></td><td class="v">${eur(num(f.terrasse)*n*num(m.terrasse))}</td>${oc("")}</tr>`:"",
  `<tr class="tot"><td>Total travaux HTVA</td><td class="v">${v(c.bas,c.haut)}</td>${oc(O?eur(O.prix):"")}</tr>`,
  n>1?`<tr><td>Par logement</td><td class="v">${v(c.bas/n,c.haut/n)}</td>${oc(O?eur(O.prix/n):"")}</tr>`:"",
  `<tr class="sec"><td colspan="${O?3:2}">Coût complet <span class="sm-chip cf">À confirmer</span></td></tr>`,
  `<tr><td>Terrain <input class="sm-i w" data-fr="terrain" value="${esc(fr.terrain)}"> + droits <input class="sm-i" data-fr="droits" value="${esc(fr.droits)}"> % + notaire <input class="sm-i" data-fr="notaire" value="${esc(fr.notaire)}"></td><td class="v">${num(fr.terrain)?eur(c.terr):"—"}</td>${oc(O?"compris":"")}</tr>`,
  `<tr><td>TVA sur la construction <input class="sm-i" data-fr="tva" value="${esc(fr.tva)}"> %</td><td class="v">${v(c.bas*num(fr.tva)/100,c.haut*num(fr.tva)/100)}</td>${oc(O?eur(O.prix*num(O.tva||21)/100):"")}</tr>`,
  `<tr><td>Études (géomètre, sol, stabilité, PEB) <input class="sm-i w" data-fr="etudes" value="${esc(fr.etudes)}"> HTVA</td><td class="v">${eur(num(fr.etudes)*1.21)}</td>${oc("—")}</tr>`,
  `<tr><td>Architecte <input class="sm-i" data-fr="hon" value="${esc(fr.hon)}"> % des travaux</td><td class="v">${v(c.bas*num(fr.hon)/100*1.21,c.haut*num(fr.hon)/100*1.21)}</td>${oc("—")}</tr>`,
  `<tr class="tot"><td>Coût complet TVAC</td><td class="v">${v(c.cc(c.bas),c.cc(c.haut))}</td>${oc(O?eur(O.prix*(1+num(O.tva||21)/100)+num(O.frais)):"")}</tr>`];
 return`<div class="sm-box" id="sm-m2"><div class="sm-h"><h2>1 · Au m²</h2><small>La fourchette vient des curseurs de l'échelle</small></div>
 <div class="sm-tb"><table><thead><tr><th></th><th>Estimatif BEGA</th>${O?`<th>${esc(O.nom||"Offre reçue")} <span class="sm-chip ia">via Claude</span></th>`:""}</tr></thead><tbody>${rows.join("")}</tbody></table></div>
 ${O?`<p class="sm-note">${esc(O.note||"")} <button class="btn" data-offx style="padding:3px 10px;font-size:12px">Retirer la colonne</button></p>`:""}</div>`}

function stadeLots(c){const mx=Math.max(1,...c.lots.map(x=>x.tot)),mi=MODES.indexOf(c.f.mode),th=(i,l)=>`<th style="${mi===i?"color:#151613;font-weight:600":""}">${l}</th>`,td=(i,v)=>`<td class="v" style="${mi===i?"font-weight:600":"color:var(--mut)"}">${eur(v)}</td>`,S3=k=>c.lots.reduce((a,x)=>a+x[k],0);
 return`<div class="sm-box" id="sm-lots"><div class="sm-h"><h2>2 · Par lot</h2><small>Le métré regroupé, selon qui exécute ; un devis reçu remplace le montant du lot</small></div>
 <div class="sm-tb"><table><thead><tr><th>Lot</th>${th(0,"Entreprise générale")}${th(1,"Corps de métier")}${th(2,"Finitions soi-même")}<th class="l">Devis reçu</th><th>Retenu</th><th>€/m²</th><th class="hm">Part</th></tr></thead><tbody>
 ${c.lots.map(l=>{const d=S.devis[l.c]||{};return`<tr><td><span class="c">${l.c}</span> ${esc(l.nom)}</td>${td(0,l.eg)}${td(1,l.cm)}${td(2,l.au)}
  <td><input class="sm-i t" data-dvn="${l.c}" placeholder="Entreprise" value="${esc(d.ent||"")}"> <input class="sm-i w" data-dvm="${l.c}" inputmode="decimal" placeholder="Montant HTVA" value="${esc(d.montant||"")}">${l.dv?` <span class="c">${l.tot>l.met?"+":""}${eur(l.tot-l.met)}</span>`:""}</td>
  <td class="v">${eur(l.tot)}${l.dv?'<span class="sm-chip dv">devis</span>':""}</td><td class="v">${nf(l.tot/c.surf,0)}</td>
  <td class="hm"><span class="sm-bar" style="width:${Math.round(l.tot/mx*90)}px;background:${l.dv?(C.facture||"#4D6553"):"#C8CBC2"}"></span> <span class="c">${nf(l.tot/c.metre*100,0)} %</span></td></tr>`}).join("")}
 <tr class="tot"><td>Total HTVA</td>${td(0,S3("eg"))}${td(1,S3("cm"))}${td(2,S3("au"))}<td></td><td class="v">${eur(c.metre)}</td><td class="v">${nf(c.metre/c.surf,0)}</td><td class="hm"></td></tr>
 <tr><td class="c">€/m²</td><td class="v c">${nf(S3("eg")/c.surf,0)}</td><td class="v c">${nf(S3("cm")/c.surf,0)}</td><td class="v c">${nf(S3("au")/c.surf,0)}</td><td colspan="4" class="c">Corps de métier : la coordination se paie en honoraires (+1 % chez BEGA) ou par le client lui-même.</td></tr></tbody></table></div></div>`}

function stadeMetre(c){const ch=x=>x.src==="À confirmer"?'<span class="sm-chip cf">à confirmer</span>':x.puMod?'<span class="sm-chip md">modifié</span>':"";
 let h="";c.lots.forEach(l=>{const fe=V.ferme[l.c];
  h+=`<tr class="lot" data-lot="${l.c}"><td colspan="5"><span class="chev">${fe?"▸":"▾"}</span>${l.c} ${esc(l.nom)}${l.dv?` <span class="sm-chip dv">devis ${esc(l.dv.ent||"")} ${eur(l.tot)}</span>`:""}</td><td class="v">${eur(l.met)}</td></tr>`;
  if(fe)return;let g="";
  l.ls.forEach(x=>{if(x.grp!==g){g=x.grp;if(g)h+=`<tr class="grp"><td colspan="6">${esc(g)}</td></tr>`}
   h+=`<tr class="${l.dv?"off":""}"><td>${esc(x.nom)}${ch(x)}<small>${esc(x.src==="À confirmer"?"Repère à confirmer, pas encore dans la banque":x.src)}</small></td><td class="c">${esc(x.u)}</td>
   <td class="v"><input class="sm-i" data-q="${x.k}" inputmode="decimal" value="${nf(x.q,x.u==="p"||x.u==="fft"?0:1)}" style="${x.qMod?"font-weight:600":"color:var(--mut)"}" title="${x.qMod?"Quantité saisie · potentielle : "+nf(x.auto):"Quantité potentielle, calculée depuis la fiche"}"></td>
   <td class="v"><input class="sm-i" data-pu="${x.k}" inputmode="decimal" value="${nf(x.pu,2)}" title="Prix entreprise générale"></td><td class="v c">${x.puR!==x.pu?eur(x.puR):""}</td><td class="v">${eur(x.tot)}</td></tr>`})});
 return`<div class="sm-box" id="sm-metre"><div class="sm-h"><h2>3 · Métré détaillé</h2><small>Quantités potentielles en gris, calculées depuis la fiche ; ce que tu saisis passe en noir</small></div>
 <div class="sm-tb"><table><thead><tr><th class="l">Poste</th><th class="l">U</th><th>Quantité</th><th>PU entreprise</th><th>PU retenu</th><th>Total</th></tr></thead><tbody>${h}
 <tr class="tot"><td colspan="5">Total métré HTVA${c.nDevis?" (lots sur devis compris)":""}</td><td class="v">${eur(c.metre)}</td></tr></tbody></table></div>
 <div class="sm-actions" style="margin-top:10px"><button class="btn" data-qraz>Revenir aux quantités potentielles</button><button class="btn" data-puraz>Reprendre les prix de la banque</button><span class="sm-note" style="margin:0">Prix figés le ${fDate(S.cree)} · métré de base : Evens 25.43</span></div></div>`}

function offre(){return`<details class="sm-box" ${S.offre?"":""}><summary style="cursor:pointer;font-weight:600">Comparer à une offre reçue <span class="sm-note">au besoin : promoteur, terrain, entreprise…</span></summary>
 <p class="sm-note">Colle le texte de l'offre (mail, fiche de prix). Claude en tire le prix, ce qui est compris et ce qui manque, et l'ajoute en colonne dans le stade au m².</p>
 <textarea class="sm-ta" data-offt placeholder="Colle ici l'offre reçue…"></textarea><div class="sm-actions" style="margin-top:8px"><button class="btn y" data-offgo>Lire avec Claude</button></div></details>`}

/* ---------- vue banque (inchangée sur le fond) ---------- */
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
 <div class="sm-box sm-tb sm-bq" style="padding:0"><table><thead><tr><th class="l">Code</th><th class="l">Intitulé</th><th>Unité</th><th>${V.type==="Métrés"?"Total":"Prix HTVA"}</th><th class="hm">Daté du</th></tr></thead><tbody>${h||`<tr><td colspan="5" class="sm-note">Rien ici pour l'instant.</td></tr>`}</tbody></table></div>
 <p class="sm-note">Sans dossier : prix de référence, daté. Avec dossier : ligne de métré, prix figé à sa date. Plus de 2 ans : à vérifier. Pour ajouter ou changer un prix, demande à Claude.</p>`}
function ficheBanque(id){const r=D.ref.concat(D.met).find(x=>x.id===id);if(!r)return;const f=r.fields;
 const l=(k,v)=>v?`<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;padding:5px 0"><span style="color:var(--mut);font-size:13px">${k}</span><span>${v}</span></div>`:"";
 B.panel(`${l("Code",esc(f[F.code]))}${l("Lot",esc(sel(f[F.lot])))}${l("Configuration",esc(sel(f[F.conf])))}${l("Gamme",esc(sel(f[F.gamme])))}
 ${l("Prix HTVA",(f[F.max]?eur(f[F.pu])+" – "+eur(f[F.max]):eur(f[F.pu]))+" / "+esc(sel(f[F.u])||"u"))}${l("Daté du",fDate(f[F.date])+(f[F.verif]?' <span class="sm-old">À vérifier</span>':""))}
 ${l("Source",esc(f[F.src]))}${l("Notes",esc(f[F.notes]))}`,{titre:f[F.nom]})}

/* ---------- PDF ---------- */
function pdf(){const c=calc(),today=new Date().toLocaleDateString("fr-BE",{day:"numeric",month:"long",year:"numeric"}),st=S.stade,R=c.haut>c.bas;
 const p=D.proj.find(x=>x.code===V.dossier),titre=(V.dossier?V.dossier+"_":"")+"Estimatif";
 const lots=c.lots.map(l=>`<tr><td>${l.c} ${esc(l.nom)}</td><td class="v">${eur(l.tot)}${l.dv?" ·  devis":""}</td><td class="v">${nf(l.tot/c.surf,0)} €/m²</td></tr>`).join("");
 const met=st==="metre"?c.lots.map(l=>`<tr class="g"><td colspan="4">${l.c} ${esc(l.nom)}</td><td class="v">${eur(l.tot)}</td></tr>`+l.ls.map(x=>`<tr><td>${esc(x.nom)}</td><td>${esc(x.u)}</td><td class="v">${nf(x.q)}</td><td class="v">${eur(x.pu)}</td><td class="v">${eur(x.tot)}</td></tr>`).join("")).join(""):"";
 const w=window.open("","_blank");if(!w){B.toast("Autorise les fenêtres pour exporter");return}
 w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title>
 <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&family=Bodoni+Moda:ital,opsz,wght@1,6..96,500&display=swap" rel="stylesheet">
 <style>@page{size:A4;margin:16mm 17mm}body{font-family:Poppins,sans-serif;font-weight:300;color:#1A1A1A;font-size:10pt;line-height:1.45;margin:0;background:#fff}
 .top{display:flex;justify-content:space-between;border-bottom:.6pt solid #D9DAD5;padding-bottom:4mm;margin-bottom:9mm}.logo{font-weight:500;font-size:17pt}.logo i{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;background:#F5C800;margin-left:1.2mm}
 .top span{font-size:8pt;color:#6B6D66;text-align:right}h1{font-family:'Bodoni Moda',serif;font-style:italic;font-weight:500;font-size:22pt;margin:0 0 1mm}h2{font-weight:500;font-size:11pt;margin:7mm 0 2mm}
 .for{color:#6B6D66;margin:0 0 6mm}table{width:100%;border-collapse:collapse;font-size:9pt}td{padding:1.5mm 2.5mm;border-top:.6pt solid #E6E7E2}td.v{text-align:right;white-space:nowrap}tr.g td{font-weight:500;background:#FAFAF8}
 .big{font-size:15pt;font-weight:500}.m{color:#6B6D66;font-size:8pt;margin-top:4mm}.foot{position:fixed;bottom:0;left:0;right:0;text-align:center;font-size:7pt;color:#6B6D66}</style></head><body>
 <div class="top"><div class="logo">BEGA<i></i></div><span>Estimatif${V.dossier?" · "+esc(V.dossier):""}<br>${today}</span></div>
 <h1>Estimatif de construction</h1><p class="for">${p&&p.nom?esc(p.nom)+" · ":""}${c.n} logement${c.n>1?"s":""} de ${nf(num(c.f.surface),0)} m² bruts, ${c.f.chambres} chambres, ${esc(c.f.facade.toLowerCase())}, ${esc(c.f.toiture.toLowerCase())}. Montants HTVA.</p>
 <p class="big">${st==="m2"?(R?eur(c.bas)+" – "+eur(c.haut):eur(c.bas)):eur(c.metre)}</p>
 <p>${st==="m2"?`Sur la base de ${nf(num(S.m2.bas),0)}${R?" à "+nf(num(S.m2.haut),0):""} €/m² brut, maison toute finie${c.ext?", carport et terrasse en forfait":""}.`:`Par lot, d'après le métré détaillé${c.nDevis?" et les devis reçus":""}.`}</p>
 ${st!=="m2"?`<h2>Par lot</h2><table>${lots}</table>`:""}${met?`<h2>Métré détaillé</h2><table>${met}</table>`:""}
 <p class="m">Chiffres indicatifs établis le ${today}, de bonne foi ; un prix au m² varie de 10 à 15 % d'un projet à l'autre. Terrain, droits et frais non compris. Ce document ne constitue pas une offre.</p>
 <div class="foot">Studio BEGA · 43, rue Simon · 6990 Hotton · studiobega.be</div><script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);w.document.close()}

/* ---------- enregistrer ---------- */
function touche(){S.maj=new Date().toISOString();V.mod=true;brouillon()}
async function enregistrer(){const p=D.proj.find(x=>x.code===V.dossier);if(!p){B.toast("Choisis d'abord un dossier");return}
 try{const t=JSON.stringify(S);await B.ecrire(TP,p.id,{[FEST]:t},{label:"Estimatif "+p.code+" enregistré",prev:{[FEST]:p.est||null}});p.est=t;V.mod=false;draw()}catch(e){B.toast("Pas pu enregistrer")}}
async function lireOffre(txt){const b=EL.querySelector("[data-offgo]");b.disabled=true;b.textContent="Claude lit l'offre…";
 try{const r=await B.ia(`Tu lis une offre de prix pour une ou plusieurs habitations neuves (Belgique). Réponds UNIQUEMENT par un objet JSON :
{"nom":"qui propose, court","prix":prix total HTVA en euros (nombre, terrain compris si la vente l'inclut),"tva":taux de TVA en %,"surface":m² bruts totaux (nombre ou null),"logements":nombre,"frais":frais d'acte et divers TVAC en euros (nombre, 0 si inconnu),"inclus":"ce que le prix comprend, 12 mots max","note":"ce qui manque ou reste flou, 25 mots max"}
Si le prix est donné TVAC, ramène-le HTVA. Offre :\n"""${txt.slice(0,9000)}"""`);
  const j=JSON.parse(r.slice(r.indexOf("{"),r.lastIndexOf("}")+1));j.m2=j.surface?num(j.prix)/num(j.surface):null;S.offre=j;touche();draw();B.toast("Offre ajoutée en colonne")}
 catch(_){B.toast("Claude n'a pas pu lire l'offre");b.disabled=false;b.textContent="Lire avec Claude"}}

/* ---------- dessin ---------- */
function barre(){return`<div class="qbar tris"><div class="seg" role="group" aria-label="Vue">${[["est","Estimatif"],["banque","Banque de prix"]].map(([v,l])=>`<button data-vue="${v}" aria-pressed="${V.vue===v}">${l}</button>`).join("")}</div>
 ${V.vue==="banque"?`<div class="seg" role="group">${["Tous","Ratios","Postes","Métrés"].map(t=>`<button data-ty="${t}" aria-pressed="${V.type===t}">${t}</button>`).join("")}</div>`:""}</div>`}
function vueEst(){const c=calc(),dos=`<option value="">Exemple type (sans dossier)</option>`+D.proj.map(p=>`<option value="${esc(p.code)}" ${V.dossier===p.code?"selected":""}>${esc(p.code)} ${esc(p.nom||"")}${p.est?" ●":""}</option>`).join("");
 return`<div class="sm-top"><select data-dos style="max-width:340px">${dos}</select>
 <div class="sm-actions">${V.dossier?`<button class="btn ${V.mod?"y":""}" data-save>${V.mod?"Enregistrer dans le dossier":"Enregistré"}</button>`:""}<button class="btn" data-pdf>PDF</button><button class="btn" data-raz>Repartir de zéro</button></div></div>
 ${echelle()}${fiche()}${tri(c)}${[stadeM2,stadeLots,stadeMetre].map(fn=>fn(c)).join("")}${offre()}`}
function draw(){const el=EL,y=window.scrollY;
 el.innerHTML=`<div class="ph"><div><h1>Sur mesure</h1><div class="sub">${V.vue==="est"?"Estimatif par habitation : au m², par lot, au métré":"Les prix de BEGA, datés"}</div></div></div>${V.vue==="est"?vueEst():vueBanque()}${barre()}`;
 window.scrollTo(0,y);
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{V.vue=b.dataset.vue;draw()});
 el.querySelectorAll("[data-ty]").forEach(b=>b.onclick=()=>{V.type=b.dataset.ty;draw()});
 const bq=el.querySelector("[data-bq]");if(bq)bq.oninput=()=>{V.q=bq.value;const p=bq.selectionStart;draw();const n=EL.querySelector("[data-bq]");n.focus();n.setSelectionRange(p,p)};
 el.querySelectorAll(".sm-bq tr.r").forEach(t=>t.onclick=()=>ficheBanque(t.dataset.id));
 if(V.vue!=="est")return;
 lierEchelle();
 const dsel=el.querySelector("[data-dos]");dsel.onchange=()=>{V.dossier=dsel.value;charger();brouillon();draw()};
 const sv=el.querySelector("[data-save]");if(sv)sv.onclick=enregistrer;
 el.querySelector("[data-pdf]").onclick=pdf;
 el.querySelector("[data-raz]").onclick=()=>{if(!confirmRaz())return;S=ETAT0();figer(S);touche();draw()};
 el.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{S.stade=b.dataset.st;touche();draw()});
 // champs : on garde le focus en redessinant à la sortie du champ (change), pas à chaque frappe
 const bind=(sel_,fn)=>el.querySelectorAll(sel_).forEach(i=>i.addEventListener("change",()=>{fn(i);touche();draw()}));
 bind("[data-f]",i=>{S.fiche[i.dataset.f]=i.tagName==="SELECT"?i.value:num(i.value)});
 bind("[data-m]",i=>S.m2[i.dataset.m]=num(i.value));
 bind("[data-fr]",i=>S.frais[i.dataset.fr]=num(i.value));
 bind("[data-q]",i=>{const v=i.value.trim();if(v==="")delete S.q[i.dataset.q];else S.q[i.dataset.q]=num(v)});
 bind("[data-pu]",i=>{const k=i.dataset.pu,o=S.pu[k]||{};S.pu[k]={v:num(i.value),src:o.src||"Saisi",auto:0}});
 bind("[data-dvn]",i=>{const k=i.dataset.dvn;S.devis[k]=Object.assign({},S.devis[k],{ent:i.value})});
 bind("[data-dvm]",i=>{const k=i.dataset.dvm;S.devis[k]=Object.assign({},S.devis[k],{montant:i.value.trim()?num(i.value):""})});
 el.querySelectorAll("tr.lot[data-lot]").forEach(t=>t.onclick=()=>{V.ferme[t.dataset.lot]=!V.ferme[t.dataset.lot];draw()});
 const qr=el.querySelector("[data-qraz]");if(qr)qr.onclick=()=>{S.q={};touche();draw()};
 const pr=el.querySelector("[data-puraz]");if(pr)pr.onclick=()=>{S.pu={};figer(S);S.cree=new Date().toISOString();touche();draw();B.toast("Prix repris de la banque")};
 const og=el.querySelector("[data-offgo]");if(og)og.onclick=()=>{const t=el.querySelector("[data-offt]").value.trim();if(t)lireOffre(t)};
 const ox=el.querySelector("[data-offx]");if(ox)ox.onclick=()=>{S.offre=null;touche();draw()}}
function confirmRaz(){return window.confirm("Repartir de l'estimatif type ? Les quantités, prix et devis saisis ici seront remplacés.")}

B.page(PID,{charger:async(el)=>{EL=el;css();
 const [R,PR]=await Promise.all([B.lire(TB,{"fields[]":Object.values(F)},{frais:true}),B.lire(TP,{"fields[]":[P.code,P.nom,FEST]},{frais:true}).catch(()=>[])]);
 D.proj=PR.map(p=>({id:p.id,code:p.fields[P.code]||"",nom:p.fields[P.nom]||"",est:p.fields[FEST]||""})).filter(p=>p.code&&!/^OP/i.test(p.code)).sort((a,b)=>b.code.localeCompare(a.code));
 D.dos={};PR.forEach(p=>D.dos[p.id]=(p.fields[P.code]||"")+" "+(p.fields[P.nom]||""));
 D.ref=R.filter(r=>!(r.fields[F.dossier]||[]).length);D.met=R.filter(r=>(r.fields[F.dossier]||[]).length);
 D.pu={};D.puSrc={};D.ref.forEach(r=>{const f=r.fields,v=num(f[F.pu]);const co={c:num(f[F.cc])||1,a:num(f[F.ca])||0};if(f[F.code]){D.pu[f[F.code]]=v;D.puSrc[f[F.code]]=f[F.src]||"Banque";D.co[f[F.code]]=co}if(f[F.nom]&&D.pu[f[F.nom]]==null){D.pu[f[F.nom]]=v;D.puSrc[f[F.nom]]=f[F.src]||"Banque";D.co[f[F.nom]]=co}});
 if(!S){try{V.dossier=localStorage.getItem("bega_sm2_dos")||""}catch(_){}if(V.dossier&&!D.proj.some(p=>p.code===V.dossier))V.dossier="";charger()}
 draw()}});
})();
