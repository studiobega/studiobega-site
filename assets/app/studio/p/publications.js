/* Publications — les posts BEGA proposés (porté de l'interface Airtable « Publications », publications.tsx), version simplifiée du 4 déc. 2026.
   Table Publications (tblof4gKtY01Sa8Jx). La page = des tiroirs par type (23 déc.), et dedans des tuiles : image (média, sinon photo du dossier, sinon gris uni),
   titre, phrase d'appel (1re ligne du texte), extrait, un seul statut (Idée · À valider · Validé). TOUTES les publications non publiées
   sont affichées, avec ou sans date — sauf celles sans texte (pas de tuile). Tuiles verticales 4:5 ; sans visuel, vignette générée
   (teinte paysage stable selon l'id, phrase d'appel en Bodoni italique, BEGA + point jaune). Les publiées : section repliée en bas. Clic = fiche (texte complet, actions annulables). */
(()=>{const B=window.BEGA;
const T="tblof4gKtY01Sa8Jx",TP="tbl8SvCW4xtd7LtuT";
const F={titre:"fldFAM97RZtGdpdjD",serie:"fldXfppK4faUXW5kR",statut:"fldJELbu4lUgbXT5w",date:"fldvhwRG44u4gxr8x",projet:"fldfosSSVkoMV7hQL",idee:"fldZbUhrFgnfsRtDW",
 meta:"fldiFCI8TWv28qo6p",media:"fldBsXbLaqaJVNt1x",format:"fldfJbMZ36lVSqEht",canaux:"fldawm2T1J7RXTal7",lien:"fldagsf9r8fTSE20E",li:"fldpsiTe5BFnp9lrn",
 aPublier:"fldJLjjwL6tpVyCAZ",detail:"fldop6akJzSvNYk3U",texteOk:"fldcInQNJgraxyuDv",photoOk:"fldnJLd9Jw4rMnhit",retouche:"fldarknh7Yvn1bPgV",kdrive:"fldqwOH30K4rEde89",gest:"fldnnN6jDPP3sPl6z"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",photos:"fldBkgAi6Se1YqZ3l"};
const GEST={"Héloïse":{c:"var(--blue)",g:["#C9D6E6","#5E7F9A"],soft:"rgba(94,127,154,.13)"},"Benjamin":{c:"#C9784A",g:["#F0C3A5","#C9784A"],soft:"rgba(201,120,74,.13)"}};
// les tiroirs (23/12) : un type de publication par tiroir = la Série d'Airtable, sous le nom que Benjamin lui donne.
// v:1 = le tiroir sépare les vidéos des photos (lecture de lieu, projet).
const TYPES=[{s:"BEGA & Partenaire",n:"Partenariat"},{s:"Projet",n:"Projet",v:1},{s:"Révéler le lieu",n:"Lecture de lieu",v:1},{s:"Proposition de lieu",n:"Proposition de lieu"},{s:"L'intérieur",n:"Intérieur"},{s:"Presse",n:"Presse"},{s:"Hors série",n:"Hors série"}];
const typeDe=r=>{const x=sel(r.fields[F.serie]);if((!x||x==="Hors série")&&/^Lieu du jour/i.test(String(r.fields[F.titre]||"")))return TYPES[2];return TYPES.find(t=>t.s===x)||TYPES[TYPES.length-1]};
const enVideo=r=>/vid[ée]o/i.test(sel(r.fields[F.format])||"");
let FERMES=(()=>{try{return JSON.parse(localStorage.getItem("bega_pub_tiroirs")||"{}")}catch(_){return{}}})();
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
// les posts en ligne et leurs chiffres viennent de la table « Posts » (la même que l'Analyse) : reliés à leur fiche par « Publication ».
const TPO="tblgCN5sRdzDjbzWP",FO={t:"fldqUwaxVEgewlmXh",d:"fldUlJOuitz7w3Nzw",r:"fldWJNPztLZrZydnT",g:"flddJDirZhKLgMtFp",v:"fldJB1RJsfXcNHUwD",i:"fldCArbKAFXed6zN0",l:"fldvtxSSHu0NZpm1K",p:"fldvR1IYiunLbUW78"};
const nbf=v=>Math.round(v).toLocaleString("fr-BE").replace(/[\u202f.]/g,"\u00a0"),LIEU={"Facebook profil":"Facebook, mon profil","LinkedIn":"LinkedIn, mon profil","Facebook page":"Facebook, page BEGA","Instagram":"Instagram BEGA"};
const enLigne=id=>(S.posts||[]).filter(p=>(p[FO.p]||[]).some(x=>(x&&x.id||x)===id)).map(p=>({r:B.sel(p[FO.r]),g:p[FO.g]||"",d:p[FO.d],v:p[FO.v],i:p[FO.i],l:p[FO.l]||""}));
const vuesDe=id=>{const L=enLigne(id).filter(p=>p.v!=null&&p.r!=="Instagram");return L.length?L.reduce((s,p)=>s+p.v,0):null};
// la liste « Déjà publiés » : une ligne par publication, tous réseaux réunis ; les partages en groupe comptent avec leur post
const netp=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"").slice(0,14);
function listePub(pubs){const L=[],par={};const tri=[...(S.posts||[])].filter(p=>p[FO.d]).sort((a,b)=>(a[FO.g]?1:0)-(b[FO.g]?1:0)||(a[FO.d]<b[FO.d]?1:-1));
 tri.forEach(p=>{const id=(p[FO.p]||[]).map(x=>x&&x.id||x)[0],r=B.sel(p[FO.r]),t=p[FO.t]==="Sans texte"?"":p[FO.t]||"",k=netp(t);
  let o=id?par[id]:L.find(x=>!x.id&&(p[FO.g]?x.d===p[FO.d]&&!x.seul&&k&&x.k===k:k.length>5&&x.k===k&&!x.R[r]&&Math.abs(new Date(x.d)-new Date(p[FO.d]))<=4*864e5));
  if(!o){const f=id&&pubs.find(x=>x.id===id);o={id:f?id:null,t:(f&&txt(f,F.titre))||t||"Sans texte",k,d:p[FO.d],R:{},v:0,vu:false,n:0,l:p[FO.l]||"",seul:!!p[FO.g]};L.push(o);if(id)par[id]=o}
  if(p[FO.g]){o.n++;o.gr=o.gr||p[FO.g]}else o.R[r]=1;if(p[FO.d]<o.d&&!p[FO.g])o.d=p[FO.d];if(p[FO.v]!=null&&r!=="Instagram"){o.v+=p[FO.v];o.vu=true}if(!o.l&&p[FO.l])o.l=p[FO.l]});
 return L.sort((a,b)=>a.d<b.d?1:-1)}
const COURTR={"Facebook profil":"Facebook","LinkedIn":"LinkedIn","Facebook page":"Page","Instagram":"Instagram"};
function lignePub(o){const ou=[...Object.keys(COURTR).filter(k=>o.R[k]).map(k=>COURTR[k]),o.n?(o.seul?o.gr:o.n+" groupe"+(o.n>1?"s":"")):""].filter(Boolean).join(" · "),x=`<time>${esc(B.fShort(o.d))}<small>${o.d.slice(0,4)}</small></time><span class="pl-t"><b>${esc(o.t)}</b><small>${esc(ou)}</small></span><span class="pl-v">${o.vu?nbf(o.v)+"<small>vues</small>":""}</span>`;
 return o.id?`<button class="pl" data-po="${o.id}">${x}</button>`:o.l?`<a class="pl" href="${esc(o.l)}" target="_blank" rel="noopener">${x}</a>`:`<div class="pl">${x}</div>`}
function chiffres(r){const L=enLigne(r.id);if(!L.length)return"";const O=Object.keys(LIEU);
 const lig=(n,p)=>{const x=`<span>${esc(n)}</span><span class="pd-mut">${p.v==null?"en ligne":nbf(p.v)+(p.r==="Instagram"?" personnes":" vues")}${p.i?" · "+nbf(p.i)+" interactions":""}</span>`;return p.l?`<a class="pd-r pd-po" href="${esc(p.l)}" target="_blank" rel="noopener">${x}</a>`:`<div class="pd-r">${x}</div>`};
 const G=L.filter(p=>p.g).sort((a,b)=>(b.v||0)-(a.v||0));
 return L.filter(p=>!p.g).sort((a,b)=>O.indexOf(a.r)-O.indexOf(b.r)).map(p=>lig(LIEU[p.r]||p.r,p)).join("")+(G.length?`<details class="pd-gr"><summary class="pd-r"><span>Facebook, ${G.length} partage${G.length>1?"s":""} en groupe</span><span class="pd-mut">${nbf(G.reduce((s,p)=>s+(p.v||0),0))} vues</span></summary>${G.map(p=>lig(p.g,p)).join("")}</details>`:"")}
function appel(r){const L=texteDe(r).split("\n").map(s=>s.trim()).filter(Boolean);return{ph:L[0]||"",reste:L.slice(1).join(" ")}}
const dateLongue=s=>{const d=B.dd(s);return d?B.J[d.getDay()]+" "+d.getDate()+" "+B.M[d.getMonth()]+" "+d.getFullYear():"Sans date"};

function css(){if(document.getElementById("css-publications"))return;const s=document.createElement("style");s.id="css-publications";s.textContent=`
.publications-g{display:grid;gap:22px 18px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.publications-t{position:relative}.pub-q{position:absolute;right:10px;bottom:10px;top:auto;left:auto;z-index:3;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:9.5px;font-weight:600;line-height:1;padding:0;box-shadow:0 0 0 3px rgba(255,255,255,.88)}.pub-x{position:absolute;top:8px;right:8px;z-index:3;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.92);border:1px solid rgba(21,22,19,.12);display:grid;place-items:center;color:#151613;opacity:0;transition:opacity .12s}.publications-t:hover .pub-x,.publications-t:focus-within .pub-x{opacity:1}.pub-x:hover{color:#C2410C;border-color:#C2410C}@media (hover:none){.pub-x{opacity:.85}}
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
.pub-ti{border-top:.5px solid var(--sep)}.pub-ti>summary{cursor:pointer;list-style:none;min-height:60px;display:flex;align-items:center;gap:12px;font-size:19px;font-weight:700;letter-spacing:-.01em}
.pub-ti>summary::-webkit-details-marker{display:none}.pub-ti>summary em{font-style:normal;font-size:14px;font-weight:500;color:var(--mut);letter-spacing:0}
.pub-ti>summary::after{content:"";width:8px;height:8px;border-right:1.8px solid var(--mut);border-bottom:1.8px solid var(--mut);transform:rotate(-45deg);margin:0 6px 0 auto;transition:transform .2s}.pub-ti[open]>summary::after{transform:rotate(45deg)}
.pub-ti>div{padding:4px 0 34px}.pub-ti h3.pub-sg{font-size:14px;font-weight:600;color:var(--mut);margin:0 0 10px}.pub-ti h3.pub-sg:not(:first-child){margin-top:26px}.pub-ti .pub-r{color:var(--mut);font-size:15px;margin:0}
.pd-r select{font:inherit;font-size:15.5px;border:0;background:transparent;text-align:right;min-height:40px;color:var(--ink);cursor:pointer}
.publications-t .pub-q{top:10px;left:10px;right:auto;bottom:auto}.publications-t .ac{border:0!important;border-radius:0!important;background:none}
@media (min-width:701px){.pub-ti .publications-g{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.pub-ti .publications-t .im{aspect-ratio:1/1}}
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
.publications-det .tt{background:transparent!important;padding-left:0!important}.publications-det .tt:focus{box-shadow:none!important}
.publications-ph .ac{display:flex!important;flex-direction:row!important}

/* fiche d'une publication (6 déc. 2026) : feuille iOS — en-tête, avancement, sections groupées, aperçu, une action épinglée */
.sheet>div:has(.pd){max-width:1000px;padding:0!important;display:flex;flex-direction:column}
.sheet>div:has(.pd)>.x{position:absolute;right:16px;top:16px;z-index:5}
.pd{display:flex;flex-direction:column;min-height:100%}
.pd-h{padding:26px 64px 14px 24px}
.pd .tt{display:block;width:100%;resize:none;overflow:hidden;font-size:26px;font-weight:700;letter-spacing:-.025em;line-height:1.15;padding:0!important;background:transparent!important;border-radius:0!important;field-sizing:content}
.pd .tt:focus{box-shadow:none!important}
.pd-meta{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:13px}
.pd-mut{color:var(--mut)}
#p-publications .pl-l{border-top:.5px solid var(--sep)}
#p-publications .pl{display:grid;grid-template-columns:74px minmax(0,1fr) auto;gap:14px;align-items:center;width:100%;min-height:54px;padding:8px 4px;border:0;border-bottom:.5px solid var(--sep);background:none;font:inherit;color:inherit;text-align:left;text-decoration:none}
#p-publications button.pl,#p-publications a.pl{cursor:pointer}#p-publications button.pl:hover,#p-publications a.pl:hover{background:rgba(118,118,128,.06)}
#p-publications .pl time{font-size:14px;font-variant-numeric:tabular-nums}#p-publications .pl small{display:block;font-size:12.5px;font-weight:400;color:var(--mut);line-height:1.35}
#p-publications .pl b{display:block;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#p-publications .pl-t small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#p-publications .pl-v{text-align:right;font-size:17px;font-variant-numeric:tabular-nums}
#p-publications .pl-p{font:inherit;font-size:15px;font-weight:500;background:none;border:0;padding:14px 4px;min-height:48px;cursor:pointer;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
@media(max-width:700px){#p-publications .pl{grid-template-columns:58px minmax(0,1fr) auto;gap:10px}#p-publications .pl b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}}
.pd-gr summary{cursor:pointer;list-style:none}.pd-gr summary::-webkit-details-marker{display:none}.pd-gr summary span:first-child::after{content:"›";display:inline-block;margin-left:7px;color:var(--mut);transition:transform .15s}.pd-gr[open] summary span:first-child::after{transform:rotate(90deg)}.pd-gr>.pd-r{padding-left:28px;font-size:14px;min-height:40px}.pd-r>.pd-mut{flex:none;font-size:14px;font-variant-numeric:tabular-nums}
.pd-prog{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
.pd-prog span{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:var(--mut);background:var(--fill2);border-radius:999px;padding:4px 10px}
.pd-prog span.on{color:#3A5A42;background:rgba(77,101,83,.12)}
.pd-body{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:28px;padding:4px 24px 24px;align-items:start}
.pd-s{margin-bottom:22px}
.pd-s>header{display:flex;justify-content:space-between;align-items:baseline;padding:0 4px 7px;font-size:13px;font-weight:600;color:var(--mut)}
.pd-s>header em{font-style:normal;font-weight:600;color:var(--mut);display:inline-flex;align-items:center;gap:4px}
.pd-s>header em.ok{color:#3A5A42}
.pd-g{background:var(--fill2);border-radius:14px;overflow:hidden}
.pd-g>*+*{box-shadow:inset 0 .5px 0 var(--sep)}
.pd-foot{margin:7px 4px 0;font-size:12.5px;color:var(--mut)}
.pd-f{display:block;padding:11px 14px 4px}
.pd-l{display:block;font-size:13px;font-weight:600}.pd-l small{display:block;font-weight:400;color:var(--mut);font-size:12px;margin-top:1px}
.pd-f textarea{display:block;width:100%;margin:6px -12px 0;width:calc(100% + 24px);background:transparent!important;font-size:16px;line-height:1.5;resize:vertical;min-height:2.6em}
.pd-f textarea:focus{background:#fff!important}
.pd-r{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;padding:8px 14px;width:100%;border:0;background:none;font:inherit;font-size:15.5px;text-align:left;color:var(--ink);text-decoration:none}
button.pd-r,a.pd-r{cursor:pointer}button.pd-r:active,a.pd-r:active{background:rgba(118,118,128,.12)}
.pd-ck svg{color:#1D1D1F}
.pd-lk{border:0;background:none;font:inherit;font-weight:600;color:#1D1D1F;cursor:pointer;padding:0;text-decoration:none}
a.pd-r.pd-lk span{color:var(--faint);font-size:20px;font-weight:400}
.pd-lk[disabled]{opacity:.35}
.pd-r.pd-lk{padding:8px 14px}
.pd .pd-r .seg{flex-wrap:nowrap}.pd [data-quand]{flex:1!important}.pd-r>.seg:has([data-quand]){flex:1;width:100%}
.pd-rm{color:var(--red)!important;font-weight:500}
.pd-gest .seg button{display:inline-flex;align-items:center;gap:6px;padding:5px 12px}.pd-gest .seg i{width:7px;height:7px;border-radius:50%}
.pd-ia input{flex:1;background:transparent!important;padding:4px 0!important;font-size:15.5px}
.pd-ret span{font-size:14.5px;white-space:pre-wrap}
.pd-r input[type=date]{max-width:180px;text-align:right}
.pd-ap{position:sticky;top:20px}
.pd-ap .publications-ph{max-width:none;border:1px solid #E5E5EA;border-radius:36px;margin-top:12px}
.pub-cta{position:sticky;bottom:0;margin-top:auto;padding:12px 24px calc(12px + env(safe-area-inset-bottom));display:flex;justify-content:flex-end;
 background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,.9));backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);border-top:.5px solid var(--sep);z-index:4}
.pub-cta .btn{min-height:44px;min-width:200px;justify-content:center;font-size:16px}
@media (max-width:820px){
 .sheet>div:has(.pd){height:calc(100dvh - 10px - env(safe-area-inset-top));max-height:none;border-radius:22px 22px 0 0!important}
 .pd-h{padding:30px 58px 10px 16px}.pd .tt{font-size:24px}
 .pd-body{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:4px 16px 8px}
 .pd-col{display:contents}
 .pd-ap{order:-1;position:static;margin:4px 0 20px;align-self:stretch}
 .pd-ap>.seg{display:none!important}
 .pd-ap .publications-ph{border:0;border-radius:14px;margin:0;background:none}
 .pd-ap .publications-ph>:is(.sb,.rn,.hb){display:none}
 .pd-ap .publications-ph>div[style]{min-height:0!important}
 .pd-ap .publications-ph :is(.au,.tx,.more,.ac),.pd-ap .publications-ph>div>div[style*="gap:16px"]{display:none!important}
 .pd-ap .publications-ph .vi{border-radius:14px;aspect-ratio:4/5!important;max-height:50vh;width:100%}
 .pub-cta{padding:10px 16px calc(10px + env(safe-area-inset-bottom))}
 .pub-cta .btn{width:100%;min-height:50px;font-size:17px}
}
`;document.head.appendChild(s)}

function visuel(r,pp){const m=(r.fields[F.media]||[])[0];if(m&&urlMedia(m)&&!(estVideo(m)&&!(m.thumbnails&&m.thumbnails.large)))return urlMedia(m);
 for(const id of r.fields[F.projet]||[]){const p=pp[id];if(p&&p.photo)return p.photo}return null}
// vignette générée : teinte douce de la palette paysage, stable selon l'id
const TEINTES=["#B9C7B2","#C9D6E6","#D8D2C2","#D9C8E3"];
const teinte=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return TEINTES[Math.abs(h)%TEINTES.length]};
function tuile(r,pp){const src=visuel(r,pp),e=etat(r),a=appel(r),gq=gestion(r);
 return `<button class="publications-t" data-id="${r.id}"><span class="pub-q" style="background:${GEST[gq].c}" title="${gq}">${gq[0]}</span><span class="pub-x" data-del="${r.id}" role="button" aria-label="Supprimer la publication" title="Supprimer"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span><div class="im" style="background:${teinte(r.id)}"><div class="publications-v" aria-hidden="true"><b>BEGA<i></i></b></div>${src?`<img src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">`:""}</div>
  <div class="bd"><h3 class="sj">${esc(txt(r,F.titre)||"Sans titre")}</h3>${(()=>{const ph=a.ph.trim(),brouillon=/^\[/.test(ph),idee=ph.replace(/^\[|\]$/g,"").replace(/^twist\s*(à écrire)?\s*:?\s*/i,"").trim();
   return !ph?`<div class="ac vide">Texte à écrire</div>`:brouillon?`<div class="ac vide">Texte à écrire · ${esc(idee)}</div>`:`<div class="ac">« ${esc(ph)} »</div>`})()}
  <div class="ft"><span class="mt">${esc([r.fields[F.date]?B.fShort(r.fields[F.date]):"Pas encore daté",enVideo(r)?"vidéo":""].filter(Boolean).join(" · "))}</span><span class="st ${e.p}">${esc(e.nom==="Publié"&&vuesDe(r.id)!=null?nbf(vuesDe(r.id))+" vues":e.nom)}</span></div></div></button>`}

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
 const e=etat(r),g=gestion(r);const dis=publie?" disabled":"";
 const airt=`https://airtable.com/${B.BASE}/${T}/${r.id}`;
 const OK=`<svg viewBox="0 0 16 16" width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 // une section = en-tête gris (titre + état à droite) puis un groupe arrondi, comme les réglages iOS
 const sec=(n,t,etat,body,foot)=>`<section class="pd-s" data-et="${n}"><header><span>${t}</span>${etat}</header><div class="pd-g">${body}</div>${foot?`<p class="pd-foot">${foot}</p>`:""}</section>`;
 const ok=m=>`<em class="ok">${OK}${m}</em>`,att=m=>`<em>${m}</em>`;
 const champ=(lab,sous,html)=>`<label class="pd-f"><span class="pd-l">${lab}${sous?`<small>${sous}</small>`:""}</span>${html}</label>`;
 const tEtat=texteOk?ok("Validé"):aTexte?att("Proposition"):att("À écrire");
 let dep;
 if(publie)dep=`<div class="pd-r"><span>Publié le ${esc(dateLongue(date))}</span>${txt(r,F.lien)?`<a class="pd-lk" href="${esc(txt(r,F.lien))}" target="_blank" rel="noopener">Voir le post</a>`:""}</div>${chiffres(r)}${txt(r,F.detail)&&!chiffres(r)?`<div class="pd-r pd-mut" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}`;
 else if(prog)dep=`<div class="pd-r"><span>${date&&date>B.iso()?"Programmé pour le "+esc(dateLongue(date)):"Part au prochain passage"}</span><button class="pd-lk" data-act="annulerDepart">Annuler</button></div>${txt(r,F.detail)?`<div class="pd-r pd-mut" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}`;
 else dep=`<div class="pd-r"><div class="seg" style="display:flex;width:100%"><button style="flex:1" aria-pressed="${S.quand==="maintenant"}" data-quand="maintenant">Maintenant</button><button style="flex:1" aria-pressed="${S.quand==="date"}" data-quand="date">Programmer</button></div></div>
  ${S.quand==="date"?`<label class="pd-r"><span>Date</span><input type="date" data-dc min="${B.iso()}" value="${esc(S.dateChoisie)}"></label>`:""}`;
 let cta="";if(!publie&&!prog){
  if(!texteOk)cta=aTexte&&!crochets?`<button class="btn y" data-act="texteOk">Valider le texte</button>`:`<button class="btn y" data-go-et="2">Écrire le texte</button>`;
  else if(!photoOk)cta=medias.length?`<button class="btn y" data-act="photoOk">Valider la photo</button>`:`<a class="btn y" href="${airt}" target="_blank" rel="noopener">Ajouter une photo</a>`;
  else if(!canaux.length)cta=`<button class="btn y" data-go-et="1">Choisir un canal</button>`;
  else if(S.quand==="date"&&!S.dateChoisie)cta=`<button class="btn y" data-go-et="4">Choisir une date</button>`;
  else cta=`<button class="btn y" data-act="finaliser">${S.quand==="date"?"Programmer":"Publier"}</button>`}
 const etapes=[["Texte",texteOk],["Photo",photoOk],["Canal",canaux.length>0],["Départ",prog||publie]];
 return `<div class="pd">
 <div class="pd-h">
  <label class="sr" style="position:absolute;left:-9999px" for="pub-tt">Titre de travail</label><textarea id="pub-tt" class="tt" rows="1" data-f="${F.titre}"${dis}>${esc(txt(r,F.titre))}</textarea>
  <div class="pd-meta"><span class="pill ${e.p}">${esc(e.nom)}</span>${[typeDe(r).n,sel(f[F.format])].filter(Boolean).map(x=>`<span class="pd-mut">${esc(x)}</span>`).join('<span class="pd-mut">·</span>')}</div>
  <div class="pd-prog" aria-label="Avancement">${etapes.map(([t,o])=>`<span class="${o?"on":""}">${o?OK:""}${t}</span>`).join("")}</div>
 </div>
 <div class="pd-body"><div class="pd-col">
  ${publie?sec(4,"En ligne",vuesDe(r.id)!=null?ok(nbf(vuesDe(r.id))+" vues"):ok("Publié"),dep):""}
  ${sec(1,"L'idée",idee?ok(""):"",`${champ("Ce que tu veux raconter","",`<textarea rows="2" data-f="${F.idee}" placeholder="Quelques mots suffisent"${dis}>${esc(idee)}</textarea>`)}
   <label class="pd-r"><span>Type</span><select data-type${dis}>${TYPES.map(t=>`<option value="${esc(t.s)}"${typeDe(r)===t?" selected":""}>${esc(t.n)}</option>`).join("")}</select></label>
   <div class="pd-r"><span>Format</span><div class="seg">${[["Photo","Photo"],["Carrousel","Carrousel"],["Vidéo courte (reel)","Vidéo"]].map(([k,l])=>`<button data-fmt="${k}" aria-pressed="${sel(f[F.format])===k||(l==="Vidéo"&&enVideo(r))}"${dis}>${l}</button>`).join("")}</div></div>
   <div class="pd-r pd-gest"><span>Gestion</span><div class="seg">${Object.keys(GEST).map(n=>`<button data-gest="${n}" aria-pressed="${g===n}"><i style="background:${GEST[n].c}"></i>${n}</button>`).join("")}</div></div>
   ${choix.map(c=>`<button class="pd-r pd-ck" data-canal="${esc(c)}" aria-pressed="${canaux.includes(c)}"${dis}><span>${esc(c)}</span>${canaux.includes(c)?OK:""}</button>`).join("")}`,"Claude tire une proposition de texte de l'idée à son prochain passage.")}
  ${sec(2,"Le texte",tEtat,`${champ("LinkedIn","Vide, LinkedIn reprend le texte Facebook et Instagram.",`<textarea rows="5" data-f="${F.li}" data-tx${dis}>${esc(tL)}</textarea>`)}
   ${champ("Facebook et Instagram","Le twist en première ligne.",`<textarea rows="5" data-f="${F.meta}" data-tx${dis}>${esc(tM)}</textarea>`)}
   ${publie?"":retouche?`<div class="pd-r pd-ret"><span><b>Retouche en attente</b><br>${esc(retouche)}</span><button class="pd-lk" data-act="annulerRetouche">Annuler</button></div>`
   :`<div class="pd-r pd-ia"><input data-prompt placeholder="Ce qu'il faut changer…" value="${esc(S.prompt)}"><button class="pd-lk" data-act="retouche"${S.prompt.trim()?"":" disabled"}>Retoucher</button></div>
    ${texteOk?`<button class="pd-r pd-lk pd-rm" data-act="texteOk">Retirer la validation</button>`:""}`}`,crochets?"Il reste des passages entre crochets à écrire.":"")}
  ${sec(3,"La photo",photoOk?ok("Validée"):medias.length?att("À valider"):att("Manquante"),`<div class="pd-r pd-mut">${medias.length?(medias.length>1?"Le premier des "+medias.length+" médias part, il est dans l'aperçu.":"Le visuel est dans l'aperçu."):"Pas encore de photo ni de vidéo."}</div>
   ${publie?"":`<a class="pd-r pd-lk" href="${airt}" target="_blank" rel="noopener">${medias.length?"Changer la photo":"Ajouter une photo"}<span>›</span></a>${txt(r,F.kdrive)?`<a class="pd-r pd-lk" href="${esc(txt(r,F.kdrive))}" target="_blank" rel="noopener">Photos kDrive<span>›</span></a>`:""}${photoOk?`<button class="pd-r pd-lk pd-rm" data-act="photoOk">Retirer la validation</button>`:""}`}`)}
  ${publie?"":sec(4,"Le départ",prog?ok("Programmé"):"",dep)}
 </div>
 <div class="publications-apercu pd-ap"><div class="seg" style="display:flex">${RESEAUX.map(n=>`<button style="flex:1" data-res="${n}" aria-pressed="${S.reseau===n}">${n}</button>`).join("")}</div>${telephone(r)}</div></div>
 ${cta?`<div class="pub-cta">${cta}</div>`:""}
</div>`}

B.page("publications",{charger:async(el,B)=>{css();
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><h1>Publication</h1></div><div class="publications-g">${'<div class="sk" style="height:440px;border-radius:12px"></div>'.repeat(6)}</div>`;
 const [pubs,projs,an]=await Promise.all([B.lire(T,{},{frais:1}),B.lire(TP,{"fields[]":[P.code,P.nom,P.photos]}).catch(()=>[]),B.lire(TPO,{},{frais:1}).catch(()=>[])]);
 S.posts=an.map(r=>r.fields);
 const pp={};projs.forEach(p=>{const ph=(p.fields[P.photos]||[])[0];pp[p.id]={code:p.fields[P.code]||"",nom:p.fields[P.nom]||"",photo:ph?(ph.thumbnails&&ph.thumbnails.large&&ph.thumbnails.large.url)||ph.url:null}});
 const choix=[...new Set(["LinkedIn","Facebook","Instagram",...pubs.flatMap(r=>(r.fields[F.canaux]||[]).map(sel))])];
 // ordre : celles qui attendent Benjamin d'abord, puis validées, puis idées ; à statut égal, ordre prévu (date), sans date ensuite
 const RANG={"À valider":0,"Validé":1,"Idée":2};
 const ordre=(a,b)=>(RANG[etat(a).nom]-RANG[etat(b).nom])||((a.fields[F.date]||"9999").localeCompare(b.fields[F.date]||"9999"))||(txt(a,F.titre).localeCompare(txt(b,F.titre),"fr"));

 function dessiner(){
  const avecTexte=pubs.filter(r=>texteDe(r).trim()); // sans texte = pas de tuile
  const nonPub=avecTexte.filter(r=>sel(r.fields[F.statut])!=="Publié").sort(ordre);
  // les posts sortis viennent de la table « Posts » ; une fiche publiée pas encore relevée en ligne y est ajoutée
  const LP=listePub(pubs);avecTexte.filter(r=>sel(r.fields[F.statut])==="Publié"&&!LP.some(o=>o.id===r.id)).forEach(r=>LP.push({id:r.id,t:txt(r,F.titre)||"Sans titre",d:r.fields[F.date]||B.iso(),R:{},v:0,n:0}));LP.sort((a,b)=>a.d<b.d?1:-1);
  el.innerHTML=`<div class="ph"><h1>Publication</h1></div>
  ${TYPES.map(t=>{const L=nonPub.filter(r=>typeDe(r)===t),g=l=>`<div class="publications-g">${l.map(r=>tuile(r,pp)).join("")}</div>`,V=L.filter(enVideo),Ph=L.filter(r=>!enVideo(r));
   const corps=t.v?`<h3 class="pub-sg">Vidéos</h3>${V.length?g(V):'<p class="pub-r">Aucune vidéo pour l\'instant.</p>'}${Ph.length?`<h3 class="pub-sg">Photos</h3>${g(Ph)}`:""}`:L.length?g(L):'<p class="pub-r">Rien pour l\'instant.</p>';
   return `<details class="pub-ti" data-ti="${esc(t.s)}"${(t.s in FERMES?!FERMES[t.s]:L.length)?" open":""}><summary>${esc(t.n)}<em>${L.length||""}</em></summary><div>${corps}</div></details>`}).join("")}
  ${LP.length?`<details class="pub-ti" data-ti="publies"${FERMES.publies?"":" open"}><summary>Déjà publiés<em>${LP.length}</em></summary><div class="pl-l">${(S.publies?LP:LP.slice(0,12)).map(lignePub).join("")}${!S.publies&&LP.length>12?`<button class="pl-p">Voir les ${LP.length} publications</button>`:""}</div></details>`:""}`;
  el.querySelectorAll("[data-po]").forEach(b=>b.onclick=()=>ouvrir(b.dataset.po));const plus=el.querySelector(".pl-p");if(plus)plus.onclick=()=>{S.publies=true;dessiner()};
  el.querySelectorAll(".publications-t").forEach(b=>b.onclick=e=>{const x=e.target.closest("[data-del]");if(x){e.stopPropagation();suppr(x.dataset.del);return}ouvrir(b.dataset.id)});
  
  el.querySelectorAll(".pub-ti>summary").forEach(x=>x.onclick=()=>{const d=x.parentNode;FERMES[d.dataset.ti]=d.open;try{localStorage.setItem("bega_pub_tiroirs",JSON.stringify(FERMES))}catch(_){}});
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
  const tt=s.querySelector(".tt");tt.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();tt.blur()}};tt.onchange=()=>{const v=tt.value.trim();if(v!==txt(r,F.titre))maj(r,{[F.titre]:v},"Titre modifié")};
  s.querySelectorAll("textarea[data-f]").forEach(t=>t.onchange=()=>{const k=t.dataset.f;if(t.value===txt(r,k))return;
   const fl={[k]:t.value};let lab="Angle modifié";if(t.hasAttribute("data-tx")){fl[F.texteOk]=false;lab=(k===F.li?"Texte LinkedIn":"Texte Facebook et Instagram")+" modifié"}maj(r,fl,lab)});
  s.querySelectorAll("[data-canal]").forEach(b=>b.onclick=()=>{const c=b.dataset.canal,cur=(r.fields[F.canaux]||[]).map(sel);const on=cur.includes(c);
   maj(r,{[F.canaux]:on?cur.filter(x=>x!==c):cur.concat([c])},(on?"Canal retiré : ":"Canal ajouté : ")+c)});
  const ty=s.querySelector("[data-type]");if(ty)ty.onchange=()=>maj(r,{[F.serie]:ty.value},"Type : "+TYPES.find(t=>t.s===ty.value).n);
  s.querySelectorAll("[data-fmt]").forEach(b=>b.onclick=()=>{if(b.getAttribute("aria-pressed")!=="true")maj(r,{[F.format]:b.dataset.fmt},"Format : "+b.textContent)});
  s.querySelectorAll("[data-gest]").forEach(b=>b.onclick=()=>{if(sel(r.fields[F.gest])===b.dataset.gest)return;maj(r,{[F.gest]:b.dataset.gest},"Gestionnaire : "+b.dataset.gest)});
  const pr=s.querySelector("[data-prompt]");if(pr)pr.oninput=()=>{S.prompt=pr.value;const b=s.querySelector('[data-act="retouche"]');if(b)b.disabled=!S.prompt.trim()};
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
