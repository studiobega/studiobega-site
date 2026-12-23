/* Contacts — l'annuaire BEGA (porté de l'interface Airtable « Contact », contact.tsx), version « page pro » du 4 déc. 2026.
   Table Contacts (tbl8azyiLCt376VFn). Liste dense pleine largeur (nom, société, fonction, téléphone, mail, localité, dossiers),
   recherche sans accents, puces par type ; « Intervenants » = bureaux d'études et indépendants (type « Intervenant », par entreprise)
   + chantier (type « Intervenant chantier », par corps de métier puis par entreprise). « + » crée un contact (annulable). */
(()=>{const B=window.BEGA;
const T="tbl8azyiLCt376VFn",TP="tbl8SvCW4xtd7LtuT";
const C={nom:"fldU1i1GYRrQMYd0k",famille:"flda9l2grlncBC8hs",prenom:"fld2lk8TMD2VsM2Oy",org:"fld6LpZYDoEBXJP4s",type:"fldM1BbnVtHBh1Fy4",role:"fldykW3cOMkVDoWBf",
 email:"fldOOvuOStWeeyPE7",tel:"fldq42Gzy25OxL7Bj",loc:"fldKMsoiAdAb7PRy7",projets:"fldkdg693qncJgQIE",adr:"fldgCQLj9I1MgJywy",cp:"fldSC9ekmTbo0kvRT",notes:"fldijCdfkiTz2lnUb",secteur:"fldVIi3ffTy9hqT6W",site:"fldfm0ahWDsfgIbrX"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF"};
const T_BUREAU="Intervenant",T_CHANTIER="Intervenant chantier",INTER="Intervenants",TOUS="Tous",PROS="Prospect";
// 23/12 : le listing des prospects (province de Luxembourg, plus de mille fiches) ne se charge que quand on ouvre sa puce ; « Tous » reste l'annuaire de BEGA
const SECT=["Hôtel","Château et domaine","Site touristique et loisirs","Producteur","Camping","Gîte et chambres d'hôtes","Restaurant","Immobilier","Entreprise","Café et bar","Commerce"];
const S={filtre:TOUS,q:"",sect:SECT[0],mail:false};
const esc=B.esc;
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const str=v=>v==null?"":typeof v==="string"?v:typeof v==="number"?String(v):B.sel(v);
const telHref=t=>"tel:"+t.replace(/[^+\d]/g,"");

function css(){if(document.getElementById("css-contacts"))return;const s=document.createElement("style");s.id="css-contacts";s.textContent=`
.contacts-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.contacts-q{flex:1 1 280px;max-width:420px}
.contacts-q input{width:100%;min-height:44px;border:1px solid rgba(21,22,19,.14);border-radius:12px;padding:10px 14px;background:#fff;font-size:16px;outline:none}
.contacts-q input:focus{border-color:#E3B915;box-shadow:0 0 0 3px rgba(227,185,21,.25)}
.contacts-add{min-height:44px;min-width:44px;border-radius:12px;border:1px solid rgba(21,22,19,.14);background:#fff;font-size:22px;line-height:1;display:grid;place-items:center;flex:none;padding:0 14px}
.contacts-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px}
.contacts-chips .chip{min-height:38px;padding:7px 14px;box-shadow:none}
.contacts-tb{border:1px solid rgba(21,22,19,.09);border-radius:12px;background:#fff;overflow:hidden}
.contacts-r{display:grid;grid-template-columns:minmax(150px,1.3fr) minmax(120px,1.1fr) minmax(110px,1fr) 140px minmax(170px,1.4fr) minmax(90px,.8fr) minmax(110px,1fr);gap:14px;align-items:center;padding:9px 16px;border-top:1px solid rgba(21,22,19,.07);font-size:14px;line-height:1.3;min-height:44px;cursor:pointer}
.contacts-r:first-child{border-top:0}
.contacts-r>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.contacts-r:hover{background:#F7F7F5}
.contacts-r:focus-visible{outline:2px solid #E3B915;outline-offset:-2px}
.contacts-r .n{font-weight:600}
.contacts-r .m{color:var(--mut)}
.contacts-r a{color:var(--ink);text-decoration:none;font-variant-numeric:tabular-nums}
.contacts-r a:hover{text-decoration:underline;text-decoration-color:#E3B915;text-underline-offset:3px}
.contacts-h{cursor:default;font-size:12.5px;color:var(--mut);font-weight:500;min-height:36px;background:#FAFAF8}
.contacts-h:hover{background:#FAFAF8}
.contacts-r.suite{border-top-color:transparent}
.contacts-s{font-size:17px;font-weight:700;margin:28px 0 10px;letter-spacing:-.005em}
.contacts-s:first-child{margin-top:0}
.contacts-met{font-size:15px;font-weight:600;margin:18px 0 8px;color:var(--ink)}
.contacts-mob{display:none}
.contacts-det{display:grid;gap:8px;margin-top:16px}
.contacts-det a.btn{min-height:48px;justify-content:flex-start;width:100%;font-weight:500}
.contacts-det .ln{padding:10px 15px;border-radius:12px;border:1px solid rgba(21,22,19,.09);font-size:14.5px}
.contacts-det .ln small{color:var(--mut);display:block;font-size:12px}
.contacts-form{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.contacts-form .full{grid-column:1/-1}
.contacts-form input,.contacts-form select{min-height:44px;font-size:16px}
@media (max-width:1100px){.contacts-r{grid-template-columns:minmax(140px,1.3fr) minmax(110px,1fr) 130px minmax(150px,1.3fr) minmax(90px,1fr)}.contacts-r .c-fn,.contacts-r .c-loc{display:none}}
@media (max-width:700px){
 .contacts-chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 14px;padding:2px 16px 4px}.contacts-chips .chip{flex:none}
 .contacts-q{max-width:none}.contacts-form{grid-template-columns:1fr}
 .contacts-h{display:none!important}
 .contacts-r{grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:10px 12px}
 .contacts-r>span{display:none}
 .contacts-r .contacts-mob{display:block;white-space:normal}
 .contacts-r .contacts-mob b{font-size:15.5px;font-weight:600;display:block;line-height:1.25}
 .contacts-r .contacts-mob i{font-style:normal;font-size:13.5px;color:var(--mut);display:block;margin-top:2px}
 .contacts-r .contacts-act{display:flex;gap:6px}
 .contacts-act a{min-height:40px;min-width:52px;padding:0 10px;border-radius:10px;border:1px solid rgba(21,22,19,.14);display:grid;place-items:center;font-size:13.5px;font-weight:600}
}
@media (min-width:701px){.contacts-act{display:none!important}}
`;document.head.appendChild(s)}

const ENTETE=`<div class="contacts-r contacts-h" aria-hidden="true"><span>nom</span><span>société</span><span class="c-fn">fonction</span><span>téléphone</span><span>mail</span><span class="c-loc">localité</span><span>dossiers</span></div>`;
function ligne(r,pn,suite){ // suite : true = même entreprise que la ligne du dessus (vue Intervenants)
const f=r.fields;const email=str(f[C.email]).trim(),tel=str(f[C.tel]).trim(),org=str(f[C.org]).trim(),role=str(f[C.role]).trim();
 const nom=str(f[C.nom]).trim()||org,loc=str(f[C.loc]).trim();const dos=(f[C.projets]||[]).map(id=>pn[id]).filter(Boolean).join(" · ");
 const sous=[org!==nom?org:"",role].filter(Boolean).join(" · ");
 const so=suite===undefined?(org!==nom?org:""):suite?"":org;
 return `<div class="contacts-r${suite?" suite":""}" data-id="${r.id}" role="button" tabindex="0">
  <span class="n" title="${esc(nom)}">${esc(nom)}</span><span title="${esc(so)}">${esc(so)}</span><span class="c-fn m" title="${esc(role)}">${esc(role)}</span>
  <span>${tel?`<a href="${esc(telHref(tel))}">${esc(tel)}</a>`:""}</span><span>${email?`<a href="mailto:${esc(email)}" title="${esc(email)}">${esc(email)}</a>`:""}</span>
  <span class="c-loc m">${esc(loc)}</span><span class="m" title="${esc(dos)}">${esc(dos)}</span>
  <div class="contacts-mob"><b>${esc(nom)}</b>${sous?`<i>${esc(sous)}</i>`:""}${loc||dos?`<i>${esc([loc,dos].filter(Boolean).join(" · "))}</i>`:""}</div>
  <div class="contacts-act">${tel?`<a href="${esc(telHref(tel))}" aria-label="Appeler ${esc(nom)}">appel</a>`:""}${email?`<a href="mailto:${esc(email)}" aria-label="Écrire à ${esc(nom)}">mail</a>`:""}</div></div>`}

const tri=(a,b)=>a.localeCompare(b,"fr",{sensitivity:"base"});
function parEntreprise(recs,pn){const g=new Map();
 recs.forEach(r=>{const o=str(r.fields[C.org]).trim()||str(r.fields[C.nom]).trim();if(!o)return;if(!g.has(o))g.set(o,[]);g.get(o).push(r)});
 return `<div class="contacts-tb">${ENTETE}${[...g.keys()].sort(tri).map(o=>{const L=g.get(o).slice().sort((a,b)=>tri(str(a.fields[C.nom]),str(b.fields[C.nom])));
  return L.map((r,i)=>ligne(r,pn,i>0)).join("")}).join("")}</div>`}

B.page("contacts",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>Contacts</h1></div><div class="sk" style="height:520px;border-radius:12px"></div>`;
 const [recs,projs]=await Promise.all([
  B.lire(T,{"fields[]":Object.values(C),filterByFormula:"{"+C.type+"}!='"+PROS+"'"}),
  B.lire(TP,{"fields[]":[P.code,P.nom]}).catch(()=>[])]);
 const pn={};projs.forEach(p=>{const c=str(p.fields[P.code]),n=str(p.fields[P.nom]);pn[p.id]=c&&n?c+" "+n.split(/\s+[–-]\s+/)[0]:c||n});
 const all=recs.filter(r=>str(r.fields[C.nom]).trim()||str(r.fields[C.org]).trim());
 const typeOf=r=>str(r.fields[C.type]);
 const chipOf=r=>{const t=typeOf(r);return t===T_BUREAU||t===T_CHANTIER?INTER:t||"Sans type"};
 const keys=new Set(all.map(chipOf));keys.delete(INTER);
 const chips=[TOUS,PROS,INTER,...[...keys].sort(tri)];const lib=c=>c===PROS?"Prospects · province de Luxembourg":c;
 if(!chips.includes(S.filtre))S.filtre=TOUS;
 const types=[...new Set(all.map(typeOf).filter(t=>t&&t.trim()))];if(!types.includes(T_BUREAU))types.push(T_BUREAU);if(!types.includes(T_CHANTIER))types.push(T_CHANTIER);if(!types.includes(PROS))types.push(PROS);types.sort(tri);

 el.innerHTML=`<div class="ph"><h1>Contacts</h1></div>
  <div class="contacts-top"><label class="contacts-q"><input type="search" placeholder="Chercher" aria-label="Chercher un contact" value="${esc(S.q)}"></label></div>
  <div class="contacts-chips tris" role="group" aria-label="Filtrer par type">${chips.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="${S.filtre===c}">${esc(lib(c))}</button>`).join("")}</div>
  <div class="contacts-res"></div>`;
 const res=el.querySelector(".contacts-res");

 let pros=null,prosP=null;
 function dessinerPros(){const q=fold(S.q.trim());
  if(!pros){res.innerHTML=`<div class="sk" style="height:420px;border-radius:12px"></div>`;
   if(!prosP)prosP=B.lire(T,{"fields[]":Object.values(C),filterByFormula:"{"+C.type+"}='"+PROS+"'"}).then(L=>{pros=L;if(S.filtre===PROS)dessiner()}).catch(()=>{prosP=null;if(S.filtre===PROS)res.innerHTML=`<div class="empty">Le listing n'a pas pu se charger. Touche la puce pour réessayer.</div>`});return}
  const sec=r=>str(r.fields[C.secteur])||"Autre",n={};pros.forEach(r=>{n[sec(r)]=(n[sec(r)]||0)+1});const ks=[...SECT.filter(k=>n[k]),...Object.keys(n).filter(k=>!SECT.includes(k)).sort(tri)];
  if(!ks.includes(S.sect))S.sect=ks[0]||"";
  const L=pros.filter(r=>(q?fold([r.fields[C.nom],r.fields[C.secteur],r.fields[C.loc],r.fields[C.adr],r.fields[C.email],r.fields[C.notes]].map(str).join(" ")).includes(q):sec(r)===S.sect)&&(!S.mail||str(r.fields[C.email]))).sort((a,b)=>tri(str(a.fields[C.nom]),str(b.fields[C.nom])));
  res.innerHTML=`<div class="contacts-chips" role="group" aria-label="Filtrer par secteur">${ks.map(k=>`<button class="chip" data-k="${esc(k)}" aria-pressed="${!q&&S.sect===k}">${esc(k)} ${n[k]}</button>`).join("")}<button class="chip" data-mail aria-pressed="${S.mail}">Avec mail</button></div>${L.length?`<div class="contacts-tb">${ENTETE}${L.map(r=>ligne(r,pn)).join("")}</div>`:`<div class="empty">Aucun prospect.</div>`}`;
  res.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{S.sect=b.dataset.k;S.q=inp.value="";dessiner()});res.querySelector("[data-mail]").onclick=()=>{S.mail=!S.mail;dessiner()};
  res.querySelectorAll(".contacts-r[data-id]").forEach(c=>{const o=e=>{if(e.target.closest("a"))return;fiche(pros.find(r=>r.id===c.dataset.id))};c.onclick=o;c.onkeydown=e=>{if(e.key==="Enter")o(e)}})}
 function dessiner(){if(S.filtre===PROS)return dessinerPros();const q=fold(S.q.trim());
  const match=r=>{if(!q)return true;const f=r.fields;return fold([f[C.nom],f[C.org],f[C.role],f[C.loc],f[C.email],f[C.tel],...(f[C.projets]||[]).map(id=>pn[id])].map(str).join(" ")).includes(q)};
  const shown=all.filter(r=>(S.filtre===TOUS||chipOf(r)===S.filtre)&&match(r));
  const key=r=>str(r.fields[C.famille]).trim()||str(r.fields[C.nom]).trim()||str(r.fields[C.org]).trim();
  const sorted=shown.slice().sort((a,b)=>tri(key(a),key(b)));
  const vide=`<div class="empty">Aucun contact.</div>`;
  if(S.filtre===INTER){
   const bur=sorted.filter(r=>typeOf(r)===T_BUREAU),ch=sorted.filter(r=>typeOf(r)===T_CHANTIER);
   const AUT="Autres corps de métier";
   const met=new Map();ch.forEach(r=>{const m=str(r.fields[C.role]).trim()||AUT;if(!met.has(m))met.set(m,[]);met.get(m).push(r)});
   const mets=[...met.keys()].sort((a,b)=>a===AUT?1:b===AUT?-1:tri(a,b));
   res.innerHTML=`<h2 class="contacts-s">Bureaux d'études et indépendants</h2>${bur.length?parEntreprise(bur,pn):vide}
    <h2 class="contacts-s">Chantier</h2>${ch.length?mets.map(m=>`<h3 class="contacts-met">${esc(m)}</h3>${parEntreprise(met.get(m),pn)}`).join(""):vide}`;
  }else res.innerHTML=sorted.length?`<div class="contacts-tb">${ENTETE}${sorted.map(r=>ligne(r,pn)).join("")}</div>`:vide;
  res.querySelectorAll(".contacts-r[data-id]").forEach(c=>{const o=e=>{if(e.target.closest("a"))return;fiche(recs.find(r=>r.id===c.dataset.id))};c.onclick=o;c.onkeydown=e=>{if(e.key==="Enter")o(e)}});
 }
 function fiche(r){if(!r)return;const f=r.fields;const nom=str(f[C.nom]).trim()||str(f[C.org]);const email=str(f[C.email]).trim(),tel=str(f[C.tel]).trim();
  const adr=[str(f[C.adr]),[str(f[C.cp]),str(f[C.loc])].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const pr=(f[C.projets]||[]).map(id=>pn[id]).filter(Boolean);
  B.sheet(`<h2 style="margin:0">${esc(nom)}</h2><div class="meta">${esc([str(f[C.org])!==nom?str(f[C.org]):"",str(f[C.role])].filter(Boolean).join(" · "))}</div>${str(f[C.type])?`<span class="pill" style="margin-top:8px">${esc(str(f[C.type]))}</span>`:""}
   <div class="contacts-det">
    ${tel?`<a class="btn" href="${esc(telHref(tel))}">Appeler · ${esc(tel)}</a>`:""}
    ${email?`<a class="btn" href="mailto:${esc(email)}">${esc(email)}</a>`:""}
    ${/^https?:/.test(str(f[C.site]))?`<a class="btn" href="${esc(str(f[C.site]))}" target="_blank" rel="noopener">Le site ↗</a>`:""}
    ${adr?`<a class="btn" href="https://maps.apple.com/?q=${encodeURIComponent(adr)}" target="_blank" rel="noopener">${esc(adr)}</a>`:""}
    ${pr.length?`<div class="ln"><small>dossiers</small>${esc(pr.join(" · "))}</div>`:""}
    ${str(f[C.notes])?`<div class="ln"><small>notes</small><span style="white-space:pre-wrap">${esc(str(f[C.notes]))}</span></div>`:""}
    <a class="btn" href="https://airtable.com/${B.BASE}/${T}/${r.id}" target="_blank" rel="noopener" style="color:var(--mut)">Ouvrir la fiche complète</a>
   </div>`);
 }
 function nouveau(){const init=S.filtre===INTER?T_BUREAU:S.filtre!==TOUS&&types.includes(S.filtre)?S.filtre:"";
  const s=B.sheet(`<h2>Nouveau contact</h2>
   <form class="contacts-form" novalidate>
    <label class="field"><span>Nom et prénom</span><input name="nom" autocomplete="off"></label>
    <label class="field"><span>Société</span><input name="org" autocomplete="off"></label>
    <label class="field"><span>Type</span><select name="type"><option value="">Sans type</option>${types.map(t=>`<option${t===init?" selected":""}>${esc(t)}</option>`).join("")}</select></label>
    <label class="field"><span>Fonction ou métier</span><input name="role" autocomplete="off"></label>
    <label class="field"><span>Mail</span><input name="email" type="email" inputmode="email" autocomplete="off"></label>
    <label class="field"><span>Téléphone</span><input name="tel" type="tel" inputmode="tel" autocomplete="off"></label>
    <label class="field full"><span>Localité</span><input name="loc" autocomplete="off"></label>
    <p class="full err" role="alert" style="color:#C2410C;font-size:14px;margin:10px 0 0" hidden></p>
    <div class="full row" style="margin-top:18px"><button class="btn y" type="submit" style="min-height:44px">Créer</button><button class="btn" type="button" data-x style="min-height:44px">Annuler</button></div>
   </form>`);
  const fm=s.querySelector("form");setTimeout(()=>fm.nom.focus(),50);s.querySelector("[data-x]").onclick=B.closeSheet;
  fm.onsubmit=async e=>{e.preventDefault();const v=k=>fm[k].value.trim();const err=s.querySelector(".err");
   const nom=v("nom")||v("org");if(!nom){err.textContent="Il faut au moins un nom ou une société.";err.hidden=false;return}
   const fields={[C.nom]:nom};if(v("org"))fields[C.org]=v("org");if(fm.type.value)fields[C.type]=fm.type.value;if(v("role"))fields[C.role]=v("role");
   if(v("email"))fields[C.email]=v("email");if(v("tel"))fields[C.tel]=v("tel");if(v("loc"))fields[C.loc]=v("loc");
   const bt=fm.querySelector("[type=submit]");bt.disabled=true;bt.textContent="Création…";
   try{await B.creer(T,fields,{label:"Contact ajouté : "+nom});B.closeSheet();if(fm.type.value)S.filtre=(fm.type.value===T_BUREAU||fm.type.value===T_CHANTIER)?INTER:fm.type.value;S.q="";B.recharger()}
   catch(_){bt.disabled=false;bt.textContent="Créer";err.textContent="Le contact n'a pas été créé. Vérifie la connexion puis réessaie.";err.hidden=false}};
 }
 el.querySelectorAll(".contacts-chips .chip").forEach(b=>b.onclick=()=>{S.filtre=b.dataset.c;el.querySelectorAll(".contacts-chips .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));dessiner()});
 const inp=el.querySelector(".contacts-q input");inp.oninput=()=>{S.q=inp.value;dessiner()};
 
 dessiner();
}});
})();
