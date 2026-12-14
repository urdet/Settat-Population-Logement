# 06 · Architecture proposée après accord

**Révision Digital Twin :** le contrat statistique est complété par un extrait OSM indépendant, une vue SVG projetée et un moteur MapLibre chargé uniquement en 3D. Le nouveau shell remplace la page et ses particules. Voir [l’architecture appliquée](../digital_twin.md) ; le texte initial reste une archive de décision.

**Décision :** séparer calcul et publication. Python reste la référence ; le navigateur restitue un instantané contrôlé. Le livrable de cette mission est documentaire : les éléments « à créer » ci-dessous ne sont pas implantés.

## Chaîne de référence

1. **Entrée figée.** Conserver le XLSX nettoyé et calculer son empreinte. Lire les statuts et les références avant de sélectionner une valeur. Tracer séparément année du recensement et année du document source : une publication ultérieure peut reprendre une valeur ancienne.
2. **Validation scientifique.** Les carnets 01–02 décrivent les tables. 04, 05, 06 produisent leurs CSV ; 07 relit plusieurs sorties et contrôle les agrégats. Ne pas enchaîner aveuglément 01 à 07 : 03 dépend d’un fichier absent. Pour son volet provincial, reprendre la lecture de Population légale du 07 sans éditer le carnet original.
3. **Export explicite.** Depuis la racine, le point d’entrée existant est `python scripts/export_web_data.py`. Il ne rejoue pas les carnets. Recouper le XLSX avec les six CSV ci-dessous. Échouer sur divergence, publier une paire données/manifeste cohérente uniquement après tous les contrôles. L’exécution future doit se faire en zone de préparation pour ne pas écraser une version validée avant comparaison.
4. **Stockage.** Garder le classeur et les sorties scientifiques hors du site. Distribuer uniquement `web/public/data/settat.json` et `manifest.json`, avec identifiant de version commun. Éviter base de données, compte utilisateur, cache applicatif complexe et appels aux PDF au chargement.
5. **Lecture.** Valider le schéma Zod avant affichage. Rendre les observations, les calculs documentés et les limites. Les filtres, tris, URL et téléchargements s’effectuent dans le navigateur sur le même sous-ensemble. L’échec de validation doit bloquer les chiffres, pas afficher un ancien résultat sous un nouveau millésime.

### Entrées exactes de l’export actuel

| Sous outputs/ | Contrôle et usage |
|---|---|
| menages/tables/menages_dataset_analyse.csv | population, menages, taille_moyenne sur trois milieux × trois dates |
| logement/tables/logement_services.csv | Quatre mesures × trois dates, colonnes Province, Urbain, Rural ; alignement des variantes « Assainissement … » |
| synthese/tables/synthese_province.csv | Rapprochement Habitants et Ménages ; contrôler aussi les parts calculées à l’avenir |
| synthese/tables/synthese_ages.csv | Comparer les trois classes aux six parts publiées |
| structure_population/tables/structure_pyramides_ages_2004_2014.csv | sexe, classe_age, effectif, part_pct ; recalcul au dénominateur déclaré |
| structure_population/tables/structure_couverture_age_2004_2014.csv | Contrôle du total des Âges déclarés ; conserver l’écart à la population légale |

**À ne pas confondre :** les 147 lignes locales viennent de Communes_Analyse_Sure, pas des six CSV. Les tables de 05 et 07 décrivent les mêmes données de départ. Leur accord détecte des erreurs de transformation, pas une erreur commune de transcription.

## Contrat de données souhaité

| Collection actuelle | Cardinalité de cette version | Invariants à tester |
|---|---:|---|
| series | 9 | Une clé year × area par combinaison ; sept mesures nommées ; population et ménages entiers positifs, moyenne positive, services entre 0 et 100. |
| ages | 6 | Un exemplaire de chaque couple année × groupe pour 2014 et 2024 ; somme voisine de 100 avec tolérance documentée. |
| pyramid | 32 | 16 classes par année en 2004 et 2014 ; deux sexes, total déclaré cohérent, aucun croisement synthétique 2024. |
| places | 147 | Exactement 49 codes techniques distincts par date, 98 ménages null avant 2024. Préserver le type de ligne, la catégorie et la réserve de périmètre. |
| sources | 3 URL dans l’extrait | Chaque index pointe vers une URL existante. Ces trois liens ne représentent pas tout le catalogue HCP. |

Les champs positionnels `values`, `links` et `codes` s’appuient actuellement sur l’ordre de METRICS. Une permutation pourrait associer une mesure à un mauvais libellé sans violer une longueur de tableau. **MVP :** vérifier les identifiants et l’ordre contre le manifeste avant rendu. **Ensuite :** passer à des clés stables, unités et références explicites, avec version de schéma. Identifier chaque mesure comme publiée, dérivée ou simulée. Inclure nom du fichier, feuille, référence de ligne, règles d’arrondi et empreintes. Les valeurs manquantes restent null avec motif ; ne pas rendre obligatoires les anciennes absences si une nouvelle source complète le corpus sans réviser d’abord le contrat.

## Réemploi et modifications proposées

| Fichiers ou dossiers | Décision après validation du commanditaire |
|---|---|
| data/cleaned/, notebooks/, outputs/ | Préserver les originaux ; travailler sur copie pour les reproductions. Les PNG peuvent alimenter un support de secours. Ne pas utiliser les checkpoints comme entrées. |
| requirements.txt ; src/*.py | Réutiliser la liste des dépendances d’analyse, isoler les versions effectivement testées. Les modules vides ne constituent pas une API ; inutile de les remplir pour la forme. |
| docs/methodologie.md, docs/sources_hcp.md, docs/dictionnaire_variables.md | Compléter ces fichiers vides : calculs, concordance page–table–variable, réserves et droits. |
| scripts/export_web_data.py ; web/public/data/ | Conserver les rapprochements ; ajouter clés, traçabilité, version, contrôles des groupes et publication cohérente. Régénérer les JSON, jamais les corriger à la main. |
| web/package.json, package-lock.json, tsconfig.json, playwright.config.ts | Réutiliser les configurations, confirmer une installation propre et la disponibilité du navigateur sur le poste cible. |
| web/src/main.tsx, Story.tsx, Explorer.tsx, data.ts, style.css | Réutiliser Header, Years, Chapter, Pyramid, Filter et le chargement. Modifier le chemin de lecture, extraire les formules, préférer les comparaisons simultanées et séparer les types d’unités. |
| web/src/Field.tsx | Ne pas en faire une dépendance nécessaire à la compréhension. Désactiver dans le parcours de soutenance ; ne pas introduire de moteur 3D. |
| web/tests/story.spec.ts ; web/README.md ; docs/web_testing.md | Adapter les attentes à la nouvelle présentation ; consigner les nouvelles recettes et les limites. |

**Nouveaux fichiers proposés, non créés :** `tests/test_export_web_data.py` pour les cas négatifs ; `web/src/metrics.ts` pour isoler les formules et formats ; `web/src/Comparisons.tsx` pour vues divergentes, comparaisons de parts et alternatives tabulaires ; `docs/recette_soutenance.md` pour consigner version et procédure hors ligne. N’ajouter un fichier de dépendances Python figées qu’après un essai en environnement propre. Aucun besoin d’une arborescence de microservices.

## Stack et exploitation

- Poste analytique : Python, openpyxl pour l’export ; pandas, NumPy, Matplotlib, Seaborn, SciPy, JupyterLab et ipykernel selon les carnets. L’export existant n’exige pas toute cette pile.
- Restitution : React 19, TypeScript 5 en mode strict, Vite 7, Zod 4, CSS, graphiques HTML/SVG accessibles et polices locales. Pas de bibliothèque supplémentaire pour trois points. Conserver un composant d’encadrement commun : titre, unité, source, état vide et tableau.
- Recette envisagée : Node 24 et npm 11, puis depuis web/ : `npm ci`, `npm run lint`, `npm run build`, `npm test`. Les tests Playwright visent la compilation de production ; vérifier Chrome ou le canal Chromium. Le rapport local antérieur mentionne quatre scénarios réussis, sans prouver leur reproductibilité depuis Git.
- Démonstration : servir dist sur localhost avec le réseau coupé. Un double-clic sur index.html n’est pas un test fiable du chargement JSON. Garder un rapport autonome ou un PDF de secours. Déploiement public facultatif, uniquement après vérification des droits : racine web, compilation npm run build, répertoire dist, hébergement HTTPS statique à la racine. Une publication en sous-chemin nécessite de tester la base et les ressources. Ne publier ni XLSX ni jeux intermédiaires. Les JSON émis sont lisibles par tout visiteur.

## Recette minimale avant diffusion

| Niveau | Cas de test | Résultat attendu |
|---|---|---|
| Données | Dupliquer une clé sur copie, inverser deux indicateurs, supprimer une classe ou fournir 101 % | Rejet explicite avec ligne, mesure et motif ; version valide inchangée. |
| Cohérence | Refaire population et ménages par milieu, contrôler la somme locale 2004 séparément | Égalité des agrégats officiels ; anomalie historique +1 signalée, jamais imputée. |
| Statistiques | Comparer indices, écart eau 2024 et scénario avec les carnets | 109,6 ; 149,2 ; 70,5 points ; environ 108 880 simulés. |
| UI et CSV | Filtrer Ben Ahmed en 2024 puis ménages 2014, recharger l’URL et télécharger | 33 469 habitants et 8 161 ménages en 2024 ; absence en 2014, cellule vide et référence conservée. |
| Résilience | JSON non valide, clavier seul, 320 px, projection, mouvement réduit, connexion coupée | Erreur compréhensible ou parcours local complet ; pas de perte de contenu. |

L’ordre des contrôles est important : une interface qui fonctionne sur une mauvaise série reste un échec de recette.
