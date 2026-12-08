/* Soumission — suivi d'un marché public de travaux (ex. 26.60 Plaza), pleine largeur. Une photo de la situation à l'instant T.
   En haut : les jalons du marché (table Jalons de marché) : publication, métré, formulaire, attestation, PSS, forum, visites, dépôt.
   Dessous : une ligne par entreprise (table Soumissionnaires), une colonne par sujet : contact, documents demandés, visite,
   report de visite, report de dépôt, attestation, offre. Tout se lit dans des colonnes ; « Remarque » reste rare.
   La ligne « Maître d'ouvrage · … » n'est pas une entreprise : elle donne l'adresse du bouton Mail.
   Ouverte depuis « Au quotidien » (bouton Soumission du dossier) : BEGA.soumId = id du dossier.
   Exports : Mail (état en texte, prêt dans Mail), PDF BEGA, Excel (CSV). */
(()=>{const B=window.BEGA;
const TS="tblMhMVgXk3M5lbtN",TJ="tblaZhvbEoi59ZELC",TP="tbl8SvCW4xtd7LtuT";
const F={ent:"fldMLLdxABygl8q1b",dos:"flds3YTrMBZo5uxpy",contact:"fldU9bjZq2do3pdqF",email:"fldyQGJzhYR4MmjIa",tel:"fld1OOrp3Nso8aUvH",source:"fldovtUmooZjaY3Dz",premier:"fldj59ElB8ePdOkcu",
 visite:"fldUe5jSu3kwGRYqU",attest:"fld1APYi26eI6XQXv",offre:"fldiwJkHQyqjj91kQ",montant:"fldmK39N4Z5JR00vL",desist:"fldOM1xZCqI1O3HLR",rem:"fldPGdT76EC6NtOrv",journal:"fldkNeyoT3ACJar58",dernier:"fldyYyDefZpPKzFmN",
 docs:"fldecE73nKHr8wGAS",rvis:"fldMjj0W0lUTO2yj8",rdep:"fldfGylvQ86fP5DmU"};
const FJ={nom:"fldyvJMWvF8n1y0Zx",dos:"fldU7uEFVYmt35uRH",qui:"fld9Xy39BSRJylaFo",fait:"fldbg9xzKE1MiN7QG",prevu:"fldd1AIdFlfA7FhoR",detail:"fldTtIyMkB87fIW3Y",ordre:"fld2eOgHhJVsLO2Rr"};
const KC=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",benjamin:"#C9784A",heloise:"#5E7F9A",alerte:"#C2410C",neutre:"#C8CBC2",tva:"#8E6FA6"},B.COUL||{});
const QUI={Commune:KC.tva,BEGA:KC.engage,Entreprises:KC.heloise};
// état d'une case : ok (fait), prog (programmé), att (à faire / attendu), info (demandé, réponse donnée), non (rien)
const ST={ok:["#4D6553","fait"],prog:["#5E7F9A","programmé"],att:["#C2410C","attendu / à faire"],info:["#8E6FA6","demandé, réponse donnée"],non:["#DADBD5","—"]};
const COLS=["Contact","Documents","Visite","Report visite","Report dépôt","Attestation","Offre"];
const esc=B.esc,sel=B.sel;
const str=v=>v==null?"":Array.isArray(v)?v.map(sel).join(", "):typeof v==="object"?sel(v):String(v);
const lignes=t=>String(t||"").split(/\n+/).map(x=>x.trim()).filter(Boolean);
const sd=s=>s?B.fShort(s):"";
let EL=null,D=null,R=[],J=[],MO=null,OUV=new Set();

function rec(r){const f=r.fields;
 return{id:r.id,ent:str(f[F.ent]),contact:str(f[F.contact]),email:str(f[F.email]),tel:str(f[F.tel]),source:str(f[F.source]),premier:str(f[F.premier]).slice(0,10),
  visite:str(f[F.visite]).slice(0,10),attest:f[F.attest]===true,offre:str(f[F.offre]).slice(0,10),montant:typeof f[F.montant]==="number"?f[F.montant]:null,desist:f[F.desist]===true,
  rem:lignes(f[F.rem]).join(" · "),journal:lignes(f[F.journal]),dernier:str(f[F.dernier]).slice(0,10),docs:(f[F.docs]||[]).map(sel),rvis:str(f[F.rvis]),rdep:str(f[F.rdep]),
  mo:/^ma[iî]tre d'ouvrage/i.test(str(f[F.ent]))}}
function jal(r){const f=r.fields;return{nom:str(f[FJ.nom]),qui:str(f[FJ.qui]),fait:str(f[FJ.fait]).slice(0,10),prevu:str(f[FJ.prevu]).slice(0,10),detail:str(f[FJ.detail]),ordre:typeof f[FJ.ordre]==="number"?f[FJ.ordre]:99}}
const jEtat=j=>j.fait?["ok",sd(j.fait)]:j.prevu?["prog",sd(j.prevu)]:["att","attendu"];

async function charger(el){EL=el;css();
 const id=B.soumId||localStorage.getItem("bega_soum")||"";
 el.innerHTML=`<div class="sk" style="height:90px"></div><div class="sk" style="height:300px;margin-top:14px"></div>`;
 const [pr,rs,js]=await Promise.all([id?B.lire(TP,{filterByFormula:`RECORD_ID()='${id}'`},{frais:1}):[],B.lire(TS,{},{frais:1}),B.lire(TJ,{},{frais:1}).catch(()=>[])]);
 const p=pr[0]?pr[0].fields:{};
 D={id,titre:str(p.fldapbOYuG64qhLKU)||str(p.fldhRDQaai7maHOyF)||"Marché",nom:str(p.fldstrWEqDYt1clsy)||str(p.fldhRDQaai7maHOyF),code:str(p.fldMRMwE81dQc1pdc)};
 const mine=(r,k)=>!id||(r.fields[k]||[]).includes(id);
 const all=rs.filter(r=>mine(r,F.dos)).map(rec);MO=all.find(r=>r.mo)||null;R=all.filter(r=>!r.mo);
 J=js.filter(r=>mine(r,FJ.dos)).map(jal).sort((a,b)=>a.ordre-b.ordre);
 render()}

/* ---------- les cases d'une entreprise ---------- */
function cases(r){const T=B.iso(),c=r.journal.length>0;
 if(r.desist)return COLS.map((_,i)=>i?["non",""]:["non","désistée"]);
 const contact=c?["ok",r.premier?sd(r.premier):"oui"]:["non",r.source==="Liste commune"?"via la Commune":"pas encore"];
 let docs=["non",""];
 if(r.docs.length){const L=r.docs.map(d=>[d,J.find(j=>j.nom.toLowerCase()===d.toLowerCase())]);
  const reste=L.filter(([,j])=>!j||!j.fait);
  if(!reste.length)docs=["ok",r.docs.length>1?"tout reçu":r.docs[0]+" reçu"];
  else{const dates=reste.map(([,j])=>j&&j.prevu).filter(Boolean).sort();
   docs=[reste.every(([,j])=>j&&j.prevu)?"prog":"att",reste.map(([d])=>({"Attestation de visite":"attestation","Formulaire d'offre":"formulaire",Forum:"forum","Métré":"métré"})[d]||d).join(", ").replace(/^./,c=>c.toUpperCase())+(dates.length===reste.length?" · "+sd(dates[0]):"")]}}
 const maint=/maintenues/i.test(r.rvis);
 const visite=r.visite?(r.visite>T?["prog",sd(r.visite)]:["ok",sd(r.visite)]):maint?["att","à choisir"]:c?["att","à fixer"]:["non",""];
 const rv=!r.rvis?["non",""]:/maintenues/i.test(r.rvis)?["info","dates maintenues"]:/nouvelle/i.test(r.rvis)?["ok","nouvelle date"]:["att","sans réponse"];
 const rd=!r.rdep?["non",""]:/accord/i.test(r.rdep)?["ok","accordé"]:/refus/i.test(r.rdep)?["info","refusé"]:["att","à la Commune"];
 const attest=r.attest?["ok","signée"]:r.visite&&r.visite<=T?["att","à recevoir"]:["non",""];
 const offre=r.offre?["ok",sd(r.offre)+(r.montant!=null?" · "+B.eur(r.montant):"")]:["non",""];
 return[contact,docs,visite,rv,rd,attest,offre]}
const cell=([k,t])=>`<span class="so-cl so-${k}"><i></i>${t?esc(t):"—"}</span>`;
const chip=w=>w?`<i class="so-q" style="--c:${QUI[w]||"#8C8F86"}">${esc(w)}</i>`:"";
const court=n=>n.replace(/\s*\(.*\)$/,"").replace(/\s+(SA|SRL|SPRL|Construct|Construction|Luc et Fils)$/i,"");
function reports(E){const v=E.filter(r=>r.rvis),d=E.filter(r=>r.rdep);const L=[];
 if(v.length)L.push(["Report de visite",v.map(r=>court(r.ent)).join(", "),v.every(r=>/maintenues/i.test(r.rvis))?"dates maintenues par BEGA pour le moment":"à trancher"]);
 if(d.length)L.push(["Report de dépôt",d.map(r=>court(r.ent)).join(", "),d.every(r=>/Commune/i.test(r.rdep))?"décision de la Commune":d.map(r=>r.rdep.replace(/^Demandé · /,"")).join(", ")]);
 return L}

function render(){if(!EL)return;
 const T=B.iso(),act=R.filter(r=>!r.desist);
 const nb=f=>act.filter(f).length;
 const kp=[[act.length,"entreprises"],[nb(r=>r.visite&&r.visite>T),"visites programmées"],[nb(r=>r.rvis||r.rdep),"reports demandés"],[nb(r=>r.offre),"offres remises"]];
 const ord=[...R].sort((a,b)=>(a.desist-b.desist)||((b.journal.length>0)-(a.journal.length>0))||(!!b.visite-!!a.visite)||a.ent.localeCompare(b.ent));
 let h=`<div class="so-hd"><button class="so-back" data-sa="back" aria-label="Retour au quotidien"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
  <div class="so-t"><h1>Soumission</h1><div class="so-st">${esc(D.titre)} · état au ${esc(B.fDay(T))}</div></div>
  <span class="so-sp"></span>
  <button class="so-ex" data-sa="mail" title="Envoyer l'état au maître d'ouvrage"><svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>Mail</span></button>
  <button class="so-ex" data-sa="pdf"><svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/></svg><span>PDF</span></button>
  <button class="so-ex" data-sa="csv"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M4 14.5h16M10 4v16"/></svg><span>Excel</span></button></div>
 <div class="so-k">${kp.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join("")}</div>`;
 if(J.length)h+=`<h2 class="so-h2">Le marché</h2><div class="so-js">${J.map(j=>{const e=jEtat(j);return `<div class="so-jl jst-${e[0]}"><div class="so-jt">${esc(j.nom)}</div>${cell(e)}<div class="so-jd">${chip(j.qui)}${j.detail?`<span>${esc(j.detail)}</span>`:""}</div></div>`}).join("")}</div>`;
 const rp=reports(R);
 if(rp.length)h+=`<div class="so-rp">${rp.map(([t,q,s])=>`<div><b>${esc(t)}</b><span>${esc(q)}</span><em>${esc(s)}</em></div>`).join("")}</div>`;
 h+=`<h2 class="so-h2">Les entreprises</h2><div class="so-lg">${["ok","prog","att","info"].map(k=>`<span class="so-cl so-${k}"><i></i>${ST[k][1]}</span>`).join("")}</div>
 <div class="so-tb"><div class="so-r so-h"><span>Entreprise</span>${COLS.map(c=>`<span>${c}</span>`).join("")}</div>`+
  ord.map(r=>{const o=OUV.has(r.id),cs=cases(r);
   return `<div class="so-row${r.desist?" off":""}${o?" open":""}"><button class="so-r" data-sa="row" data-id="${r.id}" aria-expanded="${o}">
    <span class="so-e"><b>${esc(r.ent)}</b>${r.contact?`<small>${esc(r.contact)}</small>`:""}${r.rem?`<small class="so-rem">${esc(r.rem)}</small>`:""}</span>
    ${cs.map((x,i)=>`<span data-l="${COLS[i]}">${cell(x)}</span>`).join("")}</button>
    ${o?`<div class="so-x"><div class="so-j">${r.journal.length?r.journal.map(l=>{const m=l.match(/^(\d\d\/\d\d)\s*·\s*(←|→)\s*(?:·\s*)?(.*)$/);return m?`<p><span>${m[1]}</span><i class="${m[2]==="←"?"in":"out"}">${m[2]==="←"?"reçu":"envoyé"}</i>${esc(m[3])}</p>`:`<p>${esc(l)}</p>`}).join(""):`<p class="so-mut">Aucun échange direct avec BEGA.</p>`}</div>
     <div class="so-ct">${r.email?`<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>`:""}${r.tel?`<a href="tel:${esc(r.tel.replace(/\s/g,""))}">${esc(r.tel)}</a>`:""}
      ${r.visite&&r.visite<=T?`<button class="so-tg" data-sa="attest" data-id="${r.id}" aria-pressed="${r.attest}">${r.attest?"Attestation signée ✓":"Attestation de visite signée ?"}</button>`:""}</div></div>`:""}</div>`}).join("")+`</div>`;
 if(!R.length)h+=`<p class="empty">Aucune entreprise pour ce dossier. Dis-moi qui s'est manifesté, je l'ajoute.</p>`;
 h+=`<p class="so-ft">Rempli à partir des mails (benjamin@ et contact@). Une réponse qui change les règles du marché part vers toutes les entreprises.</p>`;
 EL.innerHTML=h}

/* ---------- exports ---------- */
const txt=([k,t])=>!t||k==="non"?"—":k==="ok"?"✓ "+t:k==="prog"?"prévu "+t:t;
function csv(){const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
 const rows=[["Jalon","Qui","État","Détail"]].concat(J.map(j=>{const e=jEtat(j);return[j.nom,j.qui,txt(e),j.detail]}));
 rows.push([],["Entreprise","Contact",...COLS,"Remarque","Dernier échange"]);
 R.forEach(r=>rows.push([r.ent,r.contact,...cases(r).map(txt),r.rem,r.dernier]));
 const blob=new Blob(["﻿"+rows.map(x=>x.map(q).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${D.titre} - Soumissionnaires ${B.iso()}.csv`.replace(/[^\p{L}\p{N} ._-]/gu,"");document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function pdf(){const E=R.filter(r=>!r.desist),rp=reports(R);
 const pc=([k,t])=>`<span class="c ${k}"><i></i>${t&&k!=="non"?esc(t):"—"}</span>`;
 const html=`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(D.titre)} - Suivi des soumissionnaires</title><style>
 @page{size:A4 landscape;margin:13mm}body{font:9pt/1.4 Poppins,-apple-system,Helvetica,Arial,sans-serif;color:#151613;margin:0}
 .lg{font-weight:700;font-size:16pt;letter-spacing:.02em}.lg i{display:inline-block;width:7pt;height:7pt;border-radius:50%;background:#E3B915;margin-left:2pt}
 h1{font-size:15pt;margin:12pt 0 2pt;font-weight:600}.st{color:#6B6E66;margin-bottom:10pt}h2{font-size:10pt;margin:12pt 0 5pt}
 table{width:100%;border-collapse:collapse}th{text-align:left;font-weight:600;font-size:8pt;color:#6B6E66;border-bottom:.6pt solid #BDBFB8;padding:4pt 5pt}
 td{vertical-align:top;border-bottom:.4pt solid #DEDFDA;padding:5pt}td small{display:block;color:#6B6E66}
 .c{white-space:nowrap}.c i{display:inline-block;width:6pt;height:6pt;border-radius:50%;margin-right:4pt;vertical-align:1pt}
 .ok i{background:#4D6553}.prog i{background:#5E7F9A}.att i{background:#C2410C}.att{color:#C2410C}.info i{background:#8E6FA6}.non i{background:#DADBD5}.non{color:#9A9C95}
 .leg{color:#6B6E66;font-size:8pt;margin:0 0 5pt}.leg .c{margin-right:12pt}
 .rp{margin:8pt 0 0;color:#151613}.rp div{margin:2pt 0}.rp em{font-style:normal;color:#6B6E66}
 .ft{margin-top:12pt;color:#6B6E66;font-size:8pt;border-top:.4pt solid #DEDFDA;padding-top:6pt}</style></head><body>
 <div class="lg">BEGA<i></i></div><h1>Suivi des soumissionnaires</h1><div class="st">${esc(D.nom||D.titre)}${D.code?" · dossier "+esc(D.code):""} · état au ${esc(B.fDay(B.iso()))}</div>
 ${J.length?`<h2>Le marché</h2><table><thead><tr>${J.map(j=>`<th>${esc(j.nom)}</th>`).join("")}</tr></thead><tbody><tr>${J.map(j=>`<td>${pc(jEtat(j))}<small>${esc(j.qui)}${j.detail?" · "+esc(j.detail):""}</small></td>`).join("")}</tr></tbody></table>`:""}
 ${rp.length?`<div class="rp">${rp.map(([t,q,s])=>`<div><b>${esc(t)}</b> · ${esc(q)} <em>· ${esc(s)}</em></div>`).join("")}</div>`:""}
 <h2>Les entreprises</h2><div class="leg">${["ok","prog","att","info"].map(k=>`<span class="c ${k}"><i></i>${ST[k][1]}</span>`).join("")}</div>
 <table><thead><tr><th>Entreprise</th>${COLS.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>
 ${E.map(r=>`<tr><td><b>${esc(r.ent)}</b>${r.contact?`<small>${esc(r.contact)}</small>`:""}</td>${cases(r).map(x=>`<td>${pc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
 <div class="ft">Studio BEGA · 43, rue Simon · 6990 Hotton · 0474 63 43 09 · studiobega.be</div>
 <script>onload=()=>setTimeout(()=>print(),250)<\/script></body></html>`;
 const w=window.open("","_blank");if(!w){B.toast("Autorise les fenêtres pour exporter le PDF.");return}w.document.open();w.document.write(html);w.document.close()}
// mail au maître d'ouvrage : l'état en texte, prêt dans Mail (adresse = ligne « Maître d'ouvrage · … » › Email)
function mail(){const E=R.filter(r=>!r.desist),to=MO&&MO.email||"",rp=reports(R);
 const L=["Bonjour,","",`Voici où en est le marché ${D.nom||D.titre} au ${B.fDay(B.iso())}.`,"","Le marché"];
 J.forEach(j=>L.push("  "+j.nom+" : "+txt(jEtat(j))+(j.detail?" ("+j.detail+")":"")));
 if(rp.length){L.push("");rp.forEach(([t,q,s])=>L.push(t+" : "+q+", "+s))}
 L.push("","Les entreprises");
 E.forEach(r=>{const cs=cases(r);L.push("  "+r.ent+" : "+COLS.map((c,i)=>[c,cs[i]]).filter(([,x])=>x[0]!=="non").map(([c,x])=>c.toLowerCase()+" "+txt(x)).join(", ")||"  "+r.ent+" : pas de contact direct")});
 L.push("","Cordialement,","","Benjamin Gaspard","Architecte des lieux","Studio BEGA - 43, rue Simon – 6990 Hotton","0474 63 43 09","studiobega.be");
 location.href=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent((D.nom||D.titre)+" : état des soumissions au "+B.fShort(B.iso()))}&body=${encodeURIComponent(L.join("\n"))}`}

function wire(el){el.onclick=async e=>{const b=e.target.closest("[data-sa]");if(!b)return;const a=b.dataset.sa;
 if(a==="back")B.go("daily");
 else if(a==="row"){const id=b.dataset.id;OUV.has(id)?OUV.delete(id):OUV.add(id);render()}
 else if(a==="csv")csv();
 else if(a==="pdf")pdf();
 else if(a==="mail")mail();
 else if(a==="attest"){const r=R.find(x=>x.id===b.dataset.id);if(!r)return;const v=!r.attest;r.attest=v;render();
  try{await B.ecrire(TS,r.id,{[F.attest]:v},{label:(v?"Attestation signée : ":"Attestation retirée : ")+r.ent,prev:{[F.attest]:!v}})}catch(_){r.attest=!v;render();B.toast("Pas enregistré. Vérifie la connexion puis réessaie.")}}}}

function css(){if(document.getElementById("css-soum"))return;const s=document.createElement("style");s.id="css-soum";s.textContent=`
#p-soumission{max-width:none}
#p-soumission .so-hd{display:flex;align-items:center;gap:12px;margin:4px 0 18px}
#p-soumission .so-back{width:36px;height:36px;border-radius:50%;border:.5px solid rgba(60,60,67,.2);background:#fff;display:grid;place-items:center;flex:none}
#p-soumission .so-back svg,#p-soumission .so-ex svg{width:18px;height:18px;fill:none;stroke:var(--ink,#151613);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
#p-soumission h1{font-size:26px;font-weight:600;margin:0;letter-spacing:-.01em}
#p-soumission .so-st{color:var(--mut,#6B6E66);font-size:13.5px;margin-top:2px}
#p-soumission .so-sp{flex:1}
#p-soumission .so-ex{display:flex;align-items:center;gap:6px;padding:8px 13px;border:.5px solid rgba(60,60,67,.2);border-radius:10px;background:#fff;font-size:13.5px;font-weight:600}
#p-soumission .so-ex:hover,#p-soumission .so-back:hover{background:#FAFAF7}
#p-soumission .so-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:16px}
#p-soumission .so-k div{border:.5px solid rgba(60,60,67,.18);border-radius:14px;padding:12px 14px;background:#fff}
#p-soumission .so-k b{display:block;font-size:26px;font-weight:600;line-height:1.1}
#p-soumission .so-k span{color:var(--mut,#6B6E66);font-size:12.5px}
#p-soumission .so-f{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:22px}
#p-soumission .so-fs{display:grid;grid-template-columns:auto 1fr;align-items:baseline;column-gap:8px}
#p-soumission .so-fb{grid-column:1/-1;height:6px;border-radius:3px;background:#F0F0EC;overflow:hidden;margin-bottom:6px}
#p-soumission .so-fb i{display:block;height:100%;border-radius:3px;transition:width .4s}
#p-soumission .so-fs b{font-size:15px;font-weight:600}#p-soumission .so-fs span{font-size:12.5px;color:var(--mut,#6B6E66)}
#p-soumission .so-c{border:.5px solid rgba(60,60,67,.18);border-left:3px solid var(--y,#E3B915);border-radius:12px;padding:12px 16px;margin-bottom:18px;background:#fff}
#p-soumission .so-c h2{font-size:13px;font-weight:600;margin:0 0 6px;text-transform:none}
#p-soumission .so-a{list-style:none;margin:0;padding:0;display:grid;gap:4px}
#p-soumission .so-a li{display:flex;gap:7px;align-items:baseline;font-size:13.5px;line-height:1.35;text-align:left}
#p-soumission .so-q{font-style:normal;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:20px;color:var(--c);border:.5px solid var(--c);flex:none;white-space:nowrap}
#p-soumission .so-tb{border:.5px solid rgba(60,60,67,.18);border-radius:14px;background:#fff;overflow:hidden}
#p-soumission .so-r{display:grid;grid-template-columns:minmax(170px,1.4fr) repeat(7,minmax(88px,1fr));gap:14px;align-items:start;width:100%;padding:12px 16px;background:none;border:0;text-align:left;font:inherit;color:inherit}
#p-soumission .so-h{font-size:11.5px;color:var(--mut,#6B6E66);font-weight:600;border-bottom:.5px solid rgba(60,60,67,.14);padding-top:9px;padding-bottom:9px}
#p-soumission .so-row{border-bottom:.5px solid rgba(60,60,67,.1)}#p-soumission .so-row:last-child{border-bottom:0}
#p-soumission .so-row>.so-r{cursor:pointer}#p-soumission .so-row>.so-r:hover{background:#FAFAF7}
#p-soumission .so-row.open>.so-r{background:#FAFAF7}
#p-soumission .so-row.off{opacity:.5}
#p-soumission .so-e b{display:block;font-size:14.5px;font-weight:600}#p-soumission .so-e small{color:var(--mut,#6B6E66);font-size:12px}
#p-soumission .so-et{font-style:normal;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;white-space:nowrap}
#p-soumission .so-et::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c)}
#p-soumission .so-d{font-size:13px}#p-soumission em{font-style:normal;color:var(--mut,#9A9C95)}
#p-soumission .so-ok{font-size:12.5px}
#p-soumission .so-sig{font-style:normal;font-size:11px;color:#4D6553;font-weight:600;white-space:nowrap}
#p-soumission .so-x{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:20px;padding:4px 16px 16px;background:#FAFAF7}
#p-soumission .so-j p{margin:0 0 5px;font-size:13px;line-height:1.4;display:flex;gap:8px;align-items:baseline}
#p-soumission .so-j p>span{color:var(--mut,#6B6E66);font-variant-numeric:tabular-nums;flex:none;width:38px}
#p-soumission .so-j i{font-style:normal;font-size:10.5px;font-weight:600;padding:1px 6px;border-radius:20px;flex:none;border:.5px solid}
#p-soumission .so-j i.in{color:#5E7F9A;border-color:#5E7F9A}#p-soumission .so-j i.out{color:#4D6553;border-color:#4D6553}
#p-soumission .so-ct{display:flex;flex-direction:column;gap:6px;font-size:13px}
#p-soumission .so-ct a{color:var(--ink,#151613);text-decoration:underline;text-decoration-color:rgba(60,60,67,.3);word-break:break-all}
#p-soumission .so-tg{align-self:flex-start;padding:7px 11px;border-radius:9px;border:.5px solid rgba(60,60,67,.25);background:#fff;font-size:12.5px;font-weight:600}
#p-soumission .so-tg[aria-pressed=true]{border-color:#4D6553;color:#4D6553}
#p-soumission .so-mut{color:var(--mut,#6B6E66)}
#p-soumission .so-cl{display:inline-flex;align-items:baseline;gap:6px;font-size:13px;line-height:1.35}
#p-soumission .so-cl>i{width:9px;height:9px;border-radius:50%;flex:none;transform:translateY(1px)}
#p-soumission .so-ok>i{background:#4D6553}#p-soumission .so-prog>i{background:#5E7F9A}#p-soumission .so-att>i{background:#C2410C}#p-soumission .so-att{color:#C2410C;font-weight:500}
#p-soumission .so-non>i{background:#DADBD5}#p-soumission .so-non{color:#9A9C95}
#p-soumission .so-lg{display:flex;gap:16px;margin:0 2px 8px;color:var(--mut,#6B6E66)}#p-soumission .so-lg .so-cl{font-size:12px;color:var(--mut,#6B6E66);font-weight:400}
#p-soumission .so-aw{display:flex;gap:7px;align-items:baseline;font-size:13px;line-height:1.35;margin-bottom:3px;text-align:left}
#p-soumission .so-okt{font-size:12.5px}
#p-soumission .so-c .so-aw{font-size:13.5px}
#p-soumission .so-info>i{background:#8E6FA6}
#p-soumission .so-h2{font-size:13px;font-weight:600;margin:4px 2px 8px;color:var(--ink,#151613)}
#p-soumission .so-js{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:12px}
#p-soumission .so-jl{border:.5px solid rgba(60,60,67,.18);border-radius:12px;background:#fff;padding:10px 12px;display:flex;flex-direction:column;gap:5px}
#p-soumission .so-jt{font-size:13px;font-weight:600}
#p-soumission .jst-att .so-jt{color:#C2410C}
#p-soumission .so-jd{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11.5px;color:var(--mut,#6B6E66)}
#p-soumission .so-rp{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0 2px 18px;font-size:13px}
#p-soumission .so-rp div{display:flex;gap:6px;align-items:baseline}#p-soumission .so-rp em{font-style:normal;color:var(--mut,#6B6E66)}
#p-soumission .so-rp b{font-weight:600}
#p-soumission .so-rem{color:#8E6FA6!important}
#p-soumission .so-ft{color:var(--mut,#6B6E66);font-size:12px;margin:14px 2px 0}
@media (max-width:820px){
 #p-soumission .so-hd{flex-wrap:wrap}#p-soumission .so-t{flex:1;min-width:0}#p-soumission .so-sp{display:none}
 #p-soumission .so-ex span{display:none}
 #p-soumission .so-fs{grid-template-columns:1fr;row-gap:1px}#p-soumission .so-fs span{font-size:11px;line-height:1.2}
 #p-soumission .so-k{grid-template-columns:repeat(2,minmax(0,1fr))}
 #p-soumission .so-f{gap:6px}
 #p-soumission .so-h{display:none}
 #p-soumission .so-r{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 8px}
 #p-soumission .so-js{grid-template-columns:repeat(2,minmax(0,1fr))}
 #p-soumission .so-row>.so-r>.so-e{grid-column:1/-1}
 #p-soumission .so-row>.so-r>[data-l]{display:flex;flex-direction:column;gap:2px;min-width:0}
 #p-soumission .so-row>.so-r>[data-l]::before{content:attr(data-l);font-size:10.5px;color:var(--mut,#6B6E66)}
 #p-soumission .so-cl{font-size:12px;white-space:normal}
 #p-soumission .so-x{grid-template-columns:1fr}
 #p-soumission .so-ex{padding:8px 10px}
 #p-soumission h1{font-size:22px}}
`;document.head.appendChild(s)}

B.page("soumission",{charger:async(el)=>{wire(el);await charger(el)}});
})();
