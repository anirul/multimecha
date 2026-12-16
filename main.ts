import maplibregl, { LngLat, Marker, type StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import './style.css'

const status = document.querySelector<HTMLElement>('#status')!
const sector = document.querySelector<HTMLElement>('#sector')!
const locate = document.querySelector<HTMLButtonElement>('#locate')!
const demo = new LngLat(8.5417, 47.3769)
const style: StyleSpecification = {
  version: 8,
  sources: { terrain: { type: 'vector', url: 'https://tiles.openfreemap.org/planet',
    attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' } },
  layers: [
    { id: 'ground', type: 'background', paint: { 'background-color': '#172b30' } },
    { id: 'parks', type: 'fill', source: 'terrain', 'source-layer': 'park', paint: { 'fill-color': '#24483d' } },
    { id: 'water', type: 'fill', source: 'terrain', 'source-layer': 'water', paint: { 'fill-color': '#103e55' } },
    { id: 'roads', type: 'line', source: 'terrain', 'source-layer': 'transportation', paint: { 'line-color': '#527378', 'line-width': ['interpolate',['linear'],['zoom'],12,1,18,7] } },
    { id: 'buildings', type: 'fill', source: 'terrain', 'source-layer': 'building', paint: { 'fill-color': '#31494d', 'fill-outline-color': '#708884' } }
  ]
}
function start() {
  const map = new maplibregl.Map({container:'map', style, center:demo, zoom:16, maxZoom:20})
  map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right')
  map.on('error', () => {status.textContent = 'Chargement de la carte interrompu. Vérifiez la connexion.'})
  const icon = document.createElement('div')
  icon.className = 'mech'
  icon.innerHTML = '<svg viewBox="0 0 32 36" aria-label="Mech"><g fill="#9bf7be" stroke="#102521" stroke-width="2"><path d="M9 20h6v13H6v-6zm8 0h6l3 7v6h-9z"/><path d="M8 9l8-6 8 6-2 14H10z"/><path d="M2 10h6v13H2zm22 0h6v13h-6z"/></g><path fill="#173c47" d="M11 10h10l-2 5h-6z"/></svg>'
  const mech = new Marker({element:icon}).setLngLat(demo).addTo(map)
  const mission = document.querySelector<HTMLElement>('#mission')!
  const orders = document.querySelector<HTMLElement>('#orders')!
  const replay = document.querySelector<HTMLButtonElement>('#replay')!
  const drones = new Set<Marker>()
  function deploy() {
    for (const drone of drones) drone.remove()
    drones.clear()
    replay.hidden = true
    const center = mech.getLngLat()
    const offsets = [[42, 22], [-94, 52], [86, -84]]
    mission.textContent = 'ENTRAÎNEMENT · 0/3'
    orders.textContent = 'Cliquez sur un drone à moins de 80 m pour tirer.'
    offsets.forEach(([east, north], index) => {
      const target = document.createElement('button')
      target.className = 'drone'
      target.textContent = '✥'
      target.setAttribute('aria-label', 'Tirer sur le drone ' + (index + 1))
      const drone = new Marker({element:target}).setLngLat([
        center.lng + east / (111320 * Math.max(0.01, Math.cos(center.lat * Math.PI / 180))),
        Math.min(90, Math.max(-90, center.lat + north / 111320))
      ]).addTo(map)
      drones.add(drone)
      target.addEventListener('click', event => {
        event.stopPropagation()
        const distance = mech.getLngLat().distanceTo(drone.getLngLat())
        if (distance > 80) {
          orders.textContent = 'Drone à ' + Math.ceil(distance) + ' m. Approchez à moins de 80 m.'
          return
        }
        drone.remove()
        drones.delete(drone)
        mission.textContent = 'ENTRAÎNEMENT · ' + (offsets.length - drones.size) + '/3'
        orders.textContent = drones.size ? 'Touché ! Rejoignez le prochain drone.' : 'Secteur sécurisé. Mission accomplie !'
        replay.hidden = drones.size > 0
      })
    })
  }
  replay.addEventListener('click', deploy)
  deploy()
  const reticle = document.createElement('div')
  reticle.className = 'destination'
  const destination = new Marker({element:reticle})
  let animation = 0
  function stop() {
    cancelAnimationFrame(animation)
    destination.remove()
  }
  map.on('click', ({lngLat}) => {
    stop()
    const origin = mech.getLngLat()
    const travelMs = origin.distanceTo(lngLat) / 20 * 1000
    const longitudeDelta = ((lngLat.lng - origin.lng + 540) % 360) - 180
    const startTime = performance.now()
    destination.setLngLat(lngLat).addTo(map)
    status.textContent = 'Déplacement en cours…'
    function advance(now:number) {
      const progress = Math.min(1, (now - startTime) / Math.max(1, travelMs))
      mech.setLngLat([origin.lng + longitudeDelta * progress, origin.lat + (lngLat.lat - origin.lat) * progress])
      if (progress < 1) animation = requestAnimationFrame(advance)
      else {
        destination.remove()
        status.textContent = 'Position atteinte. En attente d’un ordre.'
      }
    }
    animation = requestAnimationFrame(advance)
  })
  document.querySelector('#focus')!.addEventListener('click', () => map.easeTo({center:mech.getLngLat(), zoom:16}))
  function requestLocation() {
    if (!navigator.geolocation) {
      status.textContent = 'GPS indisponible. Le secteur de démonstration est jouable.'
      return
    }
    locate.disabled = true
    navigator.geolocation.getCurrentPosition(({coords}) => {
      stop()
      const position = new LngLat(coords.longitude,coords.latitude)
      mech.setLngLat(position)
      deploy()
      map.jumpTo({center:position, zoom:16})
      sector.textContent = 'Secteur GPS'
      status.textContent = 'Touchez la carte pour déplacer le mech.'
      locate.disabled = false
    }, () => {
      status.textContent = 'GPS indisponible. Touchez la carte pour jouer ici.'
      locate.disabled = false
    }, {enableHighAccuracy:true,timeout:8000})
  }
  locate.addEventListener('click', requestLocation)
  requestLocation()
}
try { start() } catch (error) {
  status.textContent = 'Impossible d’initialiser la carte. Vérifiez la prise en charge de WebGL.'
  console.error(error)
}
