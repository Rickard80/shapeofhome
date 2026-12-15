import { heroShape } from './forms.js'

// Each line is a shot, with the cast ordered from left to right.
const introductions = [
  ['morning hero.sleep', 'welcome gardener.wave hero.wave elder', 'worry hero.surprise parent.sad'],
  ['missing parent.sad hero.sad', 'tracks hero'],
  ['trinket child.surprise', 'rescue hero.wave child.wave'],
  ['recognition hero mentor.surprise', 'lesson mentor hero'],
  ['crossing mentor hero.surprise', 'together hero child'],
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
const dashPanels = new Set(['lesson', 'together'])
const interludes = {
  5: ['rescue hero.wave child.wave'],
  9: ['panorama'],
  18: ['shutdown hero', 'relief hero.sleep', 'signal'],
  19: ['sealed guard.sad guard', 'retreat', 'valley hero'],
}
const endings = {
  circle: ['reunion hero.wave child.wave parent', 'offering child hero', 'rest hero.sleep'],
  square: ['scars mentor hero', 'tea mentor hero', 'sunset mentor hero'],
  triangle: ['drop parent.fear hero', 'shutters hero.sad', 'goodbye child.wave hero.sad'],
}

const lessons = {
  square: ['haul mentor.wave hero', 'reflect mentor.wave hero guard'],
  triangle: ['smash mentor.wave hero'],
}

export function scenes(w, isAfter = false) {
  const shape = heroShape(w.damage)
  if (!isAfter) {
    const intro = introductions[w.stage - 1]
    if (shape === 'circle') return intro
    return intro.filter((panel) => !dashPanels.has(panel.split(' ')[0]))
  }
  if (w.stage === 20) return endings[shape]

  const usual = interludes[w.stage] ?? []
  if (!w.entryShape || shape === w.entryShape || !lessons[shape]) return usual
  return [...lessons[shape], ...usual]
}
