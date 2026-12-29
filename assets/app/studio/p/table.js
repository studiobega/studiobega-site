/* La table à dessin (29/12/2026) — un grand espace de travail pour les petits schémas BEGA, tablette et stylet d'abord.
   · BEGAstock : le travail d'un projet (dessins, pages, film), gardé sur l'appareil à chaque geste puis dans le kDrive
     (Le Système/01_Outils/esquisse/_atelier/CODE_atelier.json). Deux appareils : on fusionne élément par élément, le plus récent gagne.
   · BEGAtable.ouvrir({stock,id,…}) : la table. Outils relevés dans les vraies esquisses (25.35, 25.36, 25.39, 25.43, 26.54, 26.58, 26.63, 26.67…).
   · La base (parcelle, bâti, arbres, haies, eau, voiries, courbes) vient de la Région (PICC, cadastre, IGN), jamais inventée. */
(()=>{const B=window.BEGA,E=B.esc;
const N="#151613",J="#FCDD19",G="#8E908A";
const COUL={n:N,j:J,b:"#FFFFFF",g:G,v:"#8FA27F",r:"#B0563F",e:"#9CBFCB"},CNOM={n:"Noir",j:"Jaune BEGA",b:"Blanc",g:"Gris",v:"Végétal",r:"Rouge",e:"Eau"};
const POL="Futura,'Futura PT',Jost,'Century Gothic',Poppins,Helvetica,Arial,sans-serif",DID="'Bodoni Moda',Didot,'Bodoni 72',Georgia,serif";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const maintenant=()=>new Date().toISOString();
/* ---------- petite base sur l'appareil ---------- */
const kv=(()=>{let d=null;const db=()=>d||(d=new Promise((ok,ko)=>{const r=indexedDB.open("bega_atelier",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>ok(r.result);r.onerror=()=>{d=null;ko(r.error)}}));
 const tx=async(m,f)=>{const b=await db();return new Promise((ok,ko)=>{const t=b.transaction("k",m),q=f(t.objectStore("k"));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>ko(t.error)})};
 return{get:k=>tx("readonly",s=>s.get(k)).catch(()=>null),set:(k,v)=>tx("readwrite",s=>s.put(v,k)).catch(()=>null)}})();
/* ---------- kDrive ---------- */
const besoin=()=>window.BEGAgab?Promise.resolve():B.charge("docoffres");
const DOS="esquisse/_atelier/";
async function kdLire(nom){await besoin();const K=window.BEGAgab;try{return JSON.parse(await (await K.kd({op:"lire",chemin:K.enc(DOS+nom)})).text())}catch(e){if(/\b404\b/.test(String(e)))return null;throw e}}
async function kdEcrire(nom,b64){const K=window.BEGAgab,r=await (await K.kd({op:"ecrire",chemin:K.enc(DOS+nom),data:b64})).json();if(!(r.ok>=200&&r.ok<300))throw"écriture refusée ("+r.ok+")"}
const net=c=>String(c||"LIBRE").replace(/[^\w.-]+/g,"_");
const vide=()=>({v:3,maj:"",dessins:{},pages:{},idees:{},film:{maj:""},disc:[],modele:null,famille:""});
function fusion(a,b){if(!b)return a;if(!a)return b;const o=vide();["dessins","pages","idees"].forEach(k=>{const A=a[k]||{},Z=b[k]||{};new Set([...Object.keys(A),...Object.keys(Z)]).forEach(i=>{const x=A[i],y=Z[i];o[k][i]=!x?y:!y?x:(String(y.maj||"")>String(x.maj||"")?y:x)})});
 const fa=a.film||{},fb=b.film||{};o.film=String(fb.maj||"")>String(fa.maj||"")?fb:fa;const mi=new Map();[...(a.disc||[]),...(b.disc||[])].forEach(x=>mi.set(x.id,x));o.disc=[...mi.values()].sort((x,y)=>String(x.le).localeCompare(String(y.le))).slice(-150);const ma=a.modele,mb=b.modele;o.modele=!ma?mb||null:!mb?ma:String(mb.maj)>String(ma.maj)?mb:ma;const r=String(b.maj||"")>String(a.maj||"")?b:a;o.famille=r.famille||a.famille||b.famille||"";o.maj=r.maj||"";return o}
/* l'ancien triptyque (brouillon du 13/12) devient un dessin en trois étapes : rien ne se perd */
function ancien(j){const d=vide();if(!j||!j.tri)return d;const cv=f=>{const k=4/3,p=q=>[q[0]*k*2,q[1]*k*2+20],e=2;
  if(f.t==="zone"){const P=[];for(let i=0;i<16;i++){const a=i/16*6.2832;P.push(p([f.cx+f.rx*Math.cos(a),f.cy+f.ry*Math.sin(a)]))}return{k:"aplat",c:"j",e,p:P,l:1}}
  if(f.t==="poly")return{k:"hachure",c:"n",e,p:f.p.map(p)};if(f.t==="regard")return{k:"d3",c:"n",e,p:f.p.map(p)};if(f.t==="fleche")return{k:"f1",c:"n",e,p:f.p.map(p)};
  if(f.t==="pt")return{k:"arbre",c:"j",e:1,p:[p(f.p)]};if(f.t==="texte")return{k:"mot",c:"n",e,p:[p([f.x,f.y])],s:f.s};return f.p?{k:"t1",c:"n",e,p:f.p.map(p)}:null};
 let acc=[];const et=[];j.tri.forEach(t=>{acc=acc.concat((t.f||[]).map(cv).filter(Boolean));et.push({t:t.titre||"",x:t.legende||"",f:JSON.parse(JSON.stringify(acc))})});
 if(acc.length)d.dessins.brouillon={id:"brouillon",nom:"Triptyque (brouillon de décembre)",W:1600,H:1160,fond:null,etapes:et,leg:{on:false,noms:{},cache:{}},maj:j.maj||maintenant()};return d}
class Stock{constructor(code,x){this.code=net(code);this.x=x||null;this.d=vide();this.sale=false;this.abo=new Set();this.t=null}
 async ouvrir(){const k="at:"+this.code,l=await kv.get(k);if(l){this.d=Object.assign(vide(),l.d);this.sale=!!l.sale}
  try{let r=await kdLire(this.code+"_atelier.json");if(!r&&!l&&this.code!=="LIBRE"){const a=await kdLire(this.code+"_brouillon.json").catch(()=>null);if(a)r=ancien(a)}
   if(r){this.d=fusion(this.d,r);this.d=Object.assign(vide(),this.d)}this.lu=true}catch(e){this.err=String(e)}
  await kv.set(k,{d:this.d,sale:this.sale});return this}
 touche(o){if(o)o.maj=maintenant();this.d.maj=maintenant();this.sale=true;kv.set("at:"+this.code,{d:this.d,sale:true});this.dire();clearTimeout(this.t);this.t=setTimeout(()=>this.sauver(),25e3)}
 dire(){this.abo.forEach(f=>{try{f(this)}catch(_){}})}
 async sauver(){clearTimeout(this.t);if(!this.sale)return true;if(this.enc)return this.enc;
  this.enc=(async()=>{const v=this.d.maj;try{await besoin();const r=await kdLire(this.code+"_atelier.json");if(r)this.d=Object.assign(vide(),fusion(this.d,r));
    this.d.projet=this.x?{code:this.x.code,titre:this.x.titre}:null;await kdEcrire(this.code+"_atelier.json",window.BEGAgab.b64(JSON.stringify(this.d)));
    if(this.d.maj===v||!v){this.sale=false;await kv.set("at:"+this.code,{d:this.d,sale:false})}this.err="";this.dire();return true}
   catch(e){this.err=String(e);this.dire();return false}finally{this.enc=null}})();return this.enc}
 etat(){return this.enc?"Enregistrement…":this.err?"Gardé sur cet appareil":this.sale?"Gardé ici, part vers le kDrive":"Enregistré"}
 async poserImage(src){const id=uid();await kv.set("im:"+id,src);await kv.set("att",((await kv.get("att"))||[]).concat([[this.code,id]]));envoyerImages();return"loc:"+this.code+":"+id}
 /* un autre appareil a pu travailler entre-temps */
 async relire(){if(this.enc||Date.now()-(this.vuLe||0)<15e3)return;this.vuLe=Date.now();try{const r=await kdLire(this.code+"_atelier.json");if(r&&!this.enc)this.d=Object.assign(vide(),fusion(this.d,r))}catch(_){}}
}
/* les photos qui n'ont pas pu partir repartent à la prochaine ouverture */
let envoi=null;function envoyerImages(){return envoi||(envoi=(async()=>{try{await besoin();for(let L;(L=(await kv.get("att"))||[]).length;){const[c,id]=L[0],src=await kv.get("im:"+id);if(src)await kdEcrire(c+"_img_"+id+".json",window.BEGAgab.b64(JSON.stringify({src})));await kv.set("att",((await kv.get("att"))||[]).filter(x=>x[1]!==id))}}catch(_){}envoi=null})())}
const STK={};
async function stock(code,x){const k=net(code);const la=STK[k];if(!la)STK[k]=new Stock(code,x).ouvrir();const s=await STK[k];if(la)await s.relire();else{s.vuLe=Date.now();envoyerImages()}if(x)s.x=x;return s}
addEventListener("visibilitychange",()=>{if(document.hidden)Object.values(STK).forEach(p=>p.then(s=>s.sauver()))});
/* une image par sa référence : loc:CODE:id (posée ici) · kd:id (fichier du kDrive) · https / data */
const enCours={},FILE=[];let actifs=0;
const file=f=>new Promise((ok,ko)=>{FILE.push(()=>f().then(ok,ko));const go=()=>{while(actifs<3&&FILE.length){actifs++;FILE.shift()().finally(()=>{actifs--;go()})}};go()});
function reduire(src,max,q){return new Promise((ok,ko)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",q||.84))};im.onerror=()=>ko("image illisible");im.src=src})}
function image(ref){if(!ref)return Promise.reject("vide");if(/^data:/.test(ref))return Promise.resolve(ref);if(enCours[ref])return enCours[ref];
 const p=(async()=>{const [t,a,b]=ref.split(":");
  if(t==="https"||t==="http"){const r=await fetch(ref);if(!r.ok)throw"image "+r.status;const bl=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(bl)})}
  const cle="im:"+(t==="kd"?"kd"+a:b),c=await kv.get(cle);if(c)return c;await besoin();
  return file(async()=>{if(t==="loc"){const j=await kdLire(a+"_img_"+b+".json");if(!j)throw"image absente";await kv.set(cle,j.src);return j.src}
   const s=(await (await window.BEGAgab.kd({op:"fichier",id:a})).text()).trim(),mime=/^iVBOR/.test(s)?"png":/^UklGR/.test(s)?"webp":/^PHN2|^PD94/.test(s)?"svg+xml":"jpeg";
   const o=await reduire("data:image/"+mime+";base64,"+s,1500);await kv.set(cle,o);return o})})();
 enCours[ref]=p;p.catch(()=>{delete enCours[ref]});return p}
const fichierImage=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f);reduire(u,2000,.86).then(ok,ko).finally(()=>URL.revokeObjectURL(u))});
/* ---------- outils ---------- groupe : ligne | surface | point | texte */
const OUTILS=[["f1","Flèche","l","n"],["f2","Flèche forte","l","n"],["f3","Double flèche","l","n"],["d1","Pointillé rond","l","n"],["d2","Tirets","l","n"],["d3","Pointillé fin","l","n"],["t1","Trait","l","n"],["t2","Trait fort","l","n"],
 ["parcelle","Périmètre","s","j"],["plein","Volume plein","s","n"],["contour","Volume existant","s","n"],["hachure","Hachures","s","n"],["foret","Forêt","s","n"],["eau","Eau","s","e"],["aplat","Zone","s","j"],
 ["arbre","Arbre, point","p","j"],["arbrec","Arbre à planter","p","n"],["croix","Croix","p","n"],["soleil","Soleil","p","j"],["perso","Personnage","p","n"],["num","Numéro","p","n"],["mot","Mot","t","n"],["etiq","Étiquette","t","n"]];
const O={};OUTILS.forEach(o=>O[o[0]]={id:o[0],nom:o[1],g:o[2],c:o[3]});
const LEG={f1:"Vue, direction",f2:"Mouvement",f3:"Relation, distance",d1:"Haie, limite végétale",d2:"Limite, axe",d3:"Voirie",t1:"Ligne",t2:"Ligne de force",parcelle:"Périmètre de la propriété",plein:"Projet",contour:"Bâti existant",hachure:"Zone",foret:"Forêt",eau:"Eau",aplat:"Zone",arbre:"Arbre existant",arbrec:"Arbre à planter",croix:"Point",soleil:"Soleil"};
const LEGC={"plein·j":"Bâti voisin","arbre·n":"Massif","arbre·v":"Végétation"};
/* ---------- géométrie ---------- */
const di=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lg=P=>P.reduce((s,p,i)=>i?s+di(p,P[i-1]):0,0),r1=v=>Math.round(v*10)/10,ar=P=>P.map(p=>[r1(p[0]),r1(p[1])]);
function rdp(P,e){if(P.length<3)return P.slice();let m=0,k=0;const a=P[0],b=P[P.length-1],L=di(a,b);for(let i=1;i<P.length-1;i++){const d=L<1e-6?di(P[i],a):Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i}}return m>e?rdp(P.slice(0,k+1),e).slice(0,-1).concat(rdp(P.slice(k),e)):[a,b]}
const rdpF=(P,e)=>{let k=0,m=0;P.forEach((p,i)=>{const d=di(p,P[0]);if(d>m){m=d;k=i}});return rdp(P.slice(0,k+1),e).slice(0,-1).concat(rdp(P.slice(k).concat([P[0]]),e).slice(0,-1))};
function rectMin(P){let best=null;for(let a=0;a<90;a+=1){const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(p=>{const x=p[0]*c+p[1]*s,y=-p[0]*s+p[1]*c;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});const A=(x1-x0)*(y1-y0);if(!best||A<best.A)best={A,q:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>[x*c-y*s,x*s+y*c])}}return best}
const aire=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function affiner(P,k,u){const g=O[k].g,L=lg(P);
 if(g==="l"){const a=P[0],b=P[P.length-1],c=di(a,b);if(c/L>.955){let an=Math.atan2(b[1]-a[1],b[0]-a[0]);const pas=Math.PI/4,n=Math.round(an/pas)*pas;if(Math.abs(an-n)<.05)an=n;return ar([a,[a[0]+c*Math.cos(an),a[1]+c*Math.sin(an)]])}return ar(rdp(P,Math.max(2*u,L*.008)))}
 const a=P[0],b=P[P.length-1];if(di(a,b)/L>.9){return ar([a,[b[0],a[1]],b,[a[0],b[1]]])}
 const R=rectMin(P),A=aire(P);const q=rdpF(P,Math.max(5*u,L*.022));
 if(["plein","contour","hachure"].includes(k)){if(A/R.A>.82)return ar(R.q);return ar(q)}
 if(k==="parcelle")return ar(A/R.A>.9?R.q:q);
 return ar(rdpF(P,Math.max(3*u,L*.01)))}
const pp=P=>P.map(p=>r1(p[0])+","+r1(p[1])).join(" ");
function lisse(P,f){const n=P.length;if(n<3)return"M"+P.map(p=>r1(p[0])+" "+r1(p[1])).join("L");const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 if(f){let s=m(P[n-1],P[0]),d="M"+r1(s[0])+" "+r1(s[1]);P.forEach((p,i)=>{const q=m(p,P[(i+1)%n]);d+=`Q${r1(p[0])} ${r1(p[1])} ${r1(q[0])} ${r1(q[1])}`});return d+"Z"}
 let d="M"+r1(P[0][0])+" "+r1(P[0][1]);for(let i=1;i<n-1;i++){const q=i===n-2?P[n-1]:m(P[i],P[i+1]);d+=`Q${r1(P[i][0])} ${r1(P[i][1])} ${r1(q[0])} ${r1(q[1])}`}return d}
/* ---------- le trait BEGA ---------- u = unité de la feuille */
const uni=d=>Math.min(d.W,d.H)/1000;
function tete(a,b,k){const an=Math.atan2(b[1]-a[1],b[0]-a[0]);return pp([[b[0]-k*Math.cos(an-.72),b[1]-k*Math.sin(an-.72)],b,[b[0]-k*Math.cos(an+.72),b[1]-k*Math.sin(an+.72)]])}
const rayon=(f,u)=>[9,15,26][(f.e||2)-1]*u*(f.z||1);
function forme(f,u,pf){const c=COUL[f.c]||N,e=[.62,1,1.6][(f.e||2)-1],P=f.p,w=v=>r1(v*e*u*1.0*10)/10,ligne=(sw,da,cap)=>`<path d="${lisse(P)}" fill="none" stroke="${c}" stroke-width="${w(sw)}"${da?` stroke-dasharray="${da}"`:""} stroke-linecap="${cap||"butt"}" stroke-linejoin="round"/>`;
 const fl=(sw,k,db)=>{const n=P.length,i=Math.max(0,n-2);return ligne(sw)+`<polyline points="${tete(P[i],P[n-1],k*e*u)}" fill="none" stroke="${c}" stroke-width="${w(sw)}" stroke-linejoin="miter"/>`+(db?`<polyline points="${tete(P[1],P[0],k*e*u)}" fill="none" stroke="${c}" stroke-width="${w(sw)}"/>`:"")};
 const poly=(at)=>f.l?`<path d="${lisse(P,1)}" ${at}/>`:`<polygon points="${pp(P)}" ${at}/>`;
 switch(f.k){
  case"f1":return fl(2.6,15);case"f2":return fl(6,27);case"f3":return fl(2,12,1);
  case"d1":return ligne(9,`0 ${w(17)}`,"round");case"d2":return ligne(2.6,`${w(12)} ${w(8)}`);case"d3":return ligne(2.2,`0 ${w(5.4)}`,"round");
  case"t1":return ligne(1.8);case"t2":return ligne(5);
  case"parcelle":return poly(`fill="${c}" fill-opacity="${f.o==null?0:f.o}" stroke="${c}" stroke-width="${w(4.4)}" stroke-linejoin="miter"`);
  case"plein":return poly(`fill="${c}"`);case"contour":return poly(`fill="#fff" fill-opacity="${f.o==null?0:f.o}" stroke="${c}" stroke-width="${w(2.6)}" stroke-linejoin="miter"`);
  case"hachure":return poly(`fill="url(#${pf}h${f.c}${f.e||2})" stroke="${c}" stroke-width="${w(1.8)}"`);
  case"foret":return `<path d="${lisse(P,1)}" fill="url(#${pf}f${f.c}${f.e||2})" stroke="${c}" stroke-width="${w(1.4)}"/>`;
  case"eau":return `<path d="${lisse(P,1)}" fill="${c}" fill-opacity=".55"/>`;case"aplat":return (f.l===0?poly:(a=>`<path d="${lisse(P,1)}" ${a}/>`))(`fill="${c}" fill-opacity=".42"`);
  case"arbre":return P.map(p=>`<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(rayon(f,u))}" fill="${c}"/>`).join("");
  case"arbrec":return P.map(p=>`<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(rayon(f,u)*1.15)}" fill="none" stroke="${c}" stroke-width="${r1(2.4*u)}"/>`).join("");
  case"croix":return P.map(p=>{const k=rayon(f,u)*.6;return `<path d="M${r1(p[0]-k)} ${r1(p[1])}h${r1(2*k)}M${r1(p[0])} ${r1(p[1]-k)}v${r1(2*k)}" stroke="${c}" stroke-width="${r1(3*u)}"/>`}).join("");
  case"soleil":return P.map(p=>`<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(rayon(f,u)*1.9)}" fill="${c}"/>`).join("");
  case"perso":return P.map(p=>{const h=rayon(f,u)*3.4,x=p[0],y=p[1],s=v=>r1(v*h);return `<g fill="${c}"><circle cx="${r1(x)}" cy="${r1(y-h*.9)}" r="${s(.1)}"/><path d="M${r1(x-h*.13)} ${r1(y-h*.74)}Q${r1(x)} ${r1(y-h*.82)} ${r1(x+h*.13)} ${r1(y-h*.74)}L${r1(x+h*.11)} ${r1(y-h*.38)}L${r1(x+h*.08)} ${r1(y)}h${s(-.06)}L${r1(x)} ${r1(y-h*.36)}L${r1(x-h*.03)} ${r1(y)}h${s(-.06)}L${r1(x-h*.11)} ${r1(y-h*.38)}Z"/></g>`}).join("");
  case"num":{const k=rayon(f,u)*1.35,p=P[0];return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(k)}" fill="#fff" stroke="${c==="#FFFFFF"?N:c}" stroke-width="${r1(2*u)}"/><text x="${r1(p[0])}" y="${r1(p[1]+k*.36)}" text-anchor="middle" font-family="${POL}" font-weight="500" font-size="${r1(k*1.05)}" fill="${N}">${E(f.s||"1")}</text>`}
  case"mot":{const t=[20,28,42][(f.e||2)-1]*u*(f.z||1);return String(f.s||"").split("\n").map((l,i)=>`<text x="${r1(P[0][0])}" y="${r1(P[0][1]+i*t*1.25)}" font-family="${POL}" font-size="${r1(t)}" letter-spacing="${r1(t*.03)}" fill="${c}">${E(l)}</text>`).join("")}
  case"etiq":{const t=[17,22,30][(f.e||2)-1]*u,L=String(f.s||"").split("\n"),wd=Math.max(...L.map(l=>l.length))*t*.56+t*1.7,h=L.length*t*1.2+t*.75,a=P[0],b=P[1]||P[0],pl=f.c!=="b",fo=pl?"#151613":"none";
   return (P[1]?`<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${c}" stroke-width="${r1(1.6*u)}"/><circle cx="${r1(a[0])}" cy="${r1(a[1])}" r="${r1(4*u)}" fill="${c}"/>`:"")+`<rect x="${r1(b[0]-wd/2)}" y="${r1(b[1]-h/2)}" width="${r1(wd)}" height="${r1(h)}" rx="${r1(Math.min(h/2,t*1.1))}" fill="${pl?"#fff":fo}" stroke="${c}" stroke-width="${r1(1.6*u)}"/>`+L.map((l,i)=>`<text x="${r1(b[0])}" y="${r1(b[1]-h/2+t*1.32+i*t*1.2)}" text-anchor="middle" font-family="${POL}" font-size="${r1(t)}" fill="${pl?N:c}">${E(l)}</text>`).join("")}
 }return""}
function defs(F,u,pf){const s=new Set();F.forEach(f=>{if(f.k==="hachure"||f.k==="foret")s.add(f.k[0]+f.c+(f.e||2))});return "<defs>"+[...s].map(k=>{const c=COUL[k[1]]||N,e=[.7,1,1.5][k[2]-1]*u;
  return k[0]==="h"?`<pattern id="${pf+k}" width="${r1(13*e)}" height="${r1(13*e)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V${r1(13*e)}" stroke="${c}" stroke-width="${r1(2.4*e)}"/></pattern>`
  :`<pattern id="${pf+k}" width="${r1(26*e)}" height="${r1(26*e)}" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V${r1(26*e)}M${r1(13*e)} ${r1(4*e)}V${r1(17*e)}" stroke="${c}" stroke-width="${r1(1.7*e)}"/></pattern>`}).join("")+"</defs>"}
/* légende automatique : ce qui est dessiné, et rien d'autre */
function legende(d){const v=[],vu=new Set();(d.etapes||[]).forEach(e=>(e.f||[]).forEach(f=>{const g=O[f.k];if(!g||g.g==="t"||f.k==="num"||f.k==="perso")return;const k=f.k+"·"+f.c;if(vu.has(k))return;vu.add(k);const L=d.leg||{};if((L.cache||{})[k])return;v.push({k,f,nom:(L.noms||{})[k]||LEGC[k]||LEG[f.k]||g.nom})}));
 const o=OUTILS.map(x=>x[0]);return v.sort((a,b)=>(a.f.k==="parcelle"?-1:0)-(b.f.k==="parcelle"?-1:0)||o.indexOf(a.f.k)-o.indexOf(b.f.k))}
function pastille(f,x,y,s,pf){const g=O[f.k].g,F={k:f.k,c:f.c==="b"?"g":f.c,e:2,o:f.o,l:f.l};if(g==="l")F.p=[[x,y+s/2],[x+s*1.7,y+s/2]];else if(g==="s"){F.p=[[x,y],[x+s*1.35,y],[x+s*1.35,y+s],[x,y+s]];F.l=0;if(["eau","foret","aplat"].includes(f.k))F.p=[[x-s*.12,y-s*.1],[x+s*.7,y-s*.1],[x+s*1.5,y-s*.1],[x+s*1.5,y+s*.5],[x+s*1.5,y+s*1.1],[x+s*.7,y+s*1.1],[x-s*.12,y+s*1.1],[x-s*.12,y+s*.5]]}else F.p=[[x+s*.68,y+s/2]];return forme(F,s/(g==="l"?34:g==="s"?30:f.k==="soleil"?58:34),pf)}
function legSvg(d,y0,pf){const u=uni(d),L=legende(d),t=17*u,s=19*u;let x=0,y=y0;const mx=d.W;let h=defs(L.map(l=>({k:l.f.k,c:l.f.c==="b"?"g":l.f.c,e:2})),u*.45,pf+"l");L.forEach(l=>{const w=s*2.5+l.nom.length*t*.54+34*u;if(x+w>mx&&x>0){x=0;y+=s*2}h+=pastille(l.f,x+2*u,y,s,pf+"l")+`<text x="${r1(x+s*2.35)}" y="${r1(y+s*.78)}" font-family="${POL}" font-size="${r1(t)}" fill="#6B6D66">${E(l.nom)}</text>`;x+=w});return{h:L.length?h:"",bas:L.length?y+s*1.6:y0}}
/* le fond : image posée, ou vue de la Région (recalculée, jamais stockée) */
const SPW="https://geoservices.wallonie.be/arcgis/rest/services/";
const FONDS=[["ortho","Vue aérienne","IMAGERIE/ORTHO_LAST"],["1971","1971","IMAGERIE/ORTHO_1971"],["plan","Plan topographique","TOPOGRAPHIE/PICC_VDIFF"],["pds","Plan de secteur","AMENAGEMENT_TERRITOIRE/PDS"],["cad","Cadastre","PLAN_REGLEMENT/CADMAP_2025_PARCELLES"],["relief","Relief","RELIEF/WALLONIE_MNT_2021_2022_HILLSHADE"],["blanc","Page blanche",""]];
const bbox=(d,g)=>{const h=g.w*d.H/d.W;return[g.x-g.w/2,g.y-h/2,g.x+g.w/2,g.y+h/2]};
function urlFond(d,max){const g=d.geo;if(!g||!g.f||g.f==="blanc")return"";const s=(FONDS.find(x=>x[0]===g.f)||FONDS[0])[2],k=Math.min(1,(max||1800)/Math.max(d.W,d.H));return `${SPW}${s}/MapServer/export?bbox=${bbox(d,g).map(v=>v.toFixed(1)).join(",")}&bboxSR=3857&imageSR=3857&size=${Math.round(d.W*k)},${Math.round(d.H*k)}&format=${g.f==="ortho"||g.f==="1971"||g.f==="relief"?"jpg":"png32"}&transparent=false&f=image`}
const M=20037508.342789244,m3857=(lon,lat)=>[lon*M/180,Math.log(Math.tan((90+lat)*Math.PI/360))/(Math.PI/180)*M/180],inv=(x,y)=>[x/M*180,Math.atan(Math.exp(y/M*Math.PI))*360/Math.PI-90];
/* le dessin complet en SVG ; o : {etape, leg, fond:src forcée, pf, nu} */
let PF=0;
function svg(d,o){o=o||{};const u=uni(d),pf=o.pf||("p"+(++PF)+"_"),et=(d.etapes||[])[o.etape||0]||{f:[]},F=et.f||[],lg=o.leg&&d.leg&&d.leg.on!==false?legSvg(d,d.H+26*u,pf):{h:"",bas:d.H},H=lg.h?lg.bas:d.H,src=o.fond!==undefined?o.fond:(urlFond(d,o.max)||"");
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${d.W} ${r1(H)}" ${o.taille?`width="${Math.round(d.W*o.taille)}" height="${Math.round(H*o.taille)}"`:""} preserveAspectRatio="xMidYMid ${o.couvre?"slice":"meet"}">${defs(F,u,pf)}<defs><clipPath id="${pf}c"><rect width="${d.W}" height="${d.H}"/></clipPath></defs><rect width="${d.W}" height="${r1(H)}" fill="#fff"/><g clip-path="url(#${pf}c)">${src?`<image href="${E(src)}" width="${d.W}" height="${d.H}" opacity="${d.op==null?1:d.op}" preserveAspectRatio="xMidYMid slice"/>`:""}${F.map(f=>forme(f,u,pf)).join("")}</g>${lg.h}</svg>`}
async function srcFond(d,max){if(d.fond)return image(d.fond).catch(()=>"");const u=urlFond(d,max);return u?image(u).catch(()=>""):""}
async function vignette(box,d,o){if(!d||!(d.etapes||[]).length){box.innerHTML="";return}box.innerHTML=svg(d,Object.assign({fond:d.fond?"":undefined,max:900},o));if(d.fond){const s=await srcFond(d);if(box.isConnected||o&&o.force)box.innerHTML=svg(d,Object.assign({},o,{fond:s}))}}
async function png(d,etape,ech,leg){const s=svg(d,{etape,leg,fond:await srcFond(d,2400),taille:ech||1.5});const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=()=>ko("dessin illisible");im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)});const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);return d.fond||d.geo&&d.geo.f!=="blanc"?c.toDataURL("image/jpeg",.9):c.toDataURL("image/png")}
/* ---------- la base, lue à la Région ---------- */
async function q(svc,l,d,extra){const p=new URLSearchParams(Object.assign({where:"1=1",geometry:bbox(d,d.geo).map(v=>v.toFixed(1)).join(","),geometryType:"esriGeometryEnvelope",inSR:"3857",outSR:"3857",spatialRel:"esriSpatialRelIntersects",outFields:"OBJECTID",returnGeometry:"true",maxAllowableOffset:String(d.geo.w/d.W*.8),resultRecordCount:"600",f:"json"},extra||{}));
 for(let i=0;i<3;i++){try{const r=await fetch(SPW+svc+"/MapServer/"+l+"/query?"+p);if(r.ok){const j=await r.json();if(!j.error)return j.features||[]}}catch(_){}await new Promise(r=>setTimeout(r,700*(i+1)))}throw"La Région ne répond pas"}
const versFeuille=d=>{const b=bbox(d,d.geo),k=d.W/d.geo.w;return p=>[r1((p[0]-b[0])*k),r1((b[3]-p[1])*k)]};
const BASE=[["parcelle","Parcelle"],["bati","Bâti"],["arbres","Arbres"],["haies","Haies"],["foret","Forêt"],["eau","Eau"],["voirie","Voiries"],["courbes","Courbes"]];
const THEMES=[["urba","Urbanistique",["parcelle","bati","voirie"]],["pays","Paysager",["parcelle","arbres","haies","foret","eau","voirie"]],["prop","Proposition",["parcelle","bati","voirie","courbes"]]];
function anneaux(g){return (g&&g.rings||[]).slice().sort((a,b)=>aire(b)-aire(a)).slice(0,1)}
const horsF=(P,d)=>!P.some(p=>p[0]>-d.W*.3&&p[0]<d.W*1.3&&p[1]>-d.H*.3&&p[1]<d.H*1.3);
async function parcelles(d,cles,pt){const L=cles.length?await q("PLAN_REGLEMENT/CADMAP_2025_PARCELLES",0,d,{where:"CAPAKEY IN ("+cles.map(c=>"'"+c.replace(/[^\w/]/g,"")+"'").join(",")+")",outFields:"CAPAKEY",geometry:"",geometryType:"",spatialRel:"",maxAllowableOffset:"0.2"}):pt?await q("PLAN_REGLEMENT/CADMAP_2025_PARCELLES",0,d,{geometry:pt.join(","),geometryType:"esriGeometryPoint",outFields:"CAPAKEY",maxAllowableOffset:"0.2"}):[];return L}
async function poserBase(d,quoi,ctx){const v=versFeuille(d),photo=d.fond||["ortho","1971","pds"].includes(d.geo.f),u=uni(d),F=[],e=.8*u;
 const lire={
  parcelle:async()=>{const L=await parcelles(d,ctx.cles||[],ctx.pt);L.forEach(f=>anneaux(f.geometry).forEach(R=>F.push({k:"parcelle",c:"j",e:2,o:photo?.25:0,p:ar(rdpF(R.slice(0,-1).map(v),e)),b:"parcelle"})));return L.length},
  bati:async()=>{(await q("TOPOGRAPHIE/PICC_VDIFF",11,d)).forEach(f=>anneaux(f.geometry).forEach(R=>{const P=ar(rdpF(R.slice(0,-1).map(v),1.6*u));if(P.length>2&&!horsF(P,d)&&aire(P)>90*u*u)F.push({k:photo?"plein":"contour",c:photo?"j":"n",e:photo?2:1,o:photo?undefined:1,p:P,b:"bati"})}))},
  arbres:async()=>{const P=[];(await q("TOPOGRAPHIE/PICC_VDIFF",14,d)).forEach(f=>{const g=f.geometry;if(g&&g.x!=null)P.push(v([g.x,g.y]))});if(P.length)F.push({k:photo?"arbre":"arbrec",c:photo?"j":"n",e:1,p:P,b:"arbres"})},
  haies:async()=>{(await q("TOPOGRAPHIE/PICC_VDIFF",15,d)).forEach(f=>(f.geometry.paths||[]).forEach(R=>{const P=ar(rdp(R.map(v),2*u));if(lg(P)>24*u&&!horsF(P,d))F.push({k:"d1",c:photo?"j":"n",e:1,p:P,b:"haies"})}))},
  foret:async()=>{(await q("TOPOGRAPHIE/PICC_VDIFF",17,d)).forEach(f=>anneaux(f.geometry).forEach(R=>{const P=ar(rdpF(R.slice(0,-1).map(v),4*u));if(P.length>2&&!horsF(P,d)&&aire(P)>1500*u*u)F.push({k:"foret",c:photo?"j":"n",e:2,p:P,b:"foret"})}))},
  eau:async()=>{(await q("TOPOGRAPHIE/PICC_VDIFF",30,d)).forEach(f=>anneaux(f.geometry).forEach(R=>{const P=ar(rdpF(R.slice(0,-1).map(v),2*u));if(P.length>2&&!horsF(P,d))F.push({k:"eau",c:"e",e:2,p:P,b:"eau"})}))},
  voirie:async()=>{(await q("TOPOGRAPHIE/PICC_VDIFF",21,d,{resultRecordCount:"300"})).forEach(f=>(f.geometry.paths||[]).forEach(R=>{const P=ar(rdp(R.map(v),1.6*u));if(lg(P)>30*u&&!horsF(P,d))F.push({k:"d3",c:photo?"j":"n",e:photo?3:2,p:P,b:"voirie"})}))},
  courbes:async()=>{if(d.geo.w>900)return;(await q("IGN/CONTOURLINES",2,d,{outFields:"CONTOUR"})).concat(await q("IGN/CONTOURLINES",0,d,{outFields:"CONTOUR"})).filter(f=>d.geo.w<350||f.attributes.CONTOUR%(d.geo.w<600?2.5:5)===0).forEach(f=>(f.geometry.paths||[]).forEach(R=>{const P=ar(rdp(R.map(v),2*u));if(lg(P)>80*u&&!horsF(P,d))F.push({k:"d3",c:photo?"b":"g",e:1,p:P,b:"courbes"})}))}};
 const R=await Promise.allSettled(quoi.map(k=>lire[k]()));const rate=quoi.filter((k,i)=>R[i].status==="rejected"),ordre=["eau","foret","courbes","voirie","haies","bati","parcelle","arbres"];
 F.sort((a,b)=>ordre.indexOf(a.b)-ordre.indexOf(b.b));return{F,rate,parcelle:quoi.includes("parcelle")?(R[quoi.indexOf("parcelle")].value||0):-1}}
/* où est le projet : GPS, sinon parcelle cadastrale */
const FP={gps:"fldLF1aL42GcrsSJV",capa:"fld19ITVwt2fFqhKA"};
async function lieu(x){const f=x&&x.f||{},cles=String(f[FP.capa]||"").match(/\d{5}[A-Z]\d{4}\/\d{2}[A-Z_]\d{3}/g)||[],g=String(f[FP.gps]||"").split(/[ ,;]+/).map(Number);let c=null;
 if(g.length>=2&&g[0]>49&&g[0]<51)c=m3857(g[1],g[0]);let w=0;
 if(cles.length){try{const L=await parcelles({W:1000,H:1000,geo:{x:0,y:0,w:1000}},cles);const P=L.flatMap(k=>k.geometry.rings.flat());if(P.length){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);c=[(Math.min(...X)+Math.max(...X))/2,(Math.min(...Y)+Math.max(...Y))/2];w=Math.max(Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y))*2.4}}catch(_){}}
 return c?{x:c[0],y:c[1],w:w||340,cles}:null}
async function chercher(t){const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=be,lu,fr&q="+encodeURIComponent(t));const j=await r.json();if(!j[0])throw"introuvable";const c=m3857(+j[0].lon,+j[0].lat);return{x:c[0],y:c[1],w:900,cles:[]}}
window.BEGAstock={stock,image,fichierImage,reduire,kv,uid,maintenant,net,kdEcrire,besoin};
window.BEGAdessin={svg,vignette,png,srcFond,legende,forme,uni,affiner,poserBase,lieu,chercher,urlFond,versFeuille,parcelles,inv,OUTILS,O,COUL,CNOM,LEG,FONDS,BASE,THEMES,POL,DID,J,N,rayon,di,lg,pastille,defs,rdp};
})();
/* petit menu commun : ce qui sert rarement se range ici */
window.BEGAmenu=(btn,L)=>{const o=document.querySelector(".mnu");if(o){o.remove();if(o._b===btn)return}if(!document.getElementById("css-mnu"))document.head.insertAdjacentHTML("beforeend",`<style id="css-mnu">.mnu{position:fixed;inset:0;z-index:420}.mnu>div{position:absolute;min-width:236px;max-width:min(320px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#fff;border-radius:16px;padding:6px;box-shadow:0 0 0 .5px rgba(0,0,0,.09),0 16px 46px rgba(20,22,18,.2);color:#1D1D1F}.mnu button{display:flex;justify-content:space-between;align-items:center;gap:14px;width:100%;min-height:46px;border:0;background:none;border-radius:11px;padding:8px 14px;text-align:left;font:500 15.5px/1.3 inherit;font-family:inherit;color:inherit}.mnu button:hover{background:#F4F4F2}.mnu button:disabled{opacity:.35}.mnu i{flex:none;width:9px;height:9px;border-radius:50%;background:#E3B915}</style>`);
 const m=document.createElement("div");m.className="mnu";m._b=btn;m.innerHTML=`<div role="menu">${L.map((x,i)=>`<button role="menuitem" data-i="${i}"${x[2]&&x[2].off?" disabled":""}>${window.BEGA.esc(x[0])}${x[2]&&x[2].on?"<i></i>":""}</button>`).join("")}</div>`;document.body.appendChild(m);const z=m.firstChild,r=btn.getBoundingClientRect(),h=z.offsetHeight,w=z.offsetWidth;z.style.left=Math.max(12,Math.min(innerWidth-w-12,r.right-w))+"px";z.style.top=(r.bottom+8+h>innerHeight-8?Math.max(8,r.top-h-8):r.bottom+8)+"px";
 m.onclick=ev=>{const b=ev.target.closest("[data-i]");if(ev.target!==m&&!b)return;m.remove();if(b)L[+b.dataset.i][1]()};m.onkeydown=ev=>{if(ev.key==="Escape"){ev.stopPropagation();m.remove()}};z.querySelector("button").focus({preventScroll:true})};
