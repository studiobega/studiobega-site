/* BEGA · Achats (23 déc. 2026) — L'administratif › Achats : ce qu'on achète, à quel prix, et ce qu'il reste à faire avant.
   Aucune donnée ici (dépôt public) : tout vient de la table « À faire », lignes hors dossier dont la Note commence par
     « Achat »          → une ligne du tableau. Lignes lues dans la Note : Prix TVAC · Où · Lien · Photo · Pourquoi · Option (oui = pas compté)
     « Achat · étape »  → une chose à faire. Le reste de la Note s'affiche en dessous.
   Barrer une étape = elle quitte la liste (« Fait » dans Airtable, annulable) ; un achat reste au tableau, marqué « Acheté ». Les mêmes lignes se voient dans Tâches. HTVA = TVAC / 1,21. */
(()=>{const B=window.BEGA,PID="achats",T="tbloVXzfGfWUXzs1s";
const A={nom:"fld0lz2Vof4I5RR5Q",dossier:"fldaKecye4WvUyMWs",pour:"fld6lczkAXxaWDJUB",fait:"fldhCQKDuj3Wt8FOC",note:"fldLlBod3wrSVFqBO"};
const S={el:null,L:[]},esc=s=>B.esc(s);
const euro=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f")+"\u00a0€";
const jour=s=>{if(!s)return"";const [y,m,d]=s.slice(0,10).split("-").map(Number);return d+" "+B.Ms[m-1]};
const lien=u=>/^https:\/\//i.test(u||"")?u:"";
function ligne(r){const f=r.fields,note=String(f[A.note]||""),t=note.split("\n")[0].trim();
 if(!/^Achat( · étape)?$/.test(t)||(f[A.dossier]||[]).length)return null;
 const v=k=>{const m=note.match(new RegExp("^"+k+"\\s*:\\s*(.+)$","mi"));return m?m[1].trim():""};
 return{id:r.id,etape:t!=="Achat",nom:String(f[A.nom]||"").replace(/^Acheter · /,""),fait:f[A.fait]===true,pour:String(f[A.pour]||"").slice(0,10),
  prix:parseFloat(v("Prix TVAC").replace(/[^\d.,]/g,"").replace(",","."))||0,ou:v("Où"),url:lien(v("Lien")),img:lien(v("Photo")),pq:v("Pourquoi"),opt:/^oui/i.test(v("Option")),
  txt:note.split("\n").slice(1).join(" ").trim()}}
function css(){if(document.getElementById("css-"+PID))return;const s=document.createElement("style");s.id="css-"+PID;s.textContent=`
#p-achats .acht-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 14px}
#p-achats .acht-c{background:#fff;border:1px solid rgba(21,22,19,.09);border-radius:12px;padding:14px 16px;min-width:0}
#p-achats .acht-k span{display:block;font-size:12.5px;color:var(--mut);line-height:1.3}
#p-achats .acht-k b{display:block;font-size:27px;font-weight:700;letter-spacing:-.02em;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-achats .acht-t{padding:0;overflow:hidden}
#p-achats .acht-r{display:grid;grid-template-columns:84px minmax(0,1fr) 150px 96px 96px 132px;gap:16px;align-items:center;padding:12px 16px;border-top:1px solid var(--line)}
#p-achats .acht-r:first-child{border-top:0}
#p-achats .acht-h{font-size:12.5px;color:var(--mut);padding-top:9px;padding-bottom:9px}
#p-achats .acht-n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#p-achats .acht-p{width:84px;height:64px;border-radius:8px;background:#fff;display:grid;place-items:center;overflow:hidden}
#p-achats .acht-p img{width:100%;height:100%;object-fit:contain;display:block}
#p-achats .acht-d b{display:block;font-size:15px;font-weight:600;line-height:1.3}#p-achats .acht-d small{display:block;color:var(--mut);font-size:13px;line-height:1.4;margin-top:2px}
#p-achats .acht-o a{color:var(--ink);text-underline-offset:3px;text-decoration-color:var(--y)}#p-achats .acht-o{font-size:14px;min-width:0}
#p-achats .acht-b{font:inherit;font-size:13px;font-weight:600;border:1px solid rgba(21,22,19,.16);background:#fff;border-radius:10px;min-height:40px;padding:0 12px;cursor:pointer;width:100%;color:var(--ink)}
#p-achats .acht-b[aria-pressed=true]{background:#E3EADF;border-color:transparent;color:#4D6553}
#p-achats .acht-tot{font-weight:700;background:#FAFAF8}
#p-achats .acht-r.opt .acht-n{color:var(--mut)}
#p-achats h2{font-size:17px;font-weight:700;margin:26px 0 10px}
#p-achats .acht-e{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 16px 8px 8px;border-top:1px solid var(--line)}#p-achats .acht-e:first-child{border-top:0}
#p-achats .acht-e button{width:44px;height:44px;border:0;background:none;display:grid;place-items:center;cursor:pointer;padding:0}
#p-achats .acht-e i{width:22px;height:22px;border-radius:7px;border:1.6px solid rgba(21,22,19,.3);display:grid;place-items:center}
#p-achats .acht-e svg{width:15px;height:15px;stroke:#fff;fill:none;stroke-width:3;opacity:0}
#p-achats .acht-e [aria-checked=true] i{background:#4D6553;border-color:#4D6553}#p-achats .acht-e [aria-checked=true] svg{opacity:1}
#p-achats .acht-e.ok .acht-d b{color:var(--mut);text-decoration:line-through}
#p-achats .acht-e time{font-size:13px;color:var(--mut);white-space:nowrap}#p-achats .acht-e time.late{color:var(--red);font-weight:600}
#p-achats .acht-fin{margin-bottom:100px}
@media(max-width:900px){#p-achats .acht-h{display:none}#p-achats .acht-r{grid-template-columns:72px minmax(0,1fr) auto;gap:4px 12px}
 #p-achats .acht-p{width:72px;height:60px;grid-row:1/3}#p-achats .acht-r .acht-d{grid-column:2/4}#p-achats .acht-o{grid-column:2}#p-achats .acht-n{grid-column:3}#p-achats .acht-n.ht{display:none}
 #p-achats .acht-r>.acht-bx{grid-column:2/4;margin-top:6px}#p-achats .acht-tot{grid-template-columns:minmax(0,1fr) auto}#p-achats .acht-tot>*{grid-column:auto}#p-achats .acht-tot .vide{display:none}}
@media(max-width:600px){#p-achats .acht-k{gap:8px}#p-achats .acht-c{padding:11px 12px}#p-achats .acht-t{padding:0}#p-achats .acht-k b{font-size:20px}}
`;document.head.appendChild(s)}
const photo=x=>`<div class="acht-p">${x.img?`<img src="${esc(x.img)}" alt="${esc(x.nom)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:""}</div>`;
function draw(){const el=S.el,P=S.L.filter(x=>!x.etape).sort((a,b)=>a.opt-b.opt||b.prix-a.prix),E=S.L.filter(x=>x.etape&&!x.fait).sort((a,b)=>(a.pour||"9").localeCompare(b.pour||"9"));
 const C=P.filter(x=>!x.opt),tot=C.reduce((a,x)=>a+x.prix,0),auj=B.iso(new Date()),rest=E.length;
 el.innerHTML=`<div class="ph"><h1>Achats</h1></div>`+(S.L.length?`
 <div class="acht-k"><div class="acht-c"><span>Total HTVA</span><b>${euro(tot/1.21)}</b></div><div class="acht-c"><span>Total TVAC</span><b>${euro(tot)}</b></div><div class="acht-c"><span>Étapes à faire</span><b>${rest}</b></div></div>
 <div class="acht-c acht-t"><div class="acht-r acht-h"><span></span><span>Produit</span><span>Où</span><span class="acht-n">HTVA</span><span class="acht-n">TVAC</span><span></span></div>
 ${P.map(x=>`<div class="acht-r${x.opt?" opt":""}">${photo(x)}<div class="acht-d"><b>${esc(x.nom)}</b><small>${esc((x.opt?"En option, pas compté. ":"")+x.pq)}</small></div>
  <div class="acht-o">${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.ou||"Voir")}</a>`:esc(x.ou)}</div><div class="acht-n ht">${euro(x.prix/1.21)}</div><div class="acht-n">${euro(x.prix)}</div>
  <div class="acht-bx"><button type="button" class="acht-b" data-id="${x.id}" aria-pressed="${x.fait}">${x.fait?"Acheté":"Marquer acheté"}</button></div></div>`).join("")}
 <div class="acht-r acht-tot"><span class="vide"></span><span>Total</span><span class="vide"></span><span class="acht-n ht">${euro(tot/1.21)}</span><span class="acht-n">${euro(tot)}</span><span class="vide"></span></div></div>
 <h2>À faire</h2><div class="acht-c acht-t acht-fin">${E.map(x=>`<div class="acht-e${x.fait?" ok":""}"><button type="button" role="checkbox" data-id="${x.id}" aria-checked="${x.fait}" aria-label="${esc(x.nom)}"><i><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i></button>
  <div class="acht-d"><b>${esc(x.nom)}</b>${x.txt?`<small>${esc(x.txt)}</small>`:""}</div>${x.pour?`<time class="${!x.fait&&x.pour<auj?"late":""}">${jour(x.pour)}</time>`:"<span></span>"}</div>`).join("")||'<div class="empty" style="padding:14px 16px">Rien à faire.</div>'}</div>`
 :'<div class="empty">Aucun achat prévu. Dis-le à Claude, en bas à droite.</div>');
 el.querySelectorAll("[data-id]").forEach(b=>b.onclick=async()=>{const x=S.L.find(y=>y.id===b.dataset.id),v=!x.fait;b.disabled=true;if(x.etape)b.closest(".acht-e").classList.add("ok");
  try{await B.ecrire(T,x.id,{[A.fait]:v},{label:x.etape?"Étape retirée":(v?"Acheté":"À acheter"),prev:{[A.fait]:x.fait}});x.fait=v;draw()}catch(e){console.error(e);b.disabled=false;B.toast("Pas enregistré, réessaie")}})}
B.page(PID,{charger:async el=>{S.el=el;css();S.L=(await B.lire(T,{"fields[]":Object.values(A)},{frais:1})).map(ligne).filter(Boolean);draw()}});
})();
