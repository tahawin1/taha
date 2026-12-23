# Boutique en ligne de bijoux en or (achat et vente)

Site statique. Commandes et propositions de vente envoyées par WhatsApp.

- `config.js` : nom, numéro WhatsApp, adresse, horaires, photo d'accueil.
- `produits.js` : catalogue (vide pour l'instant).

Bijoux 3D : source dans `src/bijoux3d.js`. Reconstruire :
`npm i three@0.170.0 esbuild && npx esbuild src/bijoux3d.js --bundle --minify --format=iife --global-name=Bijoux3D --outfile=bijoux3d.js`

- `photos/` : illustrations 3D, à remplacer par vos vraies photos (chemins dans `produits.js`).
