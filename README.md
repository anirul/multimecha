# MultiMecha

[Jouer dans le navigateur](https://anirul.github.io/multimecha/) · [Télécharger le jeu](https://github.com/anirul/multimecha/releases/latest/download/MultiMecha.zip)

Pilotez un mech dans votre quartier ou à Zürich. Pour jouer depuis le ZIP, décompressez l’archive puis ouvrez **index.html** dans un navigateur compatible WebGL 2. La carte nécessite une connexion Internet.

## Mission d’entraînement

1. Autorisez la localisation pour jouer près de vous ou refusez pour explorer Zürich.
2. Cliquez ou touchez le sol pour vous déplacer. Faites glisser la carte pour explorer le secteur.
3. Approchez à 80 m ou moins de chaque drone orange et touchez-le pour tirer.
4. Après les trois drones, **Rejouer** lance une nouvelle mission autour du mech.

La partie est solo. Le navigateur demande les tuiles du secteur affiché à [OpenFreeMap](https://openfreemap.org/). Le jeu utilise [MapLibre GL JS](https://maplibre.org/), [OpenMapTiles](https://openmaptiles.org/) et les données [© OpenStreetMap](https://www.openstreetmap.org/copyright).

## Développement

Avec Node.js 24 et pnpm 11, exécutez `pnpm install --frozen-lockfile` puis `pnpm dev`. La commande `pnpm build` génère dans `dist/` le fichier HTML autonome et la licence de MapLibre à distribuer ensemble.
