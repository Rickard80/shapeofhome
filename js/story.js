import { abilityName, actor, controlLabel, cottage, drift, flowers, repeat, sky } from './art.js'
import { palette, colors } from './stage.js'

// Each line is a shot, with the cast ordered from left to right.
const introductions = [
  ['morning hero.sleep', 'welcome gardener.wave hero.wave elder', 'worry hero.surprise parent.sad'],
  ['missing parent.sad hero.sad', 'tracks hero'],
  ['trinket child.surprise', 'rescue hero.wave child.wave'],
  ['recognition hero mentor.surprise', 'lesson mentor hero'],
  ['crossing mentor hero.surprise', 'lesson hero child'],
  ['leaves mentor.sleep hero', 'vision mentor hero'],
  ['marks hero.surprise', 'watch hero.fear'],
  ['wheel hero.surprise', 'current hero'],
  ['first hero.surprise guard'],
  ['eye hero', 'alarm hero.fear guard guard'],
  ['fields guard guard', 'stumps hero.sad'],
  ['rock guard', 'crushed hero.fear'],
  ['map hero', 'route hero.surprise', 'memory hero.sad'],
  ['factory guard guard', 'drilling hero.surprise'],
  ['pipes hero', 'power guard'],
  ['remains hero.sad', 'toy hero.sad', 'memory hero'],
  ['convoy guard guard', 'chase hero child gardener'],
  ['opening hero.surprise'],
  ['collapse hero.fear'],
  ['welcome hero.wave'],
]
const interludes = {
  5: ['rescue hero.wave child.wave'],
  9: ['panorama'],
  18: ['shutdown hero', 'relief hero.sleep', 'signal'],
  19: ['sealed guard.sad guard', 'retreat', 'valley hero'],
}
const endings = [
  ['reunion hero.wave child.wave parent', 'offering child hero', 'rest hero.sleep'],
  ['scars mentor hero', 'tea mentor hero', 'sunset mentor hero'],
  ['drop parent.fear hero', 'shutters hero.sad', 'goodbye child.wave hero.sad'],
]

export function scenes(w, isAfter = false) {
  if (isAfter && w.stage === 20) return endings[w.damage < 2 ? 0 : w.damage === 2 ? 1 : 2]
  if (isAfter) return interludes[w.stage] ?? []
  return introductions[w.stage - 1]
}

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

function prop(kindStr, damage) {
  const parts = {
    home: () => cottage() + cottage(true) + cottage(),
    towers: skyline,
    dream: () => actor('child'),
    train: () => repeat(5, () => '<i></i>'),
    chart: () => '<i></i><i></i><i></i>',
    timegrid: () => `<kbd>${controlLabel('Space', 'pause')}</kbd><kbd>→</kbd><kbd>${controlLabel('Enter', 'confirm')}</kbd>`,
    windtrail: () => `<kbd>${controlLabel('Shift', abilityName(damage))}</kbd>`,
    cups: () => '<i></i><i></i>',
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
    this.className = palette(w) + ' ' + scene
    this.style.setProperty('--hue', colors[Math.min(w.damage - 3, 6)] ?? '#ffbf30')
    this.innerHTML = `<section class="shot" aria-label="${w.name}, panel ${index + 1} of ${list.length}">
      ${sky()}
      ${isCity ? skyline() : ''}
      <i class="earth">${isCity ? '' : flowers(95, 21, 80)}</i>
      ${props[scene].split(' ').map((kind) => prop(kind, w.damage)).join('')}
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
