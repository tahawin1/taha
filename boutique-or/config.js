// ===== À MODIFIER : vos informations (toutes les valeurs sont des exemples) =====
const SHOP = {
  nom: "Dar Dahab",
  whatsapp: "212600000000",            // numéro international, sans "+"
  adresse: "Adresse de votre boutique, Casablanca",
  horaires: "Lundi – samedi, 10h – 19h",
  livraison: "24 à 48 h partout au Maroc",
  echange: "Échange sous 7 jours",
  photoAccueil: "",                    // ex. "photos/accueil.jpg" (sinon bague 3D)
  prixGramme: 1100                     // DH par gramme d'or 18 carats (exemple, pas un cours réel)
};

// PHOTOS : copiez vos images dans le dossier "photos" puis ajoutez au produit
// photos: ["photos/bague-1.jpg", "photos/bague-2.jpg"]   (la 1re est la photo principale)
// prix = poids (g) × prixGramme + façon (DH)
// pour : elle | maman | amie | lui      type : bague | collier | bracelet | boucles
const PRODUITS = [
  { id: 1, nom: "Boucles Perle d'Atlas",   type: "boucles",  poids: 0.7, facon: 150,  pour: ["amie","elle"] },
  { id: 2, nom: "Bague Fil fin",           type: "bague",    poids: 1.1, facon: 200,  pour: ["amie","elle"] },
  { id: 3, nom: "Collier Étoile",          type: "collier",  poids: 1.4, facon: 250,  pour: ["elle","amie"] },
  { id: 4, nom: "Bracelet Maille douce",   type: "bracelet", poids: 2.2, facon: 300,  pour: ["elle","maman"] },
  { id: 5, nom: "Créoles Médina",          type: "boucles",  poids: 2.6, facon: 350,  pour: ["maman","elle"] },
  { id: 6, nom: "Bague Zellige",           type: "bague",    poids: 3.2, facon: 500,  pour: ["elle","maman"] },
  { id: 7, nom: "Gourmette Classique",     type: "bracelet", poids: 4.5, facon: 500,  pour: ["lui"] },
  { id: 8, nom: "Chaîne Forçat",           type: "collier",  poids: 5.5, facon: 450,  pour: ["lui","maman"] },
  { id: 9, nom: "Jonc Héritage",           type: "bracelet", poids: 8.0, facon: 900,  pour: ["maman"] }
];
