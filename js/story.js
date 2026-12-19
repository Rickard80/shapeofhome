import {
  abilityName, actor, bedroomFurniture, controlLabel, cottage, drift, drill, emitterCore, flowers,
  heroColor, laser, mirrorGlass, palette, repeat, riverFlow, sails, sky,
} from './art.js'
import { scenes } from './scenes.js'

export { scenes }

function skyline() {
  return `<i class="skyline">${repeat(15, (index) => `<i style="left:${index * 7}%;height:${28 + ((index * 29) % 66)}%;--n:${index}"></i>`)}</i>`
}

const props = {
  morning: 'room', tie: 'room', welcome: 'home brook', worry: 'home distress',
  missing: 'dream', stroll: 'dream', roll: 'brook banks', vanish: 'brook banks',
  trinket: 'brook gem', rescue: 'brook gem', crossing: 'stones', orchardpath: 'portalpath',
  reunion: 'home brook', offeringkey: 'brook', recognition: 'thought', drill: 'blueprint',
  drain: 'brook', match: 'blueprint', upstream: 'brook', together: 'stones windtrail',
  lane: 'volley', wound: 'volley', corners: 'volley', bells: 'chimes',
  watch: 'pursuit', wheel: 'waterwheel brook',
  current: 'brook', transfer: 'channels', memorial: 'portrait',
  march: 'debris', warhit: 'volley', smoke: 'debris', boundary: 'chase',
  panorama: 'towers train', convoy: 'train', openingring: 'orbit', sweep: 'bar',
  headwaters: 'basin', reseal: 'basin',
  memory: 'blueprint', fitkey: 'blueprint', unveiled: 'rig',
  eye: 'siren', alarm: 'siren', ram: 'partition',
  factory: 'towers crane', divide: 'branch', crosshairs: 'lock-on',
  opening: 'peak fissure rig', socket: 'blueprint', driven: 'citadel',
  collapse: 'citadel debris', blackout: 'ruinbase', darkcity: 'ruinbase', refill: 'brook',
  escapeview: 'debris brook', freerivers: 'basin', valley: 'home sun brook',
  intercept: 'danger', struck: 'danger', splinter: 'impact', leave: 'well',
  squareturn: 'impact', triangleturn: 'impact', haul: 'practice', reflect: 'practice',
  smash: 'practice', span: 'practice', offering: 'home', celebration: 'home sun',
  greeting: 'home brook', scars: 'sun', tea: 'brook cups', sunset: 'sun brook cups',
  drop: 'basket', shutters: 'home', withdraw: 'home', alone: 'brook',
  parting: 'peak home trail', ascent: 'peak home trail', overlook: 'sun peak home ledge',
  company: 'brook', outward: 'home towers', haven: 'ruinbase campfire',
}

const descriptions = {
  leave: 'The old warrior steps through a portal to go home.',
  headwaters: 'The left wheel spins above a closed gate and a dry riverbed. The right wheel is still and water flows through the open gate.',
  reseal: 'The traveller watches sadly as the right wheel starts spinning, the gate closes and the last river runs dry.',
  eye: 'A hovering drone watches the traveller with two glowing red eyes.',
  alarm: 'The drone flashes red as two guards arrive.',
  memory: 'Remembering the warrior’s picture of the drill.',
  fitkey: 'The traveller imagines fitting the diamond into the drill.',
  unveiled: 'Beyond the yard stands the enormous drill with an empty socket.',
  freerivers: 'Back at the overlook, the traveller waits. The gates stay open. Time to go home.',
}

// Keep the target recognisable from the first sighting to the actual impact.
function powerhouse() {
  return `<i class="powerhouse">
    ${repeat(2, () => '<i class="facade"><i class="stack"></i></i>')}
    <i class="generator"></i>
  </i>`
}

function basin() {
  return `<i class="watershed">
    <i class="peaks"></i>${skyline()}
    ${repeat(2, () => `<i class="tributary">
      <i class="upwater"></i><i class="channel"><i class="torrent"></i></i>
      <i class="conduit"><i></i></i>
      <i class="sluice"><i class="shutter"></i></i>
      <i class="turbine"><i class="rotor"></i></i>
    </i>`)}
    ${powerhouse()}
    <i class="rubble"></i>
  </i>`
}

function machine(hasKey) {
  return `<i class="motor"><i class="slot"></i>${hasKey ? '<i class="key-stone"></i>' : ''}</i>
    <i class="drill-head"></i>`
}

const instructions = {
  haul: 'Use Force to grip a crate, move with it, then use Force to release it.',
  reflect: 'Face a shot and use Force to send it back.',
  span: 'Push the crate towards the pit with Force.',
  smash: 'Face the cracked slab as Shatter charges. Rush forward up to two tiles and smash the first breakable object in your path.',
}
const piece = (kind, contents = '<i></i>') => `<i class="piece ${kind}">${contents}</i>`
const emitter = (kind) => piece(`source ${kind}`, emitterCore)
const source = emitter('sentinel')
const bullet = piece('bullet')
const rim = piece('portal')
const rock = piece('wall')
const slab = piece('fragile')
const crate = piece('crate')

function danger({ kind, source = 'sentinel', viaPortal }) {
  if (kind === 'hole') return piece('hole')
  if (kind === 'enemy') {
    const boundary = source === 'guardian' ? piece('territory') : ''
    return boundary + piece(`enemy ${source}`, actor('guard'))
  }
  if (kind === 'emitter') return emitter(source)
  if (kind === 'beam') return piece('source beam active', laser)
  if (viaPortal) return emitter(source) + rim + rim + bullet
  if (source === 'ring') {
    // Aim one spoke at the warrior while keeping the ring's three-shot gap.
    return emitter(source) + repeat(15, (i) =>
      `<i class="ray" style="rotate:${(i - 2) * 20}deg">${bullet}</i>`)
  }
  return emitter(source) + bullet
}

function practice(scene, damage) {
  const action = `<kbd>${controlLabel('Shift', abilityName(damage))}</kbd>`
  const targets = {
    haul: crate, reflect: bullet, span: piece('hole') + crate,
    smash: rock + slab + piece('line strike'),
  }
  return `<i class="prompt" aria-hidden="true">
      ${action}${scene === 'haul' ? `<kbd>← ↑</kbd>${action}` : ''}
    </i>${targets[scene]}`
}

const propRenderers = {
  practice: (sceneStr, worldObj) => practice(sceneStr, worldObj.damage),
  danger: (sceneStr, worldObj) => danger(worldObj.warriorHit),
  room: () => bedroomFurniture,
  home: () => cottage() + cottage(true) + cottage(),
  towers: skyline,
  crane: () => `
    <i class="steel-frame">${repeat(3, () => '<i></i>')}</i>
    <i class="mast"></i><i class="stays"></i><i class="jib"></i><i class="cab"></i>
    <i class="hoist"><i class="cable"></i><i class="sling"><i class="girder"></i></i></i>`,
  dream: sceneStr => actor('child', {}, sceneStr === 'stroll' ? 'wave' : ''),
  train: () => repeat(5, () => '<i></i>'),
  basin,
  rig: () => machine(false),
  windtrail: () => `<kbd>${controlLabel('Shift', 'dash')}</kbd>`,
  cups: () => '<i></i><i></i>',
  trail: () => '',
  ledge: () => '',
  campfire: () => '<i></i><i></i><i></i>',
  brook: () => `
    ${riverFlow()}
    <i class="pebbles far"></i><i class="pebbles bend"></i><i class="pebbles near"></i>`,
  waterwheel: () => sails,
  basket: () => repeat(5, (index) => `<i style="--n:${index}"></i>`),
  distress: () => '?',
  gem: () => '',
  chimes: () => piece('bell') + piece('bell warning'),
  banks: sceneStr => {
    const artifact = '<i class="artifact"></i>'
    const child = actor('child')
    return rim + rim + child + (sceneStr === 'roll' ? artifact : '') +
      `<i class="far-bank">${sceneStr === 'vanish' ? child : ''}${artifact}</i>`
  },
  channels: () => source + rim + rim + bullet,
  well: () => rim,
  thought: () => skyline() + '<i class="smokestack"></i>',
  blueprint: sceneStr => {
    if (sceneStr === 'drill' || sceneStr === 'memory') return `<i class="machine">${machine(false)}</i>`
    return machine(true)
  },
  portrait: mirrorGlass,
  volley: () => source + bullet,
  impact: () => '',
  portalpath: () => piece('portal square-rim moving') +
    `<i class="portal-grove">
      ${repeat(3, () => piece('tree'))}
      ${piece('tree')}${piece('portal square-rim')}${piece('tree')}
      ${piece('tree')}${piece('wind')}${piece('tree')}</i>`,
  pursuit: () => piece('tree') + piece('target') + actor('guard') + actor('soldier', { form: 'square' }),
  chase: () => piece('territory') + actor('guard') + actor('soldier', { form: 'square', damage: 3 }),
  partition: () => rock + slab + piece('target') + actor('guard'),
  orbit: () => repeat(15, (n) => `<i class="spoke" style="rotate:${(n + 3) * 20}deg">${bullet}</i>`),
  bar: () => piece('source beam', laser),
  siren: () => `
    <i class="propeller"></i><i class="propeller"></i>
    <i class="hull"><i class="visor"><i></i><i></i></i></i>`,
  branch: () => source + bullet.repeat(3),
  'lock-on': () => piece('wall battlement') + emitter('sniper') +
    piece('line') + piece('target') + actor('soldier', { form: 'square' }) + piece('bullet fast'),
  citadel: () => powerhouse() + drill + '<i class="sparks"></i>',
}

function prop(kindStr, worldObj, sceneStr) {
  const render = propRenderers[kindStr]
  const contents = render ? render(sceneStr, worldObj) : repeat(7, index => `<i style="--n:${index}"></i>`)
  return `<i class="prop ${kindStr}">${contents}</i>`
}

function performer(role, w, scene) {
  const [name, mood = ''] = role.split('.')
  let state = {}
  if (name === 'hero') {
    state = { ...w, carriesKey: scene === 'together', wearsFlower: scene === 'offering' || scene === 'celebration' }
  }
  if (name === 'mentor' && !['intercept', 'struck'].includes(scene)) state.form = w.warrior ?? 'square'
  if (name === 'veteran') state.form = 'square'
  if (name === 'young' && ['wound', 'corners', 'warhit'].includes(scene)) state.damage = 1
  if (name === 'child' && (scene === 'orchardpath' || (w.id === 'again' && ['welcome', 'reunion'].includes(scene)))) {
    state.carriesKey = true
  }
  const holdsKey = (name === 'mentor' && ['offeringkey', 'recognition', 'drill', 'drain'].includes(scene)) ||
    (name === 'hero' && ['upstream', 'fitkey', 'unveiled'].includes(scene))
  return `<i class="performer">${actor(name === 'veteran' ? 'mentor' : name, state, mood)}
    ${holdsKey ? '<b class="jewel"></b>' : ''}</i>`
}

class StoryPanel extends HTMLElement {
  configure(w, isAfter, index) {
    const list = scenes(w, isAfter)
    const [scene, ...roles] = list[index].split(' ')
    this.scene = scene
    const hint = instructions[scene]
    const valley = ['refill', 'valley', 'escapeview'].includes(scene)
    const sceneProps = props[scene].split(' ')
    const setting = scene === 'haven' ? 'city ruins' : valley ? 'wild village' :
      sceneProps.includes('basin') ? 'summit wild' : palette(w)
    this.className = setting + ' ' + scene + (hint ? ' training' : '')
    if (['intercept', 'struck', 'splinter'].includes(scene)) {
      const { kind, viaPortal } = w.warriorHit
      this.classList.add(`hit-${kind}`)
      if (viaPortal) this.classList.add('via-portal')
    }
    this.style.setProperty('--hue', heroColor(w.damage))
    this.classList.toggle('vista', sceneProps.includes('basin'))
    this.classList.toggle('planning', ['memory', 'fitkey', 'socket'].includes(scene))
    this.classList.toggle('riverside', roles.length > 0 && sceneProps.includes('brook') && !sceneProps.includes('banks'))
    const indoors = sceneProps.includes('room')
    const city = !indoors && this.classList.contains('city') &&
      !['valley', 'refill', 'escapeview', 'factory'].includes(scene)
    const cast = roles.map((role) => performer(role, w, scene))
    if (scene === 'withdraw') {
      const family = cast.splice(1)
      cast.push(`<i class="family">${family.join('')}</i>`)
    }
    const description = descriptions[scene] ?? hint
    this.innerHTML = `<section class="shot" aria-label="${w.name}, panel ${index + 1} of ${list.length}${description ? '. ' + description : ''}">
      ${indoors ? '' : sky(sceneProps.includes('sun'))}
      ${city ? skyline() : ''}
      ${indoors ? '' : `<i class="earth">${city ? '' : flowers(95, 21, 80)}</i>`}
      ${sceneProps.filter((kind) => kind !== 'sun').map((kind) => prop(kind, w, scene)).join('')}
      <i class="cast">${cast.join('')}</i>
      ${drift()}
    </section>
    <nav>${repeat(list.length, (i) => `<span class="${i === index ? 'current' : ''}"></span>`)}</nav>
    ${!isAfter && index + 1 < list.length ? '<button class="skip" aria-label="Skip to playing field" title="Skip to playing field (Esc)"><i></i></button>' : ''}
    <button class="next" aria-label="${index + 1 < list.length ? 'Next panel' : isAfter ? 'Continue' : 'Play stage'}"><i></i></button>`
  }
}
customElements.define('story-panel', StoryPanel)
