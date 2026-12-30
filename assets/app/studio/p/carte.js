/* Outils › Carte — la carte relief BEGA (fonds, relief 3D, projets, périmètres, trames, impression).
   Elle vit dans carte/ (son propre moteur, gardé tel quel) et s'ouvre ici en plein écran.
   Ancienne adresse /app/cartographie/ → redirigée ici (11/12/2026). */
(()=>{const B=window.BEGA;
B.page("carte",{charger:async el=>{
 if(el.querySelector("iframe"))return;
 el.classList.add("outil");
 const f=document.createElement("iframe");f.title="Carte";f.allow="fullscreen; geolocation";f.src="carte/?v=31b";
 el.appendChild(f); // pas d'attente : la carte se dessine dans la page (13/12)
}});
})();
