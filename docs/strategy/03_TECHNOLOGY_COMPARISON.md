# 03 · Choix de technologie sous contrainte étudiante

## Cadre de décision

Le traitement statistique est déjà en Python. La restitution porte sur trois dates, neuf observations province/milieux, 147 observations locales et quelques distributions. Les questions portent sur des comparaisons, pas sur le recalcul en direct d’un modèle. Aucune authentification, écriture concurrente ou actualisation quotidienne n’est demandée.

**Hypothèses de notation :** une personne, pas d’achat, poste de présentation compatible, priorité aux résultats vérifiables. Le code local est disponible pour évaluation, pas encore garanti dans un clone. Les notes sont un jugement de projet, pas des performances mesurées. 10 = très adapté sans friction importante ; 7 = adapté avec compromis ; 5 = obstacle matériel ; 1 = inadapté. Pour le temps, le coût et la maintenance, une note élevée signifie moins de charge.

### Huit scénarios distincts

Power BI et Tableau modélisent des extraits dans leurs outils. Streamlit et Dash exécutent Python côté serveur. Le rapport Python est un document HTML autonome issu de Jupyter avec figures Plotly, sans serveur de calcul. « React seul » signifie reconstruire les calculs dans le navigateur à partir des tables, sans export analytique contrôlé. « Sur mesure » inclut une API et un stockage dédié. « Hybride » conserve Python comme référence, exploite l’export validé et réutilise la restitution React locale. Les deux dernières architectures ne sont donc pas des synonymes de React.

## Matrice pondérée

| Solution | Analyse 20 % | Récit 20 % | UX 15 % | Interaction 10 % | Python 10 % | Délai 10 % | Coût 5 % | Diffusion 5 % | Entretien 5 % | /10 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Power BI | 9 | 7 | 8 | 9 | 5 | 6 | 6 | 5 | 8 | 7,35 |
| Tableau | 8 | 9 | 9 | 9 | 5 | 6 | 6 | 6 | 8 | 7,75 |
| Streamlit | 9 | 7 | 7 | 9 | 10 | 9 | 9 | 7 | 7 | 8,20 |
| Plotly Dash | 9 | 8 | 8 | 10 | 9 | 5 | 9 | 6 | 7 | 8,10 |
| Rapport Python HTML | 9 | 9 | 8 | 6 | 10 | 9 | 10 | 10 | 9 | 8,75 |
| React seul | 6 | 10 | 10 | 10 | 5 | 5 | 9 | 9 | 7 | 7,95 |
| Application sur mesure | 7 | 9 | 9 | 10 | 7 | 2 | 7 | 4 | 4 | 7,20 |
| Hybride Python → JSON → React | 9 | 10 | 10 | 10 | 9 | 8 | 9 | 9 | 8 | **9,30** |

Somme des poids = 100 %. Total = somme des produits note × poids en pourcentage / 100. Exemple hybride : (180 + 200 + 150 + 100 + 90 + 80 + 45 + 45 + 40) / 100 = 9,30. La capacité visuelle mesure le contrôle possible de la mise en page, non l’accessibilité déjà prouvée de chaque écran.

## Justification des notes, dans l’ordre des critères

| Solution | Analyse et récit | UX et interaction | Python et délai | Coût, diffusion et maintenance |
|---|---|---|---|---|
| Power BI | Mesures et agrégations solides ; la séquence narrative dépend de pages et signets. | Visuels cohérents et filtres croisés ; mise en scène éditoriale plus contrainte. | CSV faciles à importer, mais modèle et règles de dénominateur à reconstruire puis rapprocher des carnets. | Démo personnelle possible ; partage contrôlé dépendant des licences et capacités. Modèle centralisé, outil supplémentaire à maintenir. |
| Tableau | Calculs et comparaisons convaincants ; bonne séquence de vues. | Excellents graphiques liés ; canevas moins libre qu’une page dédiée. | Import des tables, pas de reprise directe des cellules exécutées ; classeur à produire et tester. | Usage local possible ; voie gratuite publique problématique avant validation des droits. Maintenance visuelle relativement simple. |
| Streamlit | Accès direct aux statistiques ; lecture linéaire facile mais transitions et ancrages moins fins. | Widgets rapides pour 49 unités ; mise en page très spécifique plus coûteuse. | Réemploi direct de pandas ; peu de code pour filtres et tables. | Outil libre, offre hébergée gratuite ; processus Python et redémarrage éventuel. Dépendances à surveiller. |
| Dash | Calcul scientifique Python et récit composable. | Excellents filtres coordonnés ; callbacks et CSS à concevoir. | Reprise des calculs, mais refonte des états, du routage et des tests au lieu de réutiliser le client. | Code libre ; hébergement dynamique pour les callbacks Python, maintenance de serveur et d’état. |
| Rapport HTML | Calculs conservés, forte continuité entre preuve et explication. | Graphiques interactifs locaux ; filtres globaux, recherche et URL synchronisée non fournis par un simple export. | Carnets et CSV directement exploitables. Sélection et édition des sorties restent nécessaires. | Aucun compte pour lire un fichier autonome. Intégrer les scripts une seule fois pour limiter le poids ; régénération simple. |
| React seul | Calculs statistiques à redévelopper ; contrôle total de l’ordre de lecture. | Liberté des composants, graphiques et URL. | Transposition de pandas en TypeScript, risque de divergence sur les périmètres ; effort de tests élevé. | Bibliothèques libres, hébergement statique ; dette de double logique et de compatibilité navigateur. |
| Sur mesure | Une API ne crée pas d’information nouvelle ; parcours et interactions libres. | Contrôle fin des vues et requêtes ; intégration complète à produire. | Python possible derrière l’API ; synchronisation schéma, sécurité, déploiement et tests disproportionnés. | Infrastructure potentiellement payante, plusieurs services à exploiter pour un petit jeu figé. |
| Hybride | Calculs contrôlés en amont ; explications et preuves côte à côte. | Liberté de mise en page et explorateur déjà présent. | Six CSV de contrôle et export existants ; reste à sécuriser la reproductibilité et les contrats. | Client statique sans Python en production ; deux environnements à figer et un serveur HTTP local pour les JSON. |

## Vérifications auprès des éditeurs

Consultation le 14 décembre 2026. Aucun abonnement de l’établissement ni droit de publication des données n’est présumé. Les offres hébergées et les licences du code sont deux questions différentes.

- **Power BI.** La [licence gratuite du service](https://learn.microsoft.com/en-us/power-bi/fundamentals/service-features-license-type) ne donne pas le partage collaboratif ordinaire d’un auteur Pro. Les droits des lecteurs varient avec la capacité. [Publish to web](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-publish-to-web) rend le rapport accessible sans authentification, avec risque d’exposition des données sous-jacentes. À proscrire comme solution de partage privé.
- **Tableau.** [Tableau Public](https://help.tableau.com/current/pro/desktop/en-us/publish_workbooks_tableaupublic.htm) est gratuit mais une publication sur le profil n’est pas privée. L’enregistrement local constitue une voie de démonstration distincte. Ne pas supposer Tableau Cloud institutionnel disponible.
- **Streamlit.** [Apache 2.0](https://raw.githubusercontent.com/streamlit/streamlit/develop/LICENSE), [Community Cloud](https://docs.streamlit.io/deploy/streamlit-community-cloud) gratuit relié à GitHub. La [mise en veille après 12 heures sans trafic](https://docs.streamlit.io/deploy/streamlit-community-cloud/manage-your-app) justifie une répétition locale et exclut de dépendre d’un premier démarrage devant le jury.
- **Dash.** [Licence MIT](https://raw.githubusercontent.com/plotly/dash/dev/LICENSE). [Publication](https://dash.plotly.com/deployment) possible avec une offre gratuite de départ ; vérifier les quotas du compte. Les callbacks Python ordinaires ne fonctionnent pas sur un simple hébergeur de fichiers.
- **Rapport.** [Plotly.py, MIT](https://raw.githubusercontent.com/plotly/plotly.py/main/LICENSE.txt) propose [l’export HTML autonome](https://plotly.com/python/interactive-html-export/). Intégrer la bibliothèque alourdit le fichier ; un lien CDN compromet la démonstration hors connexion.
- **Client statique.** [React](https://raw.githubusercontent.com/facebook/react/main/LICENSE) et [Vite](https://raw.githubusercontent.com/vitejs/vite/main/LICENSE) sont sous MIT. [Vite 7](https://vite.dev/blog/announcing-vite7) requiert Node 20.19+ ou 22.12+ selon la branche ; retenir le Node 24 déjà utilisé localement. [Déploiement Vite](https://vite.dev/guide/static-deploy.html) : servir dist, ne pas utiliser preview comme serveur public. Les polices et autres dépendances ont leurs propres notices.

## Robustesse et arbitrage

**Choix général et soutenance : hybride sous condition.** L’avance de 0,55 point sur le rapport n’est pas une marge statistique. Si le client doit être recréé, ramener le délai de 8 à 3 et l’intégration de 9 à 8 : le score tombe à **8,70**, sous le rapport. En cas de délai très court pour produire un livrable autonome, choisir **le rapport HTML** ; si le build existant est déjà validé, le présenter tel quel plutôt que reconstruire en urgence. **Repli interactif : Streamlit local** si le jury impose des filtres coordonnés et que personne ne maintient TypeScript. Aucune de ces options ne résout une définition HCP ambiguë.
