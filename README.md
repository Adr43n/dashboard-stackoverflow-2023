# 📊 Dashboard Stack Overflow Developer Survey 2023

Tableau de bord web interactif sur les **revenus et les technologies des développeurs** en Europe de l'Ouest et en Amérique du Nord, construit à partir de l'enquête annuelle de Stack Overflow (près de 90 000 réponses dans le monde).

**👉 Site en ligne : [dehbi-basset.alwaysdata.net](https://dehbi-basset.alwaysdata.net/)**

> Projet du module R5.C04 (BUT Informatique 3ᵉ année, IUT de Toulouse, 2026), réalisé en binôme avec **Mohamed Dehbi**.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=flat-square&logo=jquery&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)

## Les 6 visualisations

| # | Question | Graphique | Filtres |
|---|---|---|---|
| 1 | Combien gagne-t-on selon ses **années d'expérience** ? | Courbe | continent, pays |
| 2 | … selon son **niveau d'études** ? | Barres horizontales | continent, pays |
| 3 | … selon les **plateformes cloud** utilisées (top 10) ? | Radar | continent, pays, expérience |
| 4 | … selon les **frameworks web** utilisés (top 15) ? | Barres | continent, pays, expérience |
| 5 | Quels **systèmes d'exploitation** au travail ? | Camembert | continent, métier, top 5 à 8 |
| 6 | Quels **outils de communication** ? | Aire polaire | continent, métier, top 5 à 8 |

Chaque graphique se recalcule en direct quand on change un filtre.

## Choix de traitement des données

- **Conversion en euros** avec les taux moyens 2023 pour EUR, USD, CAD, GBP, CHF et PLN, qui couvrent 99,9 % des salaires du jeu de données. Les autres devises sont ignorées.
- **Valeurs aberrantes** : revenus annuels inférieurs à 5 000 € ou supérieurs à 500 000 € écartés.
- **Fiabilité** : un groupe de moins de 5 réponses n'est pas affiché.
- **Réponses multiples** : une personne qui cite plusieurs technologies (`"AWS;Azure"`) compte dans chacune.
- **Colonnes utilisées** : `YearsCodePro`, `EdLevel`, `PlatformHaveWorkedWith`, `WebframeHaveWorkedWith`, `OpSysProfessionaluse`, `OfficeStackSyncHaveWorkedWith`, `DevType`.

## Organisation du code

| Fichier | Rôle |
|---|---|
| `index.html` | La page |
| `css/style.css` | La mise en forme |
| `js/communs.js` | Fonctions partagées : chargement des données, conversion en €, filtres |
| `js/revenus-profil.js` | Revenu selon l'expérience et les études |
| `js/technos.js` | Revenu selon les technologies, technologies les plus utilisées |
| `js/main.js` | Point d'entrée |

## Lancer en local

Les données (environ 145 Mo) ne sont pas versionnées.

1. Récupérer l'enquête 2023 sur [survey.stackoverflow.co](https://survey.stackoverflow.co/) et placer les deux fichiers JSON filtrés dans `data/` : `survey_results_WE.json` (Europe de l'Ouest) et `survey_results_NA.json` (Amérique du Nord).
2. Ouvrir `index.html` via un serveur local (Live Server dans VS Code, ou Apache). En double-cliquant sur le fichier, le navigateur bloque le chargement des données.
