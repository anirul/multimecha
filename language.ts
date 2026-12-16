const english = {
  language: 'Language',
  zurich: 'Zurich sector',
  gps: 'GPS sector',
  locate: 'Use my location',
  help: 'Help',
  focus: 'Center on mech',
  replay: 'Play again',
  guideTitle: 'How to play',
  objective: 'Destroy all three orange drones with your green mech.',
  locationHelp: 'Allow location access to play near you or decline to play in Zurich. The map needs an internet connection.',
  moveHelp: 'Click or tap the ground to move. Pick another spot to change course.',
  cameraHelp: 'Drag to pan and use + or − to zoom. Select “Center on mech” to find your unit.',
  shootHelp: 'Click or tap a drone within 80 m to fire. If it’s too far away, move closer and try again.',
  replayHelp: 'After the last hit, select “Play again” to deploy three new drones around your mech.',
  close: 'Close',
  training: 'TRAINING',
  shoot: 'Click or tap a drone within 80 m to fire.',
  tooFar: (meters: number) => `Drone ${meters} m away. Move within 80 m.`,
  hit: 'Hit! Move to the next drone.',
  complete: 'Sector clear. Mission complete!',
  move: 'Click or tap the map to move your mech.',
  moving: 'Moving…',
  arrived: 'Destination reached. Awaiting orders.',
  noGps: 'Location unavailable. Click or tap the map to play here.',
  mapError: 'Map loading interrupted. Check your connection.',
  initError: 'Unable to load the map. Check WebGL support in your browser.',
  map: 'Mech movement map',
  drone: 'Fire at drone',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  attribution: 'Toggle map credits'
}

const french: typeof english = {
  language: 'Langue',
  zurich: 'Secteur Zürich',
  gps: 'Secteur GPS',
  locate: 'Utiliser ma position',
  help: 'Aide',
  focus: 'Centrer sur le mech',
  replay: 'Rejouer',
  guideTitle: 'Comment jouer',
  objective: 'Détruisez les trois drones orange avec votre mech vert.',
  locationHelp: 'Autorisez la localisation pour jouer près de vous ou refusez pour jouer à Zürich. La carte nécessite une connexion Internet.',
  moveHelp: 'Cliquez ou touchez le sol pour vous déplacer. Choisissez un autre point pour changer de cap.',
  cameraHelp: 'Faites glisser la carte et utilisez + ou − pour zoomer. Sélectionnez « Centrer sur le mech » pour retrouver votre unité.',
  shootHelp: 'Cliquez ou touchez un drone à 80 m ou moins pour tirer. S’il est trop loin, rapprochez-vous et réessayez.',
  replayHelp: 'Après le dernier impact, sélectionnez « Rejouer » pour déployer trois nouveaux drones autour du mech.',
  close: 'Fermer',
  training: 'ENTRAÎNEMENT',
  shoot: 'Touchez un drone à 80 m ou moins pour tirer.',
  tooFar: meters => `Drone à ${meters} m. Approchez à 80 m ou moins.`,
  hit: 'Touché ! Rejoignez le prochain drone.',
  complete: 'Secteur sécurisé. Mission accomplie !',
  move: 'Cliquez ou touchez la carte pour déplacer le mech.',
  moving: 'Déplacement en cours…',
  arrived: 'Position atteinte. En attente d’un ordre.',
  noGps: 'Position indisponible. Touchez la carte pour jouer ici.',
  mapError: 'Chargement de la carte interrompu. Vérifiez la connexion.',
  initError: 'Impossible de charger la carte. Vérifiez la prise en charge de WebGL dans votre navigateur.',
  map: 'Carte de déplacement du mech',
  drone: 'Tirer sur le drone',
  zoomIn: 'Zoom avant',
  zoomOut: 'Zoom arrière',
  attribution: 'Afficher ou masquer les crédits de la carte'
}

const german: typeof english = {
  language: 'Sprache',
  zurich: 'Sektor Zürich',
  gps: 'GPS-Sektor',
  locate: 'Standort verwenden',
  help: 'Hilfe',
  focus: 'Mech zentrieren',
  replay: 'Nochmal spielen',
  guideTitle: 'So spielst du',
  objective: 'Zerstöre mit deinem grünen Mech alle drei orangefarbenen Drohnen.',
  locationHelp: 'Gib deinen Standort frei, um in deiner Nähe zu spielen. Wenn du ablehnst, startest du in Zürich. Die Karte braucht eine Internetverbindung.',
  moveHelp: 'Klicke oder tippe auf den Boden, um deinen Mech zu bewegen. Wähle ein neues Ziel, um die Richtung zu ändern.',
  cameraHelp: 'Ziehe die Karte, um sie zu verschieben. Mit + und − kannst du zoomen. Mit „Mech zentrieren“ findest du deinen Mech wieder.',
  shootHelp: 'Klicke oder tippe auf eine Drohne in höchstens 80 m Entfernung, um zu feuern. Ist sie zu weit weg, geh näher heran und versuche es erneut.',
  replayHelp: 'Wähle nach dem letzten Treffer „Nochmal spielen“. Dann erscheinen drei neue Drohnen rund um deinen Mech.',
  close: 'Schliessen',
  training: 'TRAINING',
  shoot: 'Tippe zum Feuern auf eine Drohne in bis zu 80 m Entfernung.',
  tooFar: meters => `Drohne ${meters} m entfernt. Geh auf 80 m heran.`,
  hit: 'Treffer! Weiter zur nächsten Drohne.',
  complete: 'Sektor gesichert. Mission erfüllt!',
  move: 'Klicke oder tippe auf die Karte, um deinen Mech zu bewegen.',
  moving: 'Mech unterwegs…',
  arrived: 'Ziel erreicht. Warte auf Befehle.',
  noGps: 'Standort nicht verfügbar. Tippe auf die Karte, um hier zu spielen.',
  mapError: 'Karte konnte nicht geladen werden. Prüfe deine Internetverbindung.',
  initError: 'Karte konnte nicht gestartet werden. Prüfe, ob dein Browser WebGL unterstützt.',
  map: 'Einsatzkarte',
  drone: 'Feuern auf Drohne',
  zoomIn: 'Vergrössern',
  zoomOut: 'Verkleinern',
  attribution: 'Kartennachweise ein- oder ausblenden'
}

const translations = new Map([['en', english], ['fr', french], ['de', german]])
const language = document.querySelector<HTMLSelectElement>('#language')!
const storageKey = 'multimecha.language'
try {
  const saved = localStorage.getItem(storageKey)
  if (saved && translations.has(saved)) language.value = saved
} catch {
  // Browsers can restrict storage when opening the standalone file.
}

function messages() {
  return translations.get(language.value) ?? english
}

type Status = 'move' | 'moving' | 'arrived' | 'noGps' | 'mapError' | 'initError'
let currentStatus: Status = 'move'
let currentSector: 'zurich' | 'gps' = 'zurich'
let remaining = 3
let rangeWarning: number | undefined

export function showStatus(status: Status) {
  currentStatus = status
  const element = document.querySelector('#status')!
  element.textContent = messages()[status]
  element.toggleAttribute('data-error', status === 'mapError' || status === 'initError')
}

export function showSector(sector: 'zurich' | 'gps') {
  currentSector = sector
  document.querySelector('#sector')!.textContent = messages()[sector]
}

export function showMission(dronesLeft: number, distance?: number) {
  remaining = dronesLeft
  rangeWarning = distance
  const text = messages()
  document.querySelector('#mission')!.textContent = `${text.training} · ${3 - remaining}/3`
  let orders = remaining === 3 ? text.shoot : text.hit
  if (remaining === 0) orders = text.complete
  if (distance !== undefined) orders = text.tooFar(Math.ceil(distance))
  document.querySelector('#orders')!.textContent = orders
}

export function labelDrone(target: HTMLElement, number: string) {
  target.dataset.drone = number
  target.setAttribute('aria-label', messages().drone + ' ' + number)
}

export function translate() {
  const text = messages()
  document.documentElement.lang = language.value
  language.setAttribute('aria-label', text.language)
  const labels = ['locate', 'help', 'focus', 'replay', 'guideTitle', 'objective',
    'locationHelp', 'moveHelp', 'cameraHelp', 'shootHelp', 'replayHelp', 'close'] as const
  for (const id of labels) document.getElementById(id)!.textContent = text[id]
  showSector(currentSector)
  showStatus(currentStatus)
  showMission(remaining, rangeWarning)
  document.querySelectorAll<HTMLElement>('[data-drone]').forEach(target => {
    labelDrone(target, target.dataset.drone!)
  })
  document.querySelectorAll('#map, .maplibregl-canvas').forEach(el => el.setAttribute('aria-label', text.map))
  const controls = {
    '.maplibregl-ctrl-zoom-in': text.zoomIn,
    '.maplibregl-ctrl-zoom-out': text.zoomOut,
    '.maplibregl-ctrl-attrib-button': text.attribution
  }
  for (const [selector, label] of Object.entries(controls)) {
    const control = document.querySelector<HTMLElement>(selector)
    if (control) {
      control.title = label
      control.setAttribute('aria-label', label)
    }
  }
}

language.addEventListener('change', () => {
  translate()
  try {
    localStorage.setItem(storageKey, language.value)
  } catch {
    // The preference still applies for this session.
  }
})

const guide = document.querySelector<HTMLDialogElement>('#guide')!
document.querySelector('#help')!.addEventListener('click', () => guide.showModal())
