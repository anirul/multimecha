export const layers = ['shield', 'armor', 'neuro'] as const
export const ammo = ['energy', 'ballistic', 'bio'] as const
export const ranges = [200, 100, 50, 200]
export const reload = [2, 4, 6, 1]
const damage = [
  [10, 20, 40, 8],
  [20, 40, 60, 16],
  [30, 60, 90, 24]
]
const adaptive = [
  [8, 10, 20, 5],
  [16, 20, 40, 10],
  [24, 40, 60, 20]
]

export const mods = {
  scope: 5, auto: 10, legs: 15, jets: 30, antenna: 15, steel: 15, shock: 10,
  rack: 10, modulator: 15, amplifier: 15, brain: 20, scanner: 10, link: 30
}
export type Mod = keyof typeof mods
const consumables = ['regen', 'kit', 'arm', 'core', 'plate', 'emitter', 'connector'] as const
export type Item = Mod | typeof consumables[number] | Weapon
export type Weapon = {type: number, profile: number, cycle: number, ready: number}
export type Model = 'common' | 'rare' | 'legendary'
export const random = (limit: number) => Math.floor(Math.random() * limit)
export function pick<T>(items: readonly T[]) {
  return items[random(items.length)]
}

export function weapon(type = random(3), profile = random(4), cycle = random(4)): Weapon {
  return {type, profile, cycle, ready: 0}
}

export function power(gun: Weapon, distance: number) {
  if (gun.profile !== 3) return damage[gun.profile][gun.cycle]
  const band = distance <= 50 ? 2 : distance <= 100 ? 1 : 0
  return adaptive[band][gun.cycle]
}

export function rollModel(): Model {
  const roll = random(100)
  return roll < 85 ? 'common' : roll < 95 ? 'rare' : 'legendary'
}

const frames = {
  common: {budget: 150, hp: [50, 100, 50], mounts: 3},
  rare: {budget: 200, hp: [50, 150, 50], mounts: 4},
  legendary: {budget: 250, hp: [100, 150, 100], mounts: 4}
}

export class Mech {
  model: Model
  hp: number[]
  max: number[]
  guns: Weapon[]
  mounts: number
  slots = 2
  modules: Mod[] = []
  bag: Item[] = []
  rounds = [40, 50, 40]
  scrap = 0
  tissue = 2
  lastHit = -Infinity
  nextShock = 0
  repairs = [0, 0]

  constructor(model: Model, starter = false) {
    this.model = model
    const frame = frames[model]
    this.max = [...frame.hp]
    this.hp = [...this.max]
    this.mounts = frame.mounts
    this.guns = ammo.map((_, i) => starter ? weapon(i, i, 0) : weapon(i))
    if (model === 'legendary') this.guns.push(weapon())
    if (starter) {
      this.bag = ['regen', 'kit']
      this.scrap = 10
      return
    }
    // Reserve points for mounts, weapons, inventory, ammunition and the three layers.
    const base = 30 + (this.mounts - 3) * 20 + this.guns.length * 5 + 10 + 30
      + (this.max[0] + this.max[1] + this.max[2] * 2) / 10
    let budget = frame.budget - base
    this.slots = model === 'common' ? 2 : 3
    budget -= this.slots * 5
    const pool = Object.keys(mods) as Mod[]
    while (this.modules.length < this.slots) {
      const choices = pool.filter(mod => mods[mod] <= budget && !this.has(mod))
      if (!choices.length) break
      const mod = pick(choices)
      this.install(mod)
      budget -= mods[mod]
    }
  }

  has(mod: Mod) { return this.modules.includes(mod) }
  get speed() { return this.hp[1] <= 0 ? 1 : 5 + (this.has('legs') ? 5 : 0) + (this.has('jets') ? 10 : 0) }
  get radius() { return this.has('antenna') ? 100 : 50 }
  get scan() { return this.has('scanner') ? 700 : 500 }
  get capacity() { return this.has('rack') ? 15 : 10 }
  get activeLimit() { return 1 + this.modules.filter(m => m === 'link').length }
  get layer() { return this.hp.findIndex(value => value > 0) }
  range(gun: Weapon) { return ranges[gun.profile] + (this.has('scope') ? 10 : 0) }

  boost(layer: number, amount: number) {
    this.max[layer] += amount
    this.hp[layer] += amount
  }

  install(mod: Mod) {
    if (this.modules.length >= this.slots || (this.has(mod) && mod !== 'link')) return false
    if (mod === 'link' && this.activeLimit >= 3) return false
    this.modules.push(mod)
    if (mod === 'steel') this.boost(1, 50)
    if (mod === 'amplifier') this.boost(0, 50)
    if (mod === 'brain') this.boost(2, 50)
    return true
  }

  use(index: number, time: number, mount = -1) {
    const item = this.bag[index]
    if (item === undefined) return false
    if (typeof item !== 'string') {
      if (mount < 0) mount = this.guns.length < this.mounts ? this.guns.length : item.type
      if (mount >= this.mounts || (mount < 3 && mount !== item.type)) return false
      const old = this.guns[mount]
      this.guns[mount] = item
      if (old) this.bag[index] = old
      else this.bag.splice(index, 1)
      return true
    }
    switch (item) {
      case 'kit':
      case 'regen': {
        const layer = item === 'kit' ? 1 : 0
        if (this.hp[layer] >= this.max[layer] || this.repairs[layer]) return false
        this.repairs[layer] = time + (layer ? 5 : 3)
        break
      }
      case 'arm':
        if (this.mounts === 6) return false
        this.mounts++
        break
      case 'connector':
        if (this.slots === 3) return false
        this.slots++
        break
      case 'core': this.boost(2, 5); break
      case 'plate': this.boost(1, 5); break
      case 'emitter': this.boost(0, 5); break
      default: if (!this.install(item)) return false
    }
    this.bag.splice(index, 1)
    return true
  }

  tick(time: number) {
    if (this.layer < 0) return
    if (time - this.lastHit >= (this.has('modulator') ? 30 : 60)) this.hp[0] = this.max[0]
    this.repairs.forEach((until, layer) => {
      if (until && until <= time) {
        this.hp[layer] = this.max[layer]
        this.repairs[layer] = 0
      }
    })
  }

  takeHit(amount: number, time: number) {
    const layer = this.layer
    if (layer < 0) return
    this.hp[layer] = Math.max(0, this.hp[layer] - amount)
    this.lastHit = time
  }

  fire(gun: Weapon, other: Mech, distance: number, time: number, scale = 1) {
    if (this.layer < 0 || other.layer < 0 || gun.ready > time ||
        distance > this.range(gun) || this.rounds[gun.type] <= 0) return 0
    this.rounds[gun.type]--
    gun.ready = time + reload[gun.cycle]
    const hit = power(gun, distance) * scale * (gun.type === other.layer ? 1 : 0.25)
    other.takeHit(hit, time)
    return hit
  }
}

const lootWeights = {
  weapon: 15, scope: 2, auto: 1, legs: 1, jets: 1, antenna: 2, steel: 2, shock: 1,
  rack: 2, modulator: 1, amplifier: 1, brain: 1, scanner: 1, link: 1, regen: 1,
  kit: 1, arm: 1, core: 1, plate: 1, emitter: 1, connector: 2,
  energy: 14, ballistic: 14, bio: 14, scrap: 14, tissue: 5
}
const drops = (Object.keys(lootWeights) as (keyof typeof lootWeights)[])
  .flatMap(item => Array<typeof item>(lootWeights[item]).fill(item))

export function loot(mech: Mech, count: number) {
  let salvaged = 0
  for (let i = 0; i < count; i++) {
    const item = pick(drops)
    switch (item) {
      case 'scrap': mech.scrap = Math.min(500, mech.scrap + 10); break
      case 'tissue': mech.tissue = Math.min(500, mech.tissue + 5); break
      case 'energy':
      case 'ballistic':
      case 'bio': {
        const index = ammo.indexOf(item)
        mech.rounds[index] = Math.min(500, mech.rounds[index] + 10)
        break
      }
      default:
        if (mech.bag.length < mech.capacity) mech.bag.push(item === 'weapon' ? weapon() : item)
        else {
          salvaged++
          mech.scrap = Math.min(500, mech.scrap + 5)
        }
    }
  }
  return salvaged
}
