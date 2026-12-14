# SETTAT DIGITAL TWIN

Plateforme interactive d’intelligence démographique et territoriale — 2004–2024. Atlas historique, pas un service temps réel. [Sources géographiques, licences et limites](../docs/digital_twin.md). Environnement testé : Node.js 24, npm 11, Chrome sous Windows. Depuis `web/` :

```sh
npm ci
npm run dev
```

Ouvrir l’adresse indiquée par Vite. L’année, le mode, l’indicateur et la sélection figurent dans l’adresse. Exemple : `/?mode=1&annee=2024&unite=SET_005`. Glisser pour déplacer la carte, utiliser la molette ou les boutons de zoom. La sélection de territoire est accessible au clavier. Les volumes sont disponibles en 2024 pour les effectifs communaux uniquement. Les boutons « Mode récit » et « Plein écran » lancent la présentation et le mode projection. Échap quitte le récit. Pour ajuster la hauteur des graphiques, faire glisser la poignée ou utiliser les flèches haut/bas. Sur téléphone, faire glisser le dock horizontalement et ouvrir les indicateurs avec le bouton supérieur. Le CSV UTF-8 utilise un point-virgule, une virgule décimale et une cellule vide pour une donnée absente. Il reprend toutes les lignes filtrées, pas uniquement les cinq premières unités du graphique.

## Actualisation des données

Depuis la racine du dépôt, avec Python 3 et openpyxl :

```sh
python -m pip install openpyxl
python scripts/export_web_data.py
python scripts/export_geography.py
python scripts/export_defense.py
```

Les trois scripts ne réexécutent pas les carnets. Le deuxième charge le TopoJSON source en ligne ou accepte son chemin local en argument. Les résultats sont déjà inclus pour une utilisation sans connexion. Actualiser ensemble le classeur et les CSV listés dans `public/data/manifest.json`. Les séries provinciales et par milieu sont contrôlées contre les sorties de 05, 06 et 07. Les pyramides proviennent des CSV de 04 : chaque pourcentage est vérifié avec les effectifs et les âges déclarés. Les unités locales proviennent de Communes_Analyse_Sure, sans addition. Relire les alertes de QC_Recalcule et les interprétations avant toute nouvelle publication. L’export échoue si les contrôles divergent. Versionner les deux JSON ensemble.

## Architecture et limites

- `src/data.ts` valide les observations et le manifeste. `main.tsx` pilote les modes, la sélection, le temps de parole et les filtres. `Story.tsx` fournit le conducteur, les barres et les pyramides.
- `atlas.ts`, `Viewport.tsx` et `Volume.tsx` séparent les projections, la vue 2D et MapLibre GL JS. La vue 3D ne se charge qu’à la demande. Le composant historique Field n’est plus importé.
- `Analytics.tsx` assemble le panneau de résultats, la méthodologie et les comparaisons. `Explorer.tsx` isole les agrégats et les catégories locales.
- Le contrôle des sources HCP est partiel. Les limites disponibles ne démontrent pas de continuité territoriale. Les références du fond ne sont pas des identifiants validés dans le classeur. Pas de détail âge-sexe en 2024.
- Hors réseau : lancer la prévisualisation locale après compilation. Sans Node ni serveur, ouvrir directement `public/soutenance.html` par double-clic. Cette fiche autonome n’a pas de carte interactive.

## Tests et déploiement

```sh
npm run lint
npm run build
npm test
npm run preview
```

`build` lance TypeScript puis Vite. Les tests utilisent la dernière compilation et lancent automatiquement la prévisualisation sur le port 4182 avec Chrome installé. Sans Chrome, installer Chromium (`npx playwright install chromium`) puis définir `PW_CHANNEL=chromium` dans l’environnement.

Pour Netlify ou Vercel, choisir `web` comme racine, `npm ci` pour l’installation, `npm run build` pour la compilation et `dist` comme dossier publié. Sur tout hébergement statique, servir le contenu de `web/dist` à la racine du domaine via HTTP(S), y compris `data/`. Aucun secret, service externe ou réécriture de routes nécessaire.
