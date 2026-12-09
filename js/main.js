/* =====================================================================
   main.js — Point de départ du site
   Lance chaque partie une fois la page prête.
   ===================================================================== */

$(document).ready(function () {
    // Partie 1 : revenu moyen selon le profil (expérience, études)
    initRevenusProfil();

    // Parties 2 et 3 : revenu selon les technos + technologies les plus utilisées
    initTechnos();
});
