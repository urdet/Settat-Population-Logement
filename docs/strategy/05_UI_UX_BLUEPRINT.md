# 05 · Plan visuel et parcours de lecture

## Révision approuvée — SETTAT DIGITAL TWIN

Le poste cartographique plein écran remplace le défilement décrit plus bas. Navigation latérale, millésime et territoire communs, carte au centre, lecture chiffrée à droite, comparaisons dans le volet inférieur. Sept séquences guidées remplacent le défilement automatique. Les graphiques de précision restent indépendants de la perspective. Les orientations initiales sont conservées ci-dessous pour traçabilité ; les nouvelles règles de représentation et les sources figurent dans [la notice géographique](../digital_twin.md).

**Intention :** permettre au jury de lire le résultat au fond de la salle, puis de retrouver sa preuve sans perdre le fil. Les prescriptions suivantes sont des propositions, non des modifications déjà apportées.

## Architecture de l’information

Une page, deux modes clairement séparés. **Lire** : accueil et repères → question et couverture → démographie → âges → ménages → logement → synthèse. **Vérifier** : explorateur → sources et méthode. Depuis chaque figure, un lien « Voir la donnée » ouvre une sélection compatible et un retour restitue le chapitre. Garder les ancres existantes de `#accueil` à `#methodologie` ; proposer une ancre propre à la synthèse. L’indicateur de progression est secondaire par rapport au titre actif.

- **Accueil :** nom du territoire, période, question centrale, deux variations et accès « Lire l’analyse » / « Vérifier les chiffres ». Ne pas consacrer le premier écran à une animation. Afficher « Source : HCP, RGPH · transcription à vérifier » avec accès au détail.
- **Chapitre :** numéro et thème, titre-conclusion, une phrase de contexte, figure principale, interprétation puis réserve. Unité et dénominateur au-dessus de la figure ; sous la figure, source, calcul éventuel et lien vers le tableau.
- **Explorateur :** indicateur d’abord, millésime et niveau ensuite, puis recherche et sélection. Bandeau de filtres actifs, nombre de résultats, réinitialisation visible, tableau et CSV synchronisés. L’affichage « cinq premiers » ne doit pas faire croire que seules cinq lignes seront exportées.
- **Méthode :** définitions, couverture, écarts, sources précises, statut des vérifications et crédits INNIA. Ne pas enfouir une limitation qui change le sens du graphique dans cette seule section.

## Spécifications des vues

| ID | Construction recommandée | Pourquoi et comment lire | Interaction et garde-fou |
|---|---|---|---|
| V1 | Deux chiffres alignés +9,6 % et +49,2 %, même période ; en dessous, niveaux initial et final | La question porte sur deux rythmes, pas sur deux volumes à additionner. | La frise ne modifie que les niveaux datés ; la période des variations reste explicite. |
| V2 | Trois paires de points reliés par série, 2004, 2014, 2024. Axe d’indice commun 90–160, repère 100, étiquettes finales directes. | Comparer les trajectoires de grandeurs aux unités différentes sans axe double. Les segments guident la lecture, seuls les points sont observés. | Valeurs brutes au focus et dans une table. Ne pas coder les indices par des longueurs tronquées. |
| V3 | Mini-table : indicateur × millésime, mots « disponible », « non comparable » ou « absent » | L’absence est une propriété des données et non une valeur basse. | Explication par cellule au clavier. Séparer parts d’âge publiées et pyramides. |
| V4 | Barres divergentes horizontales par milieu, centrées sur zéro, limites symétriques stables entre les décennies | Le signe opposé en 2014–2024 est immédiatement perceptible. | Sélecteur de période ; gain net provincial en annotation, jamais troisième composante cumulée. |
| V5 | Trois lignes d’âge ; deux points par ligne sur une échelle commune 0–100 %, étiquettes et variation en points | La comparaison simultanée évite de mémoriser une année avant de changer de filtre. | Montrer 2014 et 2024 ensemble ; ni 2004 artificiel ni extrapolation d’effectifs. |
| V6 | Pyramides miroir 2004 et 2014 en annexe, amplitude identique, classes de 0–4 à 75+ | La symétrie permet de comparer les profils par sexe ; les parts réduisent l’effet du changement de taille. | Choix d’année et de tranche, effectifs accessibles au toucher et clavier. Préciser « % de tous les âges déclarés », pas du seul sexe. |
| V7 | Deux petits graphiques alignés sur les mêmes milieux : variations d’habitants et de ménages 2014–2024 ; taille moyenne en texte | Les unités restent séparées et les signes se lisent ensemble. | Même ordre rural/urbain, axes et titres propres. Ne pas convertir les ménages en logements occupés. |
| V8 | Deux barres partant de zéro, 108 880 simulés et 148 224 observés ; convention différente pour le scénario | Une comparaison de niveaux rend visible le raisonnement du carnet 07 sans diagramme causal. | Sur demande, formule et convention alternative ; hachures et texte « simulation », jamais une quatrième observation. |
| V9 | Points reliés urbain/rural par service sur 0–100 %, écart signé en marge ; valeurs provinciales dans le tableau | Comparer les niveaux et la distance, plutôt qu’un écart déconnecté de ses deux bases. | Frise, ordre des services fixe. Conserver le signe négatif de la fosse septique. Aucun empilement de services indépendants. |
| V10 | Classement horizontal à zéro pour une seule catégorie et table complète triable | Des noms longs restent lisibles ; le classement décrit des volumes observés, pas un score de performance. | Catégorie obligatoire avant classement. Garder les agrégats hors rang. Montrer le nombre de lignes sans valeur et exporter les absences comme cellules vides. |
| V11 | Quatre phrases de synthèse avec un chiffre et un renvoi chacune | Une conclusion n’a pas besoin d’un onzième graphique. | Accès à la preuve, au CSV ou à la méthode. Distinguer questions ouvertes et constats. |

## Système visuel

| Rôle | Proposition | Règle |
|---|---|---|
| Fond / figure | #060F1C / #102137 | Fond stable, pas de transparence sur les données ; variante papier blanche et texte sombre. |
| Texte principal / secondaire | #F5F9FF / #B4C3D4 | Vérifier le contraste sur le projecteur, préserver les annotations. |
| Série A / B | #6DE6EF / #AD9BFF | Dans les vues territoriales : urbain / rural. Pour les indices : habitants / ménages avec légende locale et marqueurs distincts. Ne pas réordonner les couleurs au tri. |
| Avertissement / repère | #FFBF79 / #F5F9FF | Réserver l’ambre aux réserves ; jamais rouge pour rural ni vert pour une hausse supposée bénéfique. |
| Typographie | Space Grotesk, Inter, JetBrains Mono déjà locales | Titres 36–56 px, texte 18–20 px, données 16 px, valeurs clés 40–56 px. Réduire les familles plutôt qu’ajouter une police décorative. |

Format français : 652 292, 14,1 %, +4,2 points. Conserver les décimales de calcul jusqu’au rendu. Ne jamais animer un décompte qui ressemble à une série observée. Éviter les compteurs intermédiaires, la perspective et les cartes sans géométrie. La surface de particules actuelle ne répond pas à une question statistique : à retirer de la présentation. Un fondu bref peut signaler un changement d’état ; aucune transition ne doit retarder la lecture ou imposer une sélection.

## États, accessibilité et recette

- Grand écran : grille 5/7, figure et explication visibles simultanément. À 1 366 × 768, placer le résultat et sa source avant les détails. Ne pas bloquer une figure plus haute que la fenêtre. Le défilement ne doit pas annuler le choix manuel du lecteur.
- Tablette : titre au-dessus de la figure ; légende directe. Téléphone : une colonne, valeurs affichées hors des barres courtes, menu repliable et cibles tactiles visées de 44 px. Seul le conteneur d’un tableau large peut défiler horizontalement.
- Accès : lien d’évitement, ordre de titres cohérent, focus visible, Échap et retour du focus au menu, textes alternatifs et chiffres visibles sans survol. Viser 4,5:1 pour le texte courant et 3:1 pour les éléments graphiques indispensables ; mesurer, ne pas revendiquer une certification. Respecter prefers-reduced-motion.
- États explicites : « Donnée non publiée pour ce territoire » ≠ « Aucun résultat pour cette recherche » ≠ « Échec de chargement ». En erreur, ne pas substituer une série de zéros. Une option incompatible doit expliquer la restriction.
- Recette utilisateur : demander à un pair de retrouver l’écart d’eau de 2024, de distinguer ville et province et d’expliquer pourquoi il n’existe pas de pyramide 2024. Toute erreur de dénominateur déclenche une révision avant l’ajout d’effets.
