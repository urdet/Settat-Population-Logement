# 08 · Note de décision — Settat, 20 ans de transformations

**Recommandation : consolider, sous conditions, le parcours hybride existant. Ne pas financer une deuxième application.** Le résultat à défendre est statistique : le nombre de ménages progresse beaucoup plus vite que celui des habitants. L’interface doit permettre au jury de vérifier ce constat et ses limites en quelques gestes.

## La preuve à présenter en premier

De 2004 à 2024, la province passe de 595 165 à 652 292 habitants (+9,6 %) et de 99 344 à 148 224 ménages (+49,2 %). La taille moyenne publiée diminue de 6,0 à 4,4 personnes. Le cas le plus parlant se trouve en milieu rural : **entre 2014 et 2024, 11 347 habitants de moins et 14 251 ménages de plus**. En 2024, 97,1 % des ménages ruraux disposent de l’électricité, mais 25,7 % seulement de l’eau courante.

Ces données justifient de suivre la desserte par ménage et par milieu en complément de la démographie. Elles ne permettent pas de calculer un déficit de logements, d’imputer le changement au vieillissement ou de désigner les communes à financer.

## Forces et faiblesses déterminantes

**Forces.** Le carnet 07 rapproche les sorties, corrige le choix du total de 2004 et fournit un scénario à ratio constant. Les résultats intermédiaires sont disponibles en CSV. Le classeur documente les absences et les limites. La restitution locale offre déjà filtres, export et essais navigateur.

**Faiblesses.** Le carnet 03 repose sur un fichier absent ; les documents méthodologiques initiaux sont vides ; les PDF n’ont pas tous été recoupés. Les limites territoriales restent incertaines et les ménages locaux manquent avant 2024. Les fichiers du client et de l’export ne sont pas suivis dans l’état Git examiné. Une démonstration locale réussie ne garantit donc pas une remise reproductible.

## Décision par scénario

| Situation | Décision | Motif |
|---|---|---|
| Existant récupérable, maintien TypeScript assuré et délai suffisant | Python → JSON validé → React statique, **9,30/10** | Conserve les analyses, permet les questions du jury et ne requiert pas de serveur de calcul. |
| Remise imminente ou code non récupérable | Rapport Jupyter/Plotly HTML autonome, **8,75/10** | Continuité entre calcul et restitution, lecture locale ; moins de filtres coordonnés. |
| Interaction obligatoire, équipe exclusivement Python | Streamlit local, **8,20/10** | Réemploi des tables et contrôles, au prix d’un processus Python à maintenir. |
| Obligation institutionnelle d’utiliser un outil BI | Réexaminer Power BI ou Tableau avec la licence réelle et les droits de partage. | Aucun élément du dépôt ne prouve cette obligation. |

La [matrice et ses sources](03_TECHNOLOGY_COMPARISON.md) distinguent potentiel graphique, coût d’adaptation et conditions de publication. Le faible volume ne justifie pas une API, une base de données ou un moteur géographique.

## Expérience et effort

Huit minutes proposées : contraste des rythmes → périmètres → ralentissement démographique → structure d’âge → paradoxe rural → écarts de services → démonstration de l’explorateur → limites. Garder les graphiques comparables à l’écran, les pyramides en annexe et la démonstration indépendante du réseau. La sophistication vient de la facilité à vérifier les résultats, pas de la 3D.

Prévoir **25–40 heures de consolidation**, soit **30–48 heures avec réserve**, hors attentes externes. Le rapport court de secours, s’il remplace l’application et réutilise des chiffres contrôlés, est estimé à 6–10 heures. Il ne s’agit pas du même périmètre fonctionnel.

## Cinq prochaines actions, par ordre de priorité

1. **Sécuriser la remise.** Après accord, vérifier la récupération de web/, scripts/, des deux JSON et du verrou npm depuis une copie propre. Décider immédiatement entre consolidation et rapport.
2. **Établir le registre de preuves.** Pour les chiffres de tête, consigner publication, page, année, population couverte et statut de vérification ; confirmer les conditions de diffusion.
3. **Arrêter le contrat analytique.** Valider 595 165 comme total de référence, distinguer unités locales et milieux, tester les absences, les écarts de services et les dénominateurs des âges.
4. **Valider le récit sur papier.** Faire expliquer à un pair les deux indices, le paradoxe rural et l’écart d’eau à partir des vues proposées, sans aide orale.
5. **Planifier la recette et le secours.** Réserver le poste et le projecteur, fixer le temps de parole, documenter les tests et prévoir la répétition hors connexion.

## Documents de travail

[Audit](01_PROJECT_AUDIT.md) · [Problématique et KPI](02_PROBLEM_ANALYSIS.md) · [Comparaison](03_TECHNOLOGY_COMPARISON.md) · [Conducteur](04_DATA_STORYTELLING_STRATEGY.md) · [Plan visuel](05_UI_UX_BLUEPRINT.md) · [Architecture](06_TECHNICAL_ARCHITECTURE.md) · [Feuille de route](07_IMPLEMENTATION_ROADMAP.md)

**Décision attendue :** confirmer le délai réel, le format de remise, la disponibilité du code et le périmètre de diffusion. Cette étude ne vaut ni autorisation de développement ni autorisation de publication.
