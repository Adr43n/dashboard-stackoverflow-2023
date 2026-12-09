/* =====================================================================
   technos.js — Parties 2 et 3 (Adrien)
   Partie 2 : revenu moyen selon les compétences techniques
     1) plateformes cloud          -> radar
     2) frameworks web             -> barres verticales
   Partie 3 : technologies les plus utilisées
     3) systèmes d'exploitation    -> camembert (pie)
     4) outils de communication    -> aire polaire (polarArea)
   Utilise les fonctions de communs.js.
   ===================================================================== */


// Nombre de plateformes affichées sur le radar (au-delà, il devient illisible)
const NB_PLATEFORMES = 10;

// Nombre de frameworks affichés sur les barres
const NB_FRAMEWORKS = 15;

// Années proposées dans le filtre "Expérience"
const EXPERIENCE_MAX_FILTRE = 40;


/* ---------- Outils de la partie 2 ---------- */

/**
 * Garde les réponses ayant exactement "annees" années d'expérience.
 * annees est un TEXTE : "Toutes", "0", "1", "2"...   ("0" = moins d'un an)
 */
function filtrerParExperience(data, annees) {
    if (annees === "Toutes") {
        return data;
    }

    let resultat = [];
    for (let i = 0; i < data.length; i++) {
        let valeur = data[i].YearsCodePro;

        if (valeur === "Less than 1 year") {            
            valeur = "0";
        }

        if (valeur === annees) {
            resultat.push(data[i]);
        }
    }
    return resultat;
}

/**
 * Ajoute la liste déroulante "Expérience" dans le conteneur.
 * fonctionChangement(valeur) est appelée quand on choisit une autre valeur.
 */
function creerFiltreExperience(conteneur, fonctionChangement) {
    let valeurs = ["Toutes", "0"];
    let textes = ["Toutes", "Moins d'1 an"];

    for (let annee = 1; annee <= EXPERIENCE_MAX_FILTRE; annee++) {
        valeurs.push(String(annee));
        textes.push(annee + " an(s)");
    }

    creerListe(conteneur, "Expérience :", valeurs, textes, fonctionChangement);
}


/**
 * Revenu moyen des technologies d'une colonne (plateformes cloud, frameworks web...).
 * Garde les nbMax technologies les plus utilisées (avec assez de réponses).
 * Renvoie { noms: [...], revenus: [...] }
 */
function calculerRevenuParTechno(data, colonne, nbMax) {
    let moyennes = revenuMoyenParValeur(data, colonne);

    let paires = Object.entries(moyennes);

    let fiables = [];
    for (let i = 0; i < paires.length; i++) {
        if (paires[i][1].nombre >= NB_REPONSES_MIN) {
            fiables.push(paires[i]);
        }
    }

    fiables.sort(function (a, b) {
        return b[1].nombre - a[1].nombre;
    });

    let premieres = fiables.slice(0, nbMax);

    let noms = [];
    let revenus = [];
    for (let i = 0; i < premieres.length; i++) {
        noms.push(premieres[i][0]);
        revenus.push(Math.round(premieres[i][1].moyenne));
    }
    return { noms: noms, revenus: revenus };
}


/* ---------- 1) Revenu moyen selon les plateformes cloud (radar) ---------- */

let graphiqueCloud;
let donneesCloud = [];
let experienceCloud = "Toutes";

/** Affiche (ou met à jour) le radar avec les filtres actuels (continent, pays, expérience). */
function afficherRevenuParCloud() {
    let data = filtrerParExperience(donneesCloud, experienceCloud);
    let resultat = calculerRevenuParTechno(data, "PlatformHaveWorkedWith", NB_PLATEFORMES);

    if (graphiqueCloud !== undefined) {
        graphiqueCloud.data.labels = resultat.noms;
        graphiqueCloud.data.datasets[0].data = resultat.revenus;
        graphiqueCloud.update();
        return;
    }

    let canvas = document.getElementById("chart-cloud");
    graphiqueCloud = new Chart(canvas, {
        type: "radar",
        data: {
            labels: resultat.noms,
            datasets: [{
                label: "Revenu annuel moyen (€)",
                data: resultat.revenus,
                borderColor: "#7b3fbf",
                backgroundColor: "rgba(123, 63, 191, 0.2)"
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                r: { beginAtZero: true, ticks: { stepSize: 20000 } }
            }
        }
    });
}

/** Crée les filtres du radar (continent, pays, expérience) et lance le premier affichage. */
function initGraphiqueCloud() {
    creerFiltresContinentPays("filtres-cloud", function (data) {
        donneesCloud = data;
        afficherRevenuParCloud();
    });

    let conteneur = document.getElementById("filtres-cloud");
    creerFiltreExperience(conteneur, function (valeur) {
        experienceCloud = valeur;
        afficherRevenuParCloud();
    });
}


/* ---------- 2) Revenu moyen selon les frameworks web (barres verticales) ---------- */

let graphiqueWeb;
let donneesWeb = [];
let experienceWeb = "Toutes";

/** Affiche (ou met à jour) les barres avec les filtres actuels (continent, pays, expérience). */
function afficherRevenuParWeb() {
    let data = filtrerParExperience(donneesWeb, experienceWeb);

    let resultat = calculerRevenuParTechno(data, "WebframeHaveWorkedWith", NB_FRAMEWORKS);

    if (graphiqueWeb !== undefined) {
        graphiqueWeb.data.labels = resultat.noms;
        graphiqueWeb.data.datasets[0].data = resultat.revenus;
        graphiqueWeb.update();
        return;
    }

    let canvas = document.getElementById("chart-web");
    graphiqueWeb = new Chart(canvas, {
        type: "bar",
        data: {
            labels: resultat.noms,
            datasets: [{
                label: "Revenu annuel moyen (€)",
                data: resultat.revenus,
                backgroundColor: "#2e9e6b"
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, title: { display: true, text: "Revenu annuel moyen (€)" } }
            }
        }
    });
}

/** Crée les filtres des barres (continent, pays, expérience) et lance le premier affichage. */
function initGraphiqueWeb() {
    creerFiltresContinentPays("filtres-web", function (data) {
        donneesWeb = data;
        afficherRevenuParWeb();
    });

    let conteneur = document.getElementById("filtres-web");
    creerFiltreExperience(conteneur, function (valeur) {
        experienceWeb = valeur;
        afficherRevenuParWeb();
    });
}


/* ---------- Outils de la partie 3 ---------- */

// Couleurs des parts (une par technologie, 8 au maximum)
const COULEURS = ["#2a6fdb", "#e0793a", "#2e9e6b", "#7b3fbf", "#d64550", "#f2c14e", "#3fb6c6", "#8c8c8c"];

/** Liste des métiers (colonne DevType) présents dans les données, sans doublon, triée. */
function getMetiers(data) {
    let metiers = [];
    for (let i = 0; i < data.length; i++) {
        let metier = data[i].DevType;
        if (metier !== "NA" && !metiers.includes(metier)) {
            metiers.push(metier);
        }
    }
    metiers.sort();
    return metiers;
}

/** Garde seulement les réponses d'un métier ("Tous" = pas de filtre). */
function filtrerParMetier(data, metier) {
    if (metier === "Tous") {
        return data;
    }
    let resultat = [];
    for (let i = 0; i < data.length; i++) {
        if (data[i].DevType === metier) {
            resultat.push(data[i]);
        }
    }
    return resultat;
}

/**
 * Compte combien de personnes utilisent chaque valeur d'une colonne.
 * Ex. "Windows;Ubuntu" compte 1 pour Windows et 1 pour Ubuntu.
 * Renvoie un dictionnaire { valeur: nombre }.
 */
function compterParValeur(data, colonne) {
    let dico = {};
    for (let i = 0; i < data.length; i++) {
        let valeurs = separerValeurs(data[i][colonne]);
        for (let j = 0; j < valeurs.length; j++) {
            if (dico[valeurs[j]] === undefined) {
                dico[valeurs[j]] = 0;
            }
            dico[valeurs[j]]++;
        }
    }
    return dico;
}

/**
 * Les n valeurs les plus utilisées d'un dictionnaire { valeur: nombre }.
 * Renvoie { noms: [...], nombres: [...] }, du plus utilisé au moins utilisé.
 */
function getTopN(dico, n) {
    let paires = Object.entries(dico);

    paires.sort(function (a, b) {
        return b[1] - a[1];
    });

    let premieres = paires.slice(0, n);

    let noms = [];
    let nombres = [];
    for (let i = 0; i < premieres.length; i++) {
        noms.push(premieres[i][0]);
        nombres.push(premieres[i][1]);
    }
    return { noms: noms, nombres: nombres };
}

/**
 * Crée les filtres "Continent", "Métier" et "Top" dans l'élément d'id idConteneur.
 * À chaque changement, appelle fonctionMiseAJour(data, n) avec les réponses
 * du continent et du métier choisis, et n = nombre de technologies à afficher.
 * (Même fonctionnement que creerFiltresContinentPays dans communs.js.)
 */
function creerFiltresTop(idConteneur, fonctionMiseAJour) {
    let conteneur = document.getElementById(idConteneur);
    let continentChoisi = "WE";
    let metierChoisi = "Tous";
    let nbChoisi = 5;

    // Liste des continents
    creerListe(conteneur, "Continent :", ["WE", "NA"],
        [NOMS_CONTINENTS.WE, NOMS_CONTINENTS.NA],
        function (valeur) {
            continentChoisi = valeur;
            metierChoisi = "Tous";
            actualiser(true);
        });

    let listeMetiers = creerListe(conteneur, "Métier :", ["Tous"], undefined,
        function (valeur) {
            metierChoisi = valeur;
            actualiser(false);
        });

    creerListe(conteneur, "Afficher le top :", ["5", "6", "7", "8"], undefined,
        function (valeur) {
            nbChoisi = Number(valeur);
            actualiser(false);
        });

    // Récupère les données du continent, puis met à jour le graphique
    function actualiser(changerListeMetiers) {
        chargerContinent(continentChoisi, function (data) {
            if (changerListeMetiers) {
                remplirListe(listeMetiers, ["Tous"].concat(getMetiers(data)));
            }
            fonctionMiseAJour(filtrerParMetier(data, metierChoisi), nbChoisi);
        });
    }

    actualiser(true);
}


/* ---------- 3) Systèmes d'exploitation les plus utilisés (camembert) ---------- */

let graphiqueOS;

/** Affiche (ou met à jour) le camembert du top n des systèmes d'exploitation. */
function afficherTopOS(data, n) {
    let compteurs = compterParValeur(data, "OpSysProfessionaluse");
    let top = getTopN(compteurs, n);

    if (graphiqueOS !== undefined) {
        graphiqueOS.data.labels = top.noms;
        graphiqueOS.data.datasets[0].data = top.nombres;
        graphiqueOS.update();
        return;
    }

    let canvas = document.getElementById("chart-os");
    graphiqueOS = new Chart(canvas, {
        type: "pie",
        data: {
            labels: top.noms,
            datasets: [{
                label: "Nombre de professionnels",
                data: top.nombres,
                backgroundColor: COULEURS
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "right" }
            }
        }
    });
}

/** Crée les filtres du camembert (continent, métier, top) et lance le premier affichage. */
function initGraphiqueOS() {
    creerFiltresTop("filtres-os", afficherTopOS);
}


/* ---------- 4) Outils de communication les plus utilisés (aire polaire) ---------- */

let graphiqueCommunication;

/** Affiche (ou met à jour) l'aire polaire du top n des outils de communication. */
function afficherTopCommunication(data, n) {
    let compteurs = compterParValeur(data, "OfficeStackSyncHaveWorkedWith");
    let top = getTopN(compteurs, n);

    if (graphiqueCommunication !== undefined) {
        graphiqueCommunication.data.labels = top.noms;
        graphiqueCommunication.data.datasets[0].data = top.nombres;
        graphiqueCommunication.update();
        return;
    }

    let canvas = document.getElementById("chart-communication");
    graphiqueCommunication = new Chart(canvas, {
        type: "polarArea",
        data: {
            labels: top.noms,
            datasets: [{
                label: "Nombre de professionnels",
                data: top.nombres,
                backgroundColor: COULEURS
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "right" }
            }
        }
    });
}

/** Crée les filtres de l'aire polaire (continent, métier, top) et lance le premier affichage. */
function initGraphiqueCommunication() {
    creerFiltresTop("filtres-communication", afficherTopCommunication);
}


/* ---------- Démarrage des parties 2 et 3 (appelée dans main.js) ---------- */

/** Lance les graphiques des parties 2 et 3. */
function initTechnos() {
    initGraphiqueCloud();
    initGraphiqueWeb();
    initGraphiqueOS();
    initGraphiqueCommunication();
}
