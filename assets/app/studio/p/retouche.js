/* Outils › Retouche — développer un rendu (type Camera Raw) et y poser des marques de couleur au stylet pour Magnific.
   Vit dans retouche/ et s'ouvre ici en plein écran dans l'app, comme la Carte (18/12/2026). */
(()=>{const B=window.BEGA;
B.page("retouche",{charger:async el=>{
 if(el.querySelector("iframe"))return;
 el.classList.add("outil");
 const f=document.createElement("iframe");f.title="Retouche";f.allow="microphone; clipboard-read; clipboard-write; fullscreen";f.src="retouche/?v=31b";
 el.appendChild(f);
}});
})();
