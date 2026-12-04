/* Publications — le calendrier des posts BEGA (porté de l'interface Airtable « Publications », publications.tsx).
   Table Publications (tblof4gKtY01Sa8Jx). Mois par mois : calendrier, puis les posts du mois avec leur visuel en grand,
   puis « Sans date », « Publiés » et le process vidéo. Couleur = gestionnaire : Héloïse (l'intérieur) en bleu, Benjamin en orange.
   Fiche d'un post : les 4 étapes de l'original (idée, texte, photo, départ) + aperçu iPhone. Toute écriture est annulable. */
(()=>{const B=window.BEGA;
const T="tblof4gKtY01Sa8Jx",TP="tbl8SvCW4xtd7LtuT";
const F={titre:"fldFAM97RZtGdpdjD",serie:"fldXfppK4faUXW5kR",statut:"fldJELbu4lUgbXT5w",date:"fldvhwRG44u4gxr8x",projet:"fldfosSSVkoMV7hQL",idee:"fldZbUhrFgnfsRtDW",
 meta:"fldiFCI8TWv28qo6p",media:"fldBsXbLaqaJVNt1x",format:"fldfJbMZ36lVSqEht",canaux:"fldawm2T1J7RXTal7",lien:"fldagsf9r8fTSE20E",li:"fldpsiTe5BFnp9lrn",
 aPublier:"fldJLjjwL6tpVyCAZ",detail:"fldop6akJzSvNYk3U",texteOk:"fldcInQNJgraxyuDv",photoOk:"fldnJLd9Jw4rMnhit",retouche:"fldarknh7Yvn1bPgV",kdrive:"fldqwOH30K4rEde89",gest:"fldnnN6jDPP3sPl6z"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",photos:"fldBkgAi6Se1YqZ3l"};
const GEST={"Héloïse":{c:"#5E7F9A",g:["#C9D6E6","#5E7F9A"],soft:"rgba(94,127,154,.13)"},"Benjamin":{c:"#C9784A",g:["#F0C3A5","#C9784A"],soft:"rgba(201,120,74,.13)"}};
const RESEAUX=["LinkedIn","Instagram","Facebook"];
const esc=B.esc,sel=B.sel;
const S={mois:null,ouvert:null,reseau:"LinkedIn",quand:"maintenant",dateChoisie:"",prompt:"",publies:false,process:null,data:null};
try{const v=localStorage.getItem("bega-process-video-ouvert");S.process=v===null?false:v==="1"}catch(_){S.process=false}
const txt=(r,k)=>{const v=r.fields[k];return typeof v==="string"?v:""};
const gestion=r=>{const g=sel(r.fields[F.gest]);if(GEST[g])return g;return sel(r.fields[F.serie])==="L'intérieur"?"Héloïse":"Benjamin"};
const urlMedia=m=>m?(m.thumbnails&&m.thumbnails.large&&m.thumbnails.large.url)||m.url||null:null;
const estVideo=m=>m&&typeof m.type==="string"&&m.type.indexOf("video")===0;
function etat(r){const st=sel(r.fields[F.statut]);
 if(st==="Publié")return{nom:"Publié",p:"g"};
 if(r.fields[F.aPublier]===true)return{nom:"Programmé",p:"g"};
 if(txt(r,F.retouche))return{nom:"Retouche demandée",p:"r"};
 if(!(txt(r,F.meta)||txt(r,F.li)))return{nom:sel(r.fields[F.statut])&&sel(r.fields[F.statut])!=="Prêt"?sel(r.fields[F.statut]):"Idée",p:""};
 if(r.fields[F.texteOk]===true&&r.fields[F.photoOk]===true)return{nom:"À finaliser",p:"m"};
 return{nom:"Proposition à valider",p:"y"}}
const dateLongue=s=>{const d=B.dd(s);return d?B.J[d.getDay()]+" "+d.getDate()+" "+B.M[d.getMonth()]+" "+d.getFullYear():"Sans date"};
const IC={g:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',d:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
 cam:'<svg viewBox="0 0 24 24"><rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/></svg>'};

function css(){if(document.getElementById("css-publications"))return;const s=document.createElement("style");s.id="css-publications";s.textContent=`
.publications-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 14px}
.publications-bar h2{margin:0;font-size:22px;font-weight:700;letter-spacing:-.01em;min-width:170px}
.publications-bar .arrow{width:40px;height:40px}
.publications-leg{margin-left:auto;display:flex;gap:14px;font-size:13.5px;color:var(--mut);align-items:center;flex-wrap:wrap}
.publications-leg i{width:10px;height:10px;border-radius:50%;display:inline-block;margin-right:6px;vertical-align:-1px}
.publications-cal{padding:10px;overflow:hidden}
.publications-cal .hd,.publications-cal .gr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.publications-cal .hd div{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--faint);font-weight:700;padding:4px 8px}
.publications-day{min-height:108px;border-radius:14px;background:rgba(255,255,255,.55);padding:6px;display:flex;flex-direction:column;gap:5px;position:relative;transition:background .15s}
.publications-day.out{background:transparent;opacity:.45}
.publications-day.we{background:rgba(255,255,255,.32)}
.publications-day.today{box-shadow:inset 0 0 0 2px var(--y)}
.publications-day.drop{background:rgba(227,185,21,.18)}
.publications-day .n{font-size:12.5px;font-weight:600;color:var(--mut);padding:1px 4px;display:flex;justify-content:space-between;align-items:center}
.publications-day.today .n b{background:var(--y);color:var(--ink);border-radius:999px;padding:0 7px}
.publications-day .add{border:0;background:rgba(21,22,19,.06);width:24px;height:24px;border-radius:50%;font-size:16px;line-height:1;opacity:0;transition:opacity .15s}
.publications-day:hover .add{opacity:1}
.publications-mini{display:flex;gap:6px;align-items:center;border:0;border-radius:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:4px;text-align:left;width:100%;border-left:3px solid var(--gc);cursor:grab}
.publications-mini .ph0{width:34px;height:34px;border-radius:7px;flex:none;background:linear-gradient(155deg,var(--g1),var(--g2));display:grid;place-items:center;position:relative;overflow:hidden}
.publications-mini .ph0 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.publications-mini .ph0 svg{width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2}
.publications-mini .t{font-size:12px;line-height:1.2;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.publications-mob{display:none}
#p-publications .kpi .vg{display:grid;font-size:inherit}
.publications-cards{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.publications-card{padding:0;overflow:hidden;border:0;position:relative}
.publications-card .im{aspect-ratio:4/5;position:relative;background:linear-gradient(155deg,var(--g1),var(--g2));overflow:hidden}
.publications-card .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s var(--ease)}
.publications-card:hover .im img{transform:scale(1.04)}
.publications-card .im .gl{position:absolute;inset:auto 0 0 0;height:55%;background:linear-gradient(180deg,transparent,rgba(20,22,18,.42))}
.publications-card .im .big{position:absolute;inset:0;display:grid;place-items:center}
.publications-card .im .big svg{width:30%;height:30%;stroke:rgba(255,255,255,.9);fill:none;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.publications-card .tg{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;gap:6px;align-items:flex-start}
.publications-card .tg span:first-child{flex:none}
.publications-card .tg span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.8);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.publications-card .tg .y{background:rgba(251,241,199,.92);color:#7a6200}.publications-card .tg .r{background:rgba(253,231,220,.92);color:var(--red)}
.publications-card .tg .g{background:rgba(227,234,223,.92);color:var(--green)}.publications-card .tg .m{background:rgba(238,229,244,.92);color:#6c4f86}
.publications-card .ttl{position:absolute;left:12px;right:12px;bottom:10px;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.3)}
.publications-card .ttl h3{margin:0;font-size:17px;line-height:1.22;font-weight:700}
.publications-card .ttl div{font-size:12.5px;opacity:.92;margin-top:3px}
.publications-card .ft{padding:10px 14px 12px;display:flex;gap:8px;align-items:center;font-size:13px;color:var(--mut)}
.publications-card .ft .gn{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--gc);background:var(--gs);border-radius:999px;padding:3px 10px}
.publications-card .ft .gn i{width:8px;height:8px;border-radius:50%;background:var(--gc)}
.publications-card .ft .ex{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.publications-card .bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--gc)}
.publications-proc .cols{display:grid;grid-template-columns:1fr 2fr;gap:12px;margin-top:12px}
.publications-proc .fm{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:8px}
.publications-proc .fm>div,.publications-proc .cols>div{border-radius:14px;background:rgba(21,22,19,.04);padding:12px 14px;font-size:14px}
.publications-proc .cols>div:first-child{background:var(--ys)}
.publications-proc h4{margin:0 0 4px;font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}
.publications-proc ol,.publications-proc ul{margin:6px 0 0;padding-left:18px}
.publications-proc dl{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin:8px 0 0}
.publications-proc dl div{display:flex;gap:10px;border-top:1px solid var(--line);padding-top:7px;font-size:14px}
.publications-proc dt{font-weight:600;width:96px;flex:none}.publications-proc dd{margin:0}
.publications-tog{border:0;background:none;width:100%;text-align:left;display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:0;min-height:40px;flex-wrap:wrap}
.sheet>div:has(.publications-det){max-width:1080px}
.publications-det{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:30px;margin-top:6px}
.publications-det .tt{width:100%;border:0;background:transparent;font-size:25px;font-weight:700;letter-spacing:-.01em;padding:2px 0;border-radius:8px}
.publications-det .tt:focus{outline:none;box-shadow:0 0 0 3px rgba(227,185,21,.35)}
.publications-et{border-top:1px solid var(--line);padding:18px 0}
.publications-et>h3{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:17px}
.publications-et>h3 .no{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:13.5px;background:rgba(21,22,19,.06);flex:none}
.publications-et>h3 .no.ok{background:var(--green);color:#fff}
.publications-et>h3 small{font-size:13px;color:var(--green);font-weight:600}
.publications-det label.f{display:block;font-size:13.5px;font-weight:600;margin-top:10px}
.publications-det label.f small{display:block;font-weight:400;color:var(--mut);font-size:12.5px}
.publications-det label.f em{float:right;font-style:normal;font-size:12px}
.publications-det textarea,.publications-det input[type=date]{width:100%;margin-top:6px;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-size:16px;line-height:1.5;background:#fff}
.publications-det textarea.prop{border-color:#E7B98F}.publications-det textarea.ok{border-color:#A9BFA0}
.publications-det textarea:disabled{background:rgba(255,255,255,.5);color:var(--mut)}
.publications-det .btn{min-height:44px}
.publications-det .chip{min-height:42px;padding:8px 14px}
.publications-det .hint{font-size:13px;color:var(--mut);margin-top:8px}
.publications-det .ret{border-radius:12px;background:#FDF1EA;padding:12px 14px;font-size:14px}
.publications-det .ret b{color:var(--red)}
.publications-det .thumbs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.publications-det .thumbs img{width:110px;height:138px;border-radius:12px;object-fit:cover;flex:none;box-shadow:var(--sh)}
.publications-det .dep{border-radius:14px;background:var(--ys);padding:12px 14px;font-weight:600}
.publications-ph{border-radius:40px;border:5px solid #E2E2DE;background:#fff;overflow:hidden;font-family:-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif;box-shadow:var(--sh2);max-width:340px;margin:12px auto 0}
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
@media (max-width:820px){
 .publications-cal{display:none}.publications-mob{display:block;padding:10px}
 .publications-mob .hd,.publications-mob .gr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;text-align:center}
 .publications-mob .hd div{font-size:11px;color:var(--faint);font-weight:700;padding:2px 0 6px}
 .publications-mob button{border:0;background:none;min-height:46px;border-radius:12px;font-size:15px;font-weight:500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0}
 .publications-mob button.out{opacity:.3}.publications-mob button.today{background:var(--ys);font-weight:700}
 .publications-mob button.has{background:rgba(255,255,255,.8);box-shadow:var(--sh)}
 .publications-mob .dots{display:flex;gap:3px;height:6px}.publications-mob .dots i{width:6px;height:6px;border-radius:50%}
 .publications-leg{margin-left:0;width:100%}
 .publications-bar h2{min-width:0;flex:1;font-size:19px;white-space:nowrap;text-align:center}
 .publications-kpis{grid-auto-flow:column;grid-auto-columns:minmax(132px,1fr);grid-template-columns:none;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px 18px;padding:2px 16px 8px}.publications-kpis .kpi{scroll-snap-align:start}
 .publications-card .tg span{font-size:11px;padding:3px 8px}
 .publications-cards{grid-template-columns:1fr 1fr;gap:10px}
 .publications-card .ttl h3{font-size:14.5px}.publications-card .ft .ex{display:none}.publications-card .ft{padding:8px 10px;font-size:12px}
 .publications-proc .cols{grid-template-columns:1fr}.publications-proc dl{grid-template-columns:1fr}
}
@media (max-width:380px){.publications-cards{grid-template-columns:1fr}}
`;document.head.appendChild(s)}

const FORMATS=[["Regard","15 s","Toi + Claude",["Lecture ou critique simple d’un lieu, sans projet.","Un seul plan fixe : de dos, ou drone oblique immobile.","Ta voix tout du long, pas de visage, son d’ambiance."]],
 ["Triptyque · projet en cours","30 s environ","Toi + Claude",["De la lecture du site au chantier : un épisode par étape du projet.","Drone qui approche (sans voix) → plan fixe aller → plan fixe retour avec la phrase forte → drone qui recule → noir + logo.","On y glisse la proposition (3D, esquisse, schéma) en coupe franche."]],
 ["Film du projet","long","DB Création",["Façon Arte : interview au fauteuil, le projet raconté de bout en bout."]],
 ["Film du studio","long","DB Création",["Île de l’Oneux, Benjamin et Héloïse sur deux chaises, caméras croisées, drone qui monte.","Une ambiance, pas des projets. DB à bloquer maintenant, tournage au printemps."]]];
const REGLES=[["Ouverture","Étiquette + nom du lieu + commune, une seule fois."],["Fin","Logo BEGA + « Stratégie & architecture des lieux ». Pas le nom du lieu."],
 ["Texte","Petit, sous le bâtiment. Rien dans le bas de l’écran ni contre le bord droit (boutons des réseaux)."],["Phrases","Une phrase qui n’est pas du bon français est coupée. Rien d’annoncé qui n’est pas fait."],
 ["Propositions","Coupe franche assumée, même étalonnage. Fondu seulement si l’angle est le même."],["Publier","Ton profil en auteur, la page BEGA en partenaire. LinkedIn + Facebook + Instagram."]];
function process(){return `<div class="card publications-proc" style="margin-top:12px"><button class="publications-tog" aria-expanded="${S.process}"><span><b style="font-size:16px"><span style="color:var(--y)">●</span> Le process vidéo</b> <span class="meta" style="display:inline">Tu tournes, tu déposes, Claude fait le reste.</span></span><span class="meta">${S.process?"Replier":"Déplier"}</span></button>
 ${S.process?`<div class="cols"><div><h4>Toi</h4><ol><li>Tourner : drone, iPhone sur pied, micro DJI.</li><li>Un vocal libre de quelques minutes.</li><li>Tout déposer dans 08_COM du dossier.</li><li>Dire à Claude : <b>« monte le »</b> + le code du dossier (ex. « monte le 25.25 »).</li></ol></div>
 <div><h4>Claude</h4>Transcrit le vocal, choisit les phrases (sans couper un mot), crée la musique, monte en vertical 1080 × 1920, range la vidéo et son storyboard dans 08_COM, écrit les textes du post ici. Toi, tu valides.<div class="meta" style="margin-top:6px;font-size:12.5px">Outil : Le Système/01_Outils/film/bega_court.py · une vidéo = un storyboard .json à côté d’elle.</div></div></div>
 <h2 class="sec" style="margin:18px 0 0">Quatre formats</h2><div class="fm">${FORMATS.map(f=>`<div><b>${esc(f[0])}</b><div class="meta" style="font-size:12.5px">${esc(f[1])} · ${esc(f[2])}</div><ul>${f[3].map(l=>`<li>${esc(l)}</li>`).join("")}</ul></div>`).join("")}</div>
 <h2 class="sec" style="margin:18px 0 0">Les règles</h2><dl>${REGLES.map(([t,d])=>`<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`:""}</div>`}

function visuel(r,pp){const m=(r.fields[F.media]||[])[0];if(m&&urlMedia(m))return{src:urlMedia(m),video:estVideo(m)};
 for(const id of r.fields[F.projet]||[]){const p=pp[id];if(p&&p.photo)return{src:p.photo,dossier:true}}return{src:null}}
function vars(r){const G=GEST[gestion(r)];return `--gc:${G.c};--gs:${G.soft};--g1:${G.g[0]};--g2:${G.g[1]}`}
function carte(r,pp){const v=visuel(r,pp),e=etat(r),d=r.fields[F.date];const pr=(r.fields[F.projet]||[]).map(id=>pp[id]&&pp[id].code).filter(Boolean);
 const sous=[sel(r.fields[F.serie]),sel(r.fields[F.format])].filter(Boolean).join(" · ");
 const can=(r.fields[F.canaux]||[]).map(sel).join(" · ");
 return `<button class="card publications-card" data-id="${r.id}" data-d="${esc(d||"")}" style="${vars(r)}"><div class="im">${v.src?`<img src="${esc(v.src)}" alt="" loading="lazy" onerror="this.remove()">`:`<div class="big"><svg viewBox="0 0 24 24">${B.G.pub}</svg></div>`}<div class="gl"></div>
  <div class="tg"><span>${d?esc(B.fShort(d)):"Sans date"}</span><span class="${e.p}">${esc(e.nom)}</span></div>
  <div class="ttl"><h3>${esc(txt(r,F.titre)||"Sans titre")}</h3>${sous||pr.length?`<div>${esc([sous,pr.join(" ")].filter(Boolean).join(" · "))}${v.dossier?" · photo du dossier":""}</div>`:""}</div></div>
  <div class="ft"><span class="gn"><i></i>${esc(gestion(r))}</span><span class="ex">${esc(can)}</span></div></button>`}

function calendrier(pubs,pp){const m=S.mois,y=m.getFullYear(),mo=m.getMonth(),today=B.iso();
 const first=new Date(y,mo,1,12),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
 const byDay={};pubs.forEach(r=>{const d=r.fields[F.date];if(d)(byDay[d]=byDay[d]||[]).push(r)});
 const cells=[];const n=Math.ceil(((first.getDay()+6)%7+new Date(y,mo+1,0).getDate())/7)*7;
 for(let i=0;i<n;i++){const d=new Date(start);d.setDate(start.getDate()+i);cells.push(d)}
 const jours=["lun.","mar.","mer.","jeu.","ven.","sam.","dim."];
 const desk=`<div class="card publications-cal"><div class="hd">${jours.map(j=>`<div>${j}</div>`).join("")}</div><div class="gr">${cells.map(d=>{const k=B.iso(d),L=byDay[k]||[],we=d.getDay()===0||d.getDay()===6;
  return `<div class="publications-day${d.getMonth()!==mo?" out":""}${we?" we":""}${k===today?" today":""}" data-day="${k}"><div class="n"><b>${d.getDate()}</b><button class="add" data-add="${k}" title="Nouvelle publication ce jour-là" aria-label="Nouvelle publication le ${d.getDate()}">+</button></div>
  ${L.map(r=>{const v=visuel(r,pp);return `<button class="publications-mini" draggable="true" data-id="${r.id}" style="${vars(r)}" title="${esc(txt(r,F.titre))} · ${esc(etat(r).nom)}"><span class="ph0"><svg viewBox="0 0 24 24">${B.G.pub}</svg>${v.src?`<img src="${esc(v.src)}" alt="" onerror="this.remove()">`:""}</span><span class="t">${esc(txt(r,F.titre)||"Sans titre")}</span></button>`}).join("")}</div>`}).join("")}</div></div>`;
 const mob=`<div class="card publications-mob"><div class="hd">${jours.map(j=>`<div>${j.slice(0,1).toUpperCase()}</div>`).join("")}</div><div class="gr">${cells.map(d=>{const k=B.iso(d),L=byDay[k]||[];
  return `<button class="${d.getMonth()!==mo?"out ":""}${k===today?"today ":""}${L.length?"has":""}" data-jour="${k}" ${L.length?"":"tabindex=\"-1\""} aria-label="${d.getDate()} ${B.M[d.getMonth()]}${L.length?", "+L.length+" publication"+(L.length>1?"s":""):""}">${d.getDate()}<span class="dots">${L.slice(0,3).map(r=>`<i style="background:${GEST[gestion(r)].c}"></i>`).join("")}</span></button>`}).join("")}</div></div>`;
 return desk+mob}

/* ---------- la fiche d'un post ---------- */
function telephone(r){const R=S.reseau,tM=txt(r,F.meta),tL=txt(r,F.li);const texte=R==="LinkedIn"?tL||tM:tM||tL;
 const m=(r.fields[F.media]||[]);const src=urlMedia(m[0]);const ratio=R==="Facebook"?"1 / 1":"4 / 5";
 const vi=`<div class="vi" style="aspect-ratio:${ratio}">${src?`<img src="${esc(src)}" alt="">`:"Pas encore de photo"}${estVideo(m[0])?'<span class="pill" style="position:absolute;left:8px;bottom:8px;background:#fff">Vidéo</span>':""}${m.length>1?`<span class="pill" style="position:absolute;right:8px;top:8px;background:#fff">1/${m.length}</span>`:""}</div>`;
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
 const et=(n,t,ok,mot,body)=>`<section class="publications-et"><h3><span class="no${ok?" ok":""}">${ok?"✓":n}</span>${t}${ok&&mot?`<small>${mot}</small>`:""}</h3>${body}</section>`;
 const airt=`https://airtable.com/${B.BASE}/${T}/${r.id}`;
 let dep;
 if(publie)dep=`<div style="font-size:14.5px"><b>Publié le ${esc(dateLongue(date))}</b>${txt(r,F.detail)?`<div class="hint" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}${txt(r,F.lien)?`<a class="btn" style="margin-top:10px" href="${esc(txt(r,F.lien))}" target="_blank" rel="noopener">Voir le post</a>`:""}</div>`;
 else if(prog)dep=`<div class="dep">${date&&date>B.iso()?"Programmé pour le "+esc(dateLongue(date)):"Part au prochain passage"}</div>${txt(r,F.detail)?`<div class="hint" style="white-space:pre-wrap">${esc(txt(r,F.detail))}</div>`:""}<div class="row"><button class="btn" data-act="annulerDepart">Annuler le départ</button></div>`;
 else dep=`<div class="seg" role="tablist" aria-label="Quand publier"><button aria-pressed="${S.quand==="maintenant"}" data-quand="maintenant" style="min-height:40px">Publier maintenant</button><button aria-pressed="${S.quand==="date"}" data-quand="date" style="min-height:40px">Programmer</button></div>
  ${S.quand==="date"?`<label class="f">Date de publication<input type="date" data-dc min="${B.iso()}" value="${esc(S.dateChoisie)}" style="max-width:220px;min-height:44px"></label>`:""}
  <div class="row" style="margin-top:14px"><button class="btn y" data-act="finaliser"${bloquant.length?" disabled style=\"opacity:.45\"":""}>${S.quand==="date"?"Finaliser et programmer":"Finaliser et publier"}</button></div>
  ${bloquant.length?`<div class="hint">Avant de finaliser : ${esc(bloquant.join(", "))}.</div>`:""}`;
 return `<div class="publications-det"><div>
  <label class="sr" style="position:absolute;left:-9999px" for="pub-tt">Titre de travail</label><input id="pub-tt" class="tt" data-f="${F.titre}" value="${esc(txt(r,F.titre))}"${dis}>
  <div class="row" style="margin:6px 0 14px"><span class="pill ${e.p}">${esc(e.nom)}</span>${sel(f[F.serie])?`<span class="pill">${esc(sel(f[F.serie]))}</span>`:""}${sel(f[F.format])?`<span class="pill">${esc(sel(f[F.format]))}</span>`:""}
   <div class="seg" aria-label="Gestionnaire" style="margin-left:auto">${Object.keys(GEST).map(n=>`<button data-gest="${n}" aria-pressed="${g===n}" style="min-height:36px${g===n?";color:"+GEST[n].c+";font-weight:700":""}">${n}</button>`).join("")}</div></div>
  ${et(1,"L'idée",!!idee,"",`<label class="f">Ce que tu veux raconter<small>Quelques mots suffisent. Claude en tire une proposition de texte à son prochain passage.</small><textarea rows="3" data-f="${F.idee}"${dis}>${esc(idee)}</textarea></label>
   <label class="f" style="margin-top:14px">Canaux</label><div class="row" style="margin-top:6px">${choix.map(c=>`<button class="chip" data-canal="${esc(c)}" aria-pressed="${canaux.includes(c)}"${dis}>${canaux.includes(c)?"✓ ":""}${esc(c)}</button>`).join("")}</div>
   ${prog||publie?"":`<label class="f" style="margin-top:14px">Date prévue<small>Le calendrier la place à ce jour-là. Sur ordinateur, tu peux aussi glisser le post d'un jour à l'autre.</small><input type="date" data-date value="${esc(date)}" style="max-width:220px;min-height:44px"></label>`}`)}
  ${et(2,"Le texte",texteOk,"Validé",`<label class="f">LinkedIn ${eti}<small>Un peu plus corporate. Vide, LinkedIn reprend le texte Facebook et Instagram.</small><textarea rows="6" class="${cls}" data-f="${F.li}" data-tx${dis}>${esc(tL)}</textarea></label>
   <label class="f">Facebook et Instagram ${eti}<small>Plus flashy. Le twist en première ligne.</small><textarea rows="6" class="${cls}" data-f="${F.meta}" data-tx${dis}>${esc(tM)}</textarea></label>
   ${publie?"":retouche?`<div class="ret" style="margin-top:14px"><b>Retouche en attente</b><div style="white-space:pre-wrap;margin-top:4px">${esc(retouche)}</div><div class="row"><button class="btn" data-act="annulerRetouche">Annuler la retouche</button></div></div>`
   :`<label class="f" style="margin-top:14px">Ce qu'il faut changer<textarea rows="2" data-prompt placeholder="Plus court, commence par le pont, enlève la dernière phrase">${esc(S.prompt)}</textarea></label>
    <div class="row"><button class="btn" data-act="retouche"${S.prompt.trim()?"":" disabled style=\"opacity:.45\""}>Demander la retouche</button><button class="btn${texteOk?"":" y"}" data-act="texteOk"${!aTexte||crochets?" disabled style=\"opacity:.45\"":""}>${texteOk?"Retirer la validation":"Valider le texte"}</button></div>
    ${crochets?'<div class="hint">Il reste des passages entre crochets à écrire.</div>':""}`}`)}
  ${et(3,"La photo",photoOk,"Validée",`${medias.length?`<div class="thumbs">${medias.map((m,i)=>`<img src="${esc(urlMedia(m)||"")}" alt="${esc(m.filename||"Média "+(i+1))}" style="outline:2px solid ${photoOk?"#A9BFA0":"#E7B98F"}">`).join("")}</div>`:'<div class="hint" style="margin:0">Pas encore de photo ni de vidéo sur cette publication.</div>'}
   ${publie?"":`<div class="row"><a class="btn" href="${airt}" target="_blank" rel="noopener">Ajouter ou changer les photos</a>${txt(r,F.kdrive)?`<a class="btn" href="${esc(txt(r,F.kdrive))}" target="_blank" rel="noopener">Photos kDrive</a>`:""}<button class="btn${photoOk?"":" y"}" data-act="photoOk"${medias.length?"":" disabled style=\"opacity:.45\""}>${photoOk?"Retirer la validation":"Valider la photo"}</button></div>`}`)}
  ${et(4,"Le départ",prog||publie,publie?"Publié":"Programmé",dep)}
 </div><div class="publications-apercu"><div class="seg" style="display:flex" role="tablist" aria-label="Aperçu sur iPhone">${RESEAUX.map(n=>`<button style="flex:1;min-height:40px" data-res="${n}" aria-pressed="${S.reseau===n}">${n}</button>`).join("")}</div>${telephone(r)}</div></div>`}

B.page("publications",{charger:async(el,B)=>{css();
 if(!S.mois){const d=new Date();S.mois=new Date(d.getFullYear(),d.getMonth(),1,12)}
 if(!el.innerHTML)el.innerHTML=`<div class="ph"><div><h1>Publications</h1><div class="sub">Le calendrier des posts BEGA</div></div></div><div class="kpis">${'<div class="kpi sk" style="height:70px"></div>'.repeat(4)}</div><div class="sk" style="height:520px"></div>`;
 const [pubs,projs]=await Promise.all([B.lire(T,{},{frais:1}),B.lire(TP,{"fields[]":[P.code,P.nom,P.photos]}).catch(()=>[])]);
 const pp={};projs.forEach(p=>{const ph=(p.fields[P.photos]||[])[0];pp[p.id]={code:p.fields[P.code]||"",nom:p.fields[P.nom]||"",photo:ph?(ph.thumbnails&&ph.thumbnails.large&&ph.thumbnails.large.url)||ph.url:null}});
 S.data={pubs,pp};
 const choix=[...new Set(["LinkedIn","Facebook","Instagram",...pubs.flatMap(r=>(r.fields[F.canaux]||[]).map(sel))])];

 function dessiner(){const today=B.iso(),y=S.mois.getFullYear(),mo=S.mois.getMonth(),pre=y+"-"+String(mo+1).padStart(2,"0");
  const nonPub=pubs.filter(r=>sel(r.fields[F.statut])!=="Publié"),publies=pubs.filter(r=>sel(r.fields[F.statut])==="Publié");
  const avenir=nonPub.filter(r=>r.fields[F.date]&&r.fields[F.date]>=today).length;
  const aValider=nonPub.filter(r=>["Proposition à valider","Retouche demandée"].includes(etat(r).nom)).length;
  const prog=nonPub.filter(r=>r.fields[F.aPublier]===true).length;
  const sans=nonPub.filter(r=>!r.fields[F.date]);
  const duMois=pubs.filter(r=>(r.fields[F.date]||"").startsWith(pre)).sort((a,b)=>(a.fields[F.date]).localeCompare(b.fields[F.date]));
  const nG=n=>duMois.filter(r=>gestion(r)===n).length;
  const parDate=(a,b)=>(b.fields[F.date]||"").localeCompare(a.fields[F.date]||"");
  el.innerHTML=`<div class="ph"><div><h1>Publications</h1><div class="sub">Le calendrier des posts BEGA, mois par mois</div></div><button class="btn y" data-nouv style="min-height:44px">+ Nouvelle publication</button></div>
  <div class="kpis publications-kpis">
   <div class="kpi">${B.vig("cal",{taille:40})}<div><b>${avenir}</b><span>à venir</span></div></div>
   <div class="kpi">${B.vig("alerte",{taille:40,couleur:"appel"})}<div><b>${aValider}</b><span>à valider</span></div></div>
   <div class="kpi">${B.vig("envoi",{taille:40})}<div><b>${prog}</b><span>programmés</span></div></div>
   <div class="kpi">${B.vig("pub",{taille:40})}<div><b>${sans.length}</b><span>sans date</span></div></div>
   <div class="kpi">${B.vig("check",{taille:40,couleur:"tache"})}<div><b>${publies.length}</b><span>publiés</span></div></div>
  </div>
  <div class="publications-bar"><button class="arrow" data-m="-1" aria-label="Mois précédent">${IC.g}</button><h2>${B.cap(B.M[mo])} ${y}</h2><button class="arrow" data-m="1" aria-label="Mois suivant">${IC.d}</button>
   <button class="chip" data-m="0" style="min-height:40px">Aujourd'hui</button>
   <div class="publications-leg"><span><i style="background:${GEST["Héloïse"].c}"></i>Héloïse · l'intérieur <b>${nG("Héloïse")}</b></span><span><i style="background:${GEST.Benjamin.c}"></i>Benjamin <b>${nG("Benjamin")}</b></span></div></div>
  ${calendrier(pubs,pp)}
  <h2 class="sec">${B.cap(B.M[mo])} en images <span class="n">${duMois.length}</span></h2>
  ${duMois.length?`<div class="publications-cards">${duMois.map(r=>carte(r,pp)).join("")}</div>`:`<div class="empty">Rien de prévu ce mois-ci. Le « + » d'un jour du calendrier ou « Nouvelle publication » en ajoute une.</div>`}
  ${sans.length?`<h2 class="sec">Sans date <span class="n">${sans.length}</span></h2><div class="publications-cards">${sans.map(r=>carte(r,pp)).join("")}</div>`:""}
  <h2 class="sec">Publiés <span class="n">${publies.length}</span></h2>
  ${publies.length?(S.publies?`<div class="publications-cards">${publies.sort(parDate).map(r=>carte(r,pp)).join("")}</div>`:`<button class="chip" data-pub style="min-height:40px">Voir les ${publies.length} posts publiés</button>`):`<div class="empty">Aucun post publié pour le moment.</div>`}
  <h2 class="sec">Le process</h2>${process()}`;
  el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{const k=+b.dataset.m;if(!k){const d=new Date();S.mois=new Date(d.getFullYear(),d.getMonth(),1,12)}else S.mois=new Date(y,mo+k,1,12);dessiner()});
  el.querySelectorAll(".publications-card,.publications-mini").forEach(b=>b.onclick=e=>{e.stopPropagation();ouvrir(b.dataset.id)});
  el.querySelectorAll("[data-add]").forEach(b=>b.onclick=e=>{e.stopPropagation();nouvelle(b.dataset.add)});
  el.querySelector("[data-nouv]").onclick=()=>nouvelle("");
  const pb=el.querySelector("[data-pub]");if(pb)pb.onclick=()=>{S.publies=true;dessiner()};
  el.querySelector(".publications-tog").onclick=()=>{S.process=!S.process;try{localStorage.setItem("bega-process-video-ouvert",S.process?"1":"0")}catch(_){}dessiner()};
  el.querySelectorAll("[data-jour].has").forEach(b=>b.onclick=()=>{const c=el.querySelector(`.publications-card[data-d="${b.dataset.jour}"]`);if(c){c.scrollIntoView({behavior:"smooth",block:"center"});c.animate([{transform:"scale(1)"},{transform:"scale(1.03)"},{transform:"scale(1)"}],{duration:500})}});
  // glisser un post d'un jour à l'autre (ordinateur)
  el.querySelectorAll(".publications-mini").forEach(b=>b.ondragstart=e=>{e.dataTransfer.setData("text/plain",b.dataset.id);e.dataTransfer.effectAllowed="move"});
  el.querySelectorAll(".publications-day").forEach(c=>{c.ondragover=e=>{e.preventDefault();c.classList.add("drop")};c.ondragleave=()=>c.classList.remove("drop");
   c.ondrop=async e=>{e.preventDefault();c.classList.remove("drop");const id=e.dataTransfer.getData("text/plain");const r=pubs.find(x=>x.id===id);if(!r||r.fields[F.date]===c.dataset.day)return;
    await maj(r,{[F.date]:c.dataset.day},`« ${txt(r,F.titre)||"Publication"} » déplacé au ${B.fShort(c.dataset.day)}`)}});
 }

 async function maj(r,fields,label){const prev={};Object.keys(fields).forEach(k=>prev[k]=r.fields[k]===undefined?null:r.fields[k]);
  try{await B.ecrire(T,r.id,fields,{label,prev});Object.keys(fields).forEach(k=>{const v=fields[k];if(v===null||v===false||v==="")delete r.fields[k];else r.fields[k]=v});}
  catch(_){B.toast("La modification n'a pas été enregistrée. Vérifie la connexion.")}
  dessiner();if(S.ouvert===r.id&&!document.getElementById("sheet").hidden)ouvrir(r.id,true)}

 async function nouvelle(day){const f={[F.titre]:"Nouvelle publication",[F.statut]:"Idée"};if(day)f[F.date]=day;
  try{const rec=await B.creer(T,f,{label:"Publication créée"+(day?" le "+B.fShort(day):"")});if(!rec)return;rec.fields=rec.fields||f;pubs.push(rec);dessiner();ouvrir(rec.id)}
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
  const di=s.querySelector("[data-date]");if(di)di.onchange=()=>maj(r,{[F.date]:di.value||null},di.value?"Date prévue : "+B.fShort(di.value):"Date retirée");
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
 }
 dessiner();
 if(S.ouvert&&!document.getElementById("sheet").hidden&&pubs.find(x=>x.id===S.ouvert))ouvrir(S.ouvert,true);
}});
})();
