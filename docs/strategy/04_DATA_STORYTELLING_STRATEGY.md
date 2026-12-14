# 04 · Du nombre d’habitants au nombre de foyers

**Fil conducteur :** « Entre 2004 et 2024, Settat compte 57 127 habitants de plus et 48 880 ménages supplémentaires. Pourquoi ces deux hausses, exprimées dans des unités différentes, racontent-elles des histoires si différentes ? »

## Choix du format

| Forme | Apport | Risque pour ce dossier | Décision |
|---|---|---|---|
| Tableau de bord classique | Comparer rapidement une localité | Mélange des grains et perte du raisonnement | Réserver à l’exploration |
| Rapport narratif interactif | Arguments et sources dans le même document | Moins de filtres transversaux | Excellent format de secours |
| Scrollytelling pur | Règle le rythme | Dépendance au défilement pendant la soutenance ; comparaisons fugaces | Ne retenir que des étapes facultatives |
| Plateforme exploratoire | Questions ouvertes | Trois dates et une seule année de ménages locaux ne justifient pas une plateforme | Écarter |
| Parcours guidé + exploration | Distingue la démonstration des questions du jury | Nécessite une séparation nette des contextes | **Retenir**, sans verrouiller le défilement |

## Conducteur de soutenance proposé

Durée indicative : huit minutes, hors questions. Les identifiants V renvoient au [plan visuel](05_UI_UX_BLUEPRINT.md). Les fichiers abrégés sont sous `outputs/<axe>/tables/`. La lecture par défaut doit suffire sans clic.

| Temps et étape | Question et preuve | Message à faire entendre | Vue et interaction | Passage à la suite |
|---|---|---|---|---|
| 0:00–0:35 · Contexte | Quel territoire ? synthese_province, annee et Habitants | La **province** de Settat compte 652 292 habitants en 2024. Il ne s’agit pas de la ville. | V1 : trois millésimes, accès direct à l’histoire ou aux données. | « Que manque-t-il quand on ne compte que les personnes ? » |
| 0:35–1:15 · Problème | P et M évoluent-ils au même rythme ? menages_indices_base100 | +9,6 % d’habitants, +49,2 % de ménages. Les volumes bruts n’ont pas la même unité. | V2 : deux séries de points sur la même base ; afficher les effectifs à la demande. | « Comparons-nous bien la même chose ? » |
| 1:15–1:55 · Données | Quelles comparaisons sont licites ? QC_Recalcule, statut_perimetre, Age_Parts_Comparables | Trois instantanés, pas vingt observations annuelles. Pas de ménages locaux avant 2024. | V3 : grille de disponibilité ; ouvrir le contrôle 2004. | « Restons d’abord sur les agrégats officiels. » |
| 1:55–2:45 · I. Démographie | Où se produit le ralentissement ? synthese_variations, Période, Milieu, Habitants | Les gains provinciaux passent de 39 019 à 18 108. Depuis 2014 la hausse urbaine dépasse le gain net. | V4 : variations signées ; choisir la décennie, conserver la référence provinciale. | « Le nombre change ; la composition aussi. » |
| 2:45–3:35 · II. Structure | Comment se répartissent les âges ? synthese_ages, classe_age et parts publiées | En dix ans, la part des 60 ans et plus gagne 4,2 points. Aucun lien individuel avec la taille des ménages n’est observé. | V5 : deux dates côte à côte ; V6 : ouvrir les pyramides historiques seulement sur question. | « Pour étudier les foyers, changeons d’unité. » |
| 3:35–4:55 · III. Ménages | Que devient le nombre de ménages en campagne ? menages_dataset_analyse, milieu, population, menages, taille_moyenne | De 2014 à 2024 : −11 347 habitants, +14 251 ménages ruraux. La taille moyenne rurale passe de 5,9 à 4,8. | V7 : deux panneaux par unité ; ouvrir V8 pour le scénario provincial à ratio constant. | « Ces foyers disposent-ils des mêmes services ? » |
| 4:55–6:10 · IV. Logement | Quels écarts se réduisent ? logement_services, mesure, Urbain, Rural | En 2024 : électricité presque à parité ; eau courante à 25,7 % en milieu rural contre 96,2 % en ville. | V9 : comparer les services, puis revenir à 2014. Montrer la fosse septique avant d’interpréter le réseau. | « Le progrès dépend donc de ce que l’on mesure. » |
| 6:10–7:05 · Interprétation | Le constat tient-il pour une commune ? Communes_Analyse_Sure, nom_source, classe_unite | Le détail de 2024 décrit les volumes, pas une trajectoire comparable de ménages. | V10 : sélectionner la commune de Settat, puis montrer l’absence de 2014. Réinitialiser. | « Quels choix ces chiffres permettent-ils réellement ? » |
| 7:05–8:00 · Conclusion | Quelles informations compléter ? synthese_ecarts_points et contrôles | Suivre ensemble population, ménages et accès à l’eau. Vérifier les périmètres avant toute priorisation locale. | V11 : quatre phrases reliées aux preuves et à la méthode ; export possible hors récit. | Questions du jury et accès direct aux contrôles. |

## Trois réponses à préparer

**« Pourquoi pas 595 166 ? »** Le chiffre vient de la somme des lignes locales, pas du total légal. L’écart est documenté, pas imputé. Montrer la note de 02 et la décision du 07.

**« Le vieillissement explique-t-il la réduction des ménages ? »** Les deux évolutions coexistent. Il faudrait croiser âge et composition des ménages sur le même champ. La simulation à ratio constant est une identité arithmétique, pas une preuve.

**« L’eau s’est-elle rapprochée comme l’électricité ? »** Non. L’écart d’eau augmente de 79,8 à 85,8 points avant de revenir à 70,5. La comparaison des deux dates extrêmes seule masque cette inflexion.

## Règles d’édition

S’ouvrir sur le contraste des rythmes, non sur la technologie. Toujours nommer la province ou la ville, préciser l’année et distinguer « % » et « points ». Un clic sur une commune dans l’explorateur ne doit jamais réécrire le récit provincial. Si le temps tombe à quatre minutes, garder V2, V4, V7 et V9, avec une phrase sur la couverture ; réserver le reste aux questions.
