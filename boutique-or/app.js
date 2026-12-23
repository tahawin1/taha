const $ = s => document.querySelector(s);
const lienWa = t => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`;
const ouvrirWa = t => { location.href = lienWa(t); };
const echap = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const simple = t => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Bague de secours pour l'accueil (si le 3D n'est pas disponible)
const DEGRADE = `<defs><linearGradient id="or"><stop stop-color="#8a6418"/><stop offset=".5" stop-color="#fff0b8"/><stop offset="1" stop-color="#8a6418"/></linearGradient></defs>`;
const DESSINS = { bague: `<circle cx="100" cy="85" r="38" fill="none" stroke="url(#or)" stroke-width="9"/>` };

// produits.js : [identifiant, nom, référence, [[début, fin de l'adresse photo], ...]]
const produits = CATALOGUE.map(([id, nom, ref, photos]) => ({ id, nom, ref, photos }));
const parId = new Map(produits.map(p => [p.id, p]));
const photo = (p, i = 0, taille = "large_default") => encodeURI(`${p.photos[i][0]}-${taille}${p.photos[i][1]}`);
const image = (p, i, taille) => `<img src="${photo(p, i, taille)}" alt="${echap(p.nom)}" loading="lazy">`;

const TYPES = { "": "Tous", gourmette: "Gourmettes", jonc: "Joncs", chaine: "Chaînes", bebe: "Bébé et enfant" };
const MOTS = { gourmette: /gourmette/, jonc: /jonc/, chaine: /chaine/, bebe: /bebe|enfant/ };
let type = "", nombre = 24;

function afficher() {
  if (!produits.length) {
    $(".recherche").hidden = $("#types").hidden = $("#plus").hidden = true;
    $("#resume").innerHTML = `Nos photos arrivent bientôt.<br><a class="btn" target="_blank" rel="noopener" href="${lienWa("Bonjour, pouvez-vous m'envoyer vos modèles de bracelets ?")}">Voir les modèles sur WhatsApp</a>`;
    return;
  }
  const mots = simple($("#recherche").value).split(/\s+/).filter(Boolean);
  const liste = produits.filter(p => {
    const texte = simple(`${p.nom} ${p.ref}`);
    return (!type || MOTS[type].test(texte)) && mots.every(m => texte.includes(m));
  });
  $("#types").innerHTML = Object.entries(TYPES)
    .map(([v, t]) => `<button type="button" data-type="${v}" aria-pressed="${type === v}">${t}</button>`).join("");
  $("#resume").textContent = liste.length ? `${liste.length} modèle(s)` : "Aucun modèle trouvé.";
  $("#grille").innerHTML = liste.slice(0, nombre).map(p => `
    <article class="produit">
      <button class="visuel" data-fiche="${p.id}" aria-label="Voir ${echap(p.nom)}">${image(p)}<span>Aperçu</span></button>
      <h3>${echap(p.nom)}</h3>
      <p>Réf. ${echap(p.ref)}</p>
      <p class="prix">Prix sur demande</p>
      <button class="btn" data-ajout="${p.id}">Ajouter au panier</button>
    </article>`).join("");
  $("#plus").hidden = liste.length <= nombre;
}

function ouvrirFiche(p) {
  $("#ficheContenu").dataset.id = p.id;
  $("#ficheContenu").innerHTML = `
    <div><div class="grand" id="grand">${image(p, 0, "thickbox_default")}</div>
      <div class="vignettes">${p.photos.length > 1 ? p.photos.map((_, i) => `<button data-vue="${i}" aria-label="Photo ${i + 1}">${image(p, i)}</button>`).join("") : ""}</div></div>
    <div><p class="surtitre">Or 18 carats</p><h2>${echap(p.nom)}</h2><p>Référence : ${echap(p.ref)}</p>
      <p class="prix">Prix sur demande</p>
      <p><button class="btn" data-ajout="${p.id}">Ajouter au panier</button>
      <a class="btn ligne" target="_blank" rel="noopener" href="${lienWa(`Bonjour, quel est le prix de : ${p.nom} (réf. ${p.ref}) ?`)}">Demander le prix</a></p></div>`;
  $("#fiche").showModal();
}

// Panier (conservé dans le navigateur)
let panier = [];
try { panier = JSON.parse(localStorage.getItem("panier") || "[]").filter(id => parId.has(id)); } catch {}

function majPanier() {
  try { localStorage.setItem("panier", JSON.stringify(panier)); } catch {}
  $("#ouvrirPanier").hidden = !produits.length;
  $("#compte").textContent = panier.length;
  $("#lignes").innerHTML = panier.length
    ? panier.map((id, i) => { const p = parId.get(id); return `<li>${image(p)}<span>${echap(p.nom)}<br><small>Réf. ${echap(p.ref)}</small></span><button data-retrait="${i}">Retirer</button></li>`; }).join("")
    : "<li>Votre panier est vide.</li>";
  $("#formCommande").hidden = !panier.length;
}

$("#formCommande").onsubmit = e => {
  e.preventDefault();
  const c = Object.fromEntries(new FormData(e.target));
  ouvrirWa(`Bonjour, je souhaite commander :\n${panier.map(id => `- ${parId.get(id).nom} (réf. ${parId.get(id).ref})`).join("\n")}\n\nNom : ${c.nom}\nVille : ${c.ville}${c.adresse ? `\nAdresse : ${c.adresse}` : ""}${c.remarque ? `\nRemarque : ${c.remarque}` : ""}\n\nMerci de me confirmer le prix et la livraison.`);
};
$("#formVente").onsubmit = e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  ouvrirWa(`Bonjour, je souhaite vendre de l'or.\nNom : ${v.nom}\nVille : ${v.ville}\nObjet : ${v.objet}\nPoids approximatif : ${v.poids ? v.poids + " g" : "inconnu"}\nTitre : ${v.titre}\nJe vous envoie les photos.`);
};

document.addEventListener("click", e => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.type !== undefined) { type = d.type; nombre = 24; afficher(); }
  if (d.fiche) ouvrirFiche(parId.get(Number(d.fiche)));
  if (d.vue) $("#grand").innerHTML = image(parId.get(Number($("#ficheContenu").dataset.id)), Number(d.vue), "thickbox_default");
  if (d.ajout) { panier.push(Number(d.ajout)); majPanier(); $("#fiche").close(); $("#panier").showModal(); }
  if (d.retrait) { panier.splice(Number(d.retrait), 1); majPanier(); }
});
$("#recherche").oninput = () => { nombre = 24; afficher(); };
$("#plus").onclick = () => { nombre += 24; afficher(); };
$("#ouvrirPanier").onclick = () => $("#panier").showModal();
$("#fermer").onclick = () => $("#panier").close();
$("#fermerFiche").onclick = () => $("#fiche").close();

document.querySelectorAll("[data-shop]").forEach(el => el.textContent = SHOP[el.dataset.shop]);
document.querySelectorAll("[data-wa]").forEach(a => Object.assign(a, { href: lienWa(a.dataset.wa), target: "_blank", rel: "noopener" }));
$("#annee").textContent = new Date().getFullYear();
afficher();
majPanier();
