// ---------- Apparitions au scroll ----------

const observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
            entree.target.classList.add("vu");
            observateur.unobserve(entree.target);
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll(".anim").forEach(el => observateur.observe(el));


// ---------- Traces de pattes, vélo et train ----------

const pattes = document.querySelectorAll(".patte");
const route = document.querySelector(".route");
const sectionParis = document.querySelector(".paris");
const velo = document.querySelector("#velo");
const train = document.querySelector("#train");
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// renvoie un nombre entre 0 (la section arrive) et 1 (elle est passée)
function avancement(section) {
    const boite = section.getBoundingClientRect();
    const valeur = (window.innerHeight - boite.top) / (window.innerHeight + boite.height);
    return Math.min(1, Math.max(0, valeur));
}

function auScroll() {
    // chaque patte apparaît quand on arrive à sa hauteur
    pattes.forEach(function (patte) {
        patte.classList.toggle("vu", calme || patte.getBoundingClientRect().top < window.innerHeight * 0.75);
    });
    if (calme) return;
    velo.style.translate = (1 - Math.min(1, avancement(route) * 1.3)) * 35 + "cqw 0";
    // le train traverse l'écran
    train.style.translate = (avancement(sectionParis) - 0.55) * 120 + "cqw 0";
}

window.addEventListener("scroll", auScroll);
auScroll();


// ---------- L'ampoule qui grille ----------

const coupure = document.querySelector(".coupure");

new IntersectionObserver(function (entrees, obs) {
    if (entrees[0].isIntersecting) {
        coupure.classList.add("grille");
        obs.disconnect();
    }
}).observe(document.querySelector(".ampoule"));


// ---------- Fenêtres modales (TP 05) ----------

let dernierClic = null;

function ouvrir(popup) {
    dernierClic = document.activeElement;
    popup.classList.add("popup-visible");
    popup.classList.remove("popup-invisible");
    popup.querySelector(".cache-fenetre").focus();
}

function fermer(popup) {
    popup.classList.add("popup-invisible");
    popup.classList.remove("popup-visible");
    if (dernierClic) dernierClic.focus();
}

document.querySelectorAll(".popup").forEach(function (popup) {
    popup.querySelector(".cache-fenetre").addEventListener("click", () => fermer(popup));
    popup.addEventListener("click", function (e) {
        if (e.target === popup) fermer(popup);
    });
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.querySelectorAll(".popup-visible").forEach(fermer);
});

// agrandir une image et zoomer
const imageGrande = document.querySelector("#image-grande");
const champZoom = document.querySelector("#valeur-zoom");
const ZOOM_MAX = 3;

function zoomer(valeur) {
    const zoom = Math.min(ZOOM_MAX, Math.max(1, Number(valeur) || 1));
    champZoom.value = zoom;
    imageGrande.style.height = zoom * 100 + "%";
}

document.querySelectorAll(".image-cliquable").forEach(function (image) {
    function agrandir() {
        imageGrande.src = image.src;
        imageGrande.alt = image.alt;
        zoomer(1);
        ouvrir(document.querySelector("#fenetre-image"));
    }
    image.addEventListener("click", agrandir);
    image.addEventListener("keydown", function (e) {
        if (e.key === "Enter") agrandir();
    });
});

document.querySelector("#zoomer").addEventListener("click", () => zoomer(Number(champZoom.value) + 0.5));
document.querySelector("#dezoomer").addEventListener("click", () => zoomer(Number(champZoom.value) - 0.5));
champZoom.addEventListener("change", () => zoomer(champZoom.value));


// Crée un élément SVG avec ses attributs
function svg(nom, attributs, parent) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", nom);
    for (const cle in attributs) {
        el.setAttribute(cle, attributs[cle]);
    }
    parent.appendChild(el);
    return el;
}

const euros = n => n.toFixed(2).replace(".", ",") + " €";

// clic, survol et clavier font la même chose
function choisir(element, groupe, action) {
    function faire() {
        groupe.querySelectorAll(".choisi").forEach(e => e.classList.remove("choisi"));
        element.classList.add("choisi");
        action();
    }
    element.addEventListener("click", faire);
    element.addEventListener("mouseenter", faire);
    element.addEventListener("focus", faire);
}


// ---------- Graphique 1 : les piles d'aliments ----------

const produits = [
    ["Pain", "panier-pain"],
    ["Lait entier", "panier-lait"],
    ["Œufs", "panier-oeuf"],
    ["Volaille", "panier-poulet"],
    ["Fromage", "panier-fromage"],
    ["Pâtes", "panier-pates"],
    ["Riz", "panier-riz"]
];

const colonnes = document.querySelector("#colonnes");
const curseur = document.querySelector("#annee-panier");
const infoPanier = document.querySelector("#info-panier");
let produitChoisi = null;

const serie = nom => DONNEES.aliments.series.find(s => s.nom === nom).valeurs;

produits.forEach(function ([nom, image]) {
    const bouton = document.createElement("button");
    bouton.className = "colonne";
    bouton.innerHTML = `<span class="etiquette"></span>
        <span class="pile" style="background-image:url(images/${image}.png)"></span>
        <span class="nom">${nom.replace(" entier", "")}</span>`;
    colonnes.appendChild(bouton);
    choisir(bouton, colonnes, function () {
        produitChoisi = nom;
        majPanier();
    });
});

function majPanier() {
    const annee = curseur.value;
    const i = DONNEES.aliments.labels.indexOf(annee);

    colonnes.querySelectorAll(".colonne").forEach(function (colonne, n) {
        const indice = serie(produits[n][0])[i];
        const hausse = Math.round(indice - 100);
        // 140 = tout en haut de la colonne
        colonne.querySelector(".pile").style.height = (indice / 140 * 85) + "%";
        colonne.querySelector(".etiquette").textContent = (hausse >= 0 ? "+" : "") + hausse + " %";
    });

    const nom = produitChoisi || "Ensemble alimentation";
    const prix = serie(nom)[i];
    infoPanier.textContent = `${nom} : ce qui coûtait 100 € en 2016 coûte ${Math.round(prix)} € en ${annee} (Insee)`;
}

curseur.addEventListener("input", majPanier);
majPanier();


// ---------- Graphique des carburants : les gouttes ----------

const fenetre = document.querySelector("#fenetre-carburant");
const zoneGouttes = document.querySelector("#gouttes");
const infoCarburant = document.querySelector("#info-carburant");
const carburants = {
    sp95: ["Sans plomb 95", "#2e9e4f"],
    sp98: ["Sans plomb 98", "#1b4f9c"],
    gazole: ["Gazole", "#f29a17"]
};

function dessinerGouttes(cle) {
    const [nom, couleur] = carburants[cle];
    const prix = DONNEES.carburants.series.find(s => s.nom === nom).valeurs;
    const annees = DONNEES.carburants.labels;
    const forme = "M30 3C30 3 6 36 6 54a24 24 0 0 0 48 0C54 36 30 3 30 3Z";
    zoneGouttes.innerHTML = "";

    prix.forEach(function (p, i) {
        const bouton = document.createElement("button");
        const dessin = svg("svg", { viewBox: "0 0 60 82" }, bouton);
        const masque = svg("clipPath", { id: "g" + i }, dessin);
        svg("path", { d: forme }, masque);
        svg("path", { d: forme, fill: "white" }, dessin);
        // la goutte se remplit selon le prix (2,20 € = pleine)
        const niveau = p / 2.2 * 75;
        svg("rect", { x: 0, y: 78 - niveau, width: 60, height: niveau, fill: couleur, "clip-path": `url(#g${i})` }, dessin);
        svg("path", { d: forme, fill: "none", stroke: "black", "stroke-width": 3 }, dessin);
        bouton.append(annees[i], document.createElement("br"), euros(p));
        zoneGouttes.appendChild(bouton);

        choisir(bouton, zoneGouttes, function () {
            infoCarburant.textContent = `En ${annees[i]}, le plein de ${nom} coûtait ${euros(p * 50)} (${euros(p)} le litre).`;
        });
    });

    document.querySelectorAll(".choix button").forEach(function (b) {
        b.classList.toggle("choisi", b.dataset.carburant === cle);
    });
    infoCarburant.textContent = `De ${annees[0]} à ${annees[annees.length - 1]} : ${euros((prix[prix.length - 1] - prix[0]) * 50)} de plus par plein.`;
}

document.querySelectorAll(".goutte").forEach(function (goutte) {
    goutte.addEventListener("click", function () {
        dessinerGouttes(goutte.dataset.carburant);
        ouvrir(fenetre);
    });
});

document.querySelectorAll(".choix button").forEach(function (b) {
    b.addEventListener("click", () => dessinerGouttes(b.dataset.carburant));
});


// ---------- Graphique 3 : la ligne de métro du Navigo, avec D3 ----------

const CONFIG = {
    marge: 45,          // place des prix à gauche
    ecart: 34,          // distance entre deux dates
    base: 400,          // position du 0 €
    echelle: 2.9,       // pixels pour 1 €
    rayon: 8,
    couleurs: ["#1b4f9c", "#d9480f"],
    zones: ["toutes zones", "zones 1-2"],
    duree: 1500         // durée de l'animation (ms)
};

function dessinerNavigo() {
    const svgNavigo = d3.select("#ligne-navigo");
    const infoNavigo = document.querySelector("#info-navigo");
    const dates = DONNEES.navigo.labels;
    const posX = i => CONFIG.marge + i * CONFIG.ecart;
    const posY = prix => CONFIG.base - prix * CONFIG.echelle;
    const tracer = d3.line().x((d, i) => posX(i)).y(d => posY(d));

    // grille
    d3.range(0, 121, 20).forEach(function (prix) {
        svgNavigo.append("path").attr("d", `M30 ${posY(prix)}H660`).attr("stroke", "#ccc").attr("stroke-dasharray", "3 3");
        svgNavigo.append("text").attr("x", 24).attr("y", posY(prix) + 5).attr("text-anchor", "end").text(prix + "€");
    });

    // dates
    svgNavigo.selectAll(".date").data(dates).enter().append("text")
        .attr("class", "date")
        .attr("transform", (d, i) => `translate(${posX(i)} 418) rotate(-50)`)
        .attr("text-anchor", "end")
        .text(d => d);

    // les rails
    DONNEES.navigo.series.forEach(function (serie, n) {
        svgNavigo.append("path").attr("d", tracer(serie.valeurs))
            .attr("fill", "none").attr("stroke", CONFIG.couleurs[n]).attr("stroke-width", 9)
            .attr("stroke-linejoin", "round").attr("stroke-linecap", "round");
    });

    // la tête du coq qui va de station en station
    const tete = svgNavigo.append("image").attr("id", "tete").attr("href", "images/tete-coq.png")
        .attr("width", 46).attr("height", 52).attr("x", -23).attr("y", -62);
    const placer = (i, prix) => tete.style("transform", `translate(${posX(i)}px, ${posY(prix)}px)`);

    // les stations
    DONNEES.navigo.series.forEach(function (serie, n) {
        const stations = svgNavigo.selectAll(".zone" + n).data(serie.valeurs).enter().append("g")
            .attr("class", "station-metro zone" + n)
            .attr("tabindex", 0)
            .attr("aria-label", (prix, i) => `${dates[i]}, ${CONFIG.zones[n]} : ${prix} euros`);

        stations.append("circle")
            .attr("cx", (prix, i) => posX(i))
            .attr("cy", prix => posY(prix))
            .attr("stroke", CONFIG.couleurs[n])
            .attr("r", 0)
            .transition().delay((prix, i) => i * 60).duration(CONFIG.duree / 3)
            .attr("r", CONFIG.rayon);

        stations.on("click mouseover focus", function (event, prix) {
            const i = stations.nodes().indexOf(this);
            svgNavigo.selectAll(".station-metro").classed("choisi", false);
            d3.select(this).classed("choisi", true);
            placer(i, prix);
            infoNavigo.textContent = `${dates[i]} (${CONFIG.zones[n]}) : ${euros(prix)} par mois`;
        });
    });

    const toutes = DONNEES.navigo.series[0].valeurs;
    placer(toutes.length - 1, toutes[toutes.length - 1]);
    infoNavigo.textContent = "Clique sur une station : 90,80 € par mois en 2026 (toutes zones)";
}

// si la librairie n'est pas chargée (pas d'internet), on prévient
if (window.d3) {
    dessinerNavigo();
} else {
    document.querySelector("#info-navigo").textContent = "Navigo toutes zones : 73 € en 2016, 90,80 € en 2026.";
}


// ---------- Graphique 4 : les bougies ----------

const bougies = document.querySelector("#bougies");
const infoBougies = document.querySelector("#info-bougies");
const hauteur = prix => prix * 800;   // on part bien de 0 €

[0, 0.1, 0.2, 0.3].forEach(function (p) {
    const y = 295 - hauteur(p);
    svg("path", { d: `M48 ${y}H640`, stroke: "#9bb8cc", "stroke-dasharray": "3 3" }, bougies);
    svg("text", { x: 42, y: y + 5, "text-anchor": "end" }, bougies).textContent = p.toFixed(2).replace(".", ",") + "€";
});

DONNEES.electricite.forEach(function (d, i) {
    const x = 62 + i * 65;
    const haut = 295 - hauteur(d.prix);
    const groupe = svg("g", { class: "une-bougie", tabindex: 0,
                              "aria-label": `${d.date} : ${d.prix} euro le kilowattheure, ${d.hausse}` }, bougies);
    // cire, coulure, mèche et flamme
    svg("rect", { class: "cire", x: x, y: haut, width: 36, height: hauteur(d.prix), rx: 5,
                  fill: "#fff3c4", stroke: "#0d2b45", "stroke-width": 2 }, groupe);
    svg("path", { d: `M${x + 6} ${haut}v16a4 4 0 0 0 8 0v-9a4 4 0 0 1 8 0v4`, fill: "none", stroke: "#e0c56e", "stroke-width": 3 }, groupe);
    svg("path", { d: `M${x + 18} ${haut}v-8`, stroke: "#0d2b45", "stroke-width": 2 }, groupe);
    svg("path", { class: "feu", d: `M${x + 18} ${haut - 34}c14 16 9 26 0 26s-14-10 0-26Z`, fill: "#ff9f1c" }, groupe);
    svg("text", { x: x + 18, y: haut - 40, "text-anchor": "middle" }, groupe).textContent = d.hausse;
    svg("text", { x: x + 18, y: 316, "text-anchor": "middle" }, groupe).textContent = d.date.split(" ")[0];
    svg("text", { x: x + 18, y: 336, "text-anchor": "middle" }, groupe).textContent = d.date.split(" ")[1];

    choisir(groupe, bougies, function () {
        infoBougies.textContent = `${d.date} : environ ${d.prix.toFixed(3).replace(".", ",")} € le kWh (${d.hausse})`;
    });
});

infoBougies.textContent = "Touche une bougie pour voir le prix du kWh";
