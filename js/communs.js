/* =====================================================================
   communs.js — Fonctions communes à tous les graphiques
   - chargement des données (une seule fois par continent)
   - conversion des revenus en euros
   - filtres (pays)
   - création des listes déroulantes
   ===================================================================== */


/* ---------- Constantes ---------- */

// Un fichier de données par continent
const FICHIERS = {
    WE: "data/survey_results_WE.json",
    NA: "data/survey_results_NA.json"
};

// Nom affiché pour chaque continent
const NOMS_CONTINENTS = {
    WE: "Europe de l'Ouest",
    NA: "Amérique du Nord"
};

// Taux de conversion vers l'euro (moyenne 2023) : 1 unité = X euros.
// Ces 6 devises couvrent 99,9 % des salaires du jeu de données.
const TAUX_EURO = {
    EUR: 1,
    USD: 0.92,
    CAD: 0.68,
    GBP: 1.15,
    CHF: 1.03,
    PLN: 0.22
};

// En dehors de ces bornes, un revenu est considéré comme aberrant et ignoré
// (sans ce filtre, la moyenne nord-américaine dépasse 700 milliards d'euros !)
const REVENU_MIN = 5000;
const REVENU_MAX = 500000;

// Une moyenne calculée sur moins de réponses n'est pas fiable : on ne l'affiche pas
const NB_REPONSES_MIN = 5;


/* ---------- Chargement des données ---------- */

// Données déjà chargées (null = pas encore chargées)
let donneesChargees = { WE: null, NA: null };

// Fonctions qui attendent la fin d'un chargement en cours
let fonctionsEnAttente = { WE: [], NA: [] };

/**
 * Charge les données d'un continent ("WE" ou "NA"), puis appelle fonctionSuite(data).
 * Chaque fichier n'est téléchargé qu'UNE fois, même si plusieurs graphiques le demandent.
 */
function chargerContinent(continent, fonctionSuite) {
    // 1) Déjà chargé : on donne directement les données
    if (donneesChargees[continent] !== null) {
        fonctionSuite(donneesChargees[continent]);
        return;
    }

    // 2) Sinon, on se met dans la file d'attente
    fonctionsEnAttente[continent].push(fonctionSuite);

    // 3) Si un autre graphique a déjà lancé le chargement, on attend simplement
    if (fonctionsEnAttente[continent].length > 1) {
        return;
    }

    // 4) Premier demandeur : on lance le chargement ($.getJSON est asynchrone)
    $("#chargement").show();
    $.getJSON(FICHIERS[continent], function (data) {
        donneesChargees[continent] = data;
        $("#chargement").hide();

        // On prévient toutes les fonctions qui attendaient
        let enAttente = fonctionsEnAttente[continent];
        fonctionsEnAttente[continent] = [];
        for (let i = 0; i < enAttente.length; i++) {
            enAttente[i](data);
        }
    }).fail(function () {
        fonctionsEnAttente[continent] = [];
        $("#chargement").text("Erreur : impossible de charger " + FICHIERS[continent]
            + ". Vérifiez que le fichier est dans le dossier data/ et que le site est lancé"
            + " via un serveur (Live Server ou Apache).");
    });
}


/* ---------- Lecture d'une réponse ---------- */

/** Revenu annuel de la réponse en euros, ou null s'il est inutilisable. */
function getRevenuEuros(reponse) {
    if (reponse.CompTotal === "NA" || reponse.Currency === "NA") {
        return null;
    }

    // "USD\tUnited States dollar" -> "USD"
    let devise = reponse.Currency.substring(0, 3);
    let taux = TAUX_EURO[devise];
    if (taux === undefined) {
        return null;                       // devise non gérée
    }

    let revenu = Number(reponse.CompTotal) * taux;
    if (isNaN(revenu) || revenu < REVENU_MIN || revenu > REVENU_MAX) {
        return null;                       // valeur aberrante
    }
    return revenu;
}

/** "AWS;Azure;Google Cloud" -> ["AWS", "Azure", "Google Cloud"] ; "NA" -> [] */
function separerValeurs(texte) {
    if (texte === undefined || texte === "NA" || texte === "") {
        return [];
    }
    return texte.split(";");
}


/* ---------- Filtres et calculs ---------- */

/** Liste des pays présents dans les données, sans doublon, triée. */
function getPays(data) {
    let pays = [];
    for (let i = 0; i < data.length; i++) {
        let nom = data[i].Country;
        if (nom !== "NA" && !pays.includes(nom)) {
            pays.push(nom);
        }
    }
    pays.sort();
    return pays;
}

/** Garde seulement les réponses d'un pays ("Tous" = pas de filtre). */
function filtrerParPays(data, pays) {
    if (pays === "Tous") {
        return data;
    }
    let resultat = [];
    for (let i = 0; i < data.length; i++) {
        if (data[i].Country === pays) {
            resultat.push(data[i]);
        }
    }
    return resultat;
}

/**
 * Revenu moyen (en €) pour chaque valeur d'une colonne.
 * Une réponse peut contenir plusieurs valeurs séparées par ";" (ex. plusieurs
 * plateformes cloud) : elle compte alors dans chacun de ces groupes.
 * Renvoie un dictionnaire : { valeur: { somme, nombre, moyenne } }
 * Exemple : dico["Master’s degree (...)"].moyenne
 */
function revenuMoyenParValeur(data, colonne) {
    let dico = {};

    for (let i = 0; i < data.length; i++) {
        let revenu = getRevenuEuros(data[i]);
        if (revenu === null) {
            continue;                      // pas de revenu exploitable : on passe
        }

        let valeurs = separerValeurs(data[i][colonne]);
        for (let j = 0; j < valeurs.length; j++) {
            let valeur = valeurs[j];
            // Première fois qu'on voit cette valeur : on crée sa case
            if (dico[valeur] === undefined) {
                dico[valeur] = { somme: 0, nombre: 0, moyenne: 0 };
            }
            dico[valeur].somme += revenu;
            dico[valeur].nombre++;
        }
    }

    // Moyenne = somme / nombre, pour chaque valeur
    let cles = Object.keys(dico);
    for (let i = 0; i < cles.length; i++) {
        dico[cles[i]].moyenne = dico[cles[i]].somme / dico[cles[i]].nombre;
    }
    return dico;
}


/* ---------- Listes déroulantes ---------- */

/**
 * Remplit (ou re-remplit) une liste déroulante <select>.
 * valeurs : ce que renvoie la liste ; textes : ce qui est affiché (facultatif).
 */
function remplirListe(liste, valeurs, textes) {
    if (textes === undefined) {
        textes = valeurs;
    }
    liste.innerHTML = "";                  // on enlève les anciennes options
    for (let i = 0; i < valeurs.length; i++) {
        let option = document.createElement("option");
        option.value = valeurs[i];
        option.text = textes[i];
        liste.appendChild(option);
    }
}

/**
 * Crée une liste déroulante précédée d'un texte et l'ajoute dans le conteneur.
 * fonctionChangement(valeur) est appelée quand l'utilisateur fait un autre choix.
 * Renvoie la liste créée.
 */
function creerListe(conteneur, texte, valeurs, textes, fonctionChangement) {
    let label = document.createElement("label");
    label.textContent = texte + " ";

    let liste = document.createElement("select");
    remplirListe(liste, valeurs, textes);
    liste.addEventListener("change", function () {
        fonctionChangement(liste.value);
    });

    label.appendChild(liste);
    conteneur.appendChild(label);
    return liste;
}

/**
 * Crée les filtres "Continent" et "Pays" dans l'élément d'id idConteneur.
 * À chaque changement, appelle fonctionMiseAJour(data) avec les réponses
 * du continent et du pays choisis. Un premier affichage est fait tout de suite.
 */
function creerFiltresContinentPays(idConteneur, fonctionMiseAJour) {
    let conteneur = document.getElementById(idConteneur);
    let continentChoisi = "WE";
    let paysChoisi = "Tous";

    // Liste des continents
    creerListe(conteneur, "Continent :", ["WE", "NA"],
        [NOMS_CONTINENTS.WE, NOMS_CONTINENTS.NA],
        function (valeur) {
            continentChoisi = valeur;
            paysChoisi = "Tous";
            actualiser(true);              // nouveau continent = nouvelle liste de pays
        });

    // Liste des pays (remplie dès que les données du continent sont chargées)
    let listePays = creerListe(conteneur, "Pays :", ["Tous"], undefined,
        function (valeur) {
            paysChoisi = valeur;
            actualiser(false);
        });

    // Récupère les données du continent, puis met à jour le graphique
    function actualiser(changerListePays) {
        chargerContinent(continentChoisi, function (data) {
            if (changerListePays) {
                remplirListe(listePays, ["Tous"].concat(getPays(data)));
            }
            fonctionMiseAJour(filtrerParPays(data, paysChoisi));
        });
    }

    actualiser(true);                      // premier affichage
}
