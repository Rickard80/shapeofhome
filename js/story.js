import { TRIANGLE_DAMAGE } from './forms.js'
import { abilityName, actor, controlLabel, cottage, drift, flowers, repeat, riverFlow, sky } from './art.js'
import { scenes } from './scenes.js'
import { palette, colors } from './stage.js'

export { scenes }

function skyline() {
  return `<i class="skyline">${repeat(15, (index) => `<i style="left:${index * 7}%;height:${28 + ((index * 29) % 66)}%;--n:${index}"></i>`)}</i>`
}

const props = {
  morning: 'room', tie: 'room', welcome: 'home brook', worry: 'home distress',
  missing: 'dream', roll: 'brook banks', vanish: 'brook banks',
  trinket: 'brook gem', rescue: 'brook gem', crossing: 'stones', orchardpath: 'portalpath',
  reunion: 'home brook', offeringkey: 'brook', recognition: 'thought', drill: 'blueprint',
  drain: 'brook', match: 'blueprint', upstream: 'brook', together: 'stones windtrail',
  lane: 'volley', wound: 'volley', corners: 'volley', bells: 'chimes',
  marks: 'pinewood mark', watch: 'pursuit', wheel: 'waterwheel brook',
  current: 'brook', transfer: 'channels', memorial: 'portrait',
  march: 'debris', warhit: 'volley', smoke: 'debris', boundary: 'chase',
  panorama: 'towers train', convoy: 'train', openingring: 'orbit', sweep: 'bar',
  eye: 'lens', alarm: 'siren', fields: 'farms brook', pipes: 'arches brook', ram: 'partition',
  factory: 'towers crane', divide: 'branch', mirrorpath: 'ricochet',
  map: 'chart', route: 'chart routepath', memory: 'dream', remains: 'wreck', toy: 'doll',
  opening: 'peak fissure drill', socket: 'blueprint', driven: 'blueprint',
  collapse: 'citadel debris', blackout: 'ruinbase', darkcity: 'ruinbase', refill: 'brook',
  escapeview: 'debris brook', valley: 'home sun brook',
  intercept: 'volley', struck: 'volley', splinter: 'impact', leave: 'well', farewell: 'towers',
  squareturn: 'impact', triangleturn: 'impact', haul: 'practice', reflect: 'practice',
  smash: 'practice', span: 'practice', offering: 'gift', rest: 'oakshade gift',
  greeting: 'home brook', scars: 'sun', tea: 'brook cups', sunset: 'sun brook cups',
  drop: 'basket', shutters: 'home shutter', withdraw: 'doorway', alone: 'brook',
  company: 'brook', outward: 'home towers', haven: 'ruinbase campfire',
}

const instructions = {
  haul: 'Use Force to grip a crate, move with it, then use Force to release it.',
  reflect: 'Face a shot and use Force to send it back.',
  span: 'Push the crate towards the pit with Force.',
  smash: 'Charge Shatter, then face the cracked slab at release.',
}
const piece = (kind, contents = '<i></i>') => `<i class="piece ${kind}">${contents}</i>`
const source = piece('source sentinel', '<i class="core"></i>')
const bullet = piece('bullet')
const rim = piece('portal')
const rock = piece('wall')
const slab = piece('fragile')
const crate = piece('crate')

function practice(scene, damage) {
  const action = `<kbd>${controlLabel('Shift', abilityName(damage))}</kbd>`
  const targets = { haul: crate, reflect: bullet, smash: rock + slab, span: piece('hole') + crate }
  return `<i class="prompt" aria-hidden="true">
      ${action}${scene === 'haul' ? `<kbd>← ↑</kbd>${action}` : ''}
    </i>${targets[scene]}`
}

function prop(kind, damage, scene) {
  const parts = {
    practice: () => practice(scene, damage),
    room: () => '<i class="windowpane"></i><i class="bed"></i>',
    home: () => cottage() + cottage(true) + cottage(),
    towers: skyline,
    dream: () => actor('child'),
    train: () => repeat(5, () => '<i></i>'),
    chart: () => '<i></i><i></i><i></i>',
    windtrail: () => `<kbd>${controlLabel('Shift', 'dash')}</kbd>`,
    cups: () => '<i></i><i></i>',
    campfire: () => '<i></i><i></i><i></i>',
    brook: () => `
      ${riverFlow()}
      <i class="pebbles far"></i><i class="pebbles bend"></i><i class="pebbles near"></i>`,
    waterwheel: () => '<i class="sails"><i></i><i></i></i>',
    gift: () => '<i class="bloom"></i>',
    doll: () => actor('child'),
    basket: () => repeat(5, (index) => `<i style="--n:${index}"></i>`),
    doorway: () => '<i></i>',
    distress: () => '?',
    gem: () => '',
    chimes: () => piece('bell') + piece('bell warning'),
    banks: () => {
      const artifact = '<i class="artifact"></i>'
      const child = actor('child')
      return rim + rim + child + (scene === 'roll' ? artifact : '') +
        `<i class="far-bank">${scene === 'vanish' ? child : ''}${artifact}</i>`
    },
    channels: () => source + rim + rim + bullet,
    well: () => rim,
    thought: () => skyline() + '<i class="smokestack"></i>',
    blueprint: () => {
      const key = scene === 'drill' ? '' : '<i class="key-stone"></i>'
      const machine = `<i class="motor"><i class="slot"></i>${key}</i><i class="drill-head"></i>`
      return scene === 'drill' ? `<i class="machine">${machine}</i>` : machine
    },
    portrait: () => actor('mentor'),
    volley: () => source + bullet,
    impact: () => '',
    portalpath: () => piece('portal square-rim moving') +
      `<i class="portal-grove">
        ${repeat(3, () => piece('tree'))}
        ${piece('tree')}${piece('portal square-rim')}${piece('tree')}
        ${piece('tree')}${piece('wind')}${piece('tree')}</i>`,
    pursuit: () => piece('tree') + piece('target') + actor('guard') + actor('soldier', { form: 'square' }),
    chase: () => piece('territory') + actor('guard') + piece('runner', '<i class="bug"></i>'),
    partition: () => rock + slab + piece('target') + actor('guard'),
    orbit: () => repeat(15, (n) => `<i class="spoke" style="rotate:${(n + 3) * 20}deg">${bullet}</i>`),
    bar: () => piece('source beam', '<i class="laser"></i><i class="core"></i>'),
    branch: () => source + bullet.repeat(3),
    ricochet: () => source + piece('mirror') + bullet + actor('soldier', { form: 'square' }),
    citadel: () => '<i class="drill-head"></i><i class="facade"></i><i class="facade"></i>',
  }
  return `<i class="prop ${kind}">${parts[kind]?.() ?? repeat(7, (idx) => `<i style="--n:${idx}"></i>`)}</i>`
}

function performer(role, w, scene) {
  const [name, mood = ''] = role.split('.')
  let state = {}
  if (name === 'hero') state = w
  if (name === 'mentor' && !['intercept', 'struck'].includes(scene)) state.form = w.warrior ?? 'square'
  if (name === 'veteran' || scene === 'corners') state.form = 'square'
  if (scene === 'wound' || scene === 'warhit') state.damage = 1
  if (name === 'child' && (scene === 'orchardpath' || (w.id === 'again' && ['welcome', 'reunion'].includes(scene)))) {
    state.carriesKey = true
  }
  const holdsKey = (name === 'mentor' && ['offeringkey', 'recognition', 'drill', 'drain'].includes(scene)) ||
    (name === 'hero' && scene === 'upstream')
  return `<i class="performer">${actor(name === 'veteran' ? 'mentor' : name, state, mood)}
    ${holdsKey ? '<b class="jewel"></b>' : ''}</i>`
}

class StoryPanel extends HTMLElement {
  configure(w, isAfter, index) {
    const list = scenes(w, isAfter)
    const [scene, ...roles] = list[index].split(' ')
    this.scene = scene
    const hint = instructions[scene]
    const valley = ['refill', 'valley', 'escapeview', 'memory'].includes(scene)
    const setting = scene === 'haven' ? 'city ruins' : valley ? 'wild village' : palette(w)
    this.className = setting + ' ' + scene + (hint ? ' training' : '')
    this.style.setProperty('--hue', colors[Math.min(w.damage - TRIANGLE_DAMAGE, 6)] ?? '#ffbf30')
    const sceneProps = props[scene].split(' ')
    this.classList.toggle('riverside', roles.length > 0 && sceneProps.includes('brook') && !sceneProps.includes('banks'))
    const indoors = sceneProps.includes('room')
    const city = !indoors && this.classList.contains('city') &&
      !['valley', 'memory', 'refill', 'escapeview', 'factory', 'farewell'].includes(scene)
    this.innerHTML = `<section class="shot" aria-label="${w.name}, panel ${index + 1} of ${list.length}${hint ? '. ' + hint : ''}">
      ${indoors ? '' : sky(sceneProps.includes('sun'))}
      ${city ? skyline() : ''}
      ${indoors ? '' : `<i class="earth">${city ? '' : flowers(95, 21, 80)}</i>`}
      ${sceneProps.filter((kind) => kind !== 'sun').map((kind) => prop(kind, w.damage, scene)).join('')}
      <i class="cast">${roles.map((role) => performer(role, w, scene)).join('')}</i>
      ${drift()}
    </section>
    <nav>${repeat(list.length, (i) => `<span class="${i === index ? 'current' : ''}"></span>`)}</nav>
    ${!isAfter && index + 1 < list.length ? '<button class="skip" aria-label="Skip to playing field" title="Skip to playing field (Esc)"><i></i></button>' : ''}
    <button class="next" aria-label="${index + 1 < list.length ? 'Next panel' : isAfter ? 'Continue' : 'Play stage'}"><i></i></button>`
  }
}
customElements.define('story-panel', StoryPanel)
