/* Contacts — l'annuaire BEGA (porté de l'interface Airtable « Contact », contact.tsx).
   Table Contacts (tbl8azyiLCt376VFn). Filtres par type, « Intervenants » = bureaux d'études et indépendants (type « Intervenant »)
   + chantier (type « Intervenant chantier », rangé par corps de métier puis par entreprise). Recherche sans accents.
   Le « + » crée un contact (annulable). Appel et mail en un tap (tel:, mailto:). */
(()=>{const B=window.BEGA;
const T="tbl8azyiLCt376VFn",TP="tbl8SvCW4xtd7LtuT";
const C={nom:"fldU1i1GYRrQMYd0k",famille:"flda9l2grlncBC8hs",prenom:"fld2lk8TMD2VsM2Oy",org:"fld6LpZYDoEBXJP4s",type:"fldM1BbnVtHBh1Fy4",role:"fldykW3cOMkVDoWBf",
 email:"fldOOvuOStWeeyPE7",tel:"fldq42Gzy25OxL7Bj",loc:"fldKMsoiAdAb7PRy7",projets:"fldkdg693qncJgQIE",adr:"fldgCQLj9I1MgJywy",cp:"fldSC9ekmTbo0kvRT",notes:"fldijCdfkiTz2lnUb"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF"};
const T_BUREAU="Intervenant",T_CHANTIER="Intervenant chantier",INTER="Intervenants",TOUS="Tous";
const S={filtre:TOUS,q:""};
const esc=B.esc;
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const str=v=>v==null?"":typeof v==="string"?v:typeof v==="number"?String(v):B.sel(v);
const AV=[["#B9C7B2","#6F8577"],["#C9D6E6","#5E7F9A"],["#E4D8BC","#A8916A"],["#D9C8E3","#8E6FA6"],["#F2D45C","#C99A00"],["#A9BFA0","#4D6553"],["#BFD0D4","#5F8C99"],["#F0C3A5","#C9784A"]];
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
function initiales(n){const w=String(n||"").replace(/[^\p{L}\p{N} '-]/gu," ").split(/[\s'-]+/).filter(Boolean);
 if(!w.length)return"?";return(w.length>1?w[0][0]+w[w.length-1][0]:w[0].slice(0,2)).toUpperCase()}
const avatar=(n,t)=>B.vig("contact",{taille:t||46,texte:initiales(n),degrade:AV[hash(n)%AV.length]});
const IC={tel:'<svg viewBox="0 0 24 24"><path d="M5 4h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/></svg>',
 mail:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
 loupe:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>'};

function css(){if(document.getElementById("css-contacts"))return;const s=document.createElement("style");s.id="css-contacts";s.textContent=`
.contacts-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.contacts-q{position:relative;flex:1 1 260px;max-width:360px}
.contacts-q svg{position:absolute;left:12px;top:50%;width:17px;height:17px;transform:translateY(-50%);stroke:var(--mut);fill:none;stroke-width:2}
.contacts-q input{width:100%;min-height:44px;border:0;border-radius:14px;padding:10px 14px 10px 38px;background:rgba(255,255,255,.86);box-shadow:var(--sh);font-size:16px;outline:none}
.contacts-q input:focus{box-shadow:0 0 0 3px rgba(227,185,21,.35),var(--sh)}
.contacts-add{width:46px;height:46px;border-radius:50%;border:0;background:var(--y);box-shadow:0 4px 14px rgba(227,185,21,.4);font-size:26px;font-weight:500;line-height:1;display:grid;place-items:center;flex:none}
.contacts-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 6px}
.contacts-chips .chip{min-height:40px;padding:8px 14px}
.contacts-chips .chip i{font-style:normal;color:var(--faint);font-variant-numeric:tabular-nums}
.contacts-chips .chip[aria-pressed=true] i{color:#6b5500}
.contacts-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.contacts-l{grid-column:1/-1;font-weight:700;font-size:15px;color:var(--faint);margin:10px 0 -4px 6px}
.contacts-c{display:flex;gap:13px;align-items:center;padding:13px 14px;cursor:pointer}
.contacts-c .tx{flex:1;min-width:0}
.contacts-c h3{margin:0;font-size:15.5px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.contacts-c .s1{font-size:13.5px;color:var(--ink);opacity:.78;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.contacts-c .s2{font-size:12.5px;color:var(--mut);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.contacts-act{display:flex;gap:7px;flex:none}
.contacts-act a,.contacts-act span{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;text-decoration:none;transition:transform .15s var(--ease)}
.contacts-act a{background:rgba(227,185,21,.16)}
.contacts-act a.m{background:rgba(94,127,154,.14)}
.contacts-act a:hover{transform:scale(1.07)}
.contacts-act span{background:rgba(21,22,19,.04)}
.contacts-act svg{width:18px;height:18px;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.contacts-act a svg{stroke:#9a7a00}.contacts-act a.m svg{stroke:var(--blue)}.contacts-act span svg{stroke:rgba(21,22,19,.18)}
.contacts-co{padding:0;overflow:hidden;align-self:start}
.contacts-co>header{display:flex;gap:12px;align-items:center;padding:13px 16px;background:linear-gradient(160deg,rgba(255,255,255,.6),rgba(242,242,239,.5));border-bottom:1px solid var(--line)}
.contacts-co>header h3{margin:0;font-size:16px;font-weight:700;line-height:1.2}
.contacts-co>header .meta{margin:0}
.contacts-co .contacts-c{border-radius:0;box-shadow:none;background:none;border:0;border-top:1px solid var(--line);padding:11px 16px}
.contacts-co .contacts-c:first-of-type{border-top:0}
.contacts-co .contacts-c:hover{background:rgba(255,255,255,.5);transform:none}
.contacts-met{margin:22px 0 10px;display:flex;gap:10px;align-items:center;font-weight:700;font-size:16px}
.contacts-det{display:grid;gap:8px;margin-top:16px}
.contacts-det a.btn,.contacts-det div.ln{min-height:48px;justify-content:flex-start;width:100%;font-weight:500}
.contacts-det .ln{display:flex;gap:10px;align-items:center;padding:9px 15px;border-radius:12px;background:rgba(21,22,19,.04);font-size:14.5px}
.contacts-det .ln small{color:var(--mut);display:block;font-size:12px}
.contacts-det a.btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9}
.contacts-form{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.contacts-form .full{grid-column:1/-1}
.contacts-form input,.contacts-form select{min-height:44px;font-size:16px}
#p-contacts .kpi .vg{display:grid;font-size:inherit}
@media (max-width:600px){.contacts-kpis{grid-auto-flow:column;grid-auto-columns:minmax(140px,1fr);grid-template-columns:none;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px 18px;padding:2px 16px 8px}.contacts-kpis .kpi{scroll-snap-align:start}.contacts-chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 6px;padding:2px 16px 6px}.contacts-chips .chip{flex:none}.contacts-form{grid-template-columns:1fr}.contacts-q{max-width:none}.contacts-grid{grid-template-columns:1fr}}
`;document.head.appendChild(s)}

function ligne(r,showOrg,pn){const f=r.fields;const email=str(f[C.email]).trim(),tel=str(f[C.tel]).trim(),org=str(f[C.org]).trim(),role=str(f[C.role]).trim();
 const nom=str(f[C.nom]).trim()||org;
 const under=showOrg?[org!==nom?org:"",role].filter(Boolean).join(" · "):role;
 const last=[str(f[C.loc]).trim(),...(f[C.projets]||[]).map(id=>pn[id]).filter(Boolean)].filter(Boolean).join(" · ");
 return `<div class="card hov contacts-c" data-id="${r.id}" role="button" tabindex="0">${avatar(nom)}
  <div class="tx"><h3>${esc(nom)}</h3>${under?`<div class="s1">${esc(under)}</div>`:""}${last?`<div class="s2">${esc(last)}</div>`:""}</div>
  <div class="contacts-act">${tel?`<a href="tel:${esc(tel.replace(/[^+\d]/g,""))}" aria-label="Appeler ${esc(nom)}" title="${esc(tel)}">${IC.tel}</a>`:`<span aria-hidden="true">${IC.tel}</span>`}
  ${email?`<a class="m" href="mailto:${esc(email)}" aria-label="Écrire à ${esc(nom)}" title="${esc(email)}">${IC.mail}</a>`:`<span aria-hidden="true">${IC.mail}</span>`}</div></div>`}

function parEntreprise(recs,pn,cle){const g=new Map();
 recs.forEach(r=>{const o=str(r.fields[C.org]).trim()||str(r.fields[C.nom]).trim();if(!o)return;if(!g.has(o))g.set(o,[]);g.get(o).push(r)});
 return [...g.keys()].sort((a,b)=>a.localeCompare(b,"fr",{sensitivity:"base"})).map(o=>{const L=g.get(o).slice().sort((a,b)=>str(a.fields[C.nom]).localeCompare(str(b.fields[C.nom]),"fr"));
  const roles=[...new Set(L.map(r=>str(r.fields[C.role]).trim()).filter(Boolean))].join(" · ");
  return `<div class="card contacts-co">${""}<header>${B.vig("projet",{taille:38,texte:initiales(o),degrade:AV[hash(o)%AV.length]})}<div><h3>${esc(o)}</h3><div class="meta">${L.length} contact${L.length>1?"s":""}${roles&&cle!=="role"?" · "+esc(roles):""}</div></div></header>${L.map(r=>ligne(r,false,pn)).join("")}</div>`}).join("")}

B.page("contacts",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><div><h1>Contacts</h1><div class="sub">L'annuaire BEGA</div></div></div><div class="kpis">${'<div class="kpi sk" style="height:70px"></div>'.repeat(4)}</div><div class="contacts-grid">${'<div class="sk" style="height:76px"></div>'.repeat(9)}</div>`;
 const [recs,projs]=await Promise.all([
  B.lire(T,{"fields[]":Object.values(C)}),
  B.lire(TP,{"fields[]":[P.code,P.nom]}).catch(()=>[])]);
 const pn={};projs.forEach(p=>{const c=str(p.fields[P.code]),n=str(p.fields[P.nom]);pn[p.id]=c&&n?c+" "+n.split(/\s+[–-]\s+/)[0]:c||n});
 const all=recs.filter(r=>str(r.fields[C.nom]).trim()||str(r.fields[C.org]).trim());
 const typeOf=r=>str(r.fields[C.type]);
 const chipOf=r=>{const t=typeOf(r);return t===T_BUREAU||t===T_CHANTIER?INTER:t||"Sans type"};
 const counts=new Map();all.forEach(r=>counts.set(chipOf(r),(counts.get(chipOf(r))||0)+1));if(!counts.has(INTER))counts.set(INTER,0);
 const chips=[TOUS,INTER,...[...counts.keys()].filter(k=>k!==INTER).sort((a,b)=>a.localeCompare(b,"fr"))];
 if(!chips.includes(S.filtre))S.filtre=TOUS;
 const types=[...new Set(all.map(typeOf).filter(t=>t&&t.trim()))];if(!types.includes(T_BUREAU))types.push(T_BUREAU);if(!types.includes(T_CHANTIER))types.push(T_CHANTIER);types.sort((a,b)=>a.localeCompare(b,"fr"));
 const nb=t=>all.filter(r=>typeOf(r)===t).length;

 el.innerHTML=`<div class="ph"><div><h1>Contacts</h1><div class="sub">${all.length} contacts · l'annuaire BEGA</div></div>
  <div class="contacts-top"><label class="contacts-q">${IC.loupe}<input type="search" placeholder="Nom, société, métier, dossier…" aria-label="Chercher un contact" value="${esc(S.q)}"></label>
  <button class="contacts-add" aria-label="Ajouter un contact" title="Ajouter un contact">+</button></div></div>
  <div class="kpis contacts-kpis">
   <div class="kpi">${B.vig("contact",{taille:40})}<div><b>${all.length}</b><span>contacts</span></div></div>
   <div class="kpi">${B.vig("projet",{taille:40})}<div><b>${nb("Client")}</b><span>clients</span></div></div>
   <div class="kpi">${B.vig("marche",{taille:40})}<div><b>${nb("Commune")}</b><span>communes</span></div></div>
   <div class="kpi">${B.vig("tache",{taille:40})}<div><b>${nb(T_BUREAU)}</b><span>bureaux, indépendants</span></div></div>
   <div class="kpi">${B.vig("grille",{taille:40,couleur:"salon"})}<div><b>${nb(T_CHANTIER)}</b><span>chantier</span></div></div>
  </div>
  <div class="contacts-chips" role="group" aria-label="Filtrer par type de contact">${chips.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="${S.filtre===c}">${esc(c)} <i>${c===TOUS?all.length:counts.get(c)||0}</i></button>`).join("")}</div>
  <div class="contacts-res"></div>`;
 const res=el.querySelector(".contacts-res");

 function dessiner(){const q=fold(S.q.trim());
  const match=r=>{if(!q)return true;const f=r.fields;return fold([f[C.nom],f[C.org],f[C.role],f[C.loc],f[C.email],f[C.tel],...(f[C.projets]||[]).map(id=>pn[id])].map(str).join(" ")).includes(q)};
  const shown=all.filter(r=>(S.filtre===TOUS||chipOf(r)===S.filtre)&&match(r));
  const key=r=>str(r.fields[C.famille]).trim()||str(r.fields[C.nom]).trim()||str(r.fields[C.org]).trim();
  const sorted=shown.slice().sort((a,b)=>key(a).localeCompare(key(b),"fr",{sensitivity:"base"}));
  const vide=m=>`<div class="empty">${q?"Aucun résultat pour cette recherche.":m}</div>`;
  if(S.filtre===INTER){
   const bur=sorted.filter(r=>typeOf(r)===T_BUREAU),ch=sorted.filter(r=>typeOf(r)===T_CHANTIER);
   const met=new Map();ch.forEach(r=>{const m=str(r.fields[C.role]).trim()||"Autres corps de métier";if(!met.has(m))met.set(m,[]);met.get(m).push(r)});
   const mets=[...met.keys()].sort((a,b)=>a==="Autres corps de métier"?1:b==="Autres corps de métier"?-1:a.localeCompare(b,"fr"));
   res.innerHTML=`<h2 class="sec">Bureaux d'études et indépendants <span class="n">${bur.length}</span></h2>
    ${bur.length?`<div class="contacts-grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${parEntreprise(bur,pn)}</div>`:vide(`Aucun contact de type « ${T_BUREAU} » pour l'instant.`)}
    <h2 class="sec">Chantier, par corps de métier <span class="n">${ch.length}</span></h2>
    ${ch.length?mets.map(m=>`<div class="contacts-met">${B.vig("grille",{taille:30,couleur:"salon"})}${esc(m)}</div><div class="contacts-grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${parEntreprise(met.get(m),pn,"role")}</div>`).join("")
     :vide(`Aucun intervenant de chantier pour l'instant. Le « + » en ajoute un (type « ${T_CHANTIER} », le métier dans « Fonction ou métier »).`)}`;
  }else if(!sorted.length)res.innerHTML=vide("Aucun contact dans ce type.");
  else{let h="",L="";sorted.forEach(r=>{const l=fold(key(r)).charAt(0).toUpperCase()||"#";const ll=/[A-Z]/.test(l)?l:"#";if(ll!==L&&!q){L=ll;h+=`<div class="contacts-l">${L}</div>`}h+=ligne(r,true,pn)});
   res.innerHTML=`<div class="contacts-grid" style="margin-top:12px">${h}</div>`}
  res.querySelectorAll(".contacts-c").forEach(c=>{const o=e=>{if(e.target.closest("a"))return;fiche(recs.find(r=>r.id===c.dataset.id))};c.onclick=o;c.onkeydown=e=>{if(e.key==="Enter")o(e)}});
 }
 function fiche(r){if(!r)return;const f=r.fields;const nom=str(f[C.nom]).trim()||str(f[C.org]);const email=str(f[C.email]).trim(),tel=str(f[C.tel]).trim();
  const adr=[str(f[C.adr]),[str(f[C.cp]),str(f[C.loc])].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const pr=(f[C.projets]||[]).map(id=>pn[id]).filter(Boolean);
  const s=B.sheet(`<div style="display:flex;gap:14px;align-items:center">${avatar(nom,60)}<div><h2>${esc(nom)}</h2><div class="meta">${esc([str(f[C.org])!==nom?str(f[C.org]):"",str(f[C.role])].filter(Boolean).join(" · "))}</div>${str(f[C.type])?`<span class="pill" style="margin-top:6px">${esc(str(f[C.type]))}</span>`:""}</div></div>
   <div class="contacts-det">
    ${tel?`<a class="btn y" href="tel:${esc(tel.replace(/[^+\d]/g,""))}">${IC.tel.replace("<svg","<svg")} Appeler · ${esc(tel)}</a>`:""}
    ${email?`<a class="btn" href="mailto:${esc(email)}">${IC.mail} ${esc(email)}</a>`:""}
    ${adr?`<a class="btn" href="https://maps.apple.com/?q=${encodeURIComponent(adr)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg> ${esc(adr)}</a>`:""}
    ${pr.length?`<div class="ln"><div><small>Dossiers</small>${esc(pr.join(" · "))}</div></div>`:""}
    ${str(f[C.notes])?`<div class="ln"><div><small>Notes</small><span style="white-space:pre-wrap">${esc(str(f[C.notes]))}</span></div></div>`:""}
    ${!tel&&!email?`<div class="ln"><div>Ni téléphone ni mail : à compléter dans la fiche.</div></div>`:""}
    <a class="btn" href="https://airtable.com/${B.BASE}/${T}/${r.id}" target="_blank" rel="noopener" style="color:var(--mut)">Ouvrir la fiche complète</a>
   </div>`);
 }
 function nouveau(){const init=S.filtre===INTER?T_BUREAU:S.filtre!==TOUS&&types.includes(S.filtre)?S.filtre:"";
  const s=B.sheet(`<h2>Nouveau contact</h2><div class="meta">Remplis un maximum de champs : société, fonction, mail et téléphone servent aux mails, aux comptes rendus et aux fiches projet.</div>
   <form class="contacts-form" novalidate>
    <label class="field"><span>Nom et prénom</span><input name="nom" autocomplete="off"></label>
    <label class="field"><span>Société</span><input name="org" autocomplete="off"></label>
    <label class="field"><span>Type de contact</span><select name="type"><option value="">Sans type</option>${types.map(t=>`<option${t===init?" selected":""}>${esc(t)}</option>`).join("")}</select></label>
    <label class="field"><span>Fonction ou métier</span><input name="role" autocomplete="off" placeholder="ex. Menuisier, Ingénieur stabilité"></label>
    <label class="field"><span>Mail</span><input name="email" type="email" inputmode="email" autocomplete="off"></label>
    <label class="field"><span>Téléphone</span><input name="tel" type="tel" inputmode="tel" autocomplete="off"></label>
    <label class="field full"><span>Localité</span><input name="loc" autocomplete="off"></label>
    <p class="full err" role="alert" style="color:var(--red);font-size:14px;margin:10px 0 0" hidden></p>
    <div class="full row" style="margin-top:18px"><button class="btn y" type="submit" style="min-height:44px">Créer le contact</button><button class="btn" type="button" data-x style="min-height:44px">Annuler</button></div>
   </form>`);
  const fm=s.querySelector("form");setTimeout(()=>fm.nom.focus(),50);s.querySelector("[data-x]").onclick=B.closeSheet;
  fm.onsubmit=async e=>{e.preventDefault();const v=k=>fm[k].value.trim();const err=s.querySelector(".err");
   const nom=v("nom")||v("org");if(!nom){err.textContent="Il faut au moins un nom ou une société.";err.hidden=false;return}
   const fields={[C.nom]:nom};if(v("org"))fields[C.org]=v("org");if(fm.type.value)fields[C.type]=fm.type.value;if(v("role"))fields[C.role]=v("role");
   if(v("email"))fields[C.email]=v("email");if(v("tel"))fields[C.tel]=v("tel");if(v("loc"))fields[C.loc]=v("loc");
   const bt=fm.querySelector("[type=submit]");bt.disabled=true;bt.textContent="Création…";
   try{await B.creer(T,fields,{label:"Contact ajouté : "+nom});B.closeSheet();if(fm.type.value)S.filtre=(fm.type.value===T_BUREAU||fm.type.value===T_CHANTIER)?INTER:fm.type.value;S.q="";B.recharger()}
   catch(_){bt.disabled=false;bt.textContent="Créer le contact";err.textContent="Le contact n'a pas été créé. Vérifie la connexion puis réessaie.";err.hidden=false}};
 }
 el.querySelectorAll(".contacts-chips .chip").forEach(b=>b.onclick=()=>{S.filtre=b.dataset.c;el.querySelectorAll(".contacts-chips .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));dessiner()});
 const inp=el.querySelector(".contacts-q input");inp.oninput=()=>{S.q=inp.value;dessiner()};
 el.querySelector(".contacts-add").onclick=nouveau;
 dessiner();
}});
})();
