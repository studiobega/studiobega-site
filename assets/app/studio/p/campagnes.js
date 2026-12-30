/* BEGA · Communication › Mailing (30 déc. 2026, demandé par Benjamin) — les campagnes de mails dans l'ordre du calendrier, et l'aperçu du mail tel qu'il arrive.
   Données : table Mailing d'Airtable. Une campagne = une fiche sans destinataire unique (Communes, Campagne) ; la presse = toutes ses fiches du même jour et du même objet.
   Dans les Notes d'une fiche, trois lignes lues ici : « Campagne : oui » (montrée même classée), « Destinataires : … », « État : … ».
   Lecture seule : rien ne part d'ici. Dépôt public : aucun nom ni adresse dans ce fichier. */
(()=>{const B=window.BEGA,esc=B.esc,sel=B.sel;
const TB="tbl6uPh1Xi9D6fFSA",F={n:"fldsRrBQR5NK92xOX",type:"fldfLPjafIQOkO1Q0",st:"fldCitVqT92WWqy9D",mail:"fldzvfaoYZ0xTdWZX",ob:"fldezhpL23xb2tqGH",tx:"fldqYJS21llsX9K4F",d:"fldMMl8Qkj2h0olW3",no:"fld5Qj8jEsOSqpdiv"};
const PHOTO="/parutions/entreprendre-aujourdhui-236_photo.jpg",PAGE="https://studiobega.be/parutions/entreprendre-aujourdhui-236.pdf";
const MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const S={i:0,v:0,civ:0,ecran:"tel"};
const ligne=(r,k)=>((String(r.fields[F.no]||"").match(new RegExp("^"+k+"\\s*:\\s*(.+)$","im"))||[])[1]||"").trim();
const jour=d=>{const [a,m,j]=d.split("-");return `${+j===1?"1er":+j} ${MO[m-1]}`};
function css(){if(document.getElementById("css-campagnes"))return;const s=document.createElement("style");s.id="css-campagnes";s.textContent=`
.cg{display:grid;grid-template-columns:300px minmax(0,1fr);gap:28px;max-width:1180px;align-items:start}
.cg-l{display:grid;gap:10px}
.cg-c{display:block;width:100%;text-align:left;background:#fff;border:1px solid var(--line);border-radius:14px;padding:13px 15px;font:inherit;color:var(--ink);cursor:pointer}
.cg-c[aria-pressed=true]{border-color:var(--ink)}
.cg-c time{display:block;font-size:12.5px;color:var(--mut)}.cg-c b{display:block;font-weight:600;margin:3px 0 8px;line-height:1.3}
.cg-c span{font-size:12.5px;color:var(--mut)}.cg-c .pill{margin-right:8px}
.cg-b{display:flex;flex-wrap:wrap;gap:8px 14px;margin:0 0 16px}
.cg-s{display:inline-flex;background:var(--fill2);border-radius:10px;padding:3px}
.cg-s button{border:0;background:none;font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;color:var(--mut);cursor:pointer}
.cg-s button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.cg-m{background:#fff;border:1px solid var(--line);border-radius:14px;max-width:760px;overflow:hidden;color:#1d1d1f}
.cg-m.tel{max-width:390px;border-radius:38px;border:8px solid #e4e4e6;height:min(760px,78vh);overflow-y:auto}
.cg-h{padding:18px 20px 14px;border-bottom:1px solid var(--line)}.cg-h h2{font-size:19px;line-height:1.3;margin:0 0 12px;font-weight:600}
.cg-q{display:flex;gap:10px;align-items:center;font-size:13px;color:var(--mut)}.cg-q i{flex:none;width:34px;height:34px;border-radius:50%;background:var(--fill);display:grid;place-items:center;font-style:normal;font-weight:600;color:var(--ink)}.cg-q b{display:block;color:var(--ink);font-size:14px}
.cg-t{padding:18px 20px 26px;font:15px/1.5 -apple-system,Helvetica,Arial,sans-serif;overflow-wrap:anywhere}.cg-t p{margin:0 0 15px}.cg-t a{color:#1a5fb4}.cg-t img{display:block;width:100%;max-width:480px;height:auto}
.cg-v{border:1px dashed var(--faint);border-radius:10px;padding:26px 14px;text-align:center;color:var(--mut);font-size:13.5px}
.cg-pj{display:inline-block;border:1px solid var(--line);border-radius:10px;padding:9px 13px;font-size:13px}
@media(max-width:900px){.cg{grid-template-columns:minmax(0,1fr);gap:18px}.cg-l{display:flex;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 4px}.cg-c{flex:0 0 235px}.cg-m.tel{margin:0 auto;height:auto;max-height:none;width:100%}}`;document.head.appendChild(s)}
// les campagnes : une fiche modèle = une campagne ; la presse se regroupe par jour et par objet, une variante par texte différent
function campagnes(R){const L=[],P={};
 R.forEach(r=>{const f=r.fields,t=sel(f[F.type]),tx=f[F.tx];if(!tx)return;
  if((t==="Presse"||t==="Prise de parole")&&f[F.mail]&&f[F.d]){const k=f[F.d]+"|"+(f[F.ob]||"");(P[k]=P[k]||[]).push(r);return}
  if((t==="Communes"||t==="Campagne")&&!f[F.mail]&&(sel(f[F.st])!=="Classé"||/^oui/i.test(ligne(r,"Campagne"))))
   L.push({n:f[F.n],d:f[F.d]||"",ob:f[F.ob]||"",q:ligne(r,"Destinataires"),e:ligne(r,"État"),st:sel(f[F.st]),v:[{n:"",tx}]})});
 Object.values(P).forEach(G=>{if(G.length<2)return;const V={};G.forEach(r=>{const tx=r.fields[F.tx],c=tx.split("\n").slice(1).join("\n").trim();(V[c]=V[c]||[]).push(r)});
  const v=Object.values(V).sort((a,b)=>b.length-a.length).map((g,i)=>({n:g.length===1?g[0].fields[F.n]:i?"Podcasts et émissions":"Journaux et magazines",tx:g[0].fields[F.tx],k:g.length}));
  L.push({n:"Presse et podcasts",presse:1,d:G[0].fields[F.d],ob:G[0].fields[F.ob]||"",q:String(G.length),e:G.map(r=>ligne(r,"État")).find(Boolean)||"",st:"",v})});
 return L.sort((a,b)=>(a.d||"9").localeCompare(b.d||"9")||(b.presse||0)-(a.presse||0)||b.n.localeCompare(a.n))}
function etat(c){if(c.st==="Envoyé"||c.st==="Réponse")return{t:"Envoyé",c:""};const p=/^programm/i.test(c.e);if(p&&c.d&&c.d<B.iso())return{t:"Date passée, à contrôler",c:"r"};
 return c.e?{t:p?"Programmé":c.e,c:p?"g":"y"}:{t:"Texte à valider",c:"y"}}
// le texte de la fiche → le mail comme il s'affiche chez le destinataire
function corps(c){let s=c.v[S.v].tx,signe=/studiobega\.be\s*$/m.test(s.split("Benjamin Gaspard").pop()||"");
 s=s.replace(/^\[([^\/\]]+)\/([^\]]+)\]/,(_,a,b)=>(S.civ?b:a).trim());
 const lig=l=>{if(/^\[Photo du magazine/i.test(l))return`<a href="${PAGE}" target="_blank" rel="noopener"><img src="${PHOTO}" alt="La page d'Entreprendre Aujourd'hui"></a>`;
  if(/^\[.*IMAGE/i.test(l))return`<span class="cg-v" style="display:block">${esc(l.replace(/^\[\W*/u,"").replace(/\]$/,""))}</span>`;
  if(/^\[signature/i.test(l)){return""}
  const m=l.match(/^(Voir le film|Agrandir l'article)\s*:\s*(https:\/\/\S+)$/);if(m)return`<a href="${esc(m[2])}" target="_blank" rel="noopener">${m[1][0]==="V"?"<b>"+m[1]+"</b>":m[1]}</a>`;return esc(l)};
 let h=s.split(/\n{2,}/).map(p=>`<p>${p.split("\n").map(lig).join("<br>")}</p>`).join("");
 if(!signe)h=h.replace(/<\/p>$/,`<br><b>BEGA</b><span style="color:#F5C800">●</span><br>Studio BEGA - 43, rue Simon – 6990 Hotton<br>0474 63 43 09<br><b>studiobega.be</b></p>`);
 if(c.presse)h+=`<p><img src="${PHOTO}" alt="La page d'Entreprendre Aujourd'hui" style="max-width:340px"></p><span class="cg-pj">Studio BEGA_Dossier de presse.pdf</span>`;
 return h}
const seg=(k,L,on)=>`<div class="cg-s" role="group">${L.map((x,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${i===on}">${esc(x)}</button>`).join("")}</div>`;
function dessiner(){const c=S.L[S.i],el=S.el;if(!c){el.innerHTML=`<div class="ph"><h1>Mailing</h1></div><div class="empty">Aucune campagne pour le moment.</div>`;return}
 const gl=el.querySelector(".cg-l"),x=gl?gl.scrollLeft:0,civ=/^\[[^\/\]]+\/[^\]]+\]/.test(c.v[S.v].tx);
 el.innerHTML=`<div class="ph"><h1>Mailing</h1></div><div class="cg"><div class="cg-l">${S.L.map((c,i)=>{const e=etat(c);return`<button class="cg-c" data-c="${i}" aria-pressed="${i===S.i}"><time>${c.d?jour(c.d):"Sans date"}</time><b>${esc(c.n)}</b><span class="pill ${e.c}">${esc(e.t)}</span>${c.q?`<span>${esc(c.q)} mails</span>`:""}</button>`}).join("")}</div>
 <div><div class="cg-b">${innerWidth<760?"":seg("ecran",["Téléphone","Ordinateur"],S.ecran==="tel"?0:1)}${civ?seg("civ",["Madame","Monsieur"],S.civ):""}${c.v.length>1?seg("v",c.v.map(v=>v.n),S.v):""}</div>
 <article class="cg-m ${S.ecran}"><div class="cg-h"><h2>${esc(c.ob||"Sans objet")}</h2><div class="cg-q"><i>B</i><span><b>Benjamin @ Studio BEGA</b>benjamin@studiobega.be</span></div></div><div class="cg-t">${corps(c)}</div></article></div></div>`;
 el.querySelector(".cg-l").scrollLeft=x;
 el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{S.i=+b.dataset.c;S.v=0;dessiner()});
 el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(b.dataset.k==="ecran")S.ecran=i?"ordi":"tel";else S[b.dataset.k]=i;dessiner()})}
B.page("campagnes",{charger:async el=>{css();S.el=el;S.L=campagnes(await B.lire(TB,{}));if(S.i>=S.L.length)S.i=0;S.v=0;dessiner()}});
})();
