// Charge les données depuis le fichier JSON, puis lance le script du site.
// (fetch ne marche pas en double-cliquant sur index.html : utiliser Live Server ou GitHub Pages)

fetch("data/donnees.json")
    .then(function (reponse) {
        if (!reponse.ok) throw new Error("fichier introuvable");
        return reponse.json();
    })
    .then(function (donnees) {
        window.DONNEES = donnees;
        const script = document.createElement("script");
        script.src = "js/script.js";
        document.body.appendChild(script);
    })
    .catch(function () {
        const message = document.createElement("p");
        message.className = "erreur-donnees";
        message.textContent = "Les données n'ont pas pu être chargées. Ouvre le site avec Live Server ou sur GitHub Pages.";
        document.body.prepend(message);
    });
