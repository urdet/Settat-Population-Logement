# Rapport de validation · 14 décembre 2026

## Digital Twin

- Export du classeur, du fond communal et de la fiche rejoué deux fois avec le même TopoJSON : cinq fichiers livrés aux empreintes identiques. Les 46 correspondances par nom incluent trois communes non mises en couleur. Les variations de la synthèse sont vérifiées à l’export. Les huit réserves sont conservées.
- Compilation stricte et lint réussis ; avertissements non bloquants de Rollup sur Lucide, Zod et la taille du moteur 3D. Environ 114 ko de JavaScript initial gzip et 256 ko supplémentaires à la première utilisation 3D. Photo locale de 1,07 Mo. Aucune dépendance réseau pour afficher la carte compilée.
- Huit essais Playwright sur Chrome : absence de WebGL et restrictions historiques ; axes, dock et méthode ; URL, CSV et données absentes ; présentation et retour ; largeurs de 320 à 1 920 px et mouvement réduit ; données défectueuses ; fiche depuis le disque sans serveur ; extrusion, rotation et retour 2D avec rendu logiciel et réseau externe bloqué.
- Inspection de captures ordinateur et téléphone : carte 2D, volumes, âges, explorateur et récit. Ajustements sur l’étiquetage, le positionnement des commandes et la présentation sur téléphone. L’image de référence annoncée ne figurait pas dans le dossier de pièces jointes ; comparaison fondée sur la description écrite uniquement.
- Non mesurés : fréquence d’images sur le Core i5 visé, performance sur téléphone physique, Safari et Firefox, audit exhaustif d’accessibilité et durée réelle de la soutenance. Aucun déploiement distant.

## Archive du 13 décembre 2026

- Export Python réussi : 9 combinaisons année/milieu, 6 parts d’âge, 32 paires âge-sexe, 147 lignes locales et 3 URL HCP. Les 8 alertes du manifeste restent visibles et ne sont pas des imputations.
- Repères vérifiés : 595 165 et 652 292 habitants, 99 344 et 148 224 ménages ; indices calculés sur 2004. Écart électricité 2024 : 99,2 − 97,1 = 2,1 points. Contrôles du classeur contre les sorties de synthèse.
- `npm run lint` : aucune erreur ni alerte. `npm run build` : TypeScript strict et Vite réussis. Rollup ignore des directives React et annotations de dépendances Lucide et Zod, sans bloquer le paquet.
- `npm test` : 4 scénarios sur 4 réussis sous Chrome avec WebGL désactivé. Années, navigation, pause, pyramide, taille, services, filtres locaux, persistance, recherche vide, ménages indisponibles, téléchargement et contenu CSV, rejet de JSON invalide.
- Tests de largeur sans débordement global à 320, 390, 768, 1024, 1280 et 1920 px, menu mobile et mouvement réduit. Captures inspectées sur ordinateur et mobile, ainsi que pour l’explorateur. Le premier passage a révélé une requête de favicon et un ciblage de filtre défaillant, corrigés avant le dernier passage.

Pas de score Lighthouse, de certification d’accessibilité, de test sur appareil physique ni de validation Safari/Firefox. Aucune publication distante effectuée. La vérification des PDF signalée comme partielle dans le classeur reste à faire.
