const $ = s => document.querySelector(s);
const dh = n => n.toLocaleString("fr-FR") + " DH";
const prix = p => Math.round((p.poids * SHOP.prixGramme + p.facon) / 10) * 10;
const lienWa = t => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`;

// Illustrations dessinées en SVG (à remplacer par vos photos)
const trait = 'fill="none" stroke="url(#or)" stroke-linecap="round"';
const DESSINS = {
  bague:    `<circle cx="100" cy="85" r="38" ${trait} stroke-width="9"/><path d="M100 30l12 13-12 13-12-13z" fill="#d9b65a"/>`,
  collier:  `<path d="M40 25Q100 170 160 25" ${trait} stroke-width="4" stroke-dasharray="6 5"/><circle cx="100" cy="108" r="13" fill="#d9b65a"/>`,
  bracelet: `<ellipse cx="100" cy="75" rx="62" ry="38" ${trait} stroke-width="11" stroke-dasharray="14 4"/>`,
  boucles:  `<circle cx="65" cy="80" r="28" ${trait} stroke-width="7"/><circle cx="135" cy="80" r="28" ${trait} stroke-width="7"/><path d="M65 30v22M135 30v22" ${trait} stroke-width="3"/>`
};
const DEGRADE = `<defs><linearGradient id="or" x1="0" y1="0" x2="200" y2="150" gradientUnits="userSpaceOnUse"><stop stop-color="#8a6418"/><stop offset=".35" stop-color="#fff0b8"/><stop offset=".6" stop-color="#c9992f"/><stop offset=".8" stop-color="#ffe9a3"/><stop offset="1" stop-color="#8a6418"/></linearGradient></defs>`;
const dessin = p => `<svg viewBox="0 0 200 150" aria-hidden="true">${DEGRADE}${DESSINS[p.type]}</svg>`;
// Photo réelle si disponible, sinon dessin
const visuel = (p, src = p.photos?.[0]) => src ? `<img src="${src}" alt="${p.nom}" loading="lazy" data-id="${p.id}">` : dessin(p);
const TYPES = { "": "Tous les bijoux", bague: "Bagues", collier: "Colliers", bracelet: "Bracelets", boucles: "Boucles" };
const BUDGETS = { "0-999999": "Tous les budgets", "0-2000": "Moins de 2 000 DH", "2000-5000": "2 000 – 5 000 DH", "5000-999999": "Plus de 5 000 DH" };
const filtre = { type: "", budget: "0-999999", pour: "" };

function boutons(id, options, cle) {
  $(id).innerHTML = Object.entries(options)
    .map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${filtre[cle] === v}">${t}</button>`).join("");
}

function afficher() {
  boutons("#budgets", BUDGETS, "budget");
  boutons("#types", TYPES, "type");
  const [min, max] = filtre.budget.split("-").map(Number);
  const liste = PRODUITS.filter(p => prix(p) >= min && prix(p) < max
    && (!filtre.type || p.type === filtre.type)
    && (!filtre.pour || p.pour.includes(filtre.pour)));
  $("#resume").textContent = liste.length ? `${liste.length} bijou(x)` : "Aucun bijou pour ce choix, élargissez les filtres.";
  $("#grille").innerHTML = liste.map(p => `
    <article class="produit">
      <button class="visuel" data-fiche="${p.id}" aria-label="Voir ${p.nom}">${visuel(p)}<span>Aperçu</span></button>
      <h3>${p.nom}</h3>
      <p>Or 18 carats · ${String(p.poids).replace(".", ",")} g</p>
      <p class="prix">${dh(prix(p))}</p>
      <button class="btn" data-ajout="${p.id}">Ajouter au panier</button>
    </article>`).join("");
}

$("#budgets").onclick = e => { if (e.target.dataset.v !== undefined) { filtre.budget = e.target.dataset.v; afficher(); } };
$("#types").onclick = e => { if (e.target.dataset.v !== undefined) { filtre.type = e.target.dataset.v; filtre.pour = ""; afficher(); } };
$("#formQuiz").onsubmit = e => {
  e.preventDefault();
  Object.assign(filtre, Object.fromEntries(new FormData(e.target)), { type: "" });
  afficher();
  $("#collection").scrollIntoView();
};

// Fiche produit avec galerie
function ouvrirFiche(p) {
  const photos = p.photos || [];
  $("#ficheContenu").innerHTML = `
    <div><div class="grand" id="grand">${visuel(p)}</div>
      <div class="vignettes">${photos.length > 1 ? photos.map((src, i) => `<button data-photo="${src}" aria-label="Photo ${i + 1}"><img src="${src}" alt=""></button>`).join("") : ""}</div></div>
    <div><p class="surtitre">Or 18 carats</p><h2>${p.nom}</h2><p>Poids : ${String(p.poids).replace(".", ",")} g</p>
      <p class="prix">${dh(prix(p))}</p><button class="btn" data-ajout="${p.id}">Ajouter au panier</button></div>`;
  $("#ficheContenu").dataset.id = p.id;
  $("#fiche").showModal();
}
// Photo introuvable : on revient au dessin
document.addEventListener("error", e => {
  const id = e.target.dataset?.id;
  if (id) e.target.outerHTML = dessin(PRODUITS.find(p => p.id === Number(id)));
}, true);

// Panier (conservé dans le navigateur)
let panier = [];
try { panier = JSON.parse(localStorage.getItem("panier") || "[]").filter(id => PRODUITS.some(p => p.id === id)); } catch {}

function majPanier() {
  localStorage.setItem("panier", JSON.stringify(panier));
  const articles = panier.map(id => PRODUITS.find(p => p.id === id));
  const total = articles.reduce((s, p) => s + prix(p), 0);
  $("#compte").textContent = panier.length;
  $("#lignes").innerHTML = articles.length
    ? articles.map((p, i) => `<li><span>${p.nom}</span><span>${dh(prix(p))} <button data-retrait="${i}">Retirer</button></span></li>`).join("")
    : "<li>Votre panier est vide.</li>";
  $("#total").textContent = articles.length ? `Total : ${dh(total)}` : "";
  $("#commander").hidden = !articles.length;
  const gravure = $("#gravure").value.trim();
  $("#commander").href = lienWa(`Bonjour, je souhaite commander :\n${articles.map(p => `- ${p.nom} (${dh(prix(p))})`).join("\n")}\nTotal : ${dh(total)}${gravure ? `\nGravure : ${gravure}` : ""}`);
}

document.addEventListener("click", e => {
  const { ajout, retrait, fiche, photo, univers } = e.target.closest("button, a")?.dataset || {};
  const trouver = id => PRODUITS.find(p => p.id === Number(id));
  if (fiche) ouvrirFiche(trouver(fiche));
  if (photo) $("#grand").innerHTML = visuel(trouver($("#ficheContenu").dataset.id), photo);
  if (univers) { Object.assign(filtre, { type: univers, budget: "0-999999", pour: "" }); afficher(); $("#collection").scrollIntoView(); }
  if (ajout) { panier.push(Number(ajout)); majPanier(); $("#fiche").close(); $("#panier").showModal(); }
  if (retrait) { panier.splice(Number(retrait), 1); majPanier(); }
});
$("#ouvrirPanier").onclick = () => $("#panier").showModal();
$("#fermerFiche").onclick = () => $("#fiche").close();
$("#fermer").onclick = () => $("#panier").close();
$("#gravure").oninput = majPanier;

document.querySelectorAll("[data-shop]").forEach(el => el.textContent = SHOP[el.dataset.shop]);
document.querySelectorAll("[data-wa]").forEach(a => a.href = lienWa(a.dataset.wa));
$("#gramme").textContent = SHOP.prixGramme.toLocaleString("fr-FR");
$("#annee").textContent = new Date().getFullYear();
afficher();
majPanier();
