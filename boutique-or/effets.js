// Bijoux 3D de l'accueil (voir src/bijoux3d.js) et apparitions au défilement
(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = document.getElementById("scene");
  const repli = () => scene.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true">${DEGRADE}${DESSINS.bague}</svg>`;

  function bague() {
    try {
      Bijoux3D.monter(scene, { calme, etiquette: document.getElementById("nom3d"), points: document.getElementById("modeles3d") });
    } catch { repli(); document.getElementById("modeles3d").remove(); }
  }

  if (SHOP.photoAccueil) {
    const img = new Image();
    img.alt = SHOP.nom;
    img.onload = () => { scene.replaceChildren(img); document.getElementById("modeles3d").remove(); };
    img.onerror = bague;
    img.src = SHOP.photoAccueil;
  } else bague();

  if (!calme) {
    const obs = new IntersectionObserver(liste => liste.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
    }), { threshold: 0 });
    document.querySelectorAll("main > section:not(.hero)").forEach(s => { s.classList.add("apparait"); obs.observe(s); });
  }
})();
