# SETTAT DIGITAL TWIN · Notice scientifique et technique

**Objet.** Plateforme interactive d’intelligence démographique et territoriale — 2004–2024. Les millésimes sont trois recensements, non des mesures en continu. La carte aide à situer les unités. Elle ne simule ni la ville ni les migrations. Le projet a été adapté dans le dossier local existant ; aucun service distant n’est requis pour consulter sa compilation.

## Quelles géométries ?

Le classeur ne contenait ni polygones ni codes HCP renseignés. L’extrait externe [Communes du Maroc, géométrie v1](https://github.com/zkousama/morocco-communes/tree/main/data/v1/geometry) déclare des relations OpenStreetMap de niveau 8 avec correspondance par ref:MA:HCP. Le [TopoJSON régional 06](https://raw.githubusercontent.com/zkousama/morocco-communes/main/data/v1/geometry/06.topojson) a été consulté le 14 décembre 2026, empreinte SHA-256 f3627bc9543d1669bb5abfa453fc7a50ae73473984d68af0bc5211ad5e72c31b. Ce n’est pas un fond cadastral ni une validation officielle des limites du recensement.

- La sélection sur le préfixe 06461 donne 46 polygones. Le script décode les arcs quantifiés et leurs orientations ; contrôle de continuité et de fermeture. Les arcs employés une seule fois tracent le contour collectif, sans tracer une frontière provinciale indépendante. Un raccord exact et unique des 46 noms à ceux du classeur est exigé. Le champ ref du fond ne remplace pas le code technique SET_ du classeur.
- Les communes de Guisser, Oulad Said et Ras El Ain Chaouia ont chacune un centre statistique distinct. Pour éviter toute attribution de la part rurale au polygone entier, ces **trois communes restent grises**, sans hauteur. Les 49 observations restent consultables. Pas de polygones inventés pour les centres. Les 43 autres associations sont indicatives, par nom, et non certifiées par le HCP.
- Les points de texte sont calculés sur des segments intérieurs aux anneaux externes des polygones pour le placement des étiquettes, pas des coordonnées de population, de mairie ou de bâtiment. Quelques repères voisins issus du même fichier donnent du contexte sans données statistiques.
- La géométrie est séparée des valeurs HCP. [Extrait dérivé téléchargeable](../web/public/data/communes.geojson) sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), © [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), via zkousama/morocco-communes. Conserver l’attribution et la disponibilité de la base géographique dérivée lors de la diffusion.

## Quel fond de carte ?

Le fichier sentinel.jpg est une [requête WMS régionale](https://tiles.maps.eox.at/wms/?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=s2cloudless_3857&STYLES=&FORMAT=image/jpeg&SRS=EPSG:3857&BBOX=-1020000,3710000,-640000,4010000&WIDTH=2400&HEIGHT=1895) de la couche s2cloudless_3857. EOxCloudless par [EOX IT Services GmbH](https://cloudless.eox.at), données Copernicus Sentinel modifiées de 2016, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Conditions EOX](https://cloudless.eox.at/documentation/faq). Image utilisée comme fond intégré et désaturée à l’affichage, non comme service de tuiles. SHA-256 b4ae30a6c2242852dc636783413179af987ba7e6b98b95ab714c2e76c7cba373. L’image de 2 400 × 1 895 pixels est fixe : **changer d’année ne change pas la prise de vue**. Le zoom ne crée pas de détail supplémentaire. Au-delà de son emprise, le fond reste uni.

Coordonnées GeoJSON en longitude, latitude WGS84. Affichage Web Mercator, EPSG:3857. L’image s’étend de (−1 020 000, 3 710 000) à (−640 000, 4 010 000) mètres projetés. Échelle 2D approchée à la latitude centrale de 32,77°. Ne pas utiliser cette vue pour une mesure cadastrale.

Le [modèle Copernicus GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) est une surface physique, distincte d’une hauteur statistique. Les [extraits OSM Maroc](https://download.geofabrik.de/africa/morocco.html) peuvent fournir du bâti, mais aucune jointure validée n’attribue des ménages à des bâtiments. Ces couches sont exclues : risque de confondre relief et effectif et d’inventer une précision résidentielle.

## Règles de lecture

| Sélection | Carte | Preuve chiffrée |
|---|---|---|
| Population, 2024 | Seuils 0 / 6 000 / 9 000 / 12 000 / 18 000 habitants | Effectifs communaux non normalisés par surface ; hauteur = effectif × 0,18 |
| Ménages, 2024 | Seuils 0 / 1 300 / 2 000 / 2 700 / 4 000 ménages | Hauteur = effectif × 0,68 ; ne pas comparer les hauteurs entre deux unités de mesure |
| 2004 ou 2014 | Traits actuels de repérage, sans valeur colorée ou extrudée | Effectifs datés du tableau ; aucun taux d’évolution locale à périmètre supposé constant |
| Âges ou logement | Repérage sans projection communale | Parts provinciales ou par milieu ; pyramides 2004 et 2014 sur les âges déclarés |

Les bornes sont des seuils graphiques fixes, borne basse incluse, pas des catégories du HCP. Les facteurs verticaux sont des choix de lisibilité, pas des altitudes observées. Une commune plus étendue n’est pas nécessairement plus peuplée. Privilégier les tableaux et la 2D pour comparer précisément les chiffres.

## Moteur et performance

[MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt) sous BSD-3-Clause fournit une caméra inclinable et une [extrusion native](https://maplibre.org/maplibre-style-spec/layers/#fill-extrusion). Pour 46 formes, pas de bénéfice à superposer [Deck.gl](https://deck.gl/docs/api-reference/maplibre/overview) ou à gérer deux piles de rendu GPU. [CesiumJS](https://github.com/CesiumGS/cesium) sous Apache 2.0 serait pertinent pour un globe, un modèle de terrain ou des bâtiments 3D ; ces besoins ne sont pas établis. Le choix n’implique pas que Cesium impose un abonnement. Aucun jeton ni accès à un service commercial n’est requis ici.

La vue initiale est un SVG projeté, navigable même sans WebGL. La vue 3D est importée au premier clic ; ratio de pixels plafonné à 1,35. Le moteur est libéré à la sortie. WebGL 2 indisponible ou contexte perdu : retour à la carte plane. La photographie, les limites et les fontes sont locales. Les liens de documentation seuls demandent une connexion. Les sorties scientifiques restent issues du pipeline Python.

## Reproduction et soutenance

Depuis la racine, Python avec openpyxl : `python scripts/export_web_data.py`, puis `python scripts/export_geography.py` et `python scripts/export_defense.py`. Le second accepte aussi en argument le chemin du TopoJSON régional d’origine. Il refuse une empreinte différente : examiner les changements de limites avant de modifier le contrôle. Le JPEG est déjà fourni ; pour une nouvelle acquisition, utiliser la requête liée ci-dessus et vérifier son emprise et ses droits. Une carte absente n’empêche pas la consultation des séries.

Le carnet 03 reste intact et son XLSM externe absent. L’export relit la population légale du classeur puis contrôle notamment les variations absolues et relatives du carnet 07. Il ne rejoue pas le 03 ni ne tente de reproduire ses sommes locales comme population légale. Les huit alertes du manifeste restent pertinentes. Aucun recoupement complet des PDF HCP ou audit des droits de redistribution des statistiques n’est déduit de cette mise à jour.

Le mode récit dure nominalement 480 secondes (60 + 65 + 65 + 85 + 75 + 65 + 65). Les étapes sont pilotables au clic, avec pause, retour, reprise et sortie. La minuterie du navigateur n’est pas un chronomètre garanti en arrière-plan. Tester la projection en local avant la séance. La [fiche de secours](../web/public/soutenance.html), imprimable et sans script ni requête, reprend les sept messages si le serveur local devient inaccessible.
