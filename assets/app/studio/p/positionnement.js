/* BEGA · Communication › Positionnement (31 déc. 2026, demandé par Benjamin) — où se situe BEGA parmi les bureaux émergents : province, Wallonie, Belgique.
   Données : table Positionnement d'Airtable, revue chaque trimestre par Claude. La note est calculée ici, jamais écrite dans la base.
   Dépôt public : aucun nom de bureau ni avis dans ce fichier. */
(()=>{const B=window.BEGA,esc=B.esc,sel=B.sel;
const TB="tblb9BwWYdnHZU212",F={n:"fldgecHBHcXRrTHaF",l:"fldYWo4P9FsHGSz7s",z:"fldilAhDbkuqcgQac",a:"fldW2JUSyuAGFNbSh",st:"fldPC9VjTGJSCOgos",pq:"fldgKz9byea7CTJkq",mq:"fldtBwYl1OiJqa2fN",so:"fldX9POzNW3cUejel",d:"fldMhBk0D9dxf5alY",h:"fldywVtXHWSxpENbE",moi:"fldSNRHbij6ct8Oid"};
// les cinq critères, de 0 à 4 ; p = points par cran (total 100) ; ce qui a été bâti et reconnu pèse le plus
const CR=[{f:"fldvwU0cHP4fJNJhh",n:"Construit",p:7.5,c:"#4D6553"},{f:"fldsbuTg0tMSMntdj",n:"Reconnaissance",p:6.25,c:"#8FA27F"},{f:"fldYpUuKEXg1SQI5J",n:"Commande publique",p:5,c:"#5E7F9A"},{f:"fld0PWuuUIeaipVS9",n:"Discours",p:3.75,c:"#9FB0B4"},{f:"fldx1hJtYGBQngQmJ",n:"Visibilité",p:2.5,c:"#D8D2C2"}];
const ZO=[["Province de Luxembourg","Province"],["Wallonie","Wallonie"],["Belgique","Belgique"]],RG={"Province de Luxembourg":0,"Wallonie":1,"Belgique":2};
const S={z:0,o:null,R:[]};
const v=(r,c)=>+r.fields[c.f]||0,note=r=>CR.reduce((s,c)=>s+v(r,c)*c.p,0),ord=n=>n===1?"1<sup>er</sup>":n+"<sup>e</sup>",moi=r=>!!r.fields[F.moi];
// une zone contient les plus petites : la province compte en Wallonie, la Wallonie en Belgique ; à note égale, même rang
const liste=z=>{const L=S.R.filter(r=>sel(r.fields[F.st])==="Noté"&&RG[sel(r.fields[F.z])]<=z).sort((a,b)=>note(b)-note(a)||String(a.fields[F.n]).localeCompare(b.fields[F.n],"fr"));L.forEach(r=>{r.rg=1+L.filter(x=>note(x)>note(r)).length});return L.map(r=>({r,rg:r.rg}))};
function css(){if(document.getElementById("css-positionnement"))return;const s=document.createElement("style");s.id="css-positionnement";s.textContent=`
#p-positionnement .po{max-width:920px}
.po-z{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 30px}
.po-z button{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;text-align:left;font:inherit;color:var(--ink);cursor:pointer}
.po-z button[aria-pressed=true]{border-color:var(--ink)}
.po-z b{display:block;font-size:32px;font-weight:700;letter-spacing:-.02em;line-height:1.15;margin:3px 0 1px}.po-z sup{font-size:.48em;font-weight:600;vertical-align:.7em;line-height:0}.po-z span,.po-z small{display:block;font-size:13.5px;color:var(--mut)}
.po h2{font-size:19px;font-weight:700;margin:34px 0 10px}
.po-l{border-top:.5px solid var(--sep)}
.po-r{display:grid;grid-template-columns:30px 210px minmax(0,1fr) 40px;gap:14px;align-items:center;width:100%;min-height:56px;padding:9px 6px;border:0;border-bottom:.5px solid var(--sep);background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}
.po-r i.n{font-style:normal;font-size:16px;font-variant-numeric:tabular-nums;color:var(--mut)}.po-r b{display:block;font-size:15.5px;font-weight:600;line-height:1.25}.po-r small{font-size:12.5px;color:var(--mut)}
.po-r u{display:flex;height:12px;border-radius:4px;overflow:hidden;background:var(--fill2);text-decoration:none}.po-r u i{display:block;height:100%}.po-r em{font-style:normal;font-size:17px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
.po-r.moi b::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#FFD400;margin-left:7px}
.po-d{padding:4px 6px 20px 50px;border-bottom:.5px solid var(--sep)}.po-d p{margin:8px 0;font-size:15px;line-height:1.5}.po-d .g{color:var(--mut);font-size:13.5px}.po-d a{color:var(--ink);font-size:13.5px;margin-right:14px}
.po-c{display:grid;grid-template-columns:150px 92px;gap:6px 12px;font-size:13.5px;margin:10px 0}.po-c span:nth-child(even){display:flex;gap:4px;align-items:center}.po-c i{width:18px;height:7px;border-radius:2px;background:var(--fill)}
.po-k{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:var(--mut);margin:12px 0 0}.po-k i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.po-m{border-top:.5px solid var(--sep);padding:12px 0}.po-m b{display:block;font-size:15.5px;font-weight:600}.po-m span{display:block;color:var(--mut);font-size:14.5px;line-height:1.5;margin-top:2px}
.po-n{color:var(--mut);font-size:13.5px;line-height:1.5;margin:10px 0 0}.po-x{font-size:15.5px;line-height:1.5;margin:0 0 14px}
@media(max-width:700px){.po-z{gap:8px}.po-z button{padding:11px 11px}.po-z b{font-size:26px}.po-z span,.po-z small{font-size:12px}.po-r{grid-template-columns:22px minmax(0,1fr) 34px;gap:4px 10px}.po-r u{grid-column:2/-1;grid-row:2;height:9px}.po-r em{grid-column:3;grid-row:1}.po-d{padding-left:38px}}`;document.head.appendChild(s)}
// pourquoi ce rang : l'écart avec le bureau juste devant (ou juste derrière si BEGA est en tête), critère par critère
function pourquoi(L){const i=L.findIndex(x=>moi(x.r));if(i<0)return"";const m=L[i].r,k=i?i-1:1,o=L[k]&&L[k].r;if(!o)return"";
 const e=CR.map(c=>({n:c.n.toLowerCase(),d:(v(m,c)-v(o,c))*c.p})),plus=e.filter(x=>x.d>0).sort((a,b)=>b.d-a.d).map(x=>x.n),moins=e.filter(x=>x.d<0).sort((a,b)=>a.d-b.d).map(x=>x.n),et=T=>T.length<2?T.join(""):T.slice(0,-1).join(", ")+" et "+T[T.length-1],n=Math.round(Math.abs(note(m)-note(o))*10)/10,pt=String(n).replace(".",",")+(n<2?" point":" points");
 return `<p class="po-x">${i?`Juste devant : <b>${esc(o.fields[F.n])}</b>, avec ${pt} de plus.`:`Juste derrière : <b>${esc(o.fields[F.n])}</b>, à ${pt}.`}${plus.length?` BEGA gagne sur : ${esc(et(plus))}.`:""}${moins.length?` BEGA perd sur : ${esc(et(moins))}.`:""}</p>`}
function detail(r){const f=r.fields,U=String(f[F.so]||"").split("\n").filter(x=>/^https?:/.test(x));
 return `<div class="po-d"><p>${esc(f[F.pq]||"")}</p><div class="po-c">${CR.map(c=>`<span>${c.n}</span><span role="img" aria-label="${v(r,c)} sur 4">${[1,2,3,4].map(n=>`<i${n<=v(r,c)?` style="background:${c.c}"`:""}></i>`).join("")}</span>`).join("")}</div>${!moi(r)&&f[F.mq]?`<p class="g">${esc(f[F.mq])}</p>`:""}${U.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/,"").split("/")[0])}</a>`).join("")}</div>`}
function dessiner(){const el=S.el,Z=[0,1,2].map(liste),L=Z[S.z],m=S.R.find(moi),af=S.R.filter(r=>sel(r.fields[F.st])==="À noter"&&RG[sel(r.fields[F.z])]<=S.z);
 if(!m||!L.length){el.innerHTML=`<div class="ph"><h1>Positionnement</h1></div><div class="empty">Pas encore de classement.</div>`;return}
 el.innerHTML=`<div class="ph"><h1>Positionnement</h1></div><div class="po"><div class="po-z">${ZO.map((z,i)=>{const x=Z[i].find(x=>moi(x.r));return`<button data-z="${i}" aria-pressed="${i===S.z}"><span>${z[1]}</span><b>${x?ord(x.rg):"–"}</b><small>sur ${Z[i].length} notés</small></button>`}).join("")}</div>
 ${pourquoi(L)}<div class="po-l">${L.map(({r,rg})=>`<button class="po-r${moi(r)?" moi":""}" data-r="${r.id}" aria-expanded="${S.o===r.id}"><i class="n">${rg}</i><span><b>${esc(r.fields[F.n])}</b><small>${esc([r.fields[F.l],r.fields[F.a]].filter(Boolean).join(" · "))}</small></span><u>${CR.map(c=>`<i style="width:${v(r,c)*c.p}%;background:${c.c}"></i>`).join("")}</u><em>${Math.round(note(r))}</em></button>${S.o===r.id?detail(r):""}`).join("")}</div>
 <div class="po-k">${CR.map(c=>`<span><i style="background:${c.c}"></i>${c.n}, sur ${String(c.p*4)}</span>`).join("")}</div>
 <h2>Ce qui manque à BEGA</h2>${String(m.fields[F.mq]||"").split("\n").filter(Boolean).map(x=>{const[a,...b]=x.split(/\s*\|\s*/);return`<div class="po-m"><b>${esc(a)}</b>${b.length?`<span>${esc(b.join(" "))}</span>`:""}</div>`}).join("")}
 <p class="po-n">Lecture de Claude d'après ce qui est public, pas un classement officiel. Bureaux créés en 2014 ou après. Une note basse veut souvent dire que peu d'informations ont été trouvées.${af.length?` Repérés, pas encore notés : ${esc(af.map(r=>r.fields[F.n]).join(", "))}.`:""}${m.fields[F.d]?` Revu le ${esc(B.fShort(m.fields[F.d]))} ${m.fields[F.d].slice(0,4)}, puis chaque trimestre.`:""}</p></div>`;
 el.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{S.z=+b.dataset.z;S.o=null;dessiner()});
 el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{S.o=S.o===b.dataset.r?null:b.dataset.r;dessiner()})}
B.page("positionnement",{charger:async el=>{css();S.el=el;S.R=await B.lire(TB,{});dessiner()}});
})();
