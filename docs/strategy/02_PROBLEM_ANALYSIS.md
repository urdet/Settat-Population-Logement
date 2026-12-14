# 02 · Que mesure-t-on vraiment à Settat ?

**Question centrale.** Comment le nombre et la taille des ménages ont-ils évolué par rapport à la population de la province entre 2004 et 2024, et que révèlent les écarts de desserte entre ville et campagne ? Le terme « expliquer » du carnet 07 doit s’entendre au sens comptable, pas causal.

## Publics et décisions

| Public | Ce qu’il doit pouvoir faire | Limite |
|---|---|---|
| Jury du module d’analyse de données, INNIA Settat | Vérifier un chiffre, son dénominateur, son traitement et les limites du raisonnement. | Pas de démonstration technique au détriment de l’interprétation. |
| Étudiants et enseignants | Refaire un calcul sur un CSV et distinguer mesure publiée, calcul et hypothèse. | Les carnets dépendent du classeur fourni, pas de fichiers HCP intégralement reconstitués. |
| Lecteur territorial, public secondaire envisagé | Identifier le service et le milieu qui méritent un diagnostic plus fin. | Pas de budget, d’allocation communale ni de nombre de logements à construire déduit de ces chiffres. |

L’usage principal supposé est une soutenance courte suivie de questions. Ni durée de passage, ni licence institutionnelle, ni obligation de mise en ligne ne sont confirmées.

## Quatre objectifs, quatre réponses vérifiables

1. **Où la croissance ralentit-elle ?** Les gains provinciaux passent de 39 019 à 18 108 habitants sur deux décennies de même durée. En 2014–2024, +29 455 urbains et −11 347 ruraux donnent bien +18 108. Cela ne mesure pas directement les migrations.
2. **La composition par âge change-t-elle ?** Les 60 ans et plus passent de 9,9 à 14,1 % entre 2014 et 2024. Les moins de 15 ans passent de 30,3 à 28,3 %, les 15–59 ans de 59,8 à 57,6 %. Ces changements de parts ne renseignent pas sur les cohabitations.
3. **Pourquoi compter aussi les ménages ?** La croissance des ménages accélère (+19 939, puis +28 941) alors que celle des habitants ralentit. À la campagne, +14 251 ménages en dix ans malgré la baisse démographique ; en ville, +14 690. Le nombre de foyers à considérer n’évolue pas comme le seul nombre de personnes.
4. **L’amélioration est-elle homogène ?** En 2024, l’électricité atteint 99,2 % des ménages urbains et 97,1 % des ruraux, contre 96,2 % et 25,7 % pour l’eau courante. Le réseau public atteint 94,3 % et 2,3 % ; 46,4 % des ménages ruraux utilisent une fosse septique. Ne pas assimiler raccordement, sécurité sanitaire et qualité du service.

## Indicateurs à retenir

| Indicateur | 2004 | 2014 | 2024 | Statut et calcul |
|---|---:|---:|---:|---|
| Population légale P | 595 165 | 634 184 | 652 292 | Effectif provincial repris du classeur |
| Ménages M | 99 344 | 119 283 | 148 224 | Effectif provincial repris du classeur |
| Personnes par ménage | 6,0 | 5,3 | 4,4 | Moyenne publiée, pas le quotient recalculé |
| Population urbaine | 30,95 % | 34,32 % | 37,88 % | 100 × P urbain / P province |
| 60 ans et plus pour 100 moins de 15 ans | n.c. | 32,7 | 49,8 | 100 × part des seniors / part des jeunes ; parts arrondies |
| Écart électricité | 58,9 | 3,3 | 2,1 | Taux urbain − rural, points |
| Écart eau courante | 79,8 | 85,8 | 70,5 | Même définition : hausse puis recul |
| Écart réseau public | 82,7 | 87,7 | 92,0 | Même définition : divergence malgré des hausses dans les deux milieux |

Sources : `outputs/synthese/tables/{synthese_province,synthese_variations,synthese_ages,synthese_ecarts_points}.csv`, `outputs/structure_population/tables/structure_indice_vieillissement.csv`, tables des carnets 05–06. « n.c. » : non comparable sur la base publiée retenue.

**Calculs à montrer au jury.** Variation relative = 100 × (fin / début − 1), soit +9,6 % pour P et +49,2 % pour M. Indices 2024 = 109,6 et 149,2, base 100 en 2004. Un indice de 149,2 n’est pas une hausse de 149,2 %. Le TCAM = 100 × [(fin / début)^(1/n) − 1] sur n années ; il résume une période, il ne mesure aucune année intermédiaire. Écart de parts : 14,1 − 9,9 = 4,2 **points**.

## Le test qui donne du sens à l’écart

Le carnet 07 fixe le nombre de ménages par habitant au niveau de 2004. Avec P de 2024, cela donne 652 292 × 99 344 / 595 165 ≈ **108 880 ménages**. Sur la hausse de 48 880, environ 9 536 correspondent au changement de population à ratio initial constant et 39 344 au solde. Ce n’est ni une prévision ni un déficit de logements.

Vérification supplémentaire : fixer cette fois le ratio final pour calculer la composante démographique donne (652 292 − 595 165) × 148 224 / 652 292 ≈ **12 981**, et non 9 536. Le solde devient environ 35 899. La convention change la répartition, pas la hausse totale. Utiliser les effectifs exacts, jamais les moyennes publiées arrondies pour cette identité.

## Verdict analytique

L’étude répond bien à **combien, quand et dans quel milieu**. Elle ne permet pas de choisir entre décohabitation, migrations, changements de périmètre ou évolution des structures familiales. Pour étudier ces mécanismes, obtenir d’abord les définitions HCP comparables, puis des croisements âge × composition du ménage × équipement et des séries locales harmonisées. Pour mesurer une pénurie, il faudrait en plus l’occupation, la qualité et la localisation du parc sur le même champ. Ne pas lancer de prévision, de clustering communal ou de tests de significativité sur ces seuls trois recensements.
