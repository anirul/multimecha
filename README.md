# MultiMecha

[Play in your browser](https://anirul.github.io/multimecha/) · [Download the game](https://github.com/anirul/multimecha/releases/latest/download/MultiMecha.zip) · [Français](#français)

Pilot a mech in your neighborhood or explore Zurich. Switch between **English** and **Français** at the top left. Open **Help** for the controls during a mission.

To play the downloaded version, extract the ZIP and open **index.html** in a WebGL 2 browser. The map requires an internet connection.

## Training mission

1. Allow location access to play near you or decline to start in Zurich.
2. Click or tap the ground to move. Drag the map to explore the area.
3. Get within 80 m of each orange drone and click or tap it to fire.
4. After clearing all three drones, select **Play again** to start a new mission around your mech.

This is a single-player demo. Your browser requests tiles for the visible area from [OpenFreeMap](https://openfreemap.org/). The game uses [MapLibre GL JS](https://maplibre.org/), [OpenMapTiles](https://openmaptiles.org/) and [© OpenStreetMap data](https://www.openstreetmap.org/copyright).

## Development

With Node.js 24 and pnpm 11, run `pnpm install --frozen-lockfile` followed by `pnpm dev`. Run `pnpm build` to create a standalone HTML file and the MapLibre license in `dist/`. Distribute both files together.

## Français

[Jouer dans le navigateur](https://anirul.github.io/multimecha/) · [Télécharger le jeu](https://github.com/anirul/multimecha/releases/latest/download/MultiMecha.zip)

Pilotez un mech dans votre quartier ou à Zürich. Choisissez **Français** en haut à gauche, puis **Aide** pour consulter les commandes pendant la partie. Pour jouer depuis le ZIP, décompressez l’archive puis ouvrez **index.html** dans un navigateur compatible WebGL 2. La carte nécessite une connexion Internet.

### Mission d’entraînement

1. Autorisez la localisation pour jouer près de vous ou refusez pour explorer Zürich.
2. Cliquez ou touchez le sol pour vous déplacer. Faites glisser la carte pour explorer le secteur.
3. Approchez à 80 m ou moins de chaque drone orange et touchez-le pour tirer.
4. Après les trois drones, **Rejouer** lance une nouvelle mission autour du mech.

La partie est solo. Le navigateur demande les tuiles du secteur affiché à [OpenFreeMap](https://openfreemap.org/). Le jeu utilise [MapLibre GL JS](https://maplibre.org/), [OpenMapTiles](https://openmaptiles.org/) et les données [© OpenStreetMap](https://www.openstreetmap.org/copyright).

### Développement

Avec Node.js 24 et pnpm 11, exécutez `pnpm install --frozen-lockfile` puis `pnpm dev`. La commande `pnpm build` génère dans `dist/` le fichier HTML autonome et la licence de MapLibre à distribuer ensemble.
