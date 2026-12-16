import { LngLat, Marker, type Map as GameMap } from 'maplibre-gl'
import { Mech, ammo, layers, loot, power, random, reload, rollModel, type Item, type Weapon } from './rules'
import { t, type Word } from './urbanText'
import './urban.css'

type Kind = 'hack' | 'enemy' | 'boss' | 'wreck' | 'junk' | 'crate' | 'lore'
type Entity = {
  marker: Marker
  kind: Kind
  unit?: Mech
  hostile: boolean
  nextAttack: number
  drops: number
}

function offset(origin: LngLat, east: number, north: number) {
  const scale = Math.max(0.01, Math.cos(origin.lat * Math.PI / 180))
  return new LngLat(origin.lng + east / (111320 * scale), origin.lat + north / 111320)
}

function approach(from: LngLat, to: LngLat, meters: number) {
  const distance = from.distanceTo(to)
  if (distance <= meters) return to
  const ratio = meters / distance
  const delta = (to.lng - from.lng + 540) % 360 - 180
  return new LngLat(from.lng + delta * ratio, from.lat + (to.lat - from.lat) * ratio)
}

function pin(map: GameMap, point: LngLat, name: string, tag = 'div') {
  const element = document.createElement(tag)
  element.className = name
  if (tag === 'div') element.setAttribute('aria-hidden', 'true')
  return new Marker({element}).setLngLat(point).addTo(map)
}

function display(el: HTMLElement, html: string) {
  if (el.dataset.view !== html) {
    el.innerHTML = html
    el.dataset.view = html
  }
}

function health(mech: Mech, time: number) {
  return '<div class="health">' + layers.map((name, i) => {
    const value = Math.ceil(mech.hp[i])
    const recharge = mech.lastHit + (mech.has('modulator') ? 30 : 60)
    const until = mech.repairs[i] || (i === 0 && mech.hp[0] < mech.max[0] ? recharge : 0)
    const timer = until > time ? ' · ' + Math.ceil(until - time) + 's' : ''
    return `<div class="tone${i}"><span>${t(name)}</span> ${value}/${mech.max[i]}${timer}
      <meter min="0" max="${mech.max[i]}" value="${value}" aria-label="${t(name)}"></meter></div>`
  }).join('') + '</div>'
}

function itemName(item: Item) {
  if (typeof item === 'string') return t(item)
  const profile = item.profile === 3 ? t('adaptive') : [200, 100, 50][item.profile] + ' m'
  const cycle = item.cycle === 3 ? t('continuous') : reload[item.cycle] + ' s'
  return `${t(ammo[item.type])} · ${profile} · ${cycle}`
}

export function startUrban(map: GameMap, marker: Marker) {
  const battle = document.querySelector<HTMLElement>('#battle')!
  const bag = document.querySelector<HTMLDialogElement>('#inventory')!
  const guide = document.querySelector<HTMLDialogElement>('#guide')!
  const locate = document.querySelector<HTMLButtonElement>('#locate')!
  const focus = document.querySelector<HTMLButtonElement>('#focus')!
  document.body.classList.add('urban')
  document.querySelector('header')!.append(focus)
  battle.hidden = false
  battle.innerHTML = '<div id="readout"></div><div id="weapons"></div><div id="actions"></div><div id="belt"></div><div id="events" role="status"></div>'
  const readout = battle.querySelector<HTMLElement>('#readout')!
  const weapons = battle.querySelector<HTMLElement>('#weapons')!
  const actions = battle.querySelector<HTMLElement>('#actions')!
  const belt = battle.querySelector<HTMLElement>('#belt')!
  const events = battle.querySelector<HTMLElement>('#events')!
  let home = marker.getLngLat()
  const pilot = pin(map, home, 'pilot')
  const boundary = pin(map, home, 'ring boundary')
  const reach = pin(map, home, 'ring reach')
  const waypoint = pin(map, home, 'destination')
  waypoint.remove()
  const route = document.createElement('div')
  route.className = 'route'
  route.hidden = true
  map.getCanvasContainer().append(route)
  const entities = new Set<Entity>()
  let player: Mech | undefined
  let target: Entity | undefined
  let destination: LngLat | undefined
  let collecting: Entity | undefined
  let moveNotice: 'ready' | 'outside' | 'arrived' = 'ready'
  let needsHack = false
  let active = [0]
  let firing = false
  let kills = 0
  let time = 0
  let selected = 0
  let faction = false
  let logs: {key: Word, detail: string}[] = []

  function log(key: Word, detail = '') {
    logs.unshift({key, detail})
    logs.length = Math.min(logs.length, 3)
  }

  function nameOf(entity: Entity): Word {
    return entity.kind === 'enemy' ? entity.unit!.model : entity.kind
  }

  function label(entity: Entity) {
    const el = entity.marker.getElement()
    const name = t(nameOf(entity))
    el.title = name
    el.setAttribute('aria-label', name)
    el.className = 'contact maplibregl-marker ' + entity.kind + ' ' + (entity.unit?.model ?? '')
    const glyph = {hack:'⬡', enemy:'◆', boss:'♛', wreck:'⚙', junk:'⚒', crate:'▣', lore:'◉'}
    el.innerHTML = `<b>${glyph[entity.kind]}</b><span>${entity.kind === 'enemy' ? '' : name}</span>`
  }

  function spawn(kind: Kind, point: LngLat, hostile = false) {
    const unit = kind === 'enemy' || kind === 'boss' ? new Mech(kind === 'boss' ? 'legendary' : rollModel()) : undefined
    const entity: Entity = {kind, marker:pin(map, point, 'contact', 'button'), unit, hostile,
      nextAttack:time + 3, drops:kind === 'boss' ? 10 : kind === 'enemy' ? 5 : 3}
    label(entity)
    entities.add(entity)
    entity.marker.getElement().onclick = event => {
      event.stopPropagation()
      interact(entity)
      draw()
    }
    return entity
  }

  function freePoint(min: number, max: number) {
    let best = home
    let bestGap = 0
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = min + Math.random() * (max - min)
      const pos = offset(home, radius * Math.cos(angle), radius * Math.sin(angle))
      const gap = Math.min(marker.getLngLat().distanceTo(pos),
        ...Array.from(entities, e => e.marker.getLngLat().distanceTo(pos)))
      if (gap > bestGap) {
        best = pos
        bestGap = gap
      }
      if (gap > 23) break
    }
    return best
  }

  function replenish() {
    const enemies = Array.from(entities).filter(e => e.kind === 'enemy').length
    for (let i = enemies; i < 3; i++) spawn('enemy', freePoint(35, 95))
    while (entities.size < 9) {
      const roll = random(100)
      const kind = roll < 50 ? 'enemy' : roll < 55 ? 'boss' : roll < 75 ? 'junk' : roll < 95 ? 'crate' : 'lore'
      spawn(kind, kind === 'enemy' || kind === 'boss' ? freePoint(55, 175) : freePoint(15, 48))
    }
  }

  function stopMoving() {
    destination = undefined
    collecting = undefined
    waypoint.remove()
    route.hidden = true
  }

  function drawRoute() {
    if (!destination) return
    const start = map.project(marker.getLngLat())
    const end = map.project(destination)
    const angle = Math.atan2(end.y - start.y, end.x - start.x)
    route.style.width = start.dist(end) + 'px'
    route.style.transform = `translate(${start.x}px, ${start.y}px) rotate(${angle}rad)`
    route.hidden = false
  }
  map.on('move', drawRoute)

  function reset(lost = false) {
    for (const entity of entities) entity.marker.remove()
    entities.clear()
    stopMoving()
    if (!lost) home = marker.getLngLat()
    marker.setLngLat(home)
    marker.getElement().hidden = true
    pilot.setLngLat(home)
    boundary.setLngLat(home)
    player = undefined
    needsHack = false
    moveNotice = 'ready'
    target = undefined
    active = [0]
    firing = false
    locate.hidden = false
    focus.hidden = true
    logs = []
    spawn('hack', offset(home, 18, 6))
    spawn('enemy', offset(home, -22, 18))
    spawn('enemy', offset(home, 38, -24))
    spawn('enemy', offset(home, -70, -12))
    spawn('boss', offset(home, 10, 88))
    spawn('junk', offset(home, -18, -26))
    spawn('crate', offset(home, 9, -34))
    spawn('lore', offset(home, 4, 38))
    replenish()
    if (lost) log('destroyed')
    draw()
  }

  function remove(entity: Entity) {
    entities.delete(entity)
    entity.marker.remove()
  }

  function move(point: LngLat, pickup?: Entity) {
    if (!player) {
      needsHack = true
      draw()
      return
    }
    if (home.distanceTo(point) > player.radius + 0.01) {
      moveNotice = 'outside'
      draw()
      return
    }
    moveNotice = 'ready'
    destination = point
    collecting = pickup
    waypoint.setLngLat(point).addTo(map)
    draw()
  }
  map.on('click', event => move(event.lngLat))

  function interact(entity: Entity) {
    const point = entity.marker.getLngLat()
    if (!player) {
      if (entity.kind !== 'hack' || point.distanceTo(home) > 50) {
        needsHack = true
        return
      }
      player = new Mech('common', true)
      remove(entity)
      marker.setLngLat(point)
      marker.getElement().hidden = false
      locate.hidden = true
      focus.hidden = false
      return
    }
    if (entity.unit) {
      target = entity
      firing = false
    } else move(point, entity)
  }

  function collect(entity: Entity, mech: Mech) {
    if (entity.kind === 'crate') {
      const type = random(3)
      const amount = Math.min(500 - mech.rounds[type], 50)
      mech.rounds[type] += amount
      log(ammo[type], '+' + amount)
    } else if (entity.kind === 'lore') {
      faction = true
      showTransmission()
    } else {
      const recycled = loot(mech, entity.drops)
      log('picked', '×' + entity.drops)
      if (recycled) log('scrap', '+' + recycled * 5)
    }
    remove(entity)
    replenish()
  }

  function defeated(entity: Entity) {
    if (target === entity) {
      firing = false
      target = undefined
    }
    kills++
    entity.kind = 'wreck'
    entity.unit = undefined
    entity.hostile = false
    // Recovery drones bring outlying wrecks back inside the control area.
    if (entity.marker.getLngLat().distanceTo(home) > player!.radius) {
      entity.marker.setLngLat(freePoint(20, player!.radius - 2))
    }
    label(entity)
    log('victory')
    replenish()
  }

  function attack(mech: Mech, entity: Entity, enemy: Mech, distance: number) {
    if (mech.has('auto')) {
      const choice = mech.guns.findIndex(gun => gun.type === enemy.layer && mech.range(gun) >= distance && mech.rounds[gun.type])
      if (choice >= 0 && !active.includes(choice)) active = [choice, ...active].slice(0, mech.activeLimit)
    }
    let hit = 0
    for (const slot of active) hit += mech.fire(mech.guns[slot], enemy, distance, time)
    if (!hit) return
    entity.marker.getElement().animate([{filter:'brightness(4)'}, {filter:'brightness(1)'}], 300)
    log('hit', String(hit))
    if (!entity.hostile) {
      entity.hostile = true
      entity.nextAttack = time + 3
      if (entity.kind === 'boss') {
        for (let i = 0; i < 2; i++) spawn('enemy', freePoint(80, 115), true)
        log('reinforcements')
      }
    }
  }

  function retaliate(entity: Entity, unit: Mech, mech: Mech, distance: number, dt: number) {
    const guns = unit.guns.filter(gun => unit.rounds[gun.type] && unit.range(gun) >= distance)
    if (distance > 35) {
      entity.marker.setLngLat(approach(entity.marker.getLngLat(), marker.getLngLat(), unit.speed * dt))
    }
    if (time < entity.nextAttack || !guns.length) return
    const gun = guns.find(g => g.type === mech.layer) ?? guns[0]
    if (gun.ready > time) return
    const amount = unit.fire(gun, mech, distance, time, entity.kind === 'boss' ? 0.75 : 0.5)
    if (amount) {
      marker.getElement().animate([{filter:'drop-shadow(0 0 12px #ff6048) brightness(2)'}, {filter:'brightness(1)'}], 500)
      log('damage', String(amount))
      entity.nextAttack = time + Math.max(4, reload[gun.cycle])
    }
  }

  function tick(dt: number) {
    if (!player || guide.open || bag.open || document.hidden) return
    time += dt
    player.tick(time)
    if (destination) {
      const point = approach(marker.getLngLat(), destination, player.speed * dt)
      marker.setLngLat(point)
      if (point === destination) {
        if (collecting) collect(collecting, player)
        moveNotice = 'arrived'
        stopMoving()
      }
    }
    for (const entity of entities) {
      const unit = entity.unit
      if (!unit) continue
      unit.tick(time)
      const distance = marker.getLngLat().distanceTo(entity.marker.getLngLat())
      if (firing && target === entity) attack(player, entity, unit, distance)
      if (entity.hostile && distance <= 5) {
        for (const [owner, other] of [[player, unit], [unit, player]]) {
          if (owner.has('shock') && owner.nextShock <= time && owner.layer >= 0) {
            other.takeHit(1, time)
            owner.nextShock = time + 1
          }
        }
      }
      if (unit.layer < 0) {
        defeated(entity)
        continue
      }
      if (entity.hostile) retaliate(entity, unit, player, distance, dt)
      if (player.layer < 0) {
        reset(true)
        map.easeTo({center:home})
        return
      }
    }
    draw()
  }

  function sizeRing(ring: Marker, point: LngLat, radius: number) {
    const pixels = map.project(point).dist(map.project(offset(point, radius, 0)))
    const el = ring.getElement()
    el.style.width = el.style.height = 2 * pixels + 'px'
    ring.setLngLat(point)
  }

  function rings() {
    sizeRing(boundary, home, player?.radius ?? 50)
    reach.getElement().hidden = !player || !active.length
    if (player && active.length) {
      const gun = player.guns[active[0]]
      reach.getElement().style.color = colors[gun.type]
      sizeRing(reach, marker.getLngLat(), player.range(gun))
    }
  }
  const colors = ['#78caff','#ff978b','#91f9be']
  map.on('zoom', rings)

  function gunButton(mech: Mech, gun: Weapon, i: number, distance: number) {
    const delay = Math.max(0, Math.ceil(gun.ready - time))
    const details = delay ? delay + ' s' : mech.range(gun) + ' m'
    return `<button class="tone${gun.type}" data-gun="${i}" aria-pressed="${active.includes(i)}"
      title="${itemName(gun)} · ${power(gun, distance)} HP">
      ${t(ammo[gun.type])}<br>${mech.rounds[gun.type]} · ${details}</button>`
  }

  function draw() {
    rings()
    drawRoute()
    for (const entity of entities) {
      const el = entity.marker.getElement()
      el.classList.toggle('selected', entity === target)
      el.classList.toggle('angry', entity.hostile)
      el.hidden = !!player && marker.getLngLat().distanceTo(entity.marker.getLngLat()) > player.scan
    }
    if (!player) {
      display(readout, `<small>Urban Warrior · ${t('kills')} ${kills}</small>
        <p role="status">${t(needsHack ? 'locked' : 'start')}</p>
        <button id="hackMech">${t('hackMech')}</button>`)
      display(weapons, '')
      display(actions, '')
      display(belt, '')
    } else {
      const mech = player
      const distance = target ? marker.getLngLat().distanceTo(target.marker.getLngLat()) : 0
      const top = `<small>Urban Warrior · ${t('kills')} ${kills} · ${mech.speed} m/s</small>`
      let info = ''
      if (target?.unit) {
        const layer = target.unit.layer
        let hint = ''
        if (active.length === 0) hint = t('choose')
        else if (active.every(i => !mech.rounds[mech.guns[i].type])) hint = t('empty')
        else if (active.every(i => mech.range(mech.guns[i]) < distance)) hint = t('far')
        info = `<div class="target">${t(nameOf(target))} · ${Math.ceil(distance)} m
          <strong class="tone${layer}">${t(layers[layer])} ${Math.ceil(target.unit.hp[layer])}/${target.unit.max[layer]}</strong>
          ${hint}</div>`
      }
      let movement = t(moveNotice)
      if (destination) {
        const meters = Math.ceil(marker.getLngLat().distanceTo(destination))
        const label = collecting ? ' → ' + t(nameOf(collecting)) : ''
        movement = t('moving') + label + ' · ' + meters + ' m'
      }
      if (moveNotice === 'outside') movement = t('outside') + ' · ' + mech.radius + ' m'
      display(readout, top + `<div class="movement">${movement}</div>` + health(mech, time) + info)
      display(weapons, mech.guns.map((g, i) => gunButton(mech, g, i, distance)).join(''))
      display(actions, `<button id="fire" ${!target || !active.length ? 'disabled' : ''}>${t(firing ? 'cease' : 'fire')}</button>
        <button id="openBag">${t('bag')} · ${mech.bag.length}/${mech.capacity}</button>`)
      display(belt, mech.bag.slice(0, 5).map((item, i) => `<button data-use="${i}">${itemName(item)}</button>`).join(''))
    }
    display(events, logs.map(entry => `<div>${t(entry.key)} ${entry.detail}</div>`).join(''))
  }

  function useItem(index: number, mount = -1) {
    if (!player) return
    if (!player.use(index, time, mount)) {
      log('blocked')
      return false
    }
    selected = Math.max(0, Math.min(selected, player.bag.length - 1))
    return true
  }

  battle.onclick = event => {
    const button = (event.target as Element).closest('button')
    if (!button) return
    if (!player) {
      const available = Array.from(entities).find(entity => entity.kind === 'hack')
      if (button.id === 'hackMech' && available) {
        interact(available)
        draw()
      }
      return
    }
    if (button.id === 'openBag') {
      selected = 0
      inventory()
      bag.showModal()
    }
    if (button.id === 'fire') firing = !firing
    if (button.dataset.gun !== undefined) {
      const slot = Number(button.dataset.gun)
      active = active.includes(slot) ? active.filter(i => i !== slot) : [slot, ...active].slice(0, player.activeLimit)
      if (!active.length) firing = false
    }
    if (button.dataset.use !== undefined) useItem(Number(button.dataset.use))
    draw()
  }

  function showTransmission() {
    bag.innerHTML = `<h2>${t('archive')}</h2><div class="transmission">◈ &nbsp; L I M M A T</div>
      <p>${t('transmission')}</p><button id="exit">${t('close')}</button>`
    if (!bag.open) bag.showModal()
  }

  function inventory(warning = false) {
    if (!player) return
    const mech = player
    const item = mech.bag[selected]
    const buttons = mech.bag.map((entry, i) =>
      `<button draggable="true" data-item="${i}" aria-pressed="${selected === i}">${i + 1} · ${itemName(entry)}</button>`)
    const mounts = Array.from({length: mech.mounts}, (_, i) =>
      `<button data-slot="${i}">W${i + 1} · ${mech.guns[i] ? itemName(mech.guns[i]) : '—'}</button>`)
    bag.innerHTML = `<div class="toolbar"><h2>${t('bag')}</h2><button id="exit">${t('close')}</button></div>
      ${health(mech, time)}
      <p>${mech.speed} m/s · ${t('limit')} ${mech.radius} m · Scanner ${mech.scan} m</p>
      <button id="metal">${t('armor')} +${mech.scrap} · ${t('scrap')}</button>
      <button id="tissue">${t('neuro')} +${mech.tissue}</button>
      <h3>${t('gear')}</h3><div class="slots">${mounts.join('')}</div>
      <h3>${t('mods')} · ${mech.modules.length}/${mech.slots}</h3>
      <div id="modules">${mech.modules.map(t).join(' · ') || '—'}</div>
      <h3>${t('bag')} · ${mech.bag.length}/${mech.capacity}</h3><div class="slots">${buttons.join('')}</div>
      ${item ? `<p>${itemName(item)}</p><button id="equip">${t('use')}</button>
      <button id="first">${t('quick')}</button> <button id="recycle">${t('salvage')}</button>` : ''}
      ${warning ? `<p role="alert">${t('blocked')}</p>` : ''}
      ${faction ? '<button id="archive">◈ Limmat</button>' : ''}`
  }

  function transfer(index: number, to: HTMLElement) {
    if (!player) return
    const items = player.bag
    let warning = false
    if (to.dataset.item !== undefined) {
      selected = Number(to.dataset.item)
      const moved = items.splice(index, 1)[0]
      items.splice(selected, 0, moved)
    } else if (to.dataset.slot !== undefined && typeof items[index] === 'object') {
      warning = !useItem(index, Number(to.dataset.slot))
    } else if (to.id === 'modules' && typeof items[index] === 'string') {
      warning = !useItem(index)
    }
    inventory(warning)
  }

  bag.ondragstart = event => {
    const index = (event.target as HTMLElement).dataset.item
    if (index !== undefined) event.dataTransfer?.setData('application/x-multimecha', index)
  }
  bag.ondragover = event => event.preventDefault()
  bag.ondrop = event => {
    event.preventDefault()
    const index = event.dataTransfer?.getData('application/x-multimecha')
    if (index && player?.bag[Number(index)]) transfer(Number(index), event.target as HTMLElement)
  }
  bag.onclick = event => {
    const el = (event.target as Element).closest('button')
    if (!el || !player) return
    if (el.id === 'exit') return bag.close()
    if (el.id === 'archive') return showTransmission()
    if (el.dataset.slot !== undefined) return transfer(selected, el)
    const mech = player
    let warning = false
    if (el.dataset.item !== undefined) selected = Number(el.dataset.item)
    if (el.id === 'equip') warning = !useItem(selected)
    if (el.id === 'first') {
      mech.bag.unshift(mech.bag.splice(selected, 1)[0])
      selected = 0
    }
    if (el.id === 'recycle') {
      mech.bag.splice(selected, 1)
      mech.scrap = Math.min(500, mech.scrap + 5)
      selected = 0
    }
    if (el.id === 'metal' || el.id === 'tissue') {
      const resource = el.id === 'metal' ? 'scrap' : 'tissue'
      const layer = resource === 'scrap' ? 1 : 2
      const amount = Math.min(mech[resource], Math.ceil(mech.max[layer] - mech.hp[layer]))
      mech.hp[layer] = Math.min(mech.max[layer], mech.hp[layer] + amount)
      mech[resource] -= amount
      warning = amount === 0
    }
    inventory(warning)
  }
  bag.onclose = draw

  function translateUrban() {
    const help = {objective:'rules', moveHelp:'combat', cameraHelp:'colors', shootHelp:'collect', replayHelp:'repair'} as const
    for (const [id, key] of Object.entries(help)) document.getElementById(id)!.textContent = t(key)
    for (const entity of entities) label(entity)
    draw()
  }
  document.querySelector('#language')!.addEventListener('change', translateUrban)
  reset()
  translateUrban()
  let last = performance.now()
  setInterval(() => {
    const now = performance.now()
    tick(Math.min(0.25, (now - last) / 1000))
    last = now
  }, 100)
  return {reset, playing: () => !!player}
}
