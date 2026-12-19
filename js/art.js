import { heroShape, SQUARE_DAMAGE, TRIANGLE_DAMAGE } from './forms.js'
export { heroShape, abilityName } from './forms.js'

export const repeat = (count, draw) => Array.from({ length: count }, (_, index) => draw(index)).join('')

export const drill = '<i class="borer"><i class="drill-head"></i></i>'
export const bedroomFurniture = '<i class="windowpane"></i><i class="bed"></i>'
export const sails = '<i class="sails"><i></i><i></i></i>'
export const emitterCore = '<i class="core"></i>'
export const laser = `<i class="laser"></i>${emitterCore}`

const triangleColors = ['#ef5945', '#e56570', '#cb648c', '#ab70ad', '#8979c6', '#708dd5', '#529fdb']
const wildThemes = new Set(['bedroom', 'village', 'orchard', 'stream', 'garden', 'falls', 'shrine', 'forest', 'mill', 'summit'])

export function heroColor(damage) {
  const index = Math.min(damage - TRIANGLE_DAMAGE, triangleColors.length - 1)
  return triangleColors[index] ?? '#ffbf30'
}

export function isWild(themeStr) {
  return wildThemes.has(themeStr)
}

export function palette(worldObj) {
  return `${worldObj.theme} ${isWild(worldObj.theme) ? 'wild' : 'city'} chapter-${worldObj.id}`
}

export function riverFlow() {
  return `<i class="flow">${repeat(9, (index) => `<i style="--n:${index}"></i>`)}</i>`
}

export function seedFor(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const actionIcons = { dash: '💨', force: '✋', shatter: '💥' }

export function controlLabel(key, action) {
  return `<span class="key-label">${key}</span><span class="touch-icon" aria-hidden="true">${actionIcons[action]}</span>`
}

export function actor(roleStr = 'hero', { damage = 0, triangleHits = 0, form, carriesKey = false, wearsFlower = false } = {}, moodStr = '') {
  const shapeStr = roleStr === 'mentor' ? 'square' : roleStr === 'guard' ? 'triangle' : 'circle'
  const formStr = form ?? (roleStr === 'hero' ? heroShape(damage) : shapeStr)
  const cracks = roleStr === 'mentor' ? 2 : formStr === 'triangle' ? triangleHits : formStr === 'square' ? Math.max(0, damage - SQUARE_DAMAGE) : damage
  return `<i class="actor ${roleStr} ${formStr} ${moodStr}" data-damage="${cracks}">
    <i class="shoe"></i><i class="shoe other"></i>
    <i class="body">
      <i class="skin">
        ${cracks ? '<i class="cracks"></i>' : ''}
        ${formStr === 'triangle' && cracks >= 2 ? '<i class="fractures"></i>' : ''}
        ${triangleHits >= 3 ? '<i class="fractures mirrored"></i>' : ''}
      </i>
      <i class="face"><i class="eyes"></i><i class="mouth"></i></i>
      <i class="scarf"><i></i></i><i class="${wearsFlower ? 'bloom gift' : 'sprig'}"></i>
    </i>
    ${carriesKey ? '<b class="jewel"></b>' : ''}
  </i>`
}

export function mirrorGlass() {
  return `<i class="glass">${actor('mentor')}</i>`
}

export const endingCards = {
  circle: { label: 'Circle with the villagers', damage: 0 },
  square: { label: 'Square with the square warrior', damage: SQUARE_DAMAGE, warrior: 'square' },
  squareTriangle: { label: 'Square stays home, triangle warrior climbs the mountain', damage: SQUARE_DAMAGE, warrior: 'triangle' },
  triangle: { label: 'Triangle alone', damage: TRIANGLE_DAMAGE },
  ruins: { label: 'Two triangles in the city ruins', damage: TRIANGLE_DAMAGE, warrior: 'triangle' },
}

// Even-odd fill leaves a small opening where the paired shapes interlock.
const hints = {
  circle: '<circle cx="32" cy="32" r="16"/>',
  square: '<path d="M11 11h26v26H11z M27 27h26v26H27z"/>',
  squareTriangle: '<path d="M9 12h28v28H9z M39 19l17 32H22z"/>',
  triangle: '<path d="M32 13L52 49H12z"/>',
  ruins: '<path d="M19 18L34 46H4z M45 18L60 46H30z"/>',
}

export function endingTiles(wins, finish, isLocal = false) {
  return Object.entries(endingCards).map(([id, { label, damage, warrior }]) => {
    const count = wins[id]
    if (id === 'ruins' && !count && !isLocal) return ''
    const hero = heroShape(damage)
    const state = !count ? 'locked' : finish === id && count === 1 ? 'reveal' : 'earned'
    const hint = state === 'locked' || (state === 'reveal' && id !== 'ruins')
      ? `<svg viewBox="0 0 64 64" aria-hidden="true">${hints[id]}</svg>`
      : ''
    const tile = `<button class="${state}" data-ending="${id}"`
    if (!count) {
      const shapes = warrior ? `${hero} and ${warrior}` : hero
      const action = isLocal ? 'Preview ending' : 'Undiscovered ending'
      return `${tile}${isLocal ? '' : ' disabled'} aria-label="${action}, ${shapes}">${hint}</button>`
    }
    const crowd = id === 'circle'
      ? `<i class="crowd">${['gardener', 'elder', 'baker', 'child'].map((role) => actor(role)).join('')}</i>`
      : ''
    return `${tile} aria-label="Replay ending, ${label}. Finishes: ${count}">
      ${crowd}${actor('hero', { form: hero })}${warrior ? actor('mentor', { form: warrior }) : ''}
      ${id === 'ruins' ? '<i class="camp-flame"></i>' : ''}
      <b>${count}</b>${hint}
    </button>`
  }).join('')
}

export function cottage(isMill = false) {
  return `<i class="cottage ${isMill ? 'mill' : ''}">
    <i class="chimney"></i><i class="roof"></i><i class="door"></i>
    ${isMill ? sails : '<i class="window"></i>'}
  </i>`
}

export function flowers(count, seed, height = 100) {
  const random = seedFor(seed)
  return repeat(count, () => {
    const bottom = random() * height
    const size = (0.3 + random()) * (1.3 - (bottom / height) * 0.8)
    const sizeClass = size >= 0.85 ? ' large' : ''
    return `<i class="bloom tint${Math.floor(random() * 6)}${sizeClass}" style="left:${random() * 100}%;bottom:${bottom}%;font-size:${size}em;rotate:${random() * 50 - 25}deg;animation-delay:-${random() * 5}s"></i>`
  })
}

function grove(left, bottom, size) {
  const random = seedFor(left + 81)
  return `<i class="grove" style="left:${left}%;bottom:${bottom}%;font-size:${size}em">
    ${repeat(7, (index) => `<i class="poplar" style="left:${index * 16}%;height:${2 + random() * 4}em"></i>`)}
  </i>`
}

function ridge(index) {
  const random = seedFor(index * 31)
  return `<i class="ridge range${index}">
    ${repeat(34, (tree) => `<i style="left:${3 * tree}%;height:${20 + random() * 95}%"></i>`)}
  </i>`
}

// The same distant landscape appears behind the title and every outdoor panel.
const landscape = `
    ${repeat(7, (index) => `<i class="cloud cloud${index}"></i>`)}
    <i class="flock">${repeat(5, (index) => `<i style="left:${[0, 4, 8, -3, 6][index]}em;top:${[3, 1, 2, 1, -1][index]}em"></i>`)}</i>
    ${repeat(3, ridge)}`

export function sky(withSun = false) {
  return `<i class="sky">
    ${withSun ? '<i class="prop sun"></i>' : ''}${landscape}
  </i>`
}

export function drift() {
  return `<i class="drift">${repeat(18, (index) => `<i style="left:${index * 6}%;animation-delay:-${index * 5.7}s;animation-duration:${9 + (index % 7)}s"></i>`)}</i>`
}

export function village() {
  return `<valley-art>
    ${sky()}
    <i class="meadow"></i><i class="river"></i>
    <i class="bank left-bank"></i><i class="bank right-bank"></i>
    ${grove(70, 36, 1.3)}${grove(4, 32, 1.7)}${grove(23, 31, 1.1)}
    <i class="hamlet">
      ${cottage(true)}${cottage()}${cottage()}${cottage()}${cottage()}
    </i>
    <i class="near-bank"></i>
    <i class="slope"><i class="track"></i>${flowers(235, 21, 97)}</i>
    <i class="hilltop">${flowers(260, 42, 97)}</i>
    <i class="foreground">${flowers(115, 32, 95)}</i>
    ${drift()}
  </valley-art>`
}
