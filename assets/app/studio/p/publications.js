/* Publications — les posts BEGA proposés (porté de l'interface Airtable « Publications », publications.tsx), version simplifiée du 4 déc. 2026.
   Table Publications (tblof4gKtY01Sa8Jx). La page = uniquement des tuiles : image (média, sinon photo du dossier, sinon gris uni),
   titre, phrase d'appel (1re ligne du texte), extrait, un seul statut (Idée · À valider · Validé). TOUTES les publications non publiées
   sont affichées, avec ou sans date — sauf celles sans texte (pas de tuile). Tuiles verticales 4:5 ; sans visuel, vignette générée
   (teinte paysage stable selon l'id, phrase d'appel en Bodoni italique, BEGA + point jaune). Les publiées : section repliée en bas. Clic = fiche (texte complet, actions annulables). */
(()=>{const B=window.BEGA;
const T="tblof4gKtY01Sa8Jx",TP="tbl8SvCW4xtd7LtuT";
const F={titre:"fldFAM97RZtGdpdjD",serie:"fldXfppK4faUXW5kR",statut:"fldJELbu4lUgbXT5w",date:"fldvhwRG44u4gxr8x",projet:"fldfosSSVkoMV7hQL",idee:"fldZbUhrFgnfsRtDW",
 meta:"fldiFCI8TWv28qo6p",media:"fldBsXbLaqaJVNt1x",format:"fldfJbMZ36lVSqEht",canaux:"fldawm2T1J7RXTal7",lien:"fldagsf9r8fTSE20E",li:"fldpsiTe5BFnp9lrn",
 aPublier:"fldJLjjwL6tpVyCAZ",detail:"fldop6akJzSvNYk3U",texteOk:"fldcInQNJgraxyuDv",photoOk:"fldnJLd9Jw4rMnhit",retouche:"fldarknh7Yvn1bPgV",kdrive:"fldqwOH30K4rEde89",gest:"fldnnN6jDPP3sPl6z"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",photos:"fldBkgAi6Se1YqZ3l"};
const GEST={"Héloïse":{c:"#5E7F9A",g:["#C9D6E6","#5E7F9A"],soft:"rgba(94,127,154,.13)"},"Benjamin":{c:"#C9784A",g:["#F0C3A5","#C9784A"],soft:"rgba(201,120,74,.13)"}};
const RESEAUX=["LinkedIn","Instagram","Facebook"];
const esc=B.esc,sel=B.sel;
const S={ouvert:null,reseau:"LinkedIn",quand:"maintenant",dateChoisie:"",prompt:"",publies:false,qui:(()=>{try{return localStorage.getItem("bega_pub_qui")||null}catch(_){return null}})()};
const txt=(r,k)=>{const v=r.fields[k];return typeof v==="string"?v:""};
const gestion=r=>{const g=sel(r.fields[F.gest]);if(GEST[g])return g;return sel(r.fields[F.serie])==="L'intérieur"?"Héloïse":"Benjamin"};
const urlMedia=m=>m?(m.thumbnails&&m.thumbnails.large&&m.thumbnails.large.url)||m.url||null:null;
const estVideo=m=>m&&typeof m.type==="string"&&m.type.indexOf("video")===0;
function etat(r){if(sel(r.fields[F.statut])==="Publié")return{nom:"Publié",p:"g"};
 if(r.fields[F.texteOk]===true)return{nom:"Validé",p:"g"};
 if(txt(r,F.meta)||txt(r,F.li))return{nom:"À valider",p:"y"};
 return{nom:"Idée",p:""}}
const texteDe=r=>txt(r,F.meta)||txt(r,F.li);
function appel(r){const L=texteDe(r).split("\n").map(s=>s.trim()).filter(Boolean);return{ph:L[0]||"",reste:L.slice(1).join(" ")}}
const dateLongue=s=>{const d=B.dd(s);return d?B.J[d.getDay()]+" "+d.getDate()+" "+B.M[d.getMonth()]+" "+d.getFullYear():"Sans date"};

function css(){if(document.getElementById("css-publications"))return;const s=document.createElement("style");s.id="css-publications";s.textContent=`
.publications-g{display:grid;gap:22px 18px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.publications-t{position:relative}.pub-q{position:absolute;top:8px;left:8px;z-index:3;color:#fff;font-size:11.5px;font-weight:600;border-radius:6px;padding:2px 8px}.pub-x{position:absolute;top:8px;right:8px;z-index:3;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.92);border:1px solid rgba(21,22,19,.12);display:grid;place-items:center;color:#151613;opacity:0;transition:opacity .12s}.publications-t:hover .pub-x,.publications-t:focus-within .pub-x{opacity:1}.pub-x:hover{color:#C2410C;border-color:#C2410C}@media (hover:none){.pub-x{opacity:.85}}
.publications-t{display:flex;flex-direction:column;text-align:left;padding:0;margin:0;background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;overflow:hidden;color:inherit;font:inherit;cursor:pointer;transition:border-color .15s}
.publications-t:hover{border-color:rgba(21,22,19,.22)}
.publications-t:focus-visible{outline:2px solid var(--y);outline-offset:2px}
.publications-t .im{aspect-ratio:4/5;position:relative;overflow:hidden;container-type:inline-size}
.publications-t .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.publications-v{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:11cqw 10cqw 18cqw;color:#151613}
.publications-v q{quotes:none;font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-weight:500;font-size:9.4cqw;line-height:1.16;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.publications-v b{position:absolute;left:10cqw;bottom:8cqw;font-weight:800;font-size:5.4cqw;letter-spacing:-.02em;display:inline-flex;align-items:center;gap:1.6cqw}
.publications-v b i{width:2.2cqw;height:2.2cqw;border-radius:50%;background:#E3B915;display:inline-block;margin-top:.8cqw}
.publications-t .bd{padding:13px 15px 15px;display:flex;flex-direction:column;gap:6px;flex:1}
.publications-t .ap{font-size:15.5px;font-weight:700;line-height:1.32;color:var(--ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.publications-t .ex{font-size:14px;line-height:1.45;color:var(--mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.publications-t .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;padding-top:6px}
.publications-t h3{margin:0;font-size:12.5px;font-weight:500;color:var(--faint);line-height:1.3;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.publications-t .st{flex:none;font-size:12px;font-weight:600;padding:2px 9px;border-radius:999px;background:rgba(21,22,19,.06);color:var(--mut)}
.publications-t .st.y{background:#F8EDC2;color:#6b5500}.publications-t .st.g{background:#E3EADF;color:#4D6553}
.publications-pub{margin-top:34px;border-top:1px solid rgba(21,22,19,.09);padding-top:6px}
.publications-pub summary{cursor:pointer;list-style:none;min-height:44px;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;color:var(--mut)}
.publications-pub summary::-webkit-details-marker{display:none}
.publications-pub summary::before{content:"›";display:inline-block;transition:transform .15s;font-size:18px}
.publications-pub[open] summary::before{transform:rotate(90deg)}
.publications-pub .publications-g{margin-top:10px}
.sheet>div:has(.publications-det){max-width:1080px}
.publications-det{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:30px;margin-top:6px}
.publications-det .tt{width:100%;border:0;background:transparent;font-size:25px;font-weight:700;letter-spacing:-.01em;padding:2px 0;border-radius:8px}
.publications-det .tt:focus{outline:none;box-shadow:0 0 0 3px rgba(227,185,21,.35)}
.publications-et{border-top:1px solid rgba(21,22,19,.09);padding:18px 0}
.publications-et>h3{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:17px}
.publications-et>h3 .no{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:13.5px;background:rgba(21,22,19,.06);flex:none}
.publications-et>h3 .no.ok{background:#4D6553;color:#fff}
.publications-et>h3 small{font-size:13px;color:#4D6553;font-weight:600}
.publications-det label.f{display:block;font-size:13.5px;font-weight:600;margin-top:10px}
.publications-det label.f small{display:block;font-weight:400;color:var(--mut);font-size:12.5px}
.publications-det label.f em{float:right;font-style:normal;font-size:12px}
.publications-det textarea,.publications-det input[type=date]{width:100%;margin-top:6px;border:1px solid rgba(21,22,19,.14);border-radius:12px;padding:10px 12px;font-size:16px;line-height:1.5;background:#fff}
.publications-det textarea.prop{border-color:#E3B915}.publications-det textarea.ok{border-color:#A9BFA0}
.publications-det textarea:disabled{background:#F6F6F4;color:var(--mut)}
.publications-det .btn{min-height:44px}
.publications-det .chip{min-height:42px;padding:8px 14px}
.publications-det .hint{font-size:13px;color:var(--mut);margin-top:8px}
.publications-det .ret{border-radius:12px;border:1px solid #E9C9B5;padding:12px 14px;font-size:14px}
.publications-det .ret b{color:#C2410C}
.publications-det .thumbs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.publications-det .thumbs img{width:110px;height:138px;border-radius:12px;object-fit:cover;flex:none}
.publications-det .dep{border-radius:12px;border:1px solid rgba(21,22,19,.09);padding:12px 14px;font-weight:600}
.publications-ph{border-radius:40px;border:5px solid #E2E2DE;background:#fff;overflow:hidden;font-family:-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif;max-width:340px;margin:12px auto 0}
.publications-ph .sb{display:flex;justify-content:space-between;align-items:center;padding:10px 22px 6px;font-size:13px;font-weight:600}
.publications-ph .sb i{width:80px;height:20px;border-radius:12px;background:#E2E2DE;display:block}
.publications-ph .rn{padding:6px 16px;border-bottom:1px solid #eee;font-weight:700;font-size:15px}
.publications-ph .au{display:flex;align-items:center;gap:10px;padding:10px 14px}
.publications-ph .av{width:40px;height:40px;border-radius:50%;background:#F1F1F1;border:1px solid #E4E4E4;display:grid;place-items:center;font-weight:600;font-size:14px;flex:none}
.publications-ph .au b{font-size:14px;display:block;line-height:1.2}.publications-ph .au small{color:#6B6B6B;font-size:12px}
.publications-ph .tx{padding:0 14px 10px;font-size:14px;line-height:1.4;white-space:pre-wrap;word-break:break-word}
.publications-ph .tx.clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.publications-ph .more{border:0;background:none;color:#6B6B6B;font-size:13px;padding:0 14px 8px}
.publications-ph .vi{background:#F1F1F1;position:relative;display:grid;place-items:center;color:#6B6B6B;font-size:13px}
.publications-ph .vi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.publications-ph .ac{display:flex;justify-content:space-between;padding:10px 16px;border-top:1px solid #eee;color:#6B6B6B;font-size:12px;font-weight:600}
.publications-ph .hb{display:flex;justify-content:center;padding:8px}.publications-ph .hb i{width:120px;height:4px;border-radius:2px;background:#E2E2DE}
.publications-apercu{position:sticky;top:0;align-self:start}
@media (min-width:1051px){.publications-apercu>.seg{margin-right:40px}}
@media (max-width:1050px){.publications-det{grid-template-columns:1fr}.publications-apercu{position:static}.publications-det .tt{font-size:21px}}
@media (max-width:600px){.publications-g{grid-template-columns:1fr;gap:16px}.publications-t .ap{font-size:16.5px}}
.publications-t .sj{margin:0;font-size:16px;font-weight:700;line-height:1.3;color:var(--ink);white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.publications-t .ac{font-size:14px;line-height:1.45;color:var(--mut);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.publications-t .ac.vide{color:var(--faint)}
.publications-t .mt{font-size:12.5px;color:var(--faint);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:700px){.publications-g{grid-template-columns:1fr 1fr!important;gap:14px 10px!important}.publications-t .im{aspect-ratio:1/1}.publications-t .sj{font-size:14px}.publications-t .ac{font-size:12.5px;-webkit-line-clamp:2}.publications-t .mt{font-size:11px}.publications-t .ft{flex-wrap:wrap;gap:4px}.publications-t .bd{padding:10px 10px 12px}}
.pub-cta{display:none}
.publications-det .tt{background:transparent!important;padding-left:0!important}.publications-det .tt:focus{box-shadow:none!important}
.publications-ph .ac{display:flex!important;flex-direction:row!important}
/* iPhone : feuille plein écran, ordre logique (titre, visuel, étapes), une seule action principale épinglée en bas */
@media (max-width:700px){
 .sheet>div:has(.publications-det){height:calc(100dvh - 10px - env(safe-area-inset-top));max-height:none;padding:30px 16px 0!important}
 .publications-det{display:flex;flex-direction:column;gap:0;margin-top:0}
 .publications-main{display:contents}
 .publications-main>:is(.tt,.row,label){order:0}
 .publications-apercu{order:1;margin:4px 0 8px;align-self:stretch;position:static}
 .publications-et{order:2;padding:16px 0}
 .publications-apercu>.seg{display:none!important}
 .publications-ph{border:0;border-radius:14px;max-width:none;margin:0;background:none}
 .publications-ph>:is(.sb,.rn,.hb){display:none}
 .publications-ph>div[style]{min-height:0!important}
 .publications-ph :is(.au,.tx,.more,.ac),.publications-ph>div>div[style*="gap:16px"]{display:none!important}
 .publications-ph .vi{border-radius:14px;aspect-ratio:4/5!important;max-height:52vh;width:100%}
 .publications-det .tt{font-size:22px;padding-right:40px}
 .publications-main>.row{flex-wrap:wrap}
 .publications-main>.row .seg{margin-left:0!important;width:100%}
 .publications-main>.row .seg button{flex:1}
 .publications-det .row .btn{flex:1 1 auto;justify-content:center}
 .publications-et>h3{font-size:17px}
 .pub-cta{display:block;order:9;position:sticky;bottom:0;margin:8px -16px 0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.85));backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);border-top:.5px solid rgba(60,60,67,.18)}
 .pub-cta .btn{width:100%;min-height:50px;justify-content:center;font-size:17px}
 .publications-et:last-of-type{padding-bottom:24px}
}
`;document.head.appendChild(s)}

function visuel(r,pp){const m=(r.fields[F.media]||[])[0];if(m&&urlMedia(m)&&!(estVideo(m)&&!(m.thumbnails&&m.thumbnails.large)))return urlMedia(m);
 for(const id of r.fields[F.projet]||[]){const p=pp[id];if(p&&p.photo)return p.photo}return null}
// vignette générée : teinte douce de la palette paysage, stable selon l'id
const TEINTES=["#B9C7B2","#C9D6E6","#D8D2C2","#D9C8E3"];
const teinte=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return TEINTES[Math.abs(h)%TEINTES.length]};
function tuile(r,pp){const src=visuel(r,pp),e=etat(r),a=appel(r),gq=gestion(r);
 return `<button class="publications-t" data-id="${r.id}"><span class="pub-q" style="background:${GEST[gq].c}" title="${gq}">${gq}</span><span class="pub-x" data-del="${r.id}" role="button" aria-label="Supprimer la publication" title="Supprimer"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span><div class="im" style="background:${teinte(r.id)}"><div class="publications-v" aria-hidden="true"><b>BEGA<i></i></b></div>${src?`<img src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">`:""}</div>
  <div class="bd"><h3 class="sj">${esc(txt(r,F.titre)||"Sans titre")}</h3>${(()=>{const ph=a.ph.trim(),brouillon=/^\[/.test(ph),idee=ph.replace(/^\[|\]$/g,"").replace(/^twist\s*(à écrire)?\s*:?\s*/i,"").trim();
   return !ph?`<div class="ac vide">Texte à écrire</div>`:brouillon?`<div class="ac vide">Texte à écrire · ${esc(idee)}</div>`:`<div class="ac">« ${esc(ph)} »</div>`})()}
  <div class="ft"><span class="mt">${esc([sel(r.fields[F.serie]),r.fields[F.date]?B.fShort(r.fields[F.date]):""].filter(Boolean).join(" · ")||"Pas encore daté")}</span><span class="st ${e.p}">${esc(e.nom)}</span></div></div></button>`}

/* ---------- la fiche d'un post ---------- */
function telephone(r){const R=S.reseau,tM=txt(r,F.meta),tL=txt(r,F.li);const texte=R==="LinkedIn"?tL||tM:tM||tL;
 const m=(r.fields[F.media]||[]);const src=urlMedia(m[0]);const ratio=R==="Facebook"?"1 / 1":"4 / 5";
 const vi=`<div class="vi" style="aspect-ratio:${ratio}">${src?`<img src="${esc(src)}" alt="">`:"Pas encore de photo"}${estVideo(m[0])?'<span class="pill" style="position:absolute;left:8px;bottom:8px;background:#fff">Vidéo</span>':""}</div>`;
 const long=texte.length>140||texte.split("\n").length>3;
 const tx=texte?`<div class="tx${long?" clamp":""}">${R==="Instagram"?"<b>Benjamin Gaspard </b>":""}${esc(texte)}</div>${long?'<button class="more" data-more>… voir plus</button>':""}`:`<div class="tx" style="color:#6B6B6B">Le texte apparaîtra ici.</div>`;
 const au=`<div class="au"><span class="av">BG</span><div><b>Benjamin Gaspard et Studio BEGA</b>${R==="Instagram"?"":`<small>${R==="LinkedIn"?"Architecte de lieux · Studio BEGA":"À l'instant"}</small>`}</div></div>`;
 const fil=R==="Instagram"?au+vi+`<div style="display:flex;gap:16px;padding:10px 14px 4px;font-size:12px;font-weight:600"><span>J'aime</span><span>Commenter</span><span>Envoyer</span></div>`+tx
  :au+tx+vi+`<div class="ac">${(R==="LinkedIn"?["J'aime","Commenter","Republier","Envoyer"]:["J'aime","Commenter","Partager"]).map(x=>`<span>${x}</span>`).join("")}</div>`;
 return `<div class="publications-ph"><div class="sb"><span>9:41</span><i></i><span style="font-size:12px">5G</span></div><div class="rn">${R}</div><div style="min-height:400px">${fil}</div><div class="hb"><i></i></div></div>`}

function fiche(r,choix){const f=r.fields;const publie=sel(f[F.statut])==="Publié";const texteOk=f[F.texteOk]===true,photoOk=f[F.photoOk]===true,prog=f[F.aPublier]===true;
 const tM=txt(r,F.meta),tL=txt(r,F.li),aTexte=!!(tM||tL),crochets=tM.includes("[")||tL.includes("[");
 const canaux=(f[F.canaux]||[]).map(sel),medias=f[F.media]||[],retouche=txt(r,F.retouche),date=f[F.date]||"",idee=txt(r,F.idee);
 const cls=texteOk?"ok":aTexte?"prop":"",eti=texteOk?'<em style="color:var(--green)">Validé</em>':aTexte?'<em style="color:#C9784A">Proposition</em>':"";
 const bloquant=[];if(!texteOk)bloquant.push("valider le texte");if(!photoOk)bloquant.push("valider la photo");if(!canaux.length)bloquant.push("choisir un canal");if(S.quand==="date"&&!S.dateChoisie)bloquant.push("choisir une date");
 const e=etat(r),g=gestion(r);const dis=publie?" disabled":"";
 const et=(n,t,ok,mot,body)=>`<section class="publications-et" data-et="${n}"><h3><span class="no${ok?" ok":""}">${ok?"✓":n}</span>${t}${ok&&mot?`<small>${mot}</small>`:""}</h3>${body}</section>`;
 const airt=`https://airtable.com/${B.BASE}/${T}/${r.id}`;
 let dep;
 if(publie)dep=`<div style="font-size:14.5px"><b>Publié le ${esc(dateLongue(date))}</b>${txt(r,F.detail)?`<div class="hint" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}${txt(r,F.lien)?`<a class="btn" style="margin-top:10px" href="${esc(txt(r,F.lien))}" target="_blank" rel="noopener">Voir le post</a>`:""}</div>`;
 else if(prog)dep=`<div class="dep">${date&&date>B.iso()?"Programmé pour le "+esc(dateLongue(date)):"Part au prochain passage"}</div>${txt(r,F.detail)?`<div class="hint" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}<div class="row"><button class="btn" data-act="annulerDepart">Annuler le départ</button></div>`;
 else dep=`<div class="seg" role="tablist" aria-label="Quand publier"><button aria-pressed="${S.quand==="maintenant"}" data-quand="maintenant" style="min-height:40px">Publier maintenant</button><button aria-pressed="${S.quand==="date"}" data-quand="date" style="min-height:40px">Programmer</button></div>
  ${S.quand==="date"?`<label class="f">Date de publication<input type="date" data-dc min="${B.iso()}" value="${esc(S.dateChoisie)}" style="max-width:220px;min-height:44px"></label>`:""}
  <div class="row" style="margin-top:14px"><button class="btn y" data-act="finaliser"${bloquant.length?" disabled style=\"opacity:.45\"":""}>${S.quand==="date"?"Finaliser et programmer":"Finaliser et publier"}</button></div>
  ${bloquant.length?`<div class="hint">Avant de finaliser : ${esc(bloquant.join(", "))}.</div>`:""}`;
 let cta="";if(!publie&&!prog){
  if(!texteOk)cta=aTexte&&!crochets?`<button class="btn y" data-act="texteOk">Valider le texte</button>`:`<button class="btn y" data-go-et="2">Écrire le texte</button>`;
  else if(!photoOk)cta=medias.length?`<button class="btn y" data-act="photoOk">Valider la photo</button>`:`<a class="btn y" href="${airt}" target="_blank" rel="noopener">Ajouter une photo</a>`;
  else if(!canaux.length)cta=`<button class="btn y" data-go-et="1">Choisir un canal</button>`;
  else if(S.quand==="date"&&!S.dateChoisie)cta=`<button class="btn y" data-go-et="4">Choisir une date</button>`;
  else cta=`<button class="btn y" data-act="finaliser">${S.quand==="date"?"Finaliser et programmer":"Finaliser et publier"}</button>`}
 return `<div class="publications-det"><div class="publications-main">
  <label class="sr" style="position:absolute;left:-9999px" for="pub-tt">Titre de travail</label><input id="pub-tt" class="tt" data-f="${F.titre}" value="${esc(txt(r,F.titre))}"${dis}>
  <div class="row" style="margin:6px 0 14px"><span class="pill ${e.p}">${esc(e.nom)}</span>${sel(f[F.serie])?`<span class="pill">${esc(sel(f[F.serie]))}</span>`:""}${sel(f[F.format])?`<span class="pill">${esc(sel(f[F.format]))}</span>`:""}
   <div class="seg" aria-label="Gestionnaire" style="margin-left:auto">${Object.keys(GEST).map(n=>`<button data-gest="${n}" aria-pressed="${g===n}" style="min-height:36px${g===n?";color:"+GEST[n].c+";font-weight:700":""}">${n}</button>`).join("")}</div></div>
  ${et(1,"L'idée",!!idee,"",`<label class="f">Ce que tu veux raconter<small>Quelques mots suffisent. Claude en tire une proposition de texte à son prochain passage.</small><textarea rows="3" data-f="${F.idee}"${dis}>${esc(idee)}</textarea></label>
   <label class="f" style="margin-top:14px">Canaux</label><div class="row" style="margin-top:6px">${choix.map(c=>`<button class="chip" data-canal="${esc(c)}" aria-pressed="${canaux.includes(c)}"${dis}>${canaux.includes(c)?"✓ ":""}${esc(c)}</button>`).join("")}</div>
`)}
  ${et(2,"Le texte",texteOk,"Validé",`<label class="f">LinkedIn ${eti}<small>Un peu plus corporate. Vide, LinkedIn reprend le texte Facebook et Instagram.</small><textarea rows="6" class="${cls}" data-f="${F.li}" data-tx${dis}>${esc(tL)}</textarea></label>
   <label class="f">Facebook et Instagram ${eti}<small>Plus flashy. Le twist en première ligne.</small><textarea rows="6" class="${cls}" data-f="${F.meta}" data-tx${dis}>${esc(tM)}</textarea></label>
   ${publie?"":retouche?`<div class="ret" style="margin-top:14px"><b>Retouche en attente</b><div style="white-space:pre-wrap;margin-top:4px">${esc(retouche)}</div><div class="row"><button class="btn" data-act="annulerRetouche">Annuler la retouche</button></div></div>`
   :`<label class="f" style="margin-top:14px">Ce qu'il faut changer<textarea rows="2" data-prompt placeholder="Plus court, commence par le pont, enlève la dernière phrase">${esc(S.prompt)}</textarea></label>
    <div class="row"><button class="btn" data-act="retouche"${S.prompt.trim()?"":" disabled style=\"opacity:.45\""}>Demander la retouche</button><button class="btn${texteOk?"":" y"}" data-act="texteOk"${!aTexte||crochets?" disabled style=\"opacity:.45\"":""}>${texteOk?"Retirer la validation":"Valider le texte"}</button></div>
    ${crochets?'<div class="hint">Il reste des passages entre crochets à écrire.</div>':""}`}`)}
  ${et(3,"La photo",photoOk,"Validée",`<div class="hint" style="margin:0">${medias.length?(medias.length>1?"Le visuel retenu est dans l'aperçu ("+medias.length+" médias joints, le premier part).":"Le visuel est dans l'aperçu."):"Pas encore de photo ni de vidéo sur cette publication."}</div>
   ${publie?"":`<div class="row"><a class="btn" href="${airt}" target="_blank" rel="noopener">Ajouter ou changer les photos</a>${txt(r,F.kdrive)?`<a class="btn" href="${esc(txt(r,F.kdrive))}" target="_blank" rel="noopener">Photos kDrive</a>`:""}<button class="btn${photoOk?"":" y"}" data-act="photoOk"${medias.length?"":" disabled style=\"opacity:.45\""}>${photoOk?"Retirer la validation":"Valider la photo"}</button></div>`}`)}
  ${et(4,"Le départ",prog||publie,publie?"Publié":"Programmé",dep)}
 </div><div class="publications-apercu"><div class="seg" style="display:flex" role="tablist" aria-label="Aperçu sur iPhone">${RESEAUX.map(n=>`<button style="flex:1;min-height:40px" data-res="${n}" aria-pressed="${S.reseau===n}">${n}</button>`).join("")}</div>${telephone(r)}</div>${cta?`<div class="pub-cta">${cta}</div>`:""}</div>`}

B.page("publications",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>Publications</h1></div><div class="publications-g">${'<div class="sk" style="height:440px;border-radius:12px"></div>'.repeat(6)}</div>`;
 const [pubs,projs]=await Promise.all([B.lire(T,{},{frais:1}),B.lire(TP,{"fields[]":[P.code,P.nom,P.photos]}).catch(()=>[])]);
 const pp={};projs.forEach(p=>{const ph=(p.fields[P.photos]||[])[0];pp[p.id]={code:p.fields[P.code]||"",nom:p.fields[P.nom]||"",photo:ph?(ph.thumbnails&&ph.thumbnails.large&&ph.thumbnails.large.url)||ph.url:null}});
 const choix=[...new Set(["LinkedIn","Facebook","Instagram",...pubs.flatMap(r=>(r.fields[F.canaux]||[]).map(sel))])];
 // ordre : celles qui attendent Benjamin d'abord, puis validées, puis idées ; à statut égal, ordre prévu (date), sans date ensuite
 const RANG={"À valider":0,"Validé":1,"Idée":2};
 const ordre=(a,b)=>(RANG[etat(a).nom]-RANG[etat(b).nom])||((a.fields[F.date]||"9999").localeCompare(b.fields[F.date]||"9999"))||(txt(a,F.titre).localeCompare(txt(b,F.titre),"fr"));

 function dessiner(){
  const avecTexte=pubs.filter(r=>texteDe(r).trim()&&(!S.qui||gestion(r)===S.qui)); // sans texte = pas de tuile
  const nonPub=avecTexte.filter(r=>sel(r.fields[F.statut])!=="Publié").sort(ordre);
  const publies=avecTexte.filter(r=>sel(r.fields[F.statut])==="Publié").sort((a,b)=>(b.fields[F.date]||"").localeCompare(a.fields[F.date]||""));
  el.innerHTML=`<div class="ph"><h1>Publications</h1><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="seg" role="group" aria-label="Qui">${[["","Tous"],["Héloïse","Héloïse"],["Benjamin","Benjamin"]].map(([k,l])=>`<button data-qp="${k}" aria-pressed="${(S.qui||"")===k}" style="min-height:40px">${k?`<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${GEST[k].c};margin-right:6px"></i>`:""}${l}</button>`).join("")}</div><button class="btn" data-nouv style="min-height:44px">+ Nouvelle publication</button></div></div>
  ${nonPub.length?`<div class="publications-g">${nonPub.map(r=>tuile(r,pp)).join("")}</div>`:`<div class="empty">Aucune publication proposée.</div>`}
  ${publies.length?`<details class="publications-pub"${S.publies?" open":""}><summary>Publiées · ${publies.length}</summary><div class="publications-g">${publies.map(r=>tuile(r,pp)).join("")}</div></details>`:""}`;
  el.querySelectorAll(".publications-t").forEach(b=>b.onclick=e=>{const x=e.target.closest("[data-del]");if(x){e.stopPropagation();suppr(x.dataset.del);return}ouvrir(b.dataset.id)});
  el.querySelector("[data-nouv]").onclick=nouvelle;
  el.querySelectorAll("[data-qp]").forEach(b=>b.onclick=()=>{S.qui=b.dataset.qp||null;try{localStorage.setItem("bega_pub_qui",S.qui||"")}catch(_){}dessiner()});
  const d=el.querySelector(".publications-pub");if(d)d.ontoggle=()=>{S.publies=d.open};
 }

 // suppression directe depuis la tuile (la croix au survol), annulable par « Revenir en arrière »
 async function suppr(id,ok){const i=pubs.findIndex(x=>x.id===id);if(i<0)return;const r=pubs[i];
  if(!ok){const s=B.sheet(`<h2>Supprimer cette publication ?</h2><p style="font-size:15px">« ${B.esc(txt(r,F.titre)||"sans titre")} »</p><div class="meta">On peut encore la récupérer avec « Revenir en arrière ».</div>
   <div class="row"><button class="btn" id="sp-non">Non, garder</button><button class="btn" id="sp-oui" style="background:#C2410C;color:#fff;border-color:#C2410C">Oui, supprimer</button></div>`);
   s.querySelector("#sp-non").onclick=()=>B.closeSheet();s.querySelector("#sp-oui").onclick=()=>{B.closeSheet();suppr(id,true)};return}
  pubs.splice(i,1);dessiner();
  try{await B.supprimer(T,id,{prev:r.fields,label:"Publication « "+(txt(r,F.titre)||"sans titre").slice(0,30)+" » supprimée"})}catch(_){pubs.splice(i,0,r);dessiner();B.toast("Pas pu supprimer")}}
 async function maj(r,fields,label){const prev={};Object.keys(fields).forEach(k=>prev[k]=r.fields[k]===undefined?null:r.fields[k]);
  try{await B.ecrire(T,r.id,fields,{label,prev});Object.keys(fields).forEach(k=>{const v=fields[k];if(v===null||v===false||v==="")delete r.fields[k];else r.fields[k]=v});}
  catch(_){B.toast("La modification n'a pas été enregistrée. Vérifie la connexion.")}
  dessiner();if(S.ouvert===r.id&&!document.getElementById("sheet").hidden)ouvrir(r.id,true)}

 async function nouvelle(){const f={[F.titre]:"Nouvelle publication",[F.statut]:"Idée"};
  try{const rec=await B.creer(T,f,{label:"Publication créée"});if(!rec)return;rec.fields=rec.fields||f;pubs.push(rec);dessiner();ouvrir(rec.id)}
  catch(_){B.toast("La publication n'a pas été créée. Vérifie la connexion.")}}

 function ouvrir(id,garder){const r=pubs.find(x=>x.id===id);if(!r)return;
  if(!garder||S.ouvert!==id){S.quand="maintenant";S.dateChoisie="";S.prompt=""}S.ouvert=id;
  const sc=document.getElementById("sheetIn").scrollTop;
  const s=B.sheet(fiche(r,choix));if(garder)s.scrollTop=sc;
  const tt=s.querySelector(".tt");tt.onchange=()=>{const v=tt.value.trim();if(v!==txt(r,F.titre))maj(r,{[F.titre]:v},"Titre modifié")};
  s.querySelectorAll("textarea[data-f]").forEach(t=>t.onchange=()=>{const k=t.dataset.f;if(t.value===txt(r,k))return;
   const fl={[k]:t.value};let lab="Angle modifié";if(t.hasAttribute("data-tx")){fl[F.texteOk]=false;lab=(k===F.li?"Texte LinkedIn":"Texte Facebook et Instagram")+" modifié"}maj(r,fl,lab)});
  s.querySelectorAll("[data-canal]").forEach(b=>b.onclick=()=>{const c=b.dataset.canal,cur=(r.fields[F.canaux]||[]).map(sel);const on=cur.includes(c);
   maj(r,{[F.canaux]:on?cur.filter(x=>x!==c):cur.concat([c])},(on?"Canal retiré : ":"Canal ajouté : ")+c)});
  s.querySelectorAll("[data-gest]").forEach(b=>b.onclick=()=>{if(sel(r.fields[F.gest])===b.dataset.gest)return;maj(r,{[F.gest]:b.dataset.gest},"Gestionnaire : "+b.dataset.gest)});
  const pr=s.querySelector("[data-prompt]");if(pr)pr.oninput=()=>{S.prompt=pr.value;const b=s.querySelector('[data-act="retouche"]');b.disabled=!S.prompt.trim();b.style.opacity=S.prompt.trim()?"":".45"};
  s.querySelectorAll("[data-quand]").forEach(b=>b.onclick=()=>{S.quand=b.dataset.quand;if(S.quand==="date"&&!S.dateChoisie&&r.fields[F.date])S.dateChoisie=r.fields[F.date];ouvrir(id,true)});
  const dc=s.querySelector("[data-dc]");if(dc)dc.onchange=()=>{S.dateChoisie=dc.value;ouvrir(id,true)};
  s.querySelectorAll("[data-res]").forEach(b=>b.onclick=()=>{S.reseau=b.dataset.res;ouvrir(id,true)});
  const mo=s.querySelector("[data-more]");if(mo)mo.onclick=()=>{const t=mo.previousElementSibling;const o=t.classList.toggle("clamp");mo.textContent=o?"… voir plus":"voir moins"};
  const A={annulerDepart:()=>maj(r,{[F.aPublier]:false},"Départ annulé"),
   finaliser:()=>maj(r,{[F.aPublier]:true,[F.date]:S.quand==="date"?S.dateChoisie:B.iso(),[F.statut]:"Prêt"},S.quand==="date"?"Programmé le "+B.fShort(S.dateChoisie):"Finalisé, part au prochain passage"),
   annulerRetouche:()=>maj(r,{[F.retouche]:""},"Retouche annulée"),
   retouche:()=>{const p=S.prompt.trim();S.prompt="";maj(r,{[F.retouche]:p,[F.texteOk]:false},"Retouche demandée")},
   texteOk:()=>maj(r,{[F.texteOk]:!(r.fields[F.texteOk]===true)},r.fields[F.texteOk]===true?"Validation du texte retirée":"Texte validé"),
   photoOk:()=>maj(r,{[F.photoOk]:!(r.fields[F.photoOk]===true)},r.fields[F.photoOk]===true?"Validation de la photo retirée":"Photo validée")};
  s.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{if(!b.disabled)A[b.dataset.act]()});
  s.querySelectorAll("[data-go-et]").forEach(b=>b.onclick=()=>{const t=s.querySelector(`[data-et="${b.dataset.goEt}"]`);if(!t)return;t.scrollIntoView({behavior:"smooth",block:"start"});const f=t.querySelector("textarea,input");if(f)setTimeout(()=>f.focus({preventScroll:true}),350)});
 }
 dessiner();
 if(S.ouvert&&!document.getElementById("sheet").hidden&&pubs.find(x=>x.id===S.ouvert))ouvrir(S.ouvert,true);
}});
})();
