/* Sur mesure — comparatif « acheter ou faire construire » et banque de prix (9 déc. 2026).
   Comparatif : un projet (surface brute, logements) et deux colonnes, Acheter (prix d'un promoteur) et Construire
   (terrain + €/m² tiré de la Banque de prix + études + honoraires). Total TVAC, par logement, écart. Export PDF BEGA.
   Banque de prix (tbl7F1lMv0lhqRuZK) : une seule table. Sans dossier = prix de référence daté ; avec dossier = ligne de métré, prix figé.
   Règle : un estimatif est une photo de l'instant T, jamais remis à jour sans que Benjamin le demande. « À vérifier » = prix de plus de 2 ans.
   Les réglages du comparatif restent sur l'appareil (localStorage), rien n'est écrit dans Airtable. */
(()=>{const B=window.BEGA;
const PID="surmesure";
const TB="tbl7F1lMv0lhqRuZK",TP="tbl8SvCW4xtd7LtuT";
const F={nom:"fldbY0lVFYwjDcVu2",dossier:"fld677RYWwiCMfHK1",type:"fldFZVq9N64ge6CjN",code:"fldf1gf02z2rtXXCN",lot:"fld6oGoM3eqUPyksv",gof:"fldhkLK8yGACIjyad",
 conf:"fldZIQ1xROgzXwwVQ",gamme:"fldxhxvRygdTfPumW",u:"fldCOSsYpqVgmojv5",q:"fldNMkC55UxcZr7Kw",pu:"fldpkFnBrDyO4cV7I",max:"fldt0gSUVWFUwE1tI",date:"fldW7r5e1t4Pmo8fQ",
 src:"fldC8eNhp5b8xha6l",surf:"fldek6MraChd4PrXT",notes:"fldjsknBgkXh9XwpH",opt:"fldBAb5ascwlAydKt",tot:"fldLloUPyYPedRPBS",verif:"fldQhH68gad54OM9w"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF"};
const esc=B.esc,sel=B.sel;
const eur=n=>n==null||isNaN(n)?"—":new Intl.NumberFormat("fr-BE",{maximumFractionDigits:0}).format(Math.round(n))+" €";
const num=v=>{const n=parseFloat(String(v==null?"":v).replace(/\s/g,"").replace(",","."));return isNaN(n)?0:n};
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const fDate=d=>d?new Date(d).toLocaleDateString("fr-BE",{day:"2-digit",month:"2-digit",year:"numeric"}):"—";

const DEF={titre:"",client:"",dossier:"",surface:250,logements:2,
 a:{on:true,nom:"Acheter clé sur porte",prix:500000,tva:21,equip:15000,raccord:5445,frais:6800},
 c:{nom:"Faire construire avec BEGA",terrain:80000,droits:12.5,notaire:3000,m2:2100,m2max:2300,ratio:"",etudes:10000,hon:4,tva:21}};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem("bega_surmesure")||"null")||{});S.a=Object.assign({},DEF.a,S.a);S.c=Object.assign({},DEF.c,S.c)}catch(_){S=JSON.parse(JSON.stringify(DEF))}
const V={vue:"comp",q:"",type:"Tous"};
function garder(){try{localStorage.setItem("bega_surmesure",JSON.stringify(S))}catch(_){}}
let EL=null,D={ref:[],met:[],proj:[]};

function css(){if(document.getElementById("css-sm"))return;const s=document.createElement("style");s.id="css-sm";s.textContent=`
.sm-wrap{display:grid;grid-template-columns:minmax(280px,380px) 1fr;gap:22px;align-items:start}
@media(max-width:860px){.sm-wrap{grid-template-columns:1fr}}
.sm-f{display:grid;gap:14px}
.sm-g{border:1px solid rgba(21,22,19,.09);border-radius:14px;background:#fff;padding:14px 16px}
.sm-g h3{font-size:13px;font-weight:600;color:var(--mut);margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.sm-r{display:grid;grid-template-columns:1fr 130px;gap:10px;align-items:center;min-height:40px}
.sm-r label{font-size:14px}
.sm-r label small{display:block;color:var(--mut);font-size:11.5px}
.sm-r input,.sm-r select,.sm-in{box-sizing:border-box;width:100%;min-height:38px;border:1px solid rgba(21,22,19,.14);border-radius:10px;padding:7px 10px;background:#fff;font-size:15px;text-align:right;font-variant-numeric:tabular-nums;outline:none}
.sm-in{text-align:left}
.sm-r input:focus,.sm-in:focus,.sm-r select:focus{border-color:#E3B915;box-shadow:0 0 0 3px rgba(227,185,21,.25)}
.sm-sw{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mut);cursor:pointer}
.sm-sw input{accent-color:#E3B915;width:16px;height:16px}
.sm-tb{border:1px solid rgba(21,22,19,.09);border-radius:14px;background:#fff;overflow:hidden}
.sm-tb table{width:100%;border-collapse:collapse;font-size:14px}
.sm-tb th,.sm-tb td{padding:9px 14px;border-top:1px solid rgba(21,22,19,.07);vertical-align:top}
.sm-tb thead th{border-top:0;font-size:12.5px;color:var(--mut);font-weight:500;background:#FAFAF8;text-align:right}
.sm-tb thead th:first-child{text-align:left}
.sm-tb td.v{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.sm-tb td small{display:block;color:var(--mut);font-size:11.5px;white-space:normal}
.sm-tb tr.tot td{font-weight:700;font-size:16px;border-top:1px solid rgba(21,22,19,.5)}
.sm-tb tr.sec td{font-size:11.5px;color:var(--mut);border-top:0;padding-top:14px;padding-bottom:2px}
.sm-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#E3B915;margin-right:6px;vertical-align:middle}
.sm-ecart{margin-top:14px;padding:14px 16px;border-radius:14px;border:1px solid rgba(227,185,21,.6);background:rgba(227,185,21,.07);font-size:15px}
.sm-ecart b{font-weight:700}
.sm-note{color:var(--mut);font-size:12.5px;margin-top:10px}
.sm-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.sm-top input{flex:1 1 260px;max-width:420px;min-height:42px;border:1px solid rgba(21,22,19,.14);border-radius:12px;padding:9px 14px;background:#fff;font-size:15px;outline:none}
.sm-bq td.c{font-variant-numeric:tabular-nums;color:var(--mut);white-space:nowrap}
.sm-bq tr.lot td{background:#FAFAF8;font-weight:600;font-size:13px}
.sm-bq tr.r{cursor:pointer}.sm-bq tr.r:hover td{background:#F7F7F5}
.sm-old{color:#C2410C;font-size:11.5px;font-weight:600;white-space:nowrap}
.sm-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
@media(max-width:600px){.sm-bq .hm{display:none}.sm-r{grid-template-columns:1fr 112px}}
`;document.head.appendChild(s)}

/* ---------- calcul ---------- */
function calc(){const a=S.a,c=S.c,surf=num(S.surface),n=Math.max(1,num(S.logements));
 const A=a.on?(()=>{const prix=num(a.prix)*(1+num(a.tva)/100),equip=num(a.equip)*n*(1+num(a.tva)/100),racc=num(a.raccord)*n,frais=num(a.frais)*n;
  const tot=prix+equip+racc+frais;return{prix,equip,racc,frais,tot,par:tot/n,m2:surf?(num(a.prix)+num(a.equip)*n)/surf:null}})():null;
 const cons=m2=>{const terr=num(c.terrain)*(1+num(c.droits)/100)+num(c.notaire),travaux=m2*surf,constr=travaux*(1+num(c.tva)/100),
  etu=num(c.etudes)*1.21,hon=travaux*num(c.hon)/100*1.21,tot=terr+constr+etu+hon;return{terr,travaux,constr,etu,hon,tot,par:tot/n,m2}};
 const C=cons(num(c.m2)),C2=num(c.m2max)>num(c.m2)?cons(num(c.m2max)):null;
 return{A,C,C2,n,surf}}

/* ---------- vue comparatif ---------- */
function ratios(){return D.ref.filter(r=>sel(r.fields[F.type])==="Ratio au m²")}
function champ(path,label,o){o=o||{};const v=path.split(".").reduce((x,k)=>x&&x[k],S);
 return `<div class="sm-r"><label for="sm-${path}">${label}${o.aide?`<small>${o.aide}</small>`:""}</label><input id="sm-${path}" data-k="${path}" inputmode="decimal" value="${esc(v)}"></div>`}
function formulaire(){const R=ratios(),a=S.a,c=S.c;
 const opts=`<option value="">Choisir dans la banque…</option>`+R.map(r=>{const f=r.fields,pu=f[F.pu],mx=f[F.max];return`<option value="${r.id}" ${c.ratio===r.id?"selected":""}>${esc(f[F.nom])} · ${eur(pu)}${mx?" – "+eur(mx):""}${f[F.verif]?" · à vérifier":""}</option>`}).join("");
 const dos=`<option value="">—</option>`+D.proj.map(p=>`<option value="${esc(p.code)}" ${S.dossier===p.code?"selected":""}>${esc(p.code)} ${esc(p.nom||"")}</option>`).join("");
 return `<div class="sm-f">
 <div class="sm-g"><h3>Le projet</h3>
  <input class="sm-in" data-k="client" placeholder="Pour (ex. Madame …)" value="${esc(S.client)}" style="margin-bottom:8px">
  <div class="sm-r"><label>Dossier</label><select data-k="dossier" style="text-align:left">${dos}</select></div>
  ${champ("surface","Surface brute totale",{aide:"m², tous logements"})}${champ("logements","Logements")}</div>
 <div class="sm-g"><h3>Acheter clé sur porte <label class="sm-sw"><input type="checkbox" data-k="a.on" ${a.on?"checked":""}> comparer</label></h3>
  ${a.on?champ("a.prix","Prix affiché, HTVA",{aide:"tous logements, terrain compris"})+champ("a.tva","TVA %",{aide:"vente sous TVA : aussi sur le terrain"})+champ("a.equip","Cuisine, luminaires, stores",{aide:"HTVA, par logement"})+champ("a.raccord","Raccordements",{aide:"TVAC, par logement"})+champ("a.frais","Division, actes, frais",{aide:"par logement"}):`<p class="sm-note" style="margin:0">Une seule colonne : l'estimatif de construction.</p>`}</div>
 <div class="sm-g"><h3>Faire construire</h3>
  ${champ("c.terrain","Terrain")}${champ("c.droits","Droits d'enregistrement %",{aide:"12,5 % en location, 3 % habitation propre"})}${champ("c.notaire","Notaire")}
  <div class="sm-r" style="grid-template-columns:1fr"><select data-k="c.ratio" style="text-align:left">${opts}</select></div>
  ${champ("c.m2","Construction, € HTVA/m² brut",{aide:"bas de fourchette"})}${champ("c.m2max","… jusqu'à",{aide:"haut de fourchette (vide = prix unique)"})}${champ("c.etudes","Études (géomètre, sol, stabilité, PEB)",{aide:"HTVA"})}${champ("c.hon","Architecte %",{aide:"des travaux HTVA"})}${champ("c.tva","TVA construction %")}</div>
 </div>`}
function resultat(){const {A,C,C2,n,surf}=calc(),rv=k=>C2?`${eur(C[k])} – ${eur(C2[k])}`:eur(C[k]),a=S.a,c=S.c,r=D.ref.find(x=>x.id===c.ratio);
 const L=(lab,va,vc,sa,sc,dot)=>`<tr><td>${lab}</td>${A?`<td class="v">${dot?'<span class="sm-dot"></span>':""}${va}${sa?`<small>${sa}</small>`:""}</td>`:""}<td class="v">${vc}${sc?`<small>${sc}</small>`:""}</td></tr>`;
 const t=`<div class="sm-tb"><table><thead><tr><th></th>${A?`<th>${esc(a.nom)}</th>`:""}<th>${esc(c.nom)}</th></tr></thead><tbody>
 ${L("Surface",surf+" m² bruts",surf+" m² bruts")}
 ${A?L("Prix affiché, TVAC",eur(A.prix),"—",num(a.tva)+" % aussi sur le terrain"):""}
 ${L("Terrain, droits, notaire",A?"compris":"",eur(C.terr),"",`${eur(num(c.terrain))} + ${num(c.droits)} % + ${eur(num(c.notaire))}`)}
 ${L("Construction toute finie",A?"comprise":"",rv("constr"),"",`${rv("m2")} HTVA/m²${r?" · "+esc(sel(r.fields[F.src])||r.fields[F.nom]):""}`)}
 ${A?L("Cuisine, luminaires, stores",eur(A.equip),"compris","",'',1):""}
 ${A?L("Raccordements",eur(A.racc),"compris","","",1):""}
 ${A?L("Division, actes, frais",eur(A.frais),"chez le notaire","","",1):""}
 ${L("Études",A?"—":"",eur(C.etu))}
 ${L("Architecte",A?"—":"",rv("hon"),"",num(c.hon)+" % des travaux")}
 <tr class="tot"><td>Total TVAC</td>${A?`<td class="v">${eur(A.tot)}</td>`:""}<td class="v">${rv("tot")}</td></tr>
 ${n>1?L("Par logement",A?eur(A.par):"",rv("par")):""}
 ${L("Construction au m², HTVA",A&&A.m2?"≈ "+eur(A.m2):"",rv("m2"))}
 </tbody></table></div>`;
 let e="";if(A){const d=C.tot-A.tot,d2=C2?C2.tot-A.tot:null,ab=x=>eur(Math.abs(x)),ec=d2!=null&&Math.sign(d)===Math.sign(d2)?`${ab(d)} à ${ab(d2)}`:ab(d);
  e=`<div class="sm-ecart">${d>0?`L'achat revient <b>${ec}</b> moins cher`:d<0?`Faire construire revient <b>${ec}</b> moins cher`:"Les deux reviennent au même prix"}${n>1?` pour les ${n} logements`:""}, toutes taxes comprises.</div>`}
 const vieux=r&&r.fields[F.verif]?`<p class="sm-note"><span class="sm-old">À vérifier</span> le ratio choisi date du ${fDate(r.fields[F.date])}.</p>`:"";
 return t+e+vieux+(A?`<p class="sm-note"><span class="sm-dot"></span>absent du prix affiché par le promoteur.</p>`:"")+
 (C2?`<p class="sm-note">Un prix au m² varie facilement de 10 à 15 % d'un projet à l'autre : la fourchette le dit honnêtement.</p>`:"")+`<div class="sm-actions"><button class="btn y" data-pdf>Exporter en PDF</button><button class="btn" data-raz>Repartir de zéro</button></div>
 <p class="sm-note">Une photo de l'instant T : les prix de la banque peuvent bouger, ce comparatif ne bouge pas tant que tu ne changes rien.</p>`}
function vueComp(){return `<div class="sm-wrap"><div>${formulaire()}</div><div data-res>${resultat()}</div></div>`}

/* ---------- vue banque ---------- */
function vueBanque(){const q=fold(V.q),types=["Tous","Ratios","Postes","Métrés"];
 let L=V.type==="Métrés"?D.met:D.ref.filter(r=>V.type==="Tous"||(V.type==="Ratios")===(sel(r.fields[F.type])==="Ratio au m²"));
 if(q)L=L.filter(r=>fold([r.fields[F.nom],r.fields[F.code],sel(r.fields[F.lot]),r.fields[F.src],sel(r.fields[F.conf])].join(" ")).includes(q));
 const groupe=r=>V.type==="Métrés"?(D.dos[(r.fields[F.dossier]||[])[0]]||"Dossier"):sel(r.fields[F.type])==="Ratio au m²"?"Ratios au m² · "+(sel(r.fields[F.conf])||"—"):(sel(r.fields[F.lot])||"Sans lot");
 L=L.slice().sort((a,b)=>groupe(a).localeCompare(groupe(b))||String(a.fields[F.code]||a.fields[F.nom]).localeCompare(String(b.fields[F.code]||b.fields[F.nom])));
 let g=null,h="",sous={};L.forEach(r=>{sous[groupe(r)]=(sous[groupe(r)]||0)+(num(r.fields[F.tot])||0)});
 L.forEach(r=>{const f=r.fields,gg=groupe(r);if(gg!==g){g=gg;h+=`<tr class="lot"><td colspan="3">${esc(g)}</td><td class="v hm">${V.type==="Métrés"?eur(sous[g]):""}</td><td class="hm"></td></tr>`}
  const prix=f[F.max]?`${eur(f[F.pu])} – ${eur(f[F.max])}`:eur(f[F.pu]);
  h+=`<tr class="r" data-id="${r.id}"><td class="c">${esc(f[F.code]||"")}</td><td>${esc(f[F.nom])}${f[F.verif]?' <span class="sm-old">À vérifier</span>':""}<small>${esc(f[F.src]||"")}</small></td>
  <td class="v">${V.type==="Métrés"?(f[F.q]||"")+" "+esc(sel(f[F.u])):esc(sel(f[F.u]))}</td><td class="v">${V.type==="Métrés"?eur(f[F.tot]):prix}</td><td class="c hm">${fDate(f[F.date])}</td></tr>`});
 return `<div class="sm-top"><input data-q placeholder="Chercher un poste, un code, une source…" value="${esc(V.q)}"><span class="sm-note" style="margin:0">${L.length} ligne${L.length>1?"s":""}</span></div>
 <div class="sm-tb sm-bq"><table><thead><tr><th style="text-align:left">Code</th><th style="text-align:left">Intitulé</th><th>Unité</th><th>${V.type==="Métrés"?"Total":"Prix HTVA"}</th><th class="hm">Daté du</th></tr></thead><tbody>${h||`<tr><td colspan="5" class="sm-note">Rien ici pour l'instant.</td></tr>`}</tbody></table></div>
 <p class="sm-note">Sans dossier : prix de référence, daté. Avec dossier : ligne de métré, prix figé à sa date. Plus de 2 ans : à vérifier. Pour ajouter ou changer un prix, demande à Claude (bouton en bas à droite).</p>`}
function fiche(id){const r=D.ref.concat(D.met).find(x=>x.id===id);if(!r)return;const f=r.fields,ratio=sel(f[F.type])==="Ratio au m²";
 const l=(k,v)=>v?`<div class="sm-r" style="grid-template-columns:140px 1fr"><label style="color:var(--mut);font-size:13px">${k}</label><span>${v}</span></div>`:"";
 B.panel(`<div style="display:grid;gap:2px">${l("Code",esc(f[F.code]))}${l("Lot",esc(sel(f[F.lot])))}${l("Configuration",esc(sel(f[F.conf])))}${l("Gamme",esc(sel(f[F.gamme])))}
 ${l("Prix HTVA",(f[F.max]?eur(f[F.pu])+" – "+eur(f[F.max]):eur(f[F.pu]))+" / "+esc(sel(f[F.u])||"u"))}${l("Daté du",fDate(f[F.date])+(f[F.verif]?' <span class="sm-old">À vérifier</span>':""))}
 ${l("Source",esc(f[F.src]))}${l("Surface de réf.",f[F.surf]?f[F.surf]+" m²":"")}${l("Notes",esc(f[F.notes]))}</div>
 ${ratio?`<div class="sm-actions"><button class="btn y" data-use="${r.id}">Utiliser dans le comparatif</button></div>`:""}`,{titre:f[F.nom]});
 const b=document.querySelector(`[data-use="${r.id}"]`);if(b)b.onclick=()=>{S.c.ratio=r.id;S.c.m2=num(f[F.pu]);S.c.m2max=num(f[F.max])||"";garder();B.closePanel();V.vue="comp";draw()}}

/* ---------- PDF ---------- */
function pdf(){const {A,C,n,surf}=calc(),a=S.a,c=S.c,today=new Date().toLocaleDateString("fr-BE",{day:"numeric",month:"long",year:"numeric"});
 const res=document.querySelector("[data-res] table").outerHTML.replace(/<span class="sm-dot"><\/span>/g,'<span class="d"></span>');
 const ecart=(document.querySelector("[data-res] .sm-ecart")||{}).textContent||"";
 const w=window.open("","_blank");if(!w){B.toast("Autorise les fenêtres pour exporter");return}
 w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc((S.dossier?S.dossier+"_":"")+"Comparatif acheter ou construire")}</title>
 <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&family=Bodoni+Moda:ital,opsz,wght@1,6..96,500&display=swap" rel="stylesheet">
 <style>@page{size:A4;margin:16mm 17mm}body{font-family:Poppins,sans-serif;color:#1A1A1A;font-size:10pt;line-height:1.45;margin:0}
 .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:.6pt solid #D9DAD5;padding-bottom:4mm;margin-bottom:9mm}
 .logo{font-weight:600;font-size:17pt;letter-spacing:-.02em}.logo i{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;background:#F5C800;margin-left:1.2mm}
 .top span{font-size:8pt;color:#6B6D66;text-align:right}h1{font-family:'Bodoni Moda',serif;font-style:italic;font-weight:500;font-size:22pt;margin:0 0 1mm}
 .for{color:#6B6D66;margin:0 0 7mm}table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{padding:1.8mm 3mm;border-top:.6pt solid #E6E7E2;vertical-align:top}
 thead th{border-top:0;text-align:right;font-weight:600;border-bottom:.8pt solid #1A1A1A}thead th:first-child{text-align:left}td.v{text-align:right;white-space:nowrap}
 td small{display:block;color:#6B6D66;font-size:7.5pt;white-space:normal}tr.tot td{font-weight:600;font-size:11.5pt;border-top:.8pt solid #1A1A1A}
 .d{display:inline-block;width:1.8mm;height:1.8mm;border-radius:50%;background:#F5C800;margin-right:1.5mm}.e{margin-top:6mm;padding:3.5mm 4mm;border:.6pt solid #F5C800;border-radius:2mm}
 .m{color:#6B6D66;font-size:8pt;margin-top:4mm}.foot{position:fixed;bottom:0;left:0;right:0;text-align:center;font-size:7pt;color:#6B6D66}</style></head><body>
 <div class="top"><div class="logo">BEGA<i></i></div><span>Étude${S.dossier?" · "+esc(S.dossier):""}<br>${today}</span></div>
 <h1>${A?"Acheter ou faire construire":"Estimatif de construction"}</h1><p class="for">${S.client?"Pour "+esc(S.client)+" · ":""}${n} logement${n>1?"s":""}, ${surf} m² bruts au total. Coût complet, toutes taxes comprises.</p>
 ${res}${ecart?`<div class="e">${esc(ecart)}</div>`:""}${A?`<p class="m"><span class="d"></span>Absent du prix affiché par le promoteur : à ajouter pour connaître le vrai coût.</p>`:""}
 <p class="m">Chiffres indicatifs établis le ${today}, de bonne foi ; ils ne constituent pas une offre.</p>
 <div class="foot">Studio BEGA · 43, rue Simon · 6990 Hotton · studiobega.be</div>
 <script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);w.document.close()}

/* ---------- dessin ---------- */
function barre(){return `<div class="qbar tris"><div class="seg" role="group" aria-label="Vue">${[["comp","Comparatif"],["banque","Banque de prix"]].map(([v,l])=>`<button data-vue="${v}" aria-pressed="${V.vue===v}">${l}</button>`).join("")}</div>
 ${V.vue==="banque"?`<div class="seg" role="group" aria-label="Lignes">${["Tous","Ratios","Postes","Métrés"].map(t=>`<button data-ty="${t}" aria-pressed="${V.type===t}">${t}</button>`).join("")}</div>`:""}</div>`}
function draw(){const el=EL;
 el.innerHTML=`<div class="ph"><div><h1>Sur mesure</h1><div class="sub">${V.vue==="comp"?"Acheter ou faire construire, en coût complet":"Les prix de BEGA, datés"}</div></div></div>${V.vue==="comp"?vueComp():vueBanque()}${barre()}`;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{V.vue=b.dataset.vue;draw()});
 el.querySelectorAll("[data-ty]").forEach(b=>b.onclick=()=>{V.type=b.dataset.ty;draw()});
 const q=el.querySelector("[data-q]");if(q)q.oninput=()=>{V.q=q.value;const p=q.selectionStart;draw();const n=EL.querySelector("[data-q]");n.focus();n.setSelectionRange(p,p)};
 el.querySelectorAll("tr.r").forEach(t=>t.onclick=()=>fiche(t.dataset.id));
 el.querySelectorAll("[data-k]").forEach(i=>{const set=()=>{const ks=i.dataset.k.split("."),o=ks.length>1?S[ks[0]]:S,k=ks[ks.length-1];
   o[k]=i.type==="checkbox"?i.checked:i.value;
   if(i.dataset.k==="c.ratio"){const r=D.ref.find(x=>x.id===i.value);if(r){const f=r.fields;S.c.m2=num(f[F.pu]);S.c.m2max=num(f[F.max])||""}}
   garder();if(i.type==="checkbox"||i.tagName==="SELECT"){draw();return}el.querySelector("[data-res]").innerHTML=resultat();lier()};
  i.addEventListener(i.type==="checkbox"||i.tagName==="SELECT"?"change":"input",set)});
 lier()}
function lier(){const el=EL,p=el.querySelector("[data-pdf]"),z=el.querySelector("[data-raz]");if(p)p.onclick=pdf;if(z)z.onclick=()=>{S=JSON.parse(JSON.stringify(DEF));garder();draw()}}

B.page(PID,{charger:async(el)=>{EL=el;css();
 const [R,PR]=await Promise.all([B.lire(TB,{"fields[]":Object.values(F)},{frais:true}),B.lire(TP,{"fields[]":[P.code,P.nom]}).catch(()=>[])]);
 D.proj=PR.map(p=>({id:p.id,code:p.fields[P.code]||"",nom:p.fields[P.nom]||""})).filter(p=>p.code&&!/^OP/i.test(p.code)).sort((a,b)=>b.code.localeCompare(a.code));
 D.dos={};PR.forEach(p=>D.dos[p.id]=(p.fields[P.code]||"")+" "+(p.fields[P.nom]||""));
 D.ref=R.filter(r=>!(r.fields[F.dossier]||[]).length);D.met=R.filter(r=>(r.fields[F.dossier]||[]).length);
 draw()}});
})();
