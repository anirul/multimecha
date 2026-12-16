import maplibregl, { LngLat, Marker, type StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import './style.css'
import { labelDrone, showMission, showSector, showStatus, translate } from './language'
import { startUrban } from './urban'
import { t } from './urbanText'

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
  const urban = new URLSearchParams(location.search).get('mode') === 'urban'
  const mode = document.querySelector<HTMLButtonElement>('#mode')!
  const updateMode = () => { mode.textContent = urban ? t('training') : 'Urban Warrior' }
  updateMode()
  document.querySelector('#language')!.addEventListener('change', updateMode)
  mode.onclick = () => { location.search = urban ? '?mode=training' : '?mode=urban' }
  const map = new maplibregl.Map({
    container: 'map', style, center: demo, zoom: urban ? 17.2 : 16, maxZoom: 20,
    doubleClickZoom: false
  })
  map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right')
  translate()
  map.on('error', () => showStatus('mapError'))
  const icon = document.createElement('div')
  icon.className = 'mech'
  icon.setAttribute('aria-hidden', 'true')
  icon.innerHTML = '<svg viewBox="0 0 32 36" aria-label="Mech"><g fill="#9bf7be" stroke="#102521" stroke-width="2"><path d="M9 20h6v13H6v-6zm8 0h6l3 7v6h-9z"/><path d="M8 9l8-6 8 6-2 14H10z"/><path d="M2 10h6v13H2zm22 0h6v13h-6z"/></g><path fill="#173c47" d="M11 10h10l-2 5h-6z"/></svg>'
  const mech = new Marker({element:icon}).setLngLat(demo).addTo(map)
  const session = urban ? startUrban(map, mech) : null
  const replay = document.querySelector<HTMLButtonElement>('#replay')!
  const drones = new Set<Marker>()
  function deploy() {
    if (session) return
    for (const drone of drones) drone.remove()
    drones.clear()
    replay.hidden = true
    const center = mech.getLngLat()
    const offsets = [[42, 22], [-94, 52], [86, -84]]
    showMission(offsets.length)
    offsets.forEach(([east, north], index) => {
      const target = document.createElement('button')
      target.className = 'drone'
      target.textContent = '✥'
      labelDrone(target, String(index + 1))
      const drone = new Marker({element:target}).setLngLat([
        center.lng + east / (111320 * Math.max(0.01, Math.cos(center.lat * Math.PI / 180))),
        Math.min(90, Math.max(-90, center.lat + north / 111320))
      ]).addTo(map)
      drones.add(drone)
      target.addEventListener('click', event => {
        event.stopPropagation()
        const distance = mech.getLngLat().distanceTo(drone.getLngLat())
        if (distance > 80) {
          showMission(drones.size, distance)
          return
        }
        drone.remove()
        drones.delete(drone)
        showMission(drones.size)
        replay.hidden = drones.size > 0
      })
    })
  }
  replay.addEventListener('click', deploy)
  deploy()
  const reticle = document.createElement('div')
  reticle.className = 'destination'
  reticle.setAttribute('aria-hidden', 'true')
  const destination = new Marker({element:reticle})
  let animation = 0
  function stop() {
    cancelAnimationFrame(animation)
    destination.remove()
  }
  map.on('click', ({lngLat}) => {
    if (session) return
    stop()
    const origin = mech.getLngLat()
    const travelMs = origin.distanceTo(lngLat) / 20 * 1000
    const longitudeDelta = ((lngLat.lng - origin.lng + 540) % 360) - 180
    const startTime = performance.now()
    destination.setLngLat(lngLat).addTo(map)
    showMission(drones.size)
    showStatus('moving')
    function advance(now:number) {
      const progress = Math.min(1, (now - startTime) / Math.max(1, travelMs))
      mech.setLngLat([origin.lng + longitudeDelta * progress, origin.lat + (lngLat.lat - origin.lat) * progress])
      if (progress < 1) animation = requestAnimationFrame(advance)
      else {
        destination.remove()
        showStatus('arrived')
      }
    }
    animation = requestAnimationFrame(advance)
  })
  document.querySelector('#focus')!.addEventListener('click', () => map.easeTo({center:mech.getLngLat()}))
  function requestLocation() {
    if (!navigator.geolocation) {
      showStatus('noGps')
      return
    }
    locate.disabled = true
    navigator.geolocation.getCurrentPosition(({coords}) => {
      stop()
      const position = new LngLat(coords.longitude,coords.latitude)
      if (session?.playing()) {
        locate.disabled = false
        return
      }
      mech.setLngLat(position)
      session?.reset()
      deploy()
      map.jumpTo({center:position, zoom:session ? 17.2 : 16})
      showSector('gps')
      showStatus('move')
      locate.disabled = false
    }, () => {
      showStatus('noGps')
      locate.disabled = false
    }, {enableHighAccuracy:true,timeout:8000})
  }
  locate.addEventListener('click', requestLocation)
  requestLocation()
}
try { start() } catch (error) {
  translate()
  showStatus('initError')
  console.error(error)
}
