import { endingFor } from './forms.js'

// A panel names its composition, then its performers from left to right.
const introductions = {
  quarters: ['morning hero.sleep', 'tie hero.wave'],
  village: ['welcome gardener.wave hero.wave elder', 'worry hero.surprise parent.sad'],
  orchard: ['missing hero.sad parent.sad', 'stroll hero'],
  rabbit: ['roll', 'vanish hero.surprise'],
  stream: ['trinket child.surprise'],
  'way-back': ['orchardpath hero child.wave'],
  again: ['welcome child.wave hero.wave elder'],
  garden: ['together hero mentor'],
  outpost: ['lane young.wave', 'wound young.fear', 'corners young.surprise'],
  stones: ['crossing hero.surprise'],
  shrine: ['bells hero'],
  forest: ['watch'],
  mill: ['wheel hero.surprise', 'current hero'],
  aqueduct: ['transfer'],
  battlefield: [
    'memorial hero', 'morning young.sleep', 'welcome gardener.wave young.wave elder',
    'march young guard', 'warhit young.fear', 'smoke veteran.sad', 'memorial hero mentor.sad',
  ],
  hilltop: ['boundary'],
  railway: ['convoy guard guard', 'openingring'],
  floodgates: ['headwaters hero', 'reseal hero.sad'],
  gates: ['sweep hero'],
  survey: ['eye hero', 'alarm hero.fear guard guard'],
  fields: ['fields guard guard', 'pipes hero'],
  quarry: ['ram'],
  yard: ['factory guard guard', 'divide'],
  freight: ['haulage hero'],
  tower: ['crosshairs'],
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
    'drill hero.surprise mentor', 'drain hero.sad mentor.sad', 'match hero mentor', 'upstream hero mentor',
  ],
  hilltop: ['panorama'],
  quarry: ['memory hero.surprise', 'fitkey hero'],
  yard: ['unveiled hero.surprise'],
  tower: ['map hero', 'route hero.surprise', 'release hero'],
  heart: ['driven', 'collapse', 'blackout', 'refill', 'darkcity'],
  passage: ['freerivers hero', 'valley hero'],
}

const greeting = 'greeting mentor.wave hero.wave child.wave'
const endings = {
  circle: [
    'reunion hero.wave child.wave parent', 'offering child.wave hero',
    'celebration elder.giggling baker.wave parent.giggling child.giggling hero.wave mentor.giggling gardener.giggling neighbour.wave',
  ],
  square: [greeting, 'scars mentor hero', 'tea mentor hero', 'sunset mentor hero'],
  squareTriangle: [
    greeting, 'parting hero.wave mentor.wave', 'ascent hero.wave mentor.sad', 'overlook mentor.sad',
  ],
  triangle: ['drop parent.fear hero', 'shutters hero.sad', 'withdraw hero.sad child.wave parent', 'alone hero.sad'],
  ruins: [
    'drop parent.fear hero', 'withdraw hero.sad child.wave parent',
    'company hero.sad mentor.wave', 'outward hero mentor', 'haven hero mentor',
  ],
}
const departure = ['splinter mentor.sad', 'leave hero.sad mentor']
const events = {
  intercept: ['intercept hero.surprise mentor.sad', ...departure],
  struck: ['struck hero.surprise mentor.sad', ...departure],
  square: ['squareturn hero.surprise', ...introductions.F1],
  triangle: ['triangleturn hero.surprise', ...introductions.S1],
}

export function scenes(w, after = false) {
  if (w.event) return events[w.event]
  if (!after) return introductions[w.id] ?? []
  if (w.id === 'railway' && !w.warrior) return ['leave hero.wave mentor.wave']
  if (w.id === 'home') return endings[endingFor(w)]
  return interludes[w.id] ?? []
}
