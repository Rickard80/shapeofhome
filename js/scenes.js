import { endingFor } from './forms.js'

// A panel names its composition, then its performers from left to right.
const introductions = {
  quarters: ['morning hero.sleep', 'tie hero.wave'],
  village: ['welcome gardener.wave hero.wave elder', 'worry hero.surprise parent.sad'],
  orchard: ['missing parent.sad hero.sad', 'latch hero'],
  rabbit: ['roll', 'vanish', 'emerge hero.surprise'],
  wells: ['pairs hero'],
  stream: ['trinket child.surprise'],
  'way-back': ['orchardpath hero child.wave'],
  again: ['welcome child.wave hero.wave elder'],
  garden: ['together hero mentor'],
  outpost: ['lane recruit.wave', 'wound recruit.fear', 'corners recruit.surprise'],
  stones: ['crossing hero.surprise'],
  shrine: ['bells hero'],
  forest: ['marks hero.surprise', 'watch'],
  mill: ['wheel hero.surprise', 'current hero'],
  aqueduct: ['transfer'],
  hilltop: ['boundary'],
  railway: ['convoy guard guard', 'openingring'],
  gates: ['sweep hero'],
  survey: ['eye hero', 'alarm hero.fear guard guard'],
  fields: ['fields guard guard', 'pipes hero'],
  quarry: ['ram'],
  yard: ['factory guard guard', 'divide'],
  tower: ['mirrorpath'],
  settlement: ['remains hero.sad', 'toy hero.sad', 'memory hero'],
  heart: ['opening hero.surprise', 'socket hero'],
  passage: ['escapeview hero'],
  home: ['welcome hero.wave'],
  F1: ['haul hero', 'reflect hero guard'],
  F2: ['span hero'],
  S1: ['smash hero'],
}
const interludes = {
  stream: ['rescue hero.wave child.wave'],
  again: [
    'reunion hero.wave child.wave parent', 'offeringkey child mentor.surprise', 'recognition hero mentor.fear',
    'drain hero.sad mentor.sad', 'match hero mentor', 'upstream hero.wave mentor',
  ],
  hilltop: ['panorama'],
  tower: ['map hero', 'route hero.surprise', 'socket hero'],
  heart: ['driven', 'collapse', 'blackout', 'refill', 'darkcity'],
  passage: ['valley hero'],
}
// The warrior keeps his own form in both versions of the tea scene.
const tea = ['greeting mentor.wave hero.wave child.wave', 'scars mentor hero', 'tea mentor hero', 'sunset mentor hero']
const endings = {
  circle: ['reunion hero.wave child.wave parent', 'offering child hero', 'rest hero.sleep'],
  square: tea,
  squareTriangle: tea,
  triangle: ['drop parent.fear hero', 'shutters hero.sad', 'withdraw hero.sad child.wave parent', 'alone hero.sad'],
  ruins: [
    'drop parent.fear hero', 'withdraw hero.sad child.wave parent',
    'company hero.sad mentor.wave', 'outward hero mentor', 'haven hero mentor',
  ],
}
const events = {
  intercept: ['intercept hero.surprise mentor', 'splinter mentor', 'leave hero.sad mentor'],
  struck: ['struck hero.surprise mentor', 'splinter mentor', 'leave hero.sad mentor'],
  square: ['squareturn hero.surprise', ...introductions.F1],
  triangle: ['triangleturn hero.surprise', ...introductions.S1],
}

export function scenes(w, after = false) {
  if (w.event) return events[w.event]
  if (!after) {
    if (w.id === 'battlefield') return [
      'memorial hero', 'morning young.sleep', 'welcome gardener.wave young.wave elder',
      'march young guard', 'warhit young.fear', 'smoke veteran.sad',
      w.warrior ? 'memorial hero.surprise' : 'memorial hero mentor.sad',
    ]
    return introductions[w.id] ?? []
  }
  if (w.id === 'gates' && !w.warrior) return ['farewell hero mentor.wave', 'leave hero.wave mentor']
  if (w.id === 'home') return endings[endingFor(w)]
  return interludes[w.id] ?? []
}
