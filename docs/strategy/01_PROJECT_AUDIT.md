# 01 · Audit du projet Settat
**14 décembre 2026 · Périmètre : copie de travail locale · [Décision](08_FINAL_RECOMMENDATION.md)**

Le résultat le plus solide n’est pas le classement des communes. C’est la divergence entre la croissance du nombre d’habitants et celle des ménages, visible jusque dans les campagnes. **La série de référence est celle du carnet 07, pas le total calculé dans le 03.**

## 1. Ce qui a été examiné

Lecture des sources, textes et résultats enregistrés des sept carnets, des feuilles du classeur, des sorties et des fichiers de restitution. Contrôles ponctuels recalculés en lecture seule. Pas de réexécution intégrale des carnets ni de certification des publications HCP. Les tests précédents décrivent un état antérieur, pas une recette effectuée pendant cet audit.

- `data/cleaned/Settat_Dataset_Analyse_Fiable_2004_2024.xlsx` : seul classeur, 19 feuilles. `Donnees_Originales` conserve 5 244 enregistrements de cellules, pas autant de personnes. Pas de fichiers sources bruts indépendants, de microdonnées ni de contours. `Sources` contient 14 références ; les transcriptions restent partiellement vérifiées.
- `outputs/{structure_population,menages,logement,synthese}/` : 28 CSV, 16 PNG, deux synthèses Markdown et deux notes de limites. Les illustrations servent à la lecture, les CSV au contrôle. Pas de dossier de résultats démographiques équivalent à ceux des axes 04–07.
- `src/{cleaning,data_loader,indicators,visualization}.py` et `docs/{dictionnaire_variables,methodologie,sources_hcp}.md` sont vides. La méthode réelle réside dans le classeur et les carnets. `requirements.txt` énumère des bibliothèques sans figer les versions. La copie de sauvegarde de 05 dans `.ipynb_checkpoints` n’est pas un huitième axe.
- `web/`, `scripts/export_web_data.py` et les trois notes `docs/web_*.md` existent localement mais ne sont pas suivis dans l’état Git examiné. Le README racine est modifié. Un clone du seul historique ne suffit donc pas à reproduire la démonstration.

## 2. Du classeur à l’observation

| Feuille | Grain et champs essentiels | Vérification et usage |
|---|---|---|
| Communes_Analyse_Sure | 147 lignes, clé id_unite_technique × annee ; nom_source, classe_unite, population, menages, statut_perimetre | 49 unités par date ; 147 codes officiels absents, 24 cercle_source vides, 98 ménages absents avant 2024. Cinq communes urbaines, 41 rurales, trois centres. Consulter par date ; ne pas fusionner. |
| Indicateurs_Analyse_Sure | 450 lignes ; domaine, indicateur, annee, milieu, valeur, unite, type_mesure, type_ligne, source_url, reference_originale | Pas de cellule vide dans ces lignes ; certaines combinaisons entières sont absentes. Vérifier le domaine avant tout pivot. Province inclut Urbain et Rural. |
| Age_Analyse_Sure | 106 lignes ; classe_age, sexe, milieu, type_mesure, valeur, niveau_comparabilite | Ne pas sommer détails et agrégats. En 2014 retenir les cellules élémentaires sexe × milieu, exclure la ligne non déclarée litigieuse ; en 2004 exclure les âges non déclarés pour les parts. |
| Age_Parts_Comparables | Six valeurs de pourcentage, trois classes × deux dates | Base provinciale publiée 2014–2024. Ne pas reconstruire une pyramide avec les marges par sexe de 2024. |

Le chemin logique va des onglets Clean et des métadonnées aux tables Analyse_Sure, puis aux sélections et pivots des carnets. Il ne s’agit pas d’une chaîne de nettoyage brut entièrement rejouable. Les 328 lignes de `Valeurs_Manquantes` et les 378 de `Manquants_Recalcules` sont **deux inventaires**, à ne pas additionner. Le second décrit 324 lignes non présentes, 49 codes, trois granularités absentes et deux champs non fournis, pas 378 cellules nulles. `QC_Recalcule` documente 13 contrôles ; huit réserves sont reprises dans le manifeste web.

## 3. Revue des carnets et des graphiques

| Carnet dans notebooks/ | Lecture des calculs et résultats | Décision |
|---|---|---|
| 01_comprehension_donnees.ipynb | Inventaire des feuilles, dimensions et statuts ; distingue tables à grains différents. | Reprendre le dictionnaire du classeur, pas le document vide. |
| 02_nettoyage_validation.ipynb | Relecture des manquants, rapprochement sommes locales / population légale : +1, 0, 0. | Conserver l’anomalie sans correction arbitraire ; ne pas confondre contrôle et reconstruction du brut. |
| 03_analyse_demographique.ipynb | 41 cellules de code sans cellule Markdown. Charge Settat_Dataset_Analyse_Fiable_2004_2024_new.xlsm absent. Sommes, taux composés, classements, gains/pertes et indices par catégorie. Sortie : 595 166 puis +57 126. | Non reproductible tel quel. Remplacer dans la restitution par 595 165 et +57 127. Un top de variations relatives favorise les petites bases et suppose des limites constantes non établies. |
| 04_structure_population.ipynb | Contrôles de doublons, bornes et sommes ; pyramides et parts. Tableaux d’âge : 591 342 et 631 724, soit −3 823 et −2 460 face aux populations légales. En 2004, 589 840 âges déclarés. | Distinguer défaut de couverture et non-déclaration. Conserver les pyramides en annexe avec dénominateur explicite. |
| 05_analyse_menages.ipynb | 27 indicateurs sélectionnés → neuf lignes ; variations, TCAM, parts, base 100, dispersion et Pearson. Médianes du quotient brut : 4,17 en communes urbaines, 4,73 en rurales. | Les indices expriment mieux l’écart de rythmes que deux courbes d’effectifs. Le nuage de points est dominé visuellement par Settat ; préférer les médianes avec effectifs de groupes. |
| 06_conditions_logement.ipynb | 257 lignes sources, contrôle des unités, harmonisation des libellés d’assainissement, écarts en points. Statut propriétaire/locataire : quatre cases vides en 2024. | Retenir les quatre services. Ne pas extrapoler les déchets ou le parc urbain 2024 ; ses effectifs estimés ne sont pas des comptes observés de ménages. |
| 07_synthese_globale.ipynb | Reprend le classeur, compare indices, tailles, Pearson, âges et services aux CSV antérieurs. Calcule aussi un scénario à ratio constant non conservé dans les quatre CSV de synthèse. | Meilleure colonne vertébrale. Les figures synthese_indices, synthese_milieux et synthese_ecarts répondent à trois questions distinctes. Étiqueter les dates isolées plutôt que suggérer une série annuelle. |

## 4. Contre-vérifications et analyses utiles

- **Sensibilité de Pearson.** Sur `outputs/menages/tables/menages_unites_territoriales_2024.csv`, corrélation linéaire des colonnes population et menages : 0,998688 (49 lignes) ; après exclusion exploratoire de nom_source = Settat, 0,986442 (48) ; communes rurales seules, 0,987868 (41). Le lien ne disparaît pas. Deux volumes liés à la taille du territoire ne démontrent ni un mécanisme familial ni un effet de l’urbanisation.
- **Cohérence des taux.** Pour chaque ligne de `logement_services.csv`, repondérer Urbain et Rural par leurs nombres de ménages de `menages_dataset_analyse.csv` de même année. Écart maximal absolu au taux provincial publié : environ 0,056 point (eau, 2024), compatible avec l’arrondi au dixième. Contrôle indicatif, pas preuve de dénominateurs identiques. Garder les taux publiés.
- **Sensibilité à la convention de décomposition.** Calcul détaillé dans [02](02_PROBLEM_ANALYSIS.md). Il éclaire le résultat principal davantage qu’une régression sur trois dates.
- **Point à sécuriser.** Les 45 185 ménages de la ville rapportés aux 63 192 ménages urbains donnent 71,5 %. L’égalité arithmétique des agrégats locaux ne valide pas les périmètres. Réserver ce résultat à une note après confirmation du champ HCP.

## 5. Audit de la restitution locale

L’export recoupe six CSV, fournit un manifeste et préserve les absences locales. Les contrôles de sommes d’âge et les tests de navigation sont utiles. En revanche, les tableaux positionnels de valeurs dépendent d’un ordre partagé avec TypeScript ; les clés locales ne sont pas toutes contrôlées par année ; les liens des pyramides ne sont pas portés au niveau de chaque paire. Le récit repose parfois sur la mémoire de deux sélections successives. Le champ de particules est recadré et sa densité dépend de l’écran : il ne permet pas une comparaison quantitative. Ces limites motivent [la proposition de restitution](05_UI_UX_BLUEPRINT.md), non une réécriture automatique.
