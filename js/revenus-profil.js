/* =====================================================================
   revenus-profil.js — Partie 1 : revenu moyen selon le profil
   1) selon les années d'expérience professionnelle -> courbe (line)
   2) selon le niveau d'études                       -> barres horizontales (bar)
   Utilise les fonctions de communs.js.
   ===================================================================== */


// Au-delà de 40 ans d'expérience, il y a trop peu de réponses
const EXPERIENCE_MAX = 40;

// Niveaux d'études, du plus bas au plus haut, avec leur libellé en français
// (cle = texte exact dans les données, avec l'apostrophe ’ typographique)
const NIVEAUX_ETUDES = [
    { cle: "Primary/elementary school", libelle: "Primaire" },
    { cle: "Secondary school (e.g. American high school, German Realschule or Gymnasium, etc.)", libelle: "Secondaire" },
    { cle: "Some college/university study without earning a degree", libelle: "Études sup. sans diplôme" },
    { cle: "Associate degree (A.A., A.S., etc.)", libelle: "Bac+2" },
    { cle: "Bachelor’s degree (B.A., B.S., B.Eng., etc.)", libelle: "Licence (Bachelor)" },
    { cle: "Master’s degree (M.A., M.S., M.Eng., MBA, etc.)", libelle: "Master" },
    { cle: "Professional degree (JD, MD, Ph.D, Ed.D, etc.)", libelle: "Doctorat" },
    { cle: "Something else", libelle: "Autre" }
];

// Les graphiques Chart.js (créés au premier affichage, puis mis à jour)
let graphiqueExperience;
let graphiqueEtudes;


/* ---------- 1) Revenu moyen selon les années d'expérience ---------- */

/**
 * Renvoie { annees: [...], revenus: [...] } pour la courbe :
 * revenus[i] = revenu moyen des personnes ayant annees[i] années d'expérience.
 */
function calculerRevenuParExperience(data) {
    let moyennes = revenuMoyenParValeur(data, "YearsCodePro");
    let annees = [];
    let revenus = [];

    for (let annee = 0; annee <= EXPERIENCE_MAX; annee++) {
        // Dans les données, "0 an" s'écrit "Less than 1 year"
        let cle;
        if (annee === 0) {
            cle = "Less than 1 year";
            annees.push("< 1");
        } else {
            cle = String(annee);
            annees.push(annee);
        }

        let groupe = moyennes[cle];
        if (groupe !== undefined && groupe.nombre >= NB_REPONSES_MIN) {
            revenus.push(Math.round(groupe.moyenne));
        } else {
            revenus.push(null);            // pas assez de réponses : pas de point
        }
    }
    return { annees: annees, revenus: revenus };
}

/** Affiche (ou met à jour) la courbe du revenu selon l'expérience. */
function afficherRevenuParExperience(data) {
    let resultat = calculerRevenuParExperience(data);

    // Graphique déjà créé : on remplace seulement les données (comme au TP)
    if (graphiqueExperience !== undefined) {
        graphiqueExperience.data.labels = resultat.annees;
        graphiqueExperience.data.datasets[0].data = resultat.revenus;
        graphiqueExperience.update();
        return;
    }

    let canvas = document.getElementById("chart-experience");
    graphiqueExperience = new Chart(canvas, {
        type: "line",
        data: {
            labels: resultat.annees,
            datasets: [{
                label: "Revenu annuel moyen (€)",
                data: resultat.revenus,
                borderColor: "#2a6fdb",
                backgroundColor: "rgba(42, 111, 219, 0.2)",
                fill: true,
                spanGaps: true             // relie les points s'il manque une année
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                x: { title: { display: true, text: "Années d'expérience professionnelle" } },
                y: { beginAtZero: true, title: { display: true, text: "Revenu annuel moyen (€)" } }
            }
        }
    });
}


/* ---------- 2) Revenu moyen selon le niveau d'études ---------- */

/**
 * Renvoie { niveaux: [...], revenus: [...] } pour les barres,
 * dans l'ordre de NIVEAUX_ETUDES (du plus bas au plus haut).
 */
function calculerRevenuParEtudes(data) {
    let moyennes = revenuMoyenParValeur(data, "EdLevel");
    let niveaux = [];
    let revenus = [];

    for (let i = 0; i < NIVEAUX_ETUDES.length; i++) {
        let groupe = moyennes[NIVEAUX_ETUDES[i].cle];
        // On n'affiche que les niveaux qui ont assez de réponses
        if (groupe !== undefined && groupe.nombre >= NB_REPONSES_MIN) {
            niveaux.push(NIVEAUX_ETUDES[i].libelle);
            revenus.push(Math.round(groupe.moyenne));
        }
    }
    return { niveaux: niveaux, revenus: revenus };
}

/** Affiche (ou met à jour) les barres du revenu selon le niveau d'études. */
function afficherRevenuParEtudes(data) {
    let resultat = calculerRevenuParEtudes(data);

    if (graphiqueEtudes !== undefined) {
        graphiqueEtudes.data.labels = resultat.niveaux;
        graphiqueEtudes.data.datasets[0].data = resultat.revenus;
        graphiqueEtudes.update();
        return;
    }

    let canvas = document.getElementById("chart-etudes");
    graphiqueEtudes = new Chart(canvas, {
        type: "bar",
        data: {
            labels: resultat.niveaux,
            datasets: [{
                label: "Revenu annuel moyen (€)",
                data: resultat.revenus,
                backgroundColor: "#e0793a"
            }]
        },
        options: {
            indexAxis: "y",                // barres horizontales
            maintainAspectRatio: false,
            scales: {
                x: { beginAtZero: true, title: { display: true, text: "Revenu annuel moyen (€)" } }
            }
        }
    });
}


/* ---------- Démarrage de la partie 1 ---------- */

/** Crée les filtres continent + pays de chaque graphique (appelée dans main.js). */
function initRevenusProfil() {
    creerFiltresContinentPays("filtres-experience", afficherRevenuParExperience);
    creerFiltresContinentPays("filtres-etudes", afficherRevenuParEtudes);
}
