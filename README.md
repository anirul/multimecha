# MultiMecha

[Play in your browser](https://anirul.github.io/multimecha/) · [Download the game](https://github.com/anirul/multimecha/releases/latest/download/MultiMecha.zip) · [Français](#français) · [Deutsch](#deutsch)

Pilot a mech in your neighborhood or explore Zurich. Choose **English**, **Français** or **Deutsch** at the top left. Open **Help** for the controls during a mission.

To play the downloaded version, extract the ZIP and open **index.html** in a WebGL 2 browser. The map requires an internet connection.

## [Urban Warrior](https://anirul.github.io/multimecha/?mode=urban)

Hack the green mech and move inside the dashed circle. Select a diamond, then press **Fire**. Match your weapon color to the enemy’s current layer. Tap a wreck to collect its loot. Use **Inventory** to equip parts or repair your mech. The crowned boss calls two allies. Losing your mech starts another hacking run.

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

### [Urban Warrior](https://anirul.github.io/multimecha/?mode=urban)

Piratez le mech vert et déplacez-vous dans le cercle en pointillés. Sélectionnez un losange, puis **Tirer**. Choisissez la couleur de l’arme selon la protection adverse. Touchez une épave pour la récupérer. Ouvrez **Inventaire** pour équiper ou réparer le mech. Le boss couronné appelle deux alliés. Si votre mech est détruit, piratez-en un autre.

### Mission d’entraînement

1. Autorisez la localisation pour jouer près de vous ou refusez pour explorer Zürich.
2. Cliquez ou touchez le sol pour vous déplacer. Faites glisser la carte pour explorer le secteur.
3. Approchez à 80 m ou moins de chaque drone orange et touchez-le pour tirer.
4. Après les trois drones, **Rejouer** lance une nouvelle mission autour du mech.

La partie est solo. Le navigateur demande les tuiles du secteur affiché à [OpenFreeMap](https://openfreemap.org/). Le jeu utilise [MapLibre GL JS](https://maplibre.org/), [OpenMapTiles](https://openmaptiles.org/) et les données [© OpenStreetMap](https://www.openstreetmap.org/copyright).

### Développement

Avec Node.js 24 et pnpm 11, exécutez `pnpm install --frozen-lockfile` puis `pnpm dev`. La commande `pnpm build` génère dans `dist/` le fichier HTML autonome et la licence de MapLibre à distribuer ensemble.

## Deutsch

[Im Browser spielen](https://anirul.github.io/multimecha/) · [Spiel herunterladen](https://github.com/anirul/multimecha/releases/latest/download/MultiMecha.zip)

Steuere einen Mech durch dein Viertel oder erkunde Zürich. Wähle oben links **Deutsch** und öffne die **Hilfe**, um die Steuerung nachzulesen.

Entpacke für die Download-Version die ZIP-Datei und öffne **index.html** in einem Browser mit WebGL 2. Die Karte braucht eine Internetverbindung.

### [Urban Warrior](https://anirul.github.io/multimecha/?mode=urban)

Hacke den grünen Mech und bewege dich im gestrichelten Kreis. Wähle eine Raute und drücke **Feuern**. Passe die Waffenfarbe an die aktuelle Schutzschicht an. Tippe auf Wracks, um sie zu bergen. Im **Inventar** kannst du deinen Mech ausrüsten und reparieren. Der Boss mit der Krone ruft zwei Helfer. Verlierst du deinen Mech, hacke einen neuen.

### Trainingsmission

1. Gib deinen Standort frei, um in deiner Nähe zu spielen. Wenn du ablehnst, startest du in Zürich.
2. Klicke oder tippe auf den Boden, um deinen Mech zu bewegen. Ziehe die Karte, um die Umgebung zu erkunden.
3. Nähere dich jeder orangefarbenen Drohne auf 80 m oder weniger. Klicke oder tippe auf die Drohne, um zu feuern.
4. Mit **Nochmal spielen** startest du nach dem dritten Treffer eine neue Mission rund um deinen Mech.

In dieser Demo spielst du allein. Dein Browser lädt Kartenkacheln für den sichtbaren Bereich von [OpenFreeMap](https://openfreemap.org/). Das Spiel verwendet [MapLibre GL JS](https://maplibre.org/), [OpenMapTiles](https://openmaptiles.org/) und Daten von [© OpenStreetMap](https://www.openstreetmap.org/copyright).

### Entwicklung

Mit Node.js 24 und pnpm 11 führst du zuerst `pnpm install --frozen-lockfile` und dann `pnpm dev` aus. Mit `pnpm build` erstellst du im Ordner `dist/` die HTML-Datei und die MapLibre-Lizenz. Gib beide Dateien zusammen weiter.
