# MOD2VIE - l'inflation vue du poulailler

Site de datavisualisation réalisé pour la SAÉ 3.03 « Dataviz » (BUT MMI).
Mr D. Plumé, un coq ruiné, raconte l'évolution des prix entre 2016 et 2026 : alimentation, carburants, transports (Navigo) et électricité.
https://sharmekamario.github.io/dataviz-inflationfrance/index.html

## Auteurs

- Sharmeka MARIO JOY
- Erwan ABGRALL
- Babisha SATHIYAMOORTHY

## Contenu

- `index.html` : la page du site
- `mentions-legales.html` : mentions légales
- `css/style.css` : mise en page (maquette de 1280 px, adaptée à l'ordinateur puis au téléphone)
- `js/charger.js` : charge les données du fichier JSON, puis lance `js/script.js`
- `js/script.js` : animations et graphiques interactifs (D3.js pour le graphique Navigo)
- `data/donnees.json` : toutes les données des graphiques
- `images/` : illustrations

## Lancer le site

Le site charge un fichier JSON : il faut un petit serveur (double-cliquer sur `index.html` ne suffit pas).
Dans VS Code, clic droit sur `index.html` puis « Open with Live Server ».

## Sources des données

Insee (alimentation et carburants), Île-de-France Mobilités (Navigo), Hello Watt d'après la CRE (électricité).
