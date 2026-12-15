import { TRIANGLE_DAMAGE } from './forms.js'
import { abilityName, actor, controlLabel, cottage, drift, flowers, repeat, sky } from './art.js'
import { scenes } from './scenes.js'
import { palette, colors } from './stage.js'

export { scenes }

function skyline() {
  return `<i class="skyline">${repeat(15, (index) => `<i style="left:${index * 7}%;height:${28 + ((index * 29) % 66)}%"></i>`)}</i>`
}

const props = {
  morning: 'home sun',
  welcome: 'home',
  worry: 'home distress',
  missing: 'dream',
  tracks: 'footprints',
  trinket: 'brook gem',
  rescue: 'brook gem',
  recognition: 'gem distress',
  lesson: 'stones windtrail',
  haul: 'practice',
  reflect: 'practice',
  smash: 'practice',
  together: 'stones windtrail',
  crossing: 'stones',
  leaves: 'leafrain',
  vision: 'timegrid',
  marks: 'pinewood mark',
  watch: 'pinewood bug',
  wheel: 'waterwheel brook',
  current: 'brook',
  first: 'mark',
  panorama: 'towers train',
  eye: 'lens',
  alarm: 'siren',
  fields: 'farms',
  stumps: 'logs',
  rock: 'peak drill',
  crushed: 'debris',
  map: 'chart',
  route: 'chart routepath',
  memory: 'dream',
  factory: 'towers crane',
  drilling: 'drill',
  pipes: 'arches',
  power: 'arches battery',
  remains: 'wreck',
  toy: 'doll',
  convoy: 'train',
  chase: 'train',
  opening: 'peak fissure drill',
  shutdown: 'battery',
  relief: 'battery',
  signal: 'siren',
  collapse: 'debris drill',
  sealed: 'peak debris',
  retreat: 'peak train',
  valley: 'home sun',
  reunion: 'home',
  offering: 'gift',
  rest: 'oakshade gift',
  scars: 'sun',
  tea: 'cups',
  sunset: 'sun cups',
  drop: 'basket',
  shutters: 'home shutter',
  goodbye: 'doorway',
}

const instructions = {
  haul: 'Face a crate. Press Shift or tap Push to grab it, move to push or pull, then use Push again to let go.',
  reflect: 'Face an incoming shot. Press Shift or tap Push to send it back at an enemy.',
  smash: 'Press Shift or tap Destroy to charge up and break crates and cracked walls in the two tiles ahead.',
}

function practice(sceneStr, damage) {
  const action = `<kbd>${controlLabel('Shift', abilityName(damage))}</kbd>`
  const crate = '<i class="piece crate"><i></i></i>'
  const targets = {
    haul: crate,
    reflect: '<i class="piece bullet"><i></i></i>',
    smash: crate + '<i class="piece fragile"><i></i></i>',
  }
  return `
    <i class="prompt" aria-hidden="true">
      ${action}${sceneStr === 'haul' ? `<kbd>↔</kbd>${action}` : ''}
    </i>
    ${targets[sceneStr]}`
}

function prop(kindStr, damage, sceneStr) {
  const parts = {
    practice: () => practice(sceneStr, damage),
    home: () => cottage() + cottage(true) + cottage(),
    towers: skyline,
    dream: () => actor('child'),
    train: () => repeat(5, () => '<i></i>'),
    chart: () => '<i></i><i></i><i></i>',
    timegrid: () => `<kbd>${controlLabel('Space', 'pause')}</kbd><kbd>→</kbd><kbd>${controlLabel('Enter', 'confirm')}</kbd>`,
    windtrail: () => `<kbd>${controlLabel('Shift', abilityName(damage))}</kbd>`,
    cups: () => '<i></i><i></i>',
    brook: () => `
      <i class="flow">${repeat(9, (index) => `<i style="--n:${index}"></i>`)}</i>
      <i class="pebbles far"></i>
      <i class="pebbles bend"></i>
      <i class="pebbles near"></i>`,
    waterwheel: () => '<i class="sails"><i></i><i></i></i>',
    gift: () => '<i class="bloom"></i>',
    doll: () => actor('child'),
    basket: () => repeat(5, (index) => `<i style="--n:${index}"></i>`),
    doorway: () => '<i></i>',
    distress: () => '?',
  }
  return `<i class="prop ${kindStr}">${parts[kindStr]?.() ?? repeat(7, (idx) => `<i style="--n:${idx}"></i>`)}</i>`
}

class StoryPanel extends HTMLElement {
  configure(w, isAfter, index) {
    const list = scenes(w, isAfter)
    const [scene, ...roles] = list[index].split(' ')
    const isCity =
      w.stage >= 9 && w.stage < 20 && !['first', 'valley', 'memory', 'retreat', 'sealed'].includes(scene)
    const hint = instructions[scene]
    this.className = palette(w) + ' ' + scene + (hint ? ' training' : '')
    this.style.setProperty('--hue', colors[Math.min(w.damage - TRIANGLE_DAMAGE, 6)] ?? '#ffbf30')
    const sceneProps = props[scene].split(' ')
    this.innerHTML = `<section class="shot" aria-label="${w.name}, panel ${index + 1} of ${list.length}${hint ? '. ' + hint : ''}">
      ${sky(sceneProps.includes('sun'))}
      ${isCity ? skyline() : ''}
      <i class="earth">${isCity ? '' : flowers(95, 21, 80)}</i>
      ${sceneProps.filter((kind) => kind !== 'sun').map((kind) => prop(kind, w.damage, scene)).join('')}
      <i class="cast">
        ${roles
          .map((roleStr) => {
            const [name, mood] = roleStr.split('.')
            return `<i class="performer">${actor(name, name === 'hero' ? w : {}, mood ?? '')}</i>`
          })
          .join('')}
      </i>
      ${drift()}
    </section>
    <nav>${repeat(list.length, (i) => `<span class="${i === index ? 'current' : ''}"></span>`)}</nav>
    ${!isAfter && index + 1 < list.length ? '<button class="skip" aria-label="Skip to playing field" title="Skip to playing field (Esc)"><i></i></button>' : ''}
    <button class="next" aria-label="${index + 1 < list.length ? 'Next panel' : isAfter ? 'Continue' : 'Play stage'}"><i></i></button>`
  }
}
customElements.define('story-panel', StoryPanel)
