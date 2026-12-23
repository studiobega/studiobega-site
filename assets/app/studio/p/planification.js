/* Planification — portée de l'interface Airtable (planification.tsx, kDrive 52249).
   Qui travaille sur quoi, demi-journée par demi-journée, sur les deux mois qui viennent (62 jours).
   Lit l'Échéancier (étapes Engagé / À facturer) : Heures prévues, Part Héloïse (%), Étape · Début / Fin, Charge · blocs déplacés.
   Placement (règle du TSX) : l'étape qui finit le plus tôt passe d'abord, ses demi-journées de 4 h se suivent dès la
   première demi-journée libre ; un bloc placé à la main reste où il est. Poser un bloc chez l'autre = lui confier 4 h
   (la Part Héloïse bouge par pas de 5 %). Toutes les écritures passent par B.ecrire (annulables). */
(()=>{const B=window.BEGA;
const TE="tblG01HrZe3MMSw7N",TP="tbl8SvCW4xtd7LtuT";
const F={libelle:"fldrNinhECDGM0KHT",projet:"fldNGhqrruUTWZql9",dossier:"flduIC2BQskYPUH5n",phase:"fldu2O54lh2K2Orf1",statut:"fldOEtsAuyBwFTPdX",
 debut:"fldYwKp31C38VRtDX",fin:"fldHQLP0nTNqlW1U7",heures:"fldRBRu2sOzxBKgQ9",part:"fldCBsSVKGbSYbpyP",blocs:"fldTq2l9WE6aOp1Jo",montant:"fld0QWi6revjgpkrL"};
const P={code:"fldMRMwE81dQc1pdc",nom:"fldhRDQaai7maHOyF",photos:"fldBkgAi6Se1YqZ3l",arch:"fldmQtcCQmkKWqvzy",gest:"fldCjECgaoGG9zx9W"};
const KC=Object.assign({facture:"#4D6553",engage:"#E3B915",potentiel:"#9FB0B4",benjamin:"#C9784A",heloise:"#5E7F9A",alerte:"#C2410C",neutre:"#C8CBC2",tva:"#8E6FA6"},B.COUL||{});
const HB=4,JOURS_VUS=420,RED=KC.alerte;
// Les blocs prennent la couleur de la personne (palette commune B.COUL) ; le nom du dossier est écrit en clair dans chaque bloc.
const PH_COURT={"Permis d'urbanisme":"Permis","Dossier d'exécution":"Exécution","Suivi de chantier":"Chantier"};
const QUI={B:{nom:"Benjamin",c:KC.benjamin},H:{nom:"Héloïse",c:KC.heloise}};

// la reprise (23/12/2026) : rien n'est placé avant ce jour ; une fois la date passée, cette ligne n'a plus d'effet
const REPRISE="2027-01-04";
// heures potentielles : tant qu'une étape n'a pas d'heures, on en place une estimation (repérée « ≈ »), jamais écrite dans Airtable.
// Base de Benjamin : esquisse 40 h, avant-projet 20 h, permis 10 h. Le reste est une hypothèse, plafonnée par les honoraires (95 €/h).
const BASE_H={"Relevé":12,"Faisabilité":20,"Esquisse":40,"Avant-projet":20,"Permis d'urbanisme":10,"Dossier d'exécution":40,"Suivi de chantier":24,"Réception":4};
const FIXES=["Esquisse","Avant-projet","Permis d'urbanisme"];
function estime(phase,lib,m){if(/acompte/i.test(lib)||!(m>0))return 0;const b=BASE_H[phase]||16;return FIXES.includes(phase)?b:Math.max(4,Math.round(Math.min(b,m/95)/4)*4)}
const jour=s=>new Date(s+"T12:00:00");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function ouvrables(debut,fin){const out=[];if(!debut||!fin||debut>fin)return out;const d=jour(debut),f=jour(fin);let g=0;
 while(d.getTime()<=f.getTime()&&g<800){const w=d.getDay();if(w!==0&&w!==6)out.push(iso(d));d.setDate(d.getDate()+1);g++}return out}
function lundi(s){const d=jour(s),w=d.getDay();d.setDate(d.getDate()-(w===0?6:w-1));return iso(d)}
const dateCourte=s=>jour(s).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric",month:"short"});
function lireDeplaces(b){if(!b)return{};try{const o=JSON.parse(b);return o&&typeof o==="object"?o:{}}catch(_){return{}}}
function nomDossier(dossier,code){const i=dossier.indexOf("_");const brut=i>=0?dossier.slice(i+1):dossier===code?"":dossier;
 return brut.toLowerCase().replace(/(^|[\s(\-'])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase()).trim()}
const str=v=>Array.isArray(v)?v.map(x=>x&&typeof x==="object"?(x.name||""):x).filter(x=>x!=null&&x!=="").join(", "):B.sel(v)||"";

const S={vue:"planning",nbSem:6,nbMois:3,nbAns:1,dec:0,choisi:null,tire:null,cal:innerWidth<700?"jour":"semaine"};
try{const o=JSON.parse(localStorage.getItem("bega_planif")||"{}");if(o.cal)S.cal=o.cal}catch(_){}
let EL=null,ET=[],PROJ={},TIP=null;

function css(){if(document.getElementById("css-planification"))return;const s=document.createElement("style");s.id="css-planification";s.textContent=`
#p-planification .card{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:none}
#p-planification .ph{align-items:center}
#p-planification .pf-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#p-planification .seg button{min-height:36px}
#p-planification .seg button.alerte{color:${RED}}
#p-planification .pf-chart{padding:14px 16px 8px;margin-top:26px}
#p-planification .pf-chart h3{margin:0;font-size:14px;font-weight:600;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
#p-planification .pf-chart h3 span{font-weight:500;font-size:12.5px;color:var(--mut);display:inline-flex;align-items:center;gap:5px}
#p-planification .pf-chart svg{width:100%;height:auto;display:block;margin-top:6px;overflow:visible}
#p-planification .pf-chart .wk{cursor:default}
#p-planification .pf-chart .wk:hover .hl{opacity:1}
#p-planification .pf-late{margin-top:18px;font-size:13.5px;color:var(--ink)}
#p-planification .pf-late b{color:${RED};font-weight:600}
#p-planification .pf-lk{border:0;background:none;padding:0;font:inherit;color:var(--mut);text-decoration:underline;cursor:pointer}
#p-planification.pf-foc .pf-blk:not(.on){opacity:.3}
#p-planification .pf-sel{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px;position:sticky;top:8px;z-index:12}
#p-planification .pf-sel .btn{min-height:42px;box-shadow:none;border:1px solid rgba(21,22,19,.12)}
#p-planification .pf-wk{margin-top:22px}#p-planification .pf-wk.first{margin-top:0}
#p-planification .pf-wh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}
#p-planification .pf-wh h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}
#p-planification .pf-j{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-variant-numeric:tabular-nums}
#p-planification .pf-j i{position:relative;display:inline-block;width:64px;height:6px;border-radius:3px;background:rgba(21,22,19,.07);overflow:hidden}
#p-planification .pf-j i u{position:absolute;inset:0 auto 0 0;border-radius:3px}
#p-planification .pf-gc{padding:0;overflow:hidden;isolation:isolate}
#p-planification .pf-sc{overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
#p-planification .pf-g{display:grid;min-width:660px}
#p-planification .pf-hd{font-size:12px;text-align:center;padding:7px 2px 5px;border-left:1px solid var(--line);color:var(--mut);font-weight:500;background:#fff}
#p-planification .pf-hd.auj{color:var(--ink);font-weight:700;box-shadow:inset 0 -2px 0 var(--y)}
#p-planification .pf-hd small{display:flex;justify-content:space-around;font-size:10px;color:var(--faint);font-weight:400}
#p-planification .pf-who{position:sticky;left:0;z-index:3;display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:13.5px;font-weight:600;border-top:1px solid var(--line);background:#fff}
#p-planification .pf-who i{width:4px;height:24px;border-radius:2px;flex:none}
#p-planification .pf-who .ini{display:none}
#p-planification .pf-c{min-height:56px;padding:3px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--line);transition:background .15s;background:#fff}
#p-planification .pf-c.am{border-left:1px solid var(--line)}#p-planification .pf-c.pm{border-left:1px dashed rgba(21,22,19,.06)}
#p-planification .pf-c.cible{background:rgba(251,241,199,.65)!important;cursor:pointer}
#p-planification .pf-c.dessus{background:#FBE9A6!important;outline:2px dashed var(--y);outline-offset:-3px}
#p-planification .pf-c.sur{background:rgba(194,65,12,.06)!important}
#p-planification .pf-blk{border:0;text-align:left;width:100%;border-radius:8px;padding:5px 7px;min-height:44px;font:inherit;cursor:grab;transition:opacity .2s;user-select:none;-webkit-user-select:none;background:color-mix(in srgb,var(--bc) 13%,#fff);box-shadow:inset 3px 0 0 var(--bc)}
#p-planification .pf-blk{container-type:inline-size}
#p-planification .pf-blk b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:12.5px;font-weight:600;overflow:hidden;line-height:1.25;color:var(--ink);word-break:break-word}
@container (max-width:118px){#p-planification .pf-blk .hh{display:none}}
#p-planification .pf-blk small{display:block;font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}
#p-planification .pf-blk[aria-pressed=true]{box-shadow:inset 3px 0 0 var(--bc),0 0 0 2px var(--ink)}
#p-planification .pf-blk.sur{box-shadow:inset 3px 0 0 var(--bc),0 0 0 1px ${RED}}
#p-planification .pf-blk.tire{opacity:.35}
#p-planification .pf-note{font-size:12.5px;color:var(--mut);margin-top:12px}
#p-planification .pf-h{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;padding:12px 16px;margin-bottom:8px}
#p-planification .pf-h .t{flex:1 1 260px;display:flex;gap:12px;align-items:center}
#p-planification .pf-h .t b{display:block;font-size:14.5px;line-height:1.3}
#p-planification .pf-h .t small{display:block;font-size:13px;color:var(--mut)}
#p-planification .pf-h .t small.al{color:${RED};font-weight:600}
#p-planification .pf-h label{font-size:13px;color:var(--mut)}
#p-planification .pf-h input[type=number]{width:84px;min-height:44px;border:1px solid var(--line);border-radius:11px;padding:8px 10px;background:#fff;font-size:16px}
#p-planification .pf-h input[type=number].vide{border-color:${RED}}
#p-planification .pf-h .pt{flex:0 1 280px;min-width:220px}
#p-planification .pf-h .pt .l{display:flex;justify-content:space-between;font-size:13px;font-variant-numeric:tabular-nums}
#p-planification .pf-h input[type=range]{width:100%;min-height:40px;accent-color:${KC.heloise}}
.pf-tip{position:fixed;z-index:50;pointer-events:none;background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;box-shadow:0 4px 16px rgba(20,22,18,.08);padding:9px 12px;font-size:12.5px;line-height:1.45;opacity:0;transition:opacity .12s;max-width:260px}
.pf-tip.on{opacity:1}.pf-tip b{display:block;font-size:13.5px}
#p-planification .pf-pile{display:flex;flex-direction:column;gap:12px}#p-planification .pf-band.cur{border:1px solid rgba(21,22,19,.2)}#p-planification .pf-wkn{text-align:left;padding-left:12px;color:var(--ink);font-weight:600;font-size:12.5px;display:flex;align-items:center}#p-planification .pf-nav button{min-width:44px}#p-planification .pf-nav button:disabled{opacity:.35}
#p-planification .pf-wkh{font-weight:600;color:var(--ink);text-align:left;padding-left:10px;border-bottom:1px solid var(--line)}
#p-planification .pf-hd.passe{color:#B9BCB3}#p-planification .pf-hd.lun,#p-planification .pf-c.lun{border-left:2px solid rgba(21,22,19,.18)}
#p-planification .pf-c.passe{background:repeating-linear-gradient(135deg,#F4F4F1 0 6px,#EDEDE9 6px 12px)}
#p-planification .pf-dic{padding:16px!important;margin-bottom:14px}#p-planification .pf-dic textarea{width:100%;box-sizing:border-box;margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:15px}
#p-planification .pf-dl{list-style:none;padding:0;margin:12px 0 0}#p-planification .pf-dl li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}#p-planification .pf-dl span{color:var(--mut)}
@media (max-width:640px){#p-planification .pf-hd small,#p-planification .pf-blk small{display:none}#p-planification .pf-blk{padding:4px 3px;min-height:30px}#p-planification .pf-blk b{font-size:9.5px;-webkit-line-clamp:1;word-break:break-all}#p-planification .pf-wkn{font-size:10.5px;padding-left:6px}#p-planification .pf-hd{font-size:10.5px}#p-planification .pf-who .nm{display:none}#p-planification .pf-who .ini{display:inline}#p-planification .pf-g{--pf-who:46px!important}#p-planification .pf-who{padding:6px 6px;gap:5px}
}

/* ===== planning à la Apple ===== */
#p-planification .pf-qui{margin:0 0 16px}
#p-planification .pf-qui .seg button,#p-planification .pf-fi .seg button{display:inline-flex;align-items:center;justify-content:center;gap:6px}
#p-planification .pf-qui i,.pf-fi .seg i,.pf-fi .pf-kv b i{width:8px;height:8px;border-radius:50%;display:inline-block}
#p-planification .pf-pile{gap:18px}
#p-planification .pf-wcard{border:.5px solid var(--sep);border-radius:16px;overflow:hidden;background:#fff}
#p-planification .pf-wt{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px 10px}
#p-planification .pf-wt h2{margin:0;font-size:17px;font-weight:600;letter-spacing:-.02em}
#p-planification .pf-wl,#p-planification .pf-load{display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap;font-size:13px}
#p-planification .pf-wn{display:inline-flex;align-items:center;gap:6px;color:var(--mut);font-weight:500}#p-planification .pf-wn i{width:8px;height:8px;border-radius:50%}
#p-planification .pf-jg{display:inline-flex;align-items:center;gap:7px;font-weight:600;font-variant-numeric:tabular-nums}
#p-planification .pf-jg i{position:relative;width:70px;height:5px;border-radius:3px;background:var(--fill);overflow:hidden}#p-planification .pf-jg u{position:absolute;inset:0 auto 0 0;border-radius:3px}
#p-planification .pf-jg small{color:var(--faint);font-weight:500;margin-left:-5px}
#p-planification .pf-cal{display:grid;grid-auto-rows:minmax(46px,auto);row-gap:0;position:relative}
#p-planification .pf-ch0{border-bottom:.5px solid var(--sep)}
#p-planification .pf-ch{display:flex;align-items:center;justify-content:center;gap:6px;padding:4px 0 8px;font-size:12.5px;color:var(--mut);border-bottom:.5px solid var(--sep);text-transform:capitalize}
#p-planification .pf-ch b{font-size:15px;font-weight:600;color:var(--ink);width:28px;height:28px;border-radius:50%;display:grid;place-items:center}
#p-planification .pf-ch.auj b{background:var(--y)}#p-planification .pf-ch.passe,#p-planification .pf-ch.passe b{color:var(--faint)}
#p-planification .pf-cw{grid-column:1;display:flex;align-items:center;gap:8px;padding:0 12px 0 16px;font-size:13.5px;font-weight:600;border-top:.5px solid var(--sep)}
#p-planification .pf-cw i{width:8px;height:8px;border-radius:50%;flex:none}
#p-planification .pf-cc{border-top:.5px solid var(--sep);border-left:.5px solid var(--sep)}
#p-planification .pf-cc.pm{border-left:.5px dashed rgba(60,60,67,.1)}
#p-planification .pf-cc.passe{background:rgba(118,118,128,.06)}#p-planification .pf-cc.auj{background:rgba(227,185,21,.06)}#p-planification .pf-cc.sur{background:rgba(194,65,12,.06)}
#p-planification .pf-ev{position:relative;z-index:1;margin:4px 3px;border:0;border-radius:8px;padding:5px 9px;text-align:left;font:inherit;cursor:pointer;min-width:0;overflow:hidden;
 background:color-mix(in srgb,var(--bc) 16%,#fff);box-shadow:inset 3px 0 0 var(--bc);transition:transform .15s var(--spring,ease),filter .15s}
#p-planification .pf-ev:hover{filter:brightness(.97)}#p-planification .pf-ev:active{transform:scale(.98)}
#p-planification .pf-ev b{display:block;font-size:13px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planification .pf-ev small{display:block;font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planification .pf-ev.est{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--bc) 16%,#fff) 0 6px,color-mix(in srgb,var(--bc) 6%,#fff) 6px 12px)}
#p-planification .pf-ev.dep b:after{content:" ●";color:var(--bc)}
/* iPhone */
#p-planification .pf-strip{position:sticky;top:0;z-index:5;margin:0 -16px;padding:calc(6px + env(safe-area-inset-top)) 16px 10px;background:rgba(255,255,255,.82);backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);border-bottom:.5px solid var(--sep)}
#p-planification .pf-sh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}#p-planification .pf-sh b{font-size:17px;font-weight:600}
#p-planification .pf-sn{display:flex;gap:4px}#p-planification .pf-sn button{border:0;background:var(--fill2);border-radius:999px;min-width:36px;height:32px;padding:0 12px;font-size:15px;font-weight:600}
#p-planification .pf-sn button:disabled{opacity:.3}
#p-planification .pf-days{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#p-planification .pf-day{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0;font:inherit}
#p-planification .pf-day span{font-size:11.5px;color:var(--mut);text-transform:uppercase;font-weight:600}
#p-planification .pf-day b{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:18px;font-weight:500}
#p-planification .pf-day.auj b{color:#9A7A00;font-weight:700}#p-planification .pf-day.on b{background:var(--y);color:#1D1D1F;font-weight:700}
#p-planification .pf-day:disabled{opacity:.3}
#p-planification .pf-day em{display:flex;gap:3px;height:6px}#p-planification .pf-day em i{width:5px;height:5px;border-radius:50%}
#p-planification .pf-load{margin-top:8px;justify-content:space-between;flex-wrap:nowrap}#p-planification .pf-lp{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}#p-planification .pf-load .pf-jg i{width:42px}
#p-planification .pf-dt{font-size:22px;font-weight:700;letter-spacing:-.02em;margin:18px 0 10px}
#p-planification .pf-ag section{margin-bottom:20px}#p-planification .pf-ag header{font-size:13px;font-weight:600;color:var(--mut);padding:0 4px 7px}
.pf-gl{background:var(--fill2);border-radius:14px;overflow:hidden}.pf-gl>*+*{box-shadow:inset 0 .5px 0 var(--sep)}
#p-planification .pf-row{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:11px 14px;text-align:left;font:inherit;min-height:56px}
#p-planification .pf-row:active,.pf-kv:is(button):active{background:rgba(118,118,128,.12)}
#p-planification .pf-row>i{width:4px;align-self:stretch;border-radius:2px;flex:none}
#p-planification .pf-row span{flex:1;min-width:0}#p-planification .pf-row b{display:block;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#p-planification .pf-row small{display:block;font-size:13px;color:var(--mut)}
#p-planification .pf-row em{font-style:normal;font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums}#p-planification .pf-row em.sur{color:${RED};font-weight:600}
.pf-vide{padding:14px;color:var(--faint);font-size:15px}
/* fiche */
.pf-fi h2{margin-bottom:14px}.pf-fh{font-size:13px;font-weight:600;color:var(--mut);margin:20px 4px 8px}
.pf-kv{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;border:0;background:none;font:inherit;padding:11px 14px;min-height:46px;text-align:left;font-size:15px}
.pf-kv>span{color:var(--mut)}.pf-kv b{font-weight:600;display:inline-flex;align-items:center;gap:6px;text-align:right}
button.pf-kv>span{color:var(--ink)}.pf-kv em{font-style:normal;font-size:13px;font-weight:600}.pf-kv em.li{color:#3A5A42}.pf-kv em.oc{color:var(--faint)}
.pf-opts{max-height:46vh;overflow:auto}
@media (max-width:699px){#p-planification .pf-desk{display:none!important}#p-planification .ph .pf-bar{width:100%}#p-planification .ph .pf-bar>.seg{width:100%}#p-planification .ph .pf-bar>.seg button{flex:1}
 #p-planification .pf-qui .seg{width:100%}#p-planification .pf-qui .seg button{flex:1}}

/* Jour / Semaine / Mois / Année */
#p-planification .pf-auj{min-height:34px}
#p-planification .pf-more{height:1px}
#p-planification .pf-jw{max-width:640px}
@media (min-width:700px){#p-planification .pf-jw .pf-strip{margin:0;border-radius:16px;border:.5px solid var(--sep);position:static}}
#p-planification .pf-mcard,#p-planification .pf-acard{margin-bottom:8px}
#p-planification .pf-mcard h2,#p-planification .pf-acard h2{font-size:22px;font-weight:700;letter-spacing:-.02em;margin:6px 0 10px}
#p-planification .pf-mg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.5px;border:.5px solid var(--sep);border-radius:16px;overflow:hidden;background:var(--sep)}#p-planification .pf-mh,#p-planification .pf-md{background:#fff}
#p-planification .pf-mh{font-size:12px;font-weight:600;color:var(--mut);padding:8px 10px;text-align:right}
#p-planification .pf-md{border:0;background:#fff;font:inherit;text-align:left;min-height:104px;padding:6px 7px;display:flex;flex-direction:column;gap:2px;min-width:0;cursor:pointer}
#p-planification .pf-md.vide{background:#FAFAFB;cursor:default}
#p-planification .pf-md:not(.vide):not(:disabled):hover{background:#F7F7F8}
#p-planification .pf-md b{align-self:flex-end;font-size:14px;font-weight:600;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;margin-bottom:2px}
#p-planification .pf-md.auj b{background:var(--y)}#p-planification .pf-md.passe{background:#FAFAFB}#p-planification .pf-md.passe b{color:var(--faint)}
#p-planification .pf-md span{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:1px 4px;border-radius:5px;background:color-mix(in srgb,var(--bc) 12%,#fff)}
#p-planification .pf-md span i{width:6px;height:6px;border-radius:50%;background:var(--bc);flex:none}
#p-planification .pf-md span small{margin-left:auto;color:var(--mut);font-size:10.5px}
#p-planification .pf-md em{font-style:normal;font-size:11.5px;color:var(--mut);padding-left:4px}
#p-planification .pf-ag12{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px 18px}
#p-planification .pf-am{display:block;align-self:start;border:0;background:none;font:inherit;text-align:left;padding:8px;border-radius:12px;cursor:pointer}
#p-planification .pf-am:hover{background:var(--fill2)}#p-planification .pf-am b{display:block;font-size:15px;font-weight:600;text-transform:capitalize;margin-bottom:6px}
#p-planification .pf-am.cur b{color:#9A7A00}
#p-planification .pf-amg{display:grid;grid-template-columns:repeat(5,22px);gap:4px}
#p-planification .pf-amg i{aspect-ratio:1;border-radius:4px;background:var(--fill2)}#p-planification .pf-amg i.passe{opacity:.35}
#p-planification .pf-amg i.auj{box-shadow:0 0 0 1.5px #1D1D1F}
@media (max-width:699px){
 #p-planification .pf-cv{width:100%}#p-planification .pf-cv button{flex:1}#p-planification .pf-auj{display:none}
 #p-planification .pf-md{min-height:64px;padding:4px 3px}#p-planification .pf-md span{font-size:0;padding:0;background:none;gap:0}#p-planification .pf-md span i{width:7px;height:7px}
 #p-planification .pf-md{flex-direction:column;align-items:center}#p-planification .pf-md b{align-self:center;font-size:13px}
 #p-planification .pf-md>span{display:inline-flex}#p-planification .pf-md em{font-size:10px;padding:0}
 #p-planification .pf-ag12{grid-template-columns:repeat(3,1fr);gap:10px}#p-planification .pf-am{padding:4px}#p-planification .pf-am b{font-size:13px}
 #p-planification .pf-amg{gap:2px;grid-template-columns:repeat(5,1fr)}
 #p-planification .pf-md span small{display:none}
 #p-planification .pf-cal{--pfw:26px}#p-planification .pf-cw{padding:0 0 0 10px}#p-planification .pf-cw span{display:none}
 #p-planification .pf-ch{flex-direction:column;gap:1px;font-size:11px}#p-planification .pf-ch b{width:26px;height:26px;font-size:14px}
 #p-planification .pf-wt{padding:12px 14px 8px}#p-planification .pf-wt h2{font-size:16px}#p-planification .pf-wl{gap:4px 10px;font-size:12px}#p-planification .pf-wl .pf-jg i{width:40px}
 #p-planification .pf-ev{padding:4px 6px;margin:3px 2px}#p-planification .pf-ev b{font-size:12px}#p-planification .pf-ev small{font-size:10.5px}
}
`;document.head.appendChild(s)}

/* ---------- données ---------- */
async function lireTout(frais){const o={frais:frais?1:0};
 const [recs,projs]=await Promise.all([
  B.lire(TE,{filterByFormula:`OR({${F.statut}}='Engagé',{${F.statut}}='À facturer')`,"fields[]":Object.values(F)},o),
  B.lire(TP,{"fields[]":Object.values(P)},o).catch(()=>[])]);
 PROJ={};projs.forEach(r=>{const f=r.fields,ph=f[P.photos];PROJ[r.id]={code:str(f[P.code]),arch:!!f[P.arch],
  photo:ph&&ph[0]?((ph[0].thumbnails&&(ph[0].thumbnails.large||ph[0].thumbnails.small)||{}).url||ph[0].url):""}});
 const out=[];
 recs.forEach(r=>{const f=r.fields,st=B.sel(f[F.statut]);if(st!=="Engagé"&&st!=="À facturer")return;
  const lk=Array.isArray(f[F.projet])?f[F.projet]:[];const pid=lk[0]?(typeof lk[0]==="string"?lk[0]:lk[0].id):"";const pr=PROJ[pid]||{};
  if(pr.arch)return; // dossier archivé : plus compté (règle BEGA du 24 nov. 2026)
  const code=pr.code||"",dossier=str(f[F.dossier])||code,h=f[F.heures],p=f[F.part];
  out.push({id:r.id,pid,code,dossier,nom:nomDossier(dossier||"",code),libelle:String(f[F.libelle]||""),phase:B.sel(f[F.phase]),
   debut:String(f[F.debut]||"").slice(0,10),fin:String(f[F.fin]||"").slice(0,10),heures:typeof h==="number"?h:null,est:typeof h==="number"?0:estime(B.sel(f[F.phase]),String(f[F.libelle]||""),f[F.montant]),
   part:typeof p==="number"?Math.min(100,Math.max(0,p)):0,deplaces:lireDeplaces(String(f[F.blocs]||"")),
   raw:{heures:typeof h==="number"?h:null,part:typeof p==="number"?p:null,blocs:f[F.blocs]||null},photo:pr.photo||""})});
 out.sort((a,b)=>(a.fin||"9999").localeCompare(b.fin||"9999")||a.code.localeCompare(b.code));
 ET=out;
}

/* ---------- placement (identique au TSX) ---------- */
function calc(){
 const reel=iso(new Date()),auj=reel<REPRISE?REPRISE:reel,dv=new Date();dv.setDate(dv.getDate()+JOURS_VUS);const finVue=iso(dv);
 const couleurs={};
 const occ={},blocs=[],enRetard=[],prepa=[];
 ET.forEach(e=>{const hT=e.heures===null?e.est:e.heures;if(!hT||!e.debut||!e.fin)return;if(e.fin<reel&&reel>=REPRISE){enRetard.push(e);return}
  // échéance pendant le congé, ou un week-end : l'étape se fait la semaine de la reprise
  const fin=e.fin<=auj?iso(new Date(jour(auj).getTime()+4*864e5)):e.fin;
  const depart=e.debut>auj?e.debut:auj,jours=ouvrables(depart,fin);if(!jours.length)return;
  const slots=[];jours.forEach(j=>{slots.push(j+"|AM");slots.push(j+"|PM")});
  const hH=hT*e.part/100;prepa.push({e,depart,fin,slots,parts:[["B",hT-hH],["H",hH]]})});
 // 1) d'abord les blocs placés à la main
 prepa.forEach(({e,slots,parts})=>parts.forEach(([q,h])=>{const n=Math.ceil(h/HB-.001);for(let i=0;i<n;i++){const f=e.deplaces[q+i];if(f&&slots.indexOf(f)>=0)occ[q+f]=(occ[q+f]||0)+1}}));
 // 2) puis le reste, en suivant
 prepa.forEach(({e,depart,fin,slots,parts})=>parts.forEach(([q,h])=>{const n=Math.ceil(h/HB-.001);let cur=0;
  for(let i=0;i<n;i++){const k=q+i;let slot="",dep=false;const force=e.deplaces[k];
   if(force&&slots.indexOf(force)>=0){slot=force;dep=true}
   else{let t=-1;for(let x=cur;x<slots.length;x++)if(!occ[q+slots[x]]){t=x;break}
    if(t<0){let best=slots.length-1;for(let x=0;x<slots.length;x++)if((occ[q+slots[x]]||0)<(occ[q+slots[best]]||0))best=x;t=best}else cur=t+1;
    slot=slots[t]||"";occ[q+slot]=(occ[q+slot]||0)+1}
   blocs.push({cle:e.id+"|"+k,recId:e.id,qui:q,index:i,code:e.code,nom:e.nom,phase:e.phase,debut:depart,fin,slot,deplace:dep,couleur:QUI[q].c,heures:e.heures===null?e.est:e.heures,est:e.heures===null})}}));
 const parSlot={};blocs.forEach(b=>{(parSlot[b.qui+b.slot]=parSlot[b.qui+b.slot]||[]).push(b)});
 const joursVus=ouvrables(auj,finVue),m={},ordre=[];
 joursVus.forEach(j=>{const l=lundi(j);if(!m[l]){m[l]=[];ordre.push(l)}m[l].push(j)});
 const semaines=ordre.map(l=>{const jours=m[l],h={B:0,H:0};jours.forEach(j=>["AM","PM"].forEach(d=>{h.B+=(parSlot["B"+j+"|"+d]||[]).length*HB;h.H+=(parSlot["H"+j+"|"+d]||[]).length*HB}));return{lundi:l,jours,h,cap:jours.length*8}});
 return{auj,reel,finVue,blocs,parSlot,enRetard,semaines,couleurs}}

/* ---------- dessin ---------- */
let K=null;
function draw(){css();const el=EL;K=calc();const{blocs,enRetard,semaines,auj}=K;
 const sansHeures=ET.filter(e=>e.heures===null).length;
 const vis=semaines.slice(0,S.nbSem);
 let h=`<div class="ph"><h1>Planning</h1><div class="pf-bar tris"><div class="seg" role="tablist" aria-label="Vue">${[["planning","Planning"],["heures","Heures par étape"+(sansHeures?" ("+sansHeures+" à renseigner)":"")]].map(([k,l])=>`<button data-vue="${k}" aria-pressed="${S.vue===k}" class="${k==="heures"&&sansHeures?"alerte":""}">${l}</button>`).join("")}</div>
 ${S.vue==="planning"?`<div class="seg pf-cv" role="group" aria-label="Affichage">${[["jour","Jour"],["semaine","Semaine"],["mois","Mois"],["annee","Année"]].map(([k,l])=>`<button data-cal="${k}" aria-pressed="${S.cal===k}">${l}</button>`).join("")}</div><button class="btn pf-auj" data-today>Aujourd'hui</button>`:""}</div></div>`;
 if(S.vue==="planning"){
  if(blocs.some(b=>b.est))h+=`<p class="meta" style="margin:0 0 12px">≈ et hachuré : heures estimées, à confirmer dans « Heures par étape ».</p>`;
  if(!blocs.length)h+=`<div class="card empty">Aucune étape engagée n'a à la fois des heures et des dates. Renseigne-les dans « Heures par étape » et dans « Planning projet ».</div>`;
  else h+=qui()+(S.cal==="jour"?`<div class="pf-jw">${agenda(auj)}</div>`:S.cal==="mois"?vueMois(S.nbMois,auj):S.cal==="annee"?vueAnnee(S.nbAns,auj):vueSemaines(S.nbSem,auj)+`<div class="pf-more" data-more="nbSem"></div>`);
  if(enRetard.length)h+=`<div class="pf-late"><b>Échéance dépassée, à replanifier</b> · ${enRetard.map(e=>B.esc((e.nom||e.code)+" "+e.phase)).join(", ")} · <button class="pf-lk" data-go="planning">ouvrir le planning projet</button></div>`;
 }else h+=dictee()+heures();
 el.innerHTML=h;bind();
}
// Graphique : heures prévues par semaine, Benjamin et Héloïse, contre la capacité (8 h/jour ouvrable).
function chart(sem){if(!sem.length)return"";
 const nar=window.innerWidth<640,W=nar?380:760,H=nar?170:150,pl=34,pb=24,pt=10,n=sem.length,cw=(W-pl)/n,max=Math.max(40,...sem.map(s=>Math.max(s.cap,s.h.B,s.h.H)))*1.08,y=v=>pt+(H-pt-pb)*(1-v/max);
 let g="";[0,20,40].concat(max>70?[60]:[]).forEach(v=>{if(v>max)return;g+=`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(21,22,19,.07)"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="10" fill="#A3A59E">${v} h</text>`});
 sem.forEach((s,i)=>{const x0=pl+i*cw,bw=Math.min(18,cw*.3),on=i<S.nbSem;
  const bar=(q,dx)=>{const v=s.h[q],c=v>s.cap?RED:QUI[q].c;return `<rect x="${x0+cw/2+dx}" y="${y(v)}" width="${bw}" height="${Math.max(0,y(0)-y(v))}" rx="4" fill="${c}" opacity="${on?1:.35}"/>`};
  g+=`<g class="wk" data-w="${i}"><rect class="hl" x="${x0+2}" y="${pt}" width="${cw-4}" height="${H-pt-pb}" rx="8" fill="rgba(21,22,19,.04)" opacity="0"/>
  <line x1="${x0+cw*.15}" x2="${x0+cw*.85}" y1="${y(s.cap)}" y2="${y(s.cap)}" stroke="#151613" stroke-width="1" stroke-dasharray="3 3" opacity=".35"/>
  ${bar("B",-bw-1)}${bar("H",1)}<text x="${x0+cw/2}" y="${H-7}" text-anchor="middle" font-size="10.5" fill="${on?"#151613":"#A3A59E"}">${jour(s.lundi).getDate()}${nar?"/"+(jour(s.lundi).getMonth()+1):" "+B.Ms[jour(s.lundi).getMonth()]}</text>
  <rect x="${x0}" y="0" width="${cw}" height="${H}" fill="transparent"/></g>`});
 return `<div class="card pf-chart"><h3>Charge par semaine <span><i class="dot" style="background:${QUI.B.c}"></i>Benjamin</span><span><i class="dot" style="background:${QUI.H.c}"></i>Héloïse</span><span><svg width="18" height="6"><line x1="0" x2="18" y1="3" y2="3" stroke="#151613" stroke-dasharray="3 3" opacity=".5"/></svg>capacité</span></h3>
 <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Heures prévues par semaine">${g}</svg></div>`}
// le planning tient dans la largeur de la fenêtre : une bande par semaine, empilées vers le bas (2, 4 ou 8), Benjamin et Héloïse sur une ligne chacun ; jours passés hachurés
function ligneTemps(nb,auj){const l0=jour(lundi(auj)),we=[0,6].includes(new Date().getDay());l0.setDate(l0.getDate()+(we?7:0));
 let h=`<div class="pf-pile">`;
 for(let w=0;w<nb;w++){const d=new Date(l0);d.setDate(d.getDate()+w*7);const f=new Date(d);f.setDate(f.getDate()+4);const jours=ouvrables(iso(d),iso(f));
  const cols=`var(--pf-who,116px) repeat(${jours.length*2},minmax(0,1fr))`;
  h+=`<section class="card pf-gc pf-band${iso(d)===lundi(auj)?" cur":""}"><div class="pf-g" style="grid-template-columns:${cols};min-width:0">
  <div class="pf-hd pf-wkn" style="border-left:0">${iso(d)===lundi(auj)||(we&&w===0&&S.dec===0)?(we?"Semaine qui vient":"Cette semaine"):"Sem. du "+d.toLocaleDateString("fr-BE",{day:"numeric",month:"short"})}</div>`;
  jours.forEach(j=>{h+=`<div class="pf-hd${j===K.reel?" auj":""}${j<auj?" passe":""}" style="grid-column:span 2">${jour(j).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"})}<small><span>matin</span><span>ap.-m.</span></small></div>`});
  ["B","H"].forEach(q=>{h+=`<div class="pf-who"><i style="background:${QUI[q].c}"></i><span class="nm">${QUI[q].nom}</span><span class="ini">${q}</span></div>`;
   jours.forEach(j=>["AM","PM"].forEach(dm=>{h+=j<auj?`<div class="pf-c passe ${dm==="AM"?"am":"pm"}"></div>`:cellule(j,dm,q)}))});
  h+=`</div></section>`}
 return h+`</div>`}
function semaine(s,auj,first){
 const cols=`var(--pf-who,116px) repeat(${s.jours.length*2},minmax(0,1fr))`;
 const jg=(v,c)=>`<span class="pf-j"><i><u style="width:${Math.min(100,v/s.cap*100)}%;background:${v>s.cap?RED:c}"></u></i><b style="font-weight:600;color:${v>s.cap?RED:"inherit"}">${v} h</b></span>`;
 let h=`<section class="pf-wk${first?" first":""}"><div class="pf-wh"><h2>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</h2><div style="display:flex;gap:14px;flex-wrap:wrap"><span class="pf-j" style="color:${QUI.B.c}">Benjamin</span>${jg(s.h.B,QUI.B.c)}<span class="pf-j" style="color:${QUI.H.c}">Héloïse</span>${jg(s.h.H,QUI.H.c)}</div></div>
 <div class="card pf-gc"><div class="pf-sc"><div class="pf-g" style="grid-template-columns:${cols};min-width:${window.innerWidth<640?46+s.jours.length*210:Math.min(660,80+s.jours.length*132)}px"><div class="pf-hd" style="border-left:0;position:sticky;left:0;z-index:3"></div>`;
 s.jours.forEach(j=>{h+=`<div class="pf-hd${j===K.reel?" auj":""}" style="grid-column:span 2">${jour(j).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"})}<small><span>matin</span><span>ap.-m.</span></small></div>`});
 ["B","H"].forEach(q=>{h+=`<div class="pf-who"><i style="background:${QUI[q].c}"></i><span class="nm">${QUI[q].nom}</span><span class="ini">${q}</span></div>`;
  s.jours.forEach(j=>["AM","PM"].forEach(d=>{h+=cellule(j,d,q)}))});
 return h+`</div></div></div></section>`}
function cellule(j,demi,q){const slot=j+"|"+demi,liste=K.parSlot[q+slot]||[],sur=liste.length>1;
 return `<div class="pf-c ${demi==="AM"?"am":"pm"}${sur?" sur":""}" data-slot="${slot}" data-q="${q}">${liste.map(b=>{
  const actif=S.choisi===b.cle||S.tire===b.cle;
  return `<button class="pf-blk${sur?" sur":""}" draggable="true" data-cle="${b.cle}" data-code="${B.esc(b.code)}" aria-pressed="${actif}" style="--bc:${b.couleur}" title="${B.esc((b.nom||b.code)+" · "+b.code+" · "+b.phase+" · "+QUI[b.qui].nom+" · "+(demi==="AM"?"matin":"après-midi")+(b.deplace?" · placé à la main":"")+" · bloc de "+HB+" h"+(b.heures?" sur "+b.heures+" h pour l'étape":"")+" · à faire entre le "+dateCourte(b.debut)+" et le "+dateCourte(b.fin))}"><b>${B.esc(b.nom||b.code)}${b.deplace?`<span aria-hidden="true" style="color:${b.couleur}"> ●</span>`:""}</b><small>${B.esc(PH_COURT[b.phase]||b.phase||"")}<span class="hh">${b.phase?" · ":""}${HB} h</span></small></button>`}).join("")}</div>`}
/* ===== Planning à la Apple (6 déc. 2026) =====
   Mac/iPad : une carte par semaine, comme une vue semaine de Calendrier ; les demi-journées qui se suivent pour la même étape
   se fondent en une seule barre (comme Float / Notion Calendar), une ligne par personne, des sous-lignes si ça se chevauche.
   iPhone : bande des jours de la semaine (comme Calendrier), puis l'agenda du jour choisi, matin et après-midi.
   Toucher une barre ouvre sa fiche : détails et « déplacer un bloc de 4 h » vers une demi-journée libre, chez soi ou chez l'autre. */
const SLOTS=j=>[j+"|AM",j+"|PM"];
function joursSemaine(l){const d=jour(l),f=new Date(d);f.setDate(f.getDate()+4);return ouvrables(iso(d),iso(f))}
const montre=q=>!S.qui||S.qui===q;
function qui(){return `<div class="pf-qui"><div class="seg" role="group" aria-label="Qui">${[["","Tous"],["B","Benjamin"],["H","Héloïse"]].map(([k,l])=>`<button data-qui="${k}" aria-pressed="${(S.qui||"")===k}">${k?`<i style="background:${QUI[k].c}"></i>`:""}${l}</button>`).join("")}</div></div>`}
// barres : demi-journées consécutives d'une même étape chez une même personne
function barres(jours,q){const idx={};jours.forEach((j,i)=>{idx[j+"|AM"]=2*i;idx[j+"|PM"]=2*i+1});
 const L=K.blocs.filter(b=>b.qui===q&&idx[b.slot]!=null).map(b=>({b,i:idx[b.slot]})).sort((x,y)=>x.b.recId.localeCompare(y.b.recId)||x.i-y.i);
 const out=[];L.forEach(({b,i})=>{const last=out[out.length-1];
  if(last&&last.recId===b.recId&&last.z===i-1){last.z=i;last.blocs.push(b);last.dep=last.dep||b.deplace}
  else out.push({recId:b.recId,q,a:i,z:i,blocs:[b],nom:b.nom||b.code,phase:b.phase,dep:b.deplace,c:b.couleur})});
 // sous-lignes : chaque barre prend la première ligne libre
 const lanes=[];out.sort((x,y)=>x.a-y.a||y.z-x.z).forEach(r=>{let k=lanes.findIndex(z=>z<r.a);if(k<0){k=lanes.length;lanes.push(-1)}lanes[k]=r.z;r.lane=k});
 return{bars:out,n:Math.max(1,lanes.length)}}
function heuresSem(jours,q){let h=0;jours.forEach(j=>SLOTS(j).forEach(s=>{h+=(K.parSlot[q+s]||[]).length*HB}));return h}
function jauge(v,cap,c){return `<span class="pf-jg"><i><u style="width:${Math.min(100,v/cap*100)}%;background:${v>cap?RED:c}"></u></i>${v}<small>/${cap} h</small></span>`}
const PH=ph=>PH_COURT[ph]||ph||"";
function vueSemaines(nb,auj){const we=[0,6].includes(jour(auj).getDay());const l0=jour(lundi(auj));l0.setDate(l0.getDate()+(we?7:0));
 let h=`<div class="pf-pile">`;
 for(let w=0;w<nb;w++){const d=new Date(l0);d.setDate(d.getDate()+w*7);const l=iso(d),jours=joursSemaine(l),cap=jours.length*8;
  const titre=l===lundi(K.reel)?"Cette semaine":l===lundi(REPRISE)&&K.reel<REPRISE?"La reprise, semaine du 4 janvier":w===0&&we&&S.dec===0?"Semaine qui vient":"Semaine du "+d.toLocaleDateString("fr-BE",{day:"numeric",month:"long"});
  h+=`<section class="pf-wcard"><header class="pf-wt"><h2>${titre}</h2><div class="pf-wl">${["B","H"].filter(montre).map(q=>`<span class="pf-lp"><span class="pf-wn"><i style="background:${QUI[q].c}"></i>${QUI[q].nom}</span>${jauge(heuresSem(jours,q),cap,QUI[q].c)}</span>`).join("")}</div></header>
  <div class="pf-cal" style="grid-template-columns:var(--pfw,92px) repeat(${jours.length*2},minmax(0,1fr))"><div class="pf-ch0"></div>`;
  jours.forEach(j=>{const dj=jour(j);h+=`<div class="pf-ch${j===K.reel?" auj":""}${j<auj?" passe":""}" style="grid-column:span 2"><span>${dj.toLocaleDateString("fr-BE",{weekday:"short"}).replace(".","")}</span><b>${dj.getDate()}</b></div>`});
  let row=2;
  ["B","H"].filter(montre).forEach(q=>{const{bars,n}=barres(jours,q);
   h+=`<div class="pf-cw" style="grid-row:${row}/span ${n}"><i style="background:${QUI[q].c}"></i><span>${QUI[q].nom}</span></div>`;
   jours.forEach((j,i)=>["AM","PM"].forEach((dm,k)=>{const c=2+2*i+k,sur=(K.parSlot[q+j+"|"+dm]||[]).length>1;
    h+=`<div class="pf-cc ${dm==="AM"?"am":"pm"}${j<auj?" passe":""}${j===K.reel?" auj":""}${sur?" sur":""}" style="grid-row:${row}/span ${n};grid-column:${c}"></div>`}));
   bars.forEach(r=>{h+=`<button class="pf-ev${r.dep?" dep":""}${r.blocs[0].est?" est":""}" data-bar="${r.blocs.map(b=>b.cle).join(",")}" style="--bc:${r.c};grid-row:${row+r.lane};grid-column:${2+r.a}/${3+r.z}" title="${B.esc(r.nom+" · "+r.phase+" · "+QUI[q].nom+" · "+r.blocs.length*HB+" h")}"><b>${B.esc(r.nom)}</b><small>${B.esc(PH(r.phase))} · ${r.blocs[0].est?"≈ ":""}${r.blocs.length*HB} h</small></button>`});
   row+=n});
  h+=`</div></section>`}
 return h+`</div>`}
// Mois : grille lundi → vendredi comme Calendrier ; chaque jour liste ses dossiers (point de la personne) ; on descend à l'infini
function entreesJour(j){const m={};["B","H"].filter(montre).forEach(q=>SLOTS(j).forEach(sl=>(K.parSlot[q+sl]||[]).forEach(b=>{const k=b.recId+q;if(!m[k])m[k]={b,n:0};m[k].n++})));return Object.values(m)}
function vueMois(nb,auj){const t=jour(auj);let h=`<div class="pf-pile">`;
 for(let k=0;k<nb;k++){const d0=new Date(t.getFullYear(),t.getMonth()+k,1),y=d0.getFullYear(),mo=d0.getMonth(),dern=new Date(y,mo+1,0).getDate();
  const nom=d0.toLocaleDateString("fr-BE",{month:"long",year:"numeric"});
  h+=`<section class="pf-mcard" id="pf-m-${y}-${mo}"><h2>${nom.charAt(0).toUpperCase()+nom.slice(1)}</h2><div class="pf-mg"><div class="pf-mh">Lun</div><div class="pf-mh">Mar</div><div class="pf-mh">Mer</div><div class="pf-mh">Jeu</div><div class="pf-mh">Ven</div>`;
  const w1=(d0.getDay()+6)%7;let nc=0;for(let i=0;i<Math.min(w1,5);i++){h+=`<div class="pf-md vide"></div>`;nc++}
  for(let dd=1;dd<=dern;dd++){const dt=new Date(y,mo,dd),w=dt.getDay();if(w===0||w===6)continue;const j=iso(dt),E=j>=auj?entreesJour(j):[];nc++;
   h+=`<button class="pf-md${j===K.reel?" auj":""}${j<auj?" passe":""}" data-voir-jour="${j}"${j<auj?" disabled":""}><b>${dd}</b>${E.slice(0,3).map(({b,n})=>`<span style="--bc:${b.couleur}"><i></i>${B.esc(b.nom||b.code)}${n>1?`<small>${n*HB} h</small>`:""}</span>`).join("")}${E.length>3?`<em>+${E.length-3}</em>`:""}</button>`}
  while(nc%5){h+=`<div class="pf-md vide"></div>`;nc++}
  h+=`</div></section>`}
 return h+`</div><div class="pf-more" data-more="nbMois"></div>`}
// Année : douze petits mois ; chaque jour coloré selon la charge (jaune), rouge si on dépasse ; toucher un mois l'ouvre
function vueAnnee(nb,auj){const t=jour(auj);let h=`<div class="pf-pile">`;
 for(let k=0;k<nb;k++){const y=t.getFullYear()+k;h+=`<section class="pf-acard"><h2>${y}</h2><div class="pf-ag12">`;
  for(let mo=(k===0?t.getMonth():0);mo<12;mo++){const d0=new Date(y,mo,1),dern=new Date(y,mo+1,0).getDate(),w1=(d0.getDay()+6)%7;
   h+=`<button class="pf-am${y===t.getFullYear()&&mo===t.getMonth()?" cur":""}" data-voir-mois="${y}-${mo}"><b>${d0.toLocaleDateString("fr-BE",{month:"long"})}</b><div class="pf-amg">`;
   for(let i=0;i<Math.min(w1,5);i++)h+=`<i></i>`;
   for(let dd=1;dd<=dern;dd++){const dt=new Date(y,mo,dd),w=dt.getDay();if(w===0||w===6)continue;const j=iso(dt);
    let hh=0,sur=false;["B","H"].filter(montre).forEach(q=>SLOTS(j).forEach(sl=>{const n=(K.parSlot[q+sl]||[]).length;hh+=n*HB;if(n>1)sur=true}));
    const cap=8*["B","H"].filter(montre).length,v=Math.min(1,hh/cap);
    h+=`<i class="${j===auj?"auj":""}${j<auj?" passe":""}" style="${j>=auj&&hh?`background:${sur?"rgba(194,65,12,.55)":`rgba(227,185,21,${(.18+.72*v).toFixed(2)})`}`:""}" title="${dateCourte(j)} · ${hh} h"></i>`}
   h+=`</div></button>`}
  h+=`</div></section>`}
 return h+`</div><div class="pf-more" data-more="nbAns"></div>`}
// iPhone : bande de la semaine + agenda du jour
function agenda(auj){if(!S.jour||S.jour<auj){const d=jour(auj),w=d.getDay();if(w===6)d.setDate(d.getDate()+2);if(w===0)d.setDate(d.getDate()+1);S.jour=iso(d)}
 const l=lundi(S.jour),jours=joursSemaine(l),cap=jours.length*8,dj=jour(S.jour);
 const mois=dj.toLocaleDateString("fr-BE",{month:"long",year:"numeric"});
 let h=`<div class="pf-strip"><div class="pf-sh"><b>${mois.charAt(0).toUpperCase()+mois.slice(1)}</b><div class="pf-sn"><button data-wk="-1" aria-label="Semaine précédente"${l<=lundi(auj)?" disabled":""}>‹</button>${l!==lundi(auj)?`<button data-wk="0">Aujourd'hui</button>`:""}<button data-wk="1" aria-label="Semaine suivante">›</button></div></div>
 <div class="pf-days">${jours.map(j=>{const d=jour(j),dots=["B","H"].filter(q=>montre(q)&&SLOTS(j).some(s=>(K.parSlot[q+s]||[]).length)).map(q=>`<i style="background:${QUI[q].c}"></i>`).join("");
  return `<button class="pf-day${j===S.jour?" on":""}${j===K.reel?" auj":""}" data-jour="${j}"${j<auj?" disabled":""}><span>${d.toLocaleDateString("fr-BE",{weekday:"short"}).replace(".","")}</span><b>${d.getDate()}</b><em>${dots}</em></button>`}).join("")}</div>
 <div class="pf-load">${["B","H"].filter(montre).map(q=>`<span class="pf-lp"><span class="pf-wn"><i style="background:${QUI[q].c}"></i>${QUI[q].nom}</span>${jauge(heuresSem(jours,q),cap,QUI[q].c)}</span>`).join("")}</div></div>
 <h2 class="pf-dt">${dj.toLocaleDateString("fr-BE",{weekday:"long",day:"numeric",month:"long"}).replace(/^./,c=>c.toUpperCase())}</h2>
 <div class="pf-ag">`;
 [["AM","Matin"],["PM","Après-midi"]].forEach(([dm,lab])=>{const L=[];["B","H"].filter(montre).forEach(q=>(K.parSlot[q+S.jour+"|"+dm]||[]).forEach(b=>L.push(b)));
  h+=`<section><header>${lab}</header><div class="pf-gl">${L.length?L.map(b=>{const sur=(K.parSlot[b.qui+b.slot]||[]).length>1;
   return `<button class="pf-row" data-bar="${b.cle}"><i style="background:${b.couleur}"></i><span><b>${B.esc(b.nom||b.code)}</b><small>${B.esc(PH(b.phase))} · ${QUI[b.qui].nom}${b.deplace?" · placé à la main":""}</small></span><em${sur?' class="sur"':""}>${sur?"2 en même temps":"4 h"}</em></button>`}).join(""):`<div class="pf-vide">Libre</div>`}</div></section>`});
 return h+`</div>`}
// fiche d'une barre : détails + déplacer un bloc de 4 h
function ficheBarre(cles){const L=cles.split(",").map(c=>K.blocs.find(b=>b.cle===c)).filter(Boolean);if(!L.length)return;const b=L[L.length-1],e=ET.find(x=>x.id===b.recId);if(!e)return;
 const auj=K.auj;let vers=S.vers||b.qui;
 const quand=sl=>dateCourte(sl.slice(0,10)).replace(/\.$/,"")+(sl.endsWith("AM")?" · matin":" · après-midi");
 const rend=()=>{const jours=ouvrables(b.debut>auj?b.debut:auj,b.fin);
  const opts=[];jours.forEach(j=>SLOTS(j).forEach(sl=>{if(vers===b.qui&&sl===b.slot)return;const n=(K.parSlot[vers+sl]||[]).length;opts.push([sl,n])}));
  const s=B.sheet(`<div class="pf-fi"><div class="meta">${B.esc([e.code,e.phase].filter(Boolean).join(" · "))}</div><h2>${B.esc(e.nom||e.code)}</h2>
  <div class="pf-gl"><div class="pf-kv"><span>Personne</span><b><i style="background:${QUI[b.qui].c}"></i>${QUI[b.qui].nom}</b></div>
   <div class="pf-kv"><span>${L.length>1?"Cette série":"Ce bloc"}</span><b>${L.length>1?L.length+" demi-journées · "+L.length*HB+" h":quand(b.slot)+" · 4 h"}</b></div>
   <div class="pf-kv"><span>L'étape</span><b>${e.heures===null?"≈ "+e.est+" h, estimées":e.heures+" h"} · du ${dateCourte(b.debut).replace(/\.$/,"")} au ${dateCourte(b.fin).replace(/\.$/,"")}</b></div>
   <div class="pf-kv"><span>Part Héloïse</span><b>${e.part} %</b></div></div>
  <h3 class="pf-fh">Déplacer 4 h${L.length>1?" de cette série":""}</h3>
  <div class="seg" style="display:flex;margin-bottom:10px">${["B","H"].map(q=>`<button style="flex:1" data-vers="${q}" aria-pressed="${vers===q}"><i style="background:${QUI[q].c}"></i>${q===b.qui?"Chez ":"Confier à "}${QUI[q].nom}</button>`).join("")}</div>
  <div class="pf-gl pf-opts">${opts.map(([sl,n])=>`<button class="pf-kv" data-vers-slot="${sl}"><span>${quand(sl)}</span><em class="${n?"oc":"li"}">${n?"occupé":"libre"}</em></button>`).join("")||`<div class="pf-vide">Aucune demi-journée possible dans les dates de l'étape.</div>`}</div>
  ${L.some(x=>x.deplace)?`<button class="btn" data-auto-b style="margin-top:14px;width:100%">Remettre en automatique</button>`:""}</div>`);
  s.querySelectorAll("[data-vers]").forEach(x=>x.onclick=()=>{vers=x.dataset.vers;rend()});
  s.querySelectorAll("[data-vers-slot]").forEach(x=>x.onclick=()=>{B.closeSheet();deplacer(b,x.dataset.versSlot,vers)});
  const au=s.querySelector("[data-auto-b]");if(au)au.onclick=()=>{B.closeSheet();deplacer(L.find(x=>x.deplace),null)}};
 rend()}
// dicter les heures : on parle (micro du clavier de la tablette), Claude répartit, on vérifie, on applique tout d'un coup
function dictee(){return `<div class="card pf-dic"><b>Compléter à la voix</b><div class="meta">Touche le champ, puis le micro du clavier. Par exemple : « Evens avant-projet 40 heures, moitié Héloïse ; Monfort exécution 24 heures, tout Benjamin ».</div>
 <textarea id="pf-dt" rows="3" placeholder="Dis les étapes, les heures et qui les fait"></textarea><div class="row"><button class="btn y" id="pf-dgo">Proposer avec Claude</button></div><div id="pf-dres"></div></div>`}
async function dicter(){const t=EL.querySelector("#pf-dt").value.trim();if(!t){B.toast("Dis ou écris d'abord les heures");return}
 const b=EL.querySelector("#pf-dgo");b.disabled=true;b.textContent="Claude répartit…";
 const liste=ET.map(e=>`${e.id} | ${e.nom||e.dossier||e.code} | ${e.code} | ${e.phase||e.libelle} | heures actuelles : ${e.heures==null?"vide":e.heures} | part Héloïse : ${e.part} %`).join("\n");
 const P=`Voici les étapes engagées du studio (id | dossier | code | phase | heures | part Héloïse) :\n${liste}\n\nBenjamin a dicté :\n« ${t} »\n\nPour chaque étape qu'il cite, donne les heures totales et la part d'Héloïse en % (0 = tout Benjamin, 100 = tout Héloïse, 50 = moitié). Si la part n'est pas dite, garde l'actuelle. Ignore ce qui ne correspond à aucune étape. Réponds uniquement en JSON : [{"id":"rec…","heures":40,"part":50}]`;
 try{const r=await B.ia(P),j=JSON.parse((r.match(/\[[\s\S]*\]/)||["[]"])[0]).filter(x=>ET.find(e=>e.id===x.id));
  const out=EL.querySelector("#pf-dres");
  if(!j.length){out.innerHTML='<div class="meta">Claude n\'a reconnu aucune étape. Redis avec le nom du dossier et la phase.</div>'}
  else{out.innerHTML=`<ul class="pf-dl">${j.map(x=>{const e=ET.find(y=>y.id===x.id);return `<li><b>${B.esc(e.nom||e.code)} · ${B.esc(e.phase||e.libelle)}</b> <span>${e.heures==null?"—":e.heures+" h"} → <b>${x.heures} h</b> · Héloïse ${x.part==null?e.part:x.part} %</span></li>`}).join("")}</ul><div class="row"><button class="btn y" id="pf-dok">Appliquer les ${j.length} étape${j.length>1?"s":""}</button></div>`;
   EL.querySelector("#pf-dok").onclick=async()=>{let n=0;for(const x of j){const e=ET.find(y=>y.id===x.id);const ch={},pv={};
     if(typeof x.heures==="number"){ch[F.heures]=Math.max(0,Math.round(x.heures));pv[F.heures]=e.raw.heures}
     if(typeof x.part==="number"){ch[F.part]=Math.min(100,Math.max(0,Math.round(x.part)));pv[F.part]=e.raw.part}
     if(!Object.keys(ch).length)continue;try{await B.ecrire(TE,e.id,ch,{prev:pv,silence:true,label:"Heures dictées"});n++}catch(_){}}
    if(n>1)B.grouper(n,n+" étapes complétées à la voix");B.toast(n+" étape"+(n>1?"s":"")+" complétée"+(n>1?"s":""),true);await lireTout(true);draw()}}}
 catch(_){B.toast("Claude ne répond pas, réessaie")}b.disabled=false;b.textContent="Proposer avec Claude"}
function heures(){
 if(!ET.length)return`<div class="card empty">Aucune étape engagée dans l'Échéancier.</div>`;
 return ET.map(e=>{let al=null;if(e.heures===null)al=e.est?"Heures à renseigner · ≈ "+e.est+" h placées en attendant":"Heures à renseigner";else if(e.heures>0&&(!e.debut||!e.fin))al="Dates manquantes dans « Planning projet »";
  const titre=(e.nom?e.nom+" · "+e.code:e.dossier||e.code)+" · "+(e.phase||e.libelle);
  const sous=e.debut&&e.fin?"Du "+dateCourte(e.debut)+" au "+dateCourte(e.fin):e.libelle;
  return `<div class="card pf-h" data-rec="${e.id}"><div class="t"><div><b>${B.esc(titre)}</b><small class="${al?"al":""}">${B.esc(al||sous)}</small></div></div>
  <div style="display:flex;align-items:center;gap:8px"><label for="h-${e.id}">Heures</label><input id="h-${e.id}" type="number" min="0" step="1" inputmode="numeric" class="${e.heures===null?"vide":""}" value="${e.heures===null?"":e.heures}" data-h="${e.id}"></div>
  <div class="pt"><div class="l"><span style="color:${QUI.B.c}">Benjamin <b data-pb>${100-e.part}</b> %</span><span style="color:${QUI.H.c}">Héloïse <b data-ph>${e.part}</b> %</span></div>
  <input type="range" min="0" max="100" step="5" value="${e.part}" data-p="${e.id}" aria-label="Part Héloïse" style="background:none"></div></div>`}).join("")}

/* ---------- interactions ---------- */
function bind(){const el=EL;
 el.querySelectorAll("[data-vue]").forEach(b=>b.onclick=()=>{S.vue=b.dataset.vue;S.choisi=null;draw()});
 el.querySelectorAll("[data-sem]").forEach(b=>b.onclick=()=>{S.nbSem=+b.dataset.sem;try{localStorage.setItem("bega_planif",JSON.stringify({nbSem:S.nbSem}))}catch(_){}draw()});
 el.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const v=+b.dataset.dec;S.dec=v===0?0:Math.max(0,Math.min(12,S.dec+v));draw()});
 el.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>B.go(b.dataset.go));
 el.querySelectorAll("[data-cal]").forEach(b=>b.onclick=()=>{S.cal=b.dataset.cal;try{localStorage.setItem("bega_planif",JSON.stringify({cal:S.cal}))}catch(_){}draw();scrollTo({top:0})});
 const td=el.querySelector("[data-today]");if(td)td.onclick=()=>{S.jour=null;draw();scrollTo({top:0,behavior:"smooth"})};
 el.querySelectorAll("[data-voir-jour]").forEach(b=>b.onclick=()=>{S.jour=b.dataset.voirJour;S.cal="jour";draw();scrollTo({top:0})});
 el.querySelectorAll("[data-voir-mois]").forEach(b=>b.onclick=()=>{const[y,m]=b.dataset.voirMois.split("-").map(Number),t=jour(K.auj),n=(y-t.getFullYear())*12+m-t.getMonth();if(n<0)return;
  S.cal="mois";S.nbMois=Math.max(S.nbMois,n+2);draw();const c=document.getElementById(`pf-m-${y}-${m}`);if(c)c.scrollIntoView({block:"start"})});
 // défilement à l'infini : en arrivant en bas, on ajoute la suite
 const mo=el.querySelector("[data-more]");if(mo&&"IntersectionObserver" in window){const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
  const k=mo.dataset.more;S[k]+=k==="nbSem"?6:k==="nbMois"?3:1;const y=scrollY;draw();scrollTo({top:y})},{rootMargin:"600px"});io.observe(mo)}
 el.querySelectorAll("[data-qui]").forEach(b=>b.onclick=()=>{S.qui=b.dataset.qui||null;draw()});
 el.querySelectorAll("[data-bar]").forEach(b=>b.onclick=()=>ficheBarre(b.dataset.bar));
 el.querySelectorAll("[data-jour]").forEach(b=>b.onclick=()=>{S.jour=b.dataset.jour;draw()});
 const semPas=v=>{if(v===0){S.jour=null;draw();return}const d=jour(S.jour);d.setDate(d.getDate()+7*v);const l=iso(d);if(lundi(l)<lundi(K.auj))return;S.jour=l<K.auj?K.auj:l;draw()};
 el.querySelectorAll("[data-wk]").forEach(b=>b.onclick=()=>semPas(+b.dataset.wk));
 // iPhone : glisser l'agenda = jour suivant / précédent
 const ag=el.querySelector(".pf-ag"),st=el.querySelector(".pf-days");
 const jourPas=v=>{const d=jour(S.jour);do{d.setDate(d.getDate()+v)}while([0,6].includes(d.getDay()));const j=iso(d);if(j<K.auj)return;S.jour=j;draw()};
 [[ag,jourPas],[st,semPas]].forEach(([z,f])=>{if(!z)return;let x0=null;z.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
  z.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>60)f(dx<0?1:-1)},{passive:true})});
 const an=el.querySelector("[data-annul]");if(an)an.onclick=()=>{S.choisi=null;draw()};
 const au=el.querySelector("[data-auto]");if(au)au.onclick=()=>{const b=K.blocs.find(x=>x.cle===S.choisi);if(b)deplacer(b,null)};
 // survol d'un dossier : les autres s'estompent
 const foc=code=>{el.classList.toggle("pf-foc",!!code);el.querySelectorAll("[data-code]").forEach(x=>x.classList.toggle("on",x.dataset.code===code))};
 el.querySelectorAll("[data-code]").forEach(x=>{x.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")foc(x.dataset.code)});x.addEventListener("pointerleave",()=>foc(null))});
 // graphique : infobulle par semaine
 el.querySelectorAll(".pf-chart .wk").forEach(g=>{const s=K.semaines[+g.dataset.w];
  g.addEventListener("mousemove",e=>tip(`<b>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</b><span style="color:${QUI.B.c}">Benjamin</span> ${s.h.B} h · <span style="color:${QUI.H.c}">Héloïse</span> ${s.h.H} h<br><span style="color:var(--mut)">capacité ${s.cap} h chacun (${s.jours.length} j ouvrables)</span>`,e));
  g.addEventListener("mouseleave",()=>tip(null));
  g.addEventListener("click",e=>tip(`<b>Semaine du ${jour(s.lundi).toLocaleDateString("fr-BE",{day:"numeric",month:"long"})}</b>Benjamin ${s.h.B} h · Héloïse ${s.h.H} h · capacité ${s.cap} h`,e,true))});
 // blocs
 el.querySelectorAll(".pf-blk").forEach(x=>{const cle=x.dataset.cle;
  x.onclick=e=>{e.stopPropagation();S.choisi=S.choisi===cle?null:cle;draw();if(S.choisi){const c=EL.querySelector(".pf-sel");if(c)c.scrollIntoView({block:"nearest",behavior:"smooth"})}};
  x.addEventListener("dragstart",e=>{e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",cle)}catch(_){}S.tire=cle;S.choisi=null;x.classList.add("tire");marquer()});
  x.addEventListener("dragend",()=>{S.tire=null;x.classList.remove("tire");marquer()})});
 el.querySelectorAll(".pf-c").forEach(c=>{
  c.addEventListener("dragover",e=>{if(!c.classList.contains("cible"))return;e.preventDefault();c.classList.add("dessus")});
  c.addEventListener("dragleave",()=>c.classList.remove("dessus"));
  c.addEventListener("drop",e=>{e.preventDefault();c.classList.remove("dessus");if(c.classList.contains("cible"))poser(c.dataset.slot,c.dataset.q)});
  c.addEventListener("click",()=>{if(S.choisi&&c.classList.contains("cible"))poser(c.dataset.slot,c.dataset.q)})});
 marquer();
 // heures par étape
 const dg=el.querySelector("#pf-dgo");if(dg)dg.onclick=dicter;
 el.querySelectorAll("[data-h]").forEach(inp=>inp.addEventListener("change",()=>{const e=ET.find(x=>x.id===inp.dataset.h);if(!e)return;
  const n=inp.value===""?null:Math.max(0,Math.round(Number(inp.value)));if(n!==null&&isNaN(n))return;if(n===e.heures)return;
  ecrire(e,{[F.heures]:n},{[F.heures]:e.raw.heures},"Heures · "+(e.nom||e.code)+" "+(e.phase||"")+" : "+(n===null?"vidé":n+" h"))}));
 el.querySelectorAll("[data-p]").forEach(inp=>{const card=inp.closest(".pf-h");
  inp.addEventListener("input",()=>{card.querySelector("[data-ph]").textContent=inp.value;card.querySelector("[data-pb]").textContent=100-inp.value});
  inp.addEventListener("change",()=>{const e=ET.find(x=>x.id===inp.dataset.p);if(!e)return;const v=+inp.value;if(v===e.part)return;
   ecrire(e,{[F.part]:v},{[F.part]:e.raw.part},"Part Héloïse · "+(e.nom||e.code)+" "+(e.phase||"")+" : "+v+" %")})});
}
// Les demi-journées où le bloc choisi (ou tiré) peut atterrir s'allument en jaune.
function marquer(){const b=K.blocs.find(x=>x.cle===(S.tire||S.choisi));
 EL.querySelectorAll(".pf-c[data-slot]").forEach(c=>{const j=c.dataset.slot.slice(0,10),q=c.dataset.q;
  c.classList.toggle("cible",!!b&&j>=b.debut&&j<=b.fin&&!(b.qui===q&&b.slot===c.dataset.slot))})}
function poser(slot,q){const b=K.blocs.find(x=>x.cle===(S.tire||S.choisi));if(!b)return;S.tire=null;deplacer(b,slot,q)}
function tip(html,e,tap){if(!TIP){TIP=document.createElement("div");TIP.className="pf-tip";document.body.appendChild(TIP)}
 if(!html){TIP.classList.remove("on");return}TIP.innerHTML=html;TIP.style.left=Math.min(e.clientX+14,window.innerWidth-270)+"px";TIP.style.top=(e.clientY+14)+"px";TIP.classList.add("on");
 if(tap){clearTimeout(TIP.t);TIP.t=setTimeout(()=>TIP.classList.remove("on"),2500)}}

// Déplacer un bloc : même personne = on note la demi-journée ; autre personne = la part Héloïse bouge d'un bloc (4 h) et le bloc atterrit là.
function deplacer(b,slot,versQui){const e=ET.find(x=>x.id===b.recId);if(!e)return;
 const suite=Object.assign({},e.deplaces),ch={},prev={[F.blocs]:e.raw.blocs};let label;
 const quand=slot?dateCourte(slot.slice(0,10))+(slot.endsWith("AM")?" matin":" après-midi"):"";
 if(versQui&&versQui!==b.qui&&slot&&e.heures){
  const hH=e.heures*e.part/100,nouveau=Math.min(e.heures,Math.max(0,hH+(versQui==="H"?HB:-HB)));
  const part=Math.round(nouveau/e.heures*100/5)*5;ch[F.part]=part;prev[F.part]=e.raw.part;
  const nH=Math.ceil(e.heures*part/100/HB-.001),nB=Math.ceil((e.heures-e.heures*part/100)/HB-.001);
  // les blocs placés à la main dont le numéro n'existe plus sont oubliés
  Object.keys(suite).forEach(k=>{const n=Number(k.slice(1));if((k[0]==="H"&&n>=nH)||(k[0]==="B"&&n>=nB))delete suite[k]});
  suite[versQui+((versQui==="H"?nH:nB)-1)]=slot;
  label=`4 h confiées à ${QUI[versQui].nom} · ${e.nom||e.code} ${e.phase} (${quand})`;
 }else{const k=b.qui+b.index;if(slot)suite[k]=slot;else delete suite[k];
  label=slot?`Bloc ${e.nom||e.code} ${e.phase} → ${quand}`:`Bloc ${e.nom||e.code} ${e.phase} remis en automatique`}
 ch[F.blocs]=Object.keys(suite).length?JSON.stringify(suite):"";
 S.choisi=null;ecrire(e,ch,prev,label)}
async function ecrire(e,champs,prev,label){
 // affichage tout de suite, enregistrement ensuite (annulable)
 if(F.blocs in champs)e.deplaces=lireDeplaces(champs[F.blocs]);if(F.part in champs)e.part=champs[F.part];if(F.heures in champs)e.heures=champs[F.heures];
 draw();
 try{await B.ecrire(TE,e.id,champs,{label,prev})}catch(_){B.toast("La modification n'a pas été enregistrée. Réessaie dans un instant.")}
 try{await lireTout(true)}catch(_){}draw()}

B.page("planification",{charger:async(el)=>{EL=el;css();
 if(!ET.length)el.innerHTML=`<div class="ph"><h1>Planning</h1></div><div class="sk" style="height:260px"></div><div class="sk" style="height:170px;margin-top:16px"></div>`;
 await lireTout(true);S.choisi=null;S.tire=null;draw()}});
})();
