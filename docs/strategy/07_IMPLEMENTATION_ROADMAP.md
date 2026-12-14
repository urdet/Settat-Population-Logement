# 07 · Feuille de route après décision

**Statut : proposition soumise à accord.** L’audit documentaire est réalisé. Le temps de phase 1 ci-dessous concerne le contrôle complémentaire des sources et la reproductibilité, pas une seconde facturation de l’audit. Aucune phase technique n’est lancée.

## Hypothèses et charge

Une personne connaissant Python et suffisamment à l’aise en TypeScript ; poste disponible, données locales et accès aux documents nécessaires. Estimations en heures de travail actif, hors délai de réponse du HCP, de l’établissement et du jury. Une journée utile représente six heures. P0 = indispensable à la crédibilité ou au fonctionnement ; P1 = indispensable à la qualité de la soutenance mais ajustable en profondeur.

| Phase et objectif | Tâches précises | Livrable et outils | Charge | Dépendance / priorité | Critère d’acceptation |
|---|---|---|---:|---|---|
| 1. Audit final et validation | Vérifier la récupération des fichiers non suivis, confronter les chiffres de tête aux tableaux HCP, relever les champs et pages, distinguer total légal et somme locale. | Registre des preuves ; Git, Excel, PDF, Jupyter | 3–5 h | Accord, accès aux références · P0 | Chaque chiffre central a une origine et un statut. Toute ambiguïté non résolue est signalée ou la comparaison retirée. |
| 2. Préparer et standardiser | Figer les entrées, documenter les unités, tester les clés et motifs d’absence, contrôler les six CSV et les écarts. | Instantané versionné et rapport de validation ; Python, openpyxl | 3–5 h | 1 · P0 | 9 lignes de séries, 6 parts, 32 paires, 147 observations locales ; 98 ménages manquants conservés. |
| 3. Structurer le récit | Choisir les quatre constats, écrire les transitions et les réponses du jury, isoler l’exploration. | Conducteur minuté et plan de preuves ; Markdown, carnet 07 | 2–3 h | 1–2 · P0 | Un pair reformule le paradoxe sans supposer de causalité. |
| 4. Concevoir et prototyper | Esquisser V2, V4, V7 et V9 ; tester sur écran de salle et téléphone ; choisir les étiquettes. | Maquettes basse fidélité ; papier ou diapositive et captures existantes | 2–3 h | 3 · P1 | Deux millésimes comparables sont lisibles sans bascule ; unités visibles de loin. |
| 5. Consolider le socle | Reproduire l’installation, fiabiliser le contrat JSON et le comportement en erreur, stabiliser la navigation et les liens. | Version locale reproductible ; Node, npm, Vite, Zod | 3–5 h | 2–4 · P0 | Depuis une copie propre, le parcours complet s’ouvre et un fichier invalide bloque l’affichage. |
| 6. Adapter les visualisations | Produire les comparaisons simultanées, isoler les catégories locales, conserver filtres, URL, tables et CSV ; ajouter les notes de lecture. | Parcours et exploration intégrés ; React, TypeScript, HTML/SVG | 5–8 h | 5 · P0 | Les quatre axes, les signes et les échelles sont corrects ; aucune somme de centres et communes ; CSV identique au filtre. |
| 7. Tester et valider | Vérifier calculs et cas négatifs, exécuter lint, compilation et tests, tester clavier et parcours oral. | Procès-verbal de recette ; Python, Oxlint, Playwright, Chrome | 3–5 h | 6 · P0 | Pas d’erreur bloquante, cinq valeurs témoins retrouvées, filtres et absences testés, écarts documentés. |
| 8. Optimiser la lecture | Réduire le poids inutile, supprimer les interactions automatiques gênantes, vérifier contrastes, téléphone et projecteur. | Liste de corrections et seconde recette ; outils navigateur, tests manuels | 2–3 h | 7 · P1 | À 320 px et 1 366 × 768, aucune information essentielle masquée ; parcours possible sans animation. |
| 9. Préparer la diffusion et l’oral | Servir localement hors connexion, préparer le secours, répéter huit minutes et trois questions ; publier seulement si autorisé. | Dossier de soutenance, copie portable, consignes de lancement ; navigateur, PDF | 2–3 h | 7–8 et décision de diffusion · P0 | Deux répétitions, dont une sans réseau. Passage au support de secours en moins d’une minute. |

**Total MVP : 25–40 h** (4,2 à 6,7 journées utiles). Avec 20 % de réserve : **30–48 h**, soit cinq à huit journées utiles. Estimation de consolidation de l’existant, pas de création complète. La borne haute suppose des retouches limitées ; une réécriture entraîne une nouvelle décision. Le délai calendaire peut être supérieur à la charge active.

## Plan de travail conseillé

- **Jours 1–2 :** preuves, inventaire Git, contrat et premiers contrôles. Décision de poursuite avant tout effort de finition. Si la récupération échoue, basculer sur le rapport.
- **Jours 3–4 :** conducteur, maquettes et intégration du socle. Faire valider une comparaison par un pair.
- **Jours 5–6 :** graphiques, exploration et recette statistique. Geler les indicateurs à la fin de cette étape.
- **Jours 7–8 si nécessaires :** correction, deuxième lecture, projection hors connexion et répétition. Ne pas introduire de nouvelle fonctionnalité la veille.

## Périmètre et options

**MVP :** source et méthode accessibles, repères et indices, couverture, quatre axes, synthèse, exploration filtrée et export, compilation locale, tests, support de secours. Conserver les pyramides déjà disponibles en annexe si elles passent la recette, sans en faire une dépendance critique. Expliquer le scénario du carnet 07 oralement ou dans une note.

| Option hors estimation | Effort additionnel | Condition |
|---|---:|---|
| V8 interactive avec sensibilité au choix du ratio | 2–4 h | Le jury veut approfondir l’identité comptable. |
| Rapport HTML autonome complet en plus du client | 4–8 h | Les droits de circulation sont clarifiés et le support PDF ne suffit pas. |
| Comparaison multiterritoriale d’une même catégorie en 2024 | 3–5 h | Besoin explicite d’exploration et d’échelles communes. |
| Seconde campagne de tests Safari et Firefox | 2–4 h | Accès aux appareils et diffusion élargie. |

Ne pas estimer une carte tant que les contours, codes et périmètres ne sont pas vérifiés. Ni prévision ni attribution causale au programme.

## Risques et règles de bascule

| Déclencheur | Réponse |
|---|---|
| Moins de deux jours utiles avant passage, ou échec de reproduction après le premier contrôle | Réutiliser une version locale déjà validée si disponible ; sinon rapport Python réduit (6–10 h estimées, sources déjà contrôlées), quatre preuves et note de méthode. |
| Divergence entre publication, classeur et CSV | Suspendre la série, consigner versions et dénominateurs. Ne pas corriger silencieusement la donnée pour faire passer un test. |
| Diffusion publique non autorisée ou indéterminée | Soutenance locale dans le cadre permis ; pas de lien public. |
| Absence de mainteneur TypeScript et filtres exigés | Chiffrer séparément une restitution Streamlit locale ; éviter deux applications parallèles. |
| Connexion ou projecteur défaillant | Dossier local prétesté et copie PDF lisible ; les notes incluent les chiffres entiers. |

Le commanditaire arbitre le format et la publication, l’étudiant tient le registre de validation et le jury ou un pair examine la compréhension. Ces rôles sont proposés, pas des affectations confirmées.
