// Coordinates are zero-based. Named rooms are also the stable save identities.
const column = (x, height, ...gaps) =>
  Array.from({ length: height }, (_, y) => [x, y]).filter(([, y]) => !gaps.includes(y))
const village = {
  theme: 'village', size: [9, 7],
  tree: [[2, 1], [3, 4], [5, 2], [6, 5]],
  villager: [[1, 2], [4, 5], [6, 1], [7, 4]],
}
const home = [1, 5]
const orchard = [8, 1]

const lostChild = [
  {
    id: 'quarters', name: 'Sleeping Quarters', theme: 'bedroom', destination: 'door',
    size: [7, 1], start: [0, 0], exit: [6, 0],
  },
  {
    ...village, id: 'village', name: 'Village',
    start: home, exit: orchard, destination: 'parent',
  },
  {
    id: 'orchard', name: 'Orchard', theme: 'orchard',
    size: [9, 7], start: [0, 3], exit: [8, 3], destination: 'path',
    tree: [[2, 0], [2, 1], [2, 3], [2, 5], [2, 6], [7, 1], [7, 5]],
    shallows: column(6, 7, 3), drawbridge: [[6, 3]], route: [[4, 5, 'bell']],
  },
  {
    id: 'rabbit', name: 'Rabbit Hole', theme: 'stream',
    size: [9, 1], start: [0, 0], exit: [8, 0],
    portal: [[2, 0, 0], [6, 0, 0]], shallows: [[3, 0], [4, 0], [5, 0]],
  },
  {
    id: 'stream', name: 'Stream', theme: 'stream',
    size: [9, 7], start: [0, 5], exit: [8, 5],
    shallows: [...column(3, 7, 2), ...column(6, 7, 4)],
    tree: [[1, 3], [7, 3]], route: [[5, 1, 'child']],
  },
  {
    id: 'way-back', name: 'The Way Back', theme: 'orchard',
    size: [11, 7], start: [10, 3], exit: [0, 1], escort: 'child',
    tree: [
      ...column(6, 7, 2 ), ...column(4, 7, 3),
      [8, 0], [9, 0], [10, 0], [8, 1], [10, 1], [8, 2], [10, 2],
      [8, 5], [2, 3], [1, 3], [2, 5], [5, 5], [5, 6],
    ],
    // The fourth coordinate is the last row of the moving entrance's sweep.
    portal: [[5, 0, 1, 4], [9, 1, 1]],
    wind: [[9, 2, 0, 1], [3, 3, 0, 1]],
  },
  {
    ...village, id: 'again', name: 'Home Again',
    start: orchard, exit: home, escort: 'child', destination: 'parent',
  },
]

const oldWarrior = [
  {
    ...village, id: 'quest', name: 'A New Quest',
    start: home, exit: orchard,
    villager: [...village.villager, [2, 3, 'child'], [2, 4, 'parent']],
  },
  {
    id: 'garden', name: 'Warrior’s Garden', theme: 'garden',
    size: [11, 1], start: [1, 0], exit: [10, 0],
    shallows: [[3, 0], [4, 0], [7, 0]], route: [[8, 0, 'bell']], drawbridge: [[9, 0]],
  },
  {
    id: 'outpost', name: 'Outpost', theme: 'garden',
    size: [9, 7], start: [1, 4], exit: [8, 4],
    sentinel: [[4, 0, 0, 1]], wall: [[2, 2], [3, 2], [5, 2], [6, 2], [3, 5], [5, 5]],
  },
  {
    id: 'stones', name: 'Stepping Stones', theme: 'falls',
    size: [11, 9], start: [0, 4], exit: [10, 4],
    sentinel: [[5, 8, 0, -1]], hole: [...column(3, 9, 8), ...column(7, 9, 0)],
    crate: [[2, 5], [6, 4]], route: [[5, 3]],
  },
  {
    id: 'shrine', name: 'Shrine', theme: 'shrine',
    size: [11, 9], start: [1, 7], exit: [10, 4],
    wall: [[2, 2], [3, 2], [4, 2], [4, 5], [5, 5], [6, 5]],
    hole: column(8, 9, 4), drawbridge: [[8, 4]], route: [[6, 1, 'bell'], [2, 6, 'bell']],
  },
  {
    id: 'forest', name: 'Whispering Forest', theme: 'forest',
    size: [13, 9], start: [1, 7], exit: [11, 1],
    tree: [[2, 2], [2, 3], [2, 4], [4, 6], [5, 6], [5, 2], [6, 2], [7, 2],
      [7, 4], [8, 4], [9, 4], [10, 6], [10, 7]],
    hunter: [[9, 2]], sleeper: [[5, 3]], route: [[6, 7]],
  },
  {
    id: 'mill', name: 'Watermill', theme: 'mill',
    size: [13, 9], start: [0, 4], exit: [12, 4],
    spinner: [[6, 4]],
    wind: [[3, 4, 0, 1], [3, 5, 0, 1], [3, 6, 0, 1], [9, 4, 0, -1], [9, 5, 0, -1], [9, 6, 0, -1]],
    wall: [...column(4, 9, 3, 4, 7), [2, 6], [2, 7], [3, 8], [7, 6], [7, 7]],
    route: [[3, 7], [8, 1]],
  },
  {
    id: 'aqueduct', name: 'Aqueduct', theme: 'water',
    size: [9, 7], start: [1, 3], exit: [7, 3],
    sentinel: [[2, 0, 0, 1]], portal: [[2, 2, 0], [6, 1, 0]],
    wall: [[4, 1], [4, 2], [4, 4], [4, 5]],
  },
  {
    id: 'battlefield', name: 'Battlefield', theme: 'shrine',
    size: [13, 9], start: [1, 2], exit: [12, 4],
    monument: [[1, 1]], spinner: [[3, 6], [10, 2]],
    sentinel: [[3, 0, 0, 1], [7, 8, 0, -1]], portal: [[3, 5, 0], [8, 1, 0]],
    fragile: [[4, 3], [4, 5], [9, 4], [9, 5]],
    hole: [[4, 1], [4, 6], [4, 7], [7, 3], [9, 1], [9, 8]],
    shallows: [[6, 4]],
    sticky: [...column(5, 9, 6, 6), ...column(6, 9, 11, 4, 5), ...column(7, 9, 3, 4, 5), ...column(8, 9, 1, 3, 4), [4, 2], [11, 5], [12, 5]],
    crate: [[1, 7], [0, 7]], 
  },
  {
    id: 'hilltop', name: 'Hilltop', theme: 'summit',
    size: [11, 8], start: [0, 3], exit: [10, 3],
    guardian: [[5, 3]], route: [[3, 3]],
    fragile: [[10, 0]],
    wall: [[3, 1], [7, 1], [5, 5]],
    shallows: [[5, 7]],
    sticky: [[8, 1], [10, 1]],
    crate: [[4, 5], [6, 5]],
    hole: [[5, 6], [9, 1]],
  },
  {
    id: 'railway', name: 'Mountain Railway', theme: 'rail', destination: 'lift',
    size: [15, 11], start: [0, 8], exit: [14, 2],
    ring: [[2, 2], [10, 5]], wall: [...column(5, 11, 7, 8), [1, 5], [2, 5],
      [6, 6], [7, 6], [8, 6], [11, 3], [12, 3]],
    route: [[4, 3], [11, 8]],
  },
]

const shapeOfHome = [
  {
    id: 'floodgates', name: 'Floodgates', theme: 'water',
    size: [15, 11], start: [0, 3], exit: [14, 7],
    shallows: [...column(3, 8), ...column(11, 3)],
    gate: [[3, 8], [11, 3]],
    hole: [...column(3, 11).slice(9), ...column(11, 11).slice(4)],
    waves: [[7, 0]], guardian: [[6, 6]],
    sticky: [[4, 2], [7, 5], [8, 5], [10, 7]],
    // Sweep outwards into the two channels, leaving the switch on firm ground.
    wind: [
      ...[4, 5, 7, 9].flatMap(y => [4, 5, 6].map(x => [x, y, -1, 0])),
      ...[8, 10].flatMap(y => [8, 9, 10].map(x => [x, y, 1, 0])),
      [10, 5, 1, 0],
    ],
    route: [[7, 8]],
  },
  {
    id: 'gates', name: 'City Gates', theme: 'survey', destination: 'lift',
    size: [15, 9], start: [0, 4], exit: [14, 4],
    guardian: [[4, 4]], beam: [[12, 4]], sleeper: [[7, 5]],
    sticky: [[3, 5], [5, 2], [8, 6], [12, 1], [14, 2]],
    wall: [...column(7, 9, 3, 4, 5), [10, 2], [10, 6], [13, 4]],
  },
  {
    id: 'survey', name: 'Survey Station', theme: 'survey', destination: 'lift',
    size: [15, 11], start: [1, 9], exit: [13, 1],
    ring: [[7, 5]], hunter: [[11, 5]], mimic: [[0, 1]],
    sticky: [[2, 2], [5, 9], [6, 6], [8, 5], [11, 6]],
    wall: [[3, 3], [3, 4], [3, 5], [3, 6], [6, 8], [7, 8], [9, 2], [9, 3], [9, 4], [11, 8], [12, 8]],
    route: [[1, 1], [12, 9]],
  },
  {
    id: 'quarry', name: 'Quarry', theme: 'quarry',
    size: [15, 11], start: [12, 3], exit: [0, 8],
    // The switch lines up the second charge after the turn.
    route: [[7, 8]], charger: [[8, 3], [2, 8]],
    fragile: [[10, 2], [10, 3], [10, 4]],
    sticky: [[11, 4], [9, 4], [6, 6], [7, 6], [5, 9]],
    crate: [[11, 7], [11, 8]],
    wall: [...column(10, 11, 2, 3, 4, 7, 8), ...column(4, 11, 7, 8, 9),
      [8, 5], [8, 6], [3, 7]],
  },
  {
    id: 'yard', name: 'Construction Yard', theme: 'yard', destination: 'lift',
    size: [15, 11], start: [1, 9], exit: [13, 1],
    split: [[8, 3]], crate: [[5, 6], [11, 9]],
    charger: [[12, 4]], fragile: [[12, 6]], hole: column(6, 11, 0, 10),
    sticky: [[4, 4], [7, 6], [8, 8], [11, 7]],
    wall: [[3, 6], [3, 7], [4, 8], [11, 4], [11, 5], [10, 6], [11, 6], [13, 6]],
    route: [[2, 3], [12, 8]],
  },
  {
    id: 'tower', name: 'Cartographer’s Tower', theme: 'tower', destination: 'lift',
    size: [13, 11], start: [6, 10], exit: [6, 0],
    sniper: [[2, 9], [12, 6]], split: [[6, 4]],
    sticky: [[3, 8], [5, 5], [7, 3], [9, 5], [11, 2]],
    wall: [[2, 10, 'battlement'], [12, 7, 'battlement'],
      [3, 7], [4, 7], [8, 7], [9, 7], [4, 2], [4, 3], [8, 2], [8, 3]],
    crate: [[4, 9], [9, 9]],
    route: [[1, 4], [10, 1]],
  },
  {
    id: 'heart', name: 'Heart of the City', theme: 'engine', destination: 'drive',
    size: [17, 13], start: [1, 11], exit: [8, 4],
    waves: [[14, 4]], beam: [[7, 8]], spinner: [[8, 5]], hunter: [[6, 12]],
    sticky: [[3, 8], [6, 4], [6, 5], [10, 7], [12, 3], [14, 10]],
    wall: [[10, 1], [9, 1], [9, 2], [5, 3], [4, 3], [11, 7], [11, 9], [10, 9], [5, 9], [5, 10]],
    hole: [[3, 12]], route: [[2, 10, 'socket'], [2, 1], [15, 11], [8, 4]],
  },
  {
    id: 'passage', name: 'Last Passage', theme: 'escape',
    size: [17, 11], start: [0, 5], exit: [16, 5],
    sentinel: [[3, 0, 0, 1]], sniper: [[8, 9]], beam: [[13, 5]],
    gate: [[5, 3], [5, 7], [10, 4], [10, 8]],
    crate: [[5,5]],
    fragile: [[10, 5]],
    sticky: [[4, 7], [6, 6], [8, 7], [9, 4], [12, 5]],
    wall: [...column(5, 11, 3, 5, 7), ...column(10, 11, 4, 5, 8)],
  },
  {
    ...village, id: 'home', name: 'Home', destination: 'door',
    start: orchard, exit: home, mentor: [[2, 5]],
  },
]

const rooms = {
  F1: {
    name: 'Storehouse', theme: 'yard', size: [9, 2], start: [1, 1], exit: [7, 1],
    wall: Array.from({ length: 9 }, (_, x) => [x, 0]).filter(([x]) => x !== 2 && x !== 3),
    crate: [[3, 1]],
  },
  F2: {
    name: 'Missing Span', theme: 'falls', size: [9, 1], start: [1, 0], exit: [7, 0],
    crate: [[3, 0]], hole: [[5, 0]],
  },
  S1: {
    name: 'The Breach', theme: 'quarry', size: [9, 1], start: [1, 0], exit: [7, 0],
    fragile: [[4, 0]],
  },
}

const campaign = [lostChild, oldWarrior, shapeOfHome].flatMap((act, i) =>
  act.map((layout) => ({ ...layout, act: i + 1 })),
)
export const stageIds = campaign.map(({ id }) => id)
export const firstSoloStage = campaign.findIndex(({ act }) => act === 3) + 1
export const finalStage = campaign.length

// A fresh circle reaches Watermill only if the warrior has already left.
export const stageChoices = campaign.map(({ id, name, act }, index) => ({
  stage: index + 1, name, act,
  warrior: id === 'mill' ? 'triangle' : act === 3 ? 'square' : null,
}))

// Both paths use the same stage numbers in the picker. Saves follow their stable IDs.
const mainRoute = stageIds.filter(id => id !== 'mill')
const soloRoute = mainRoute.map(id => id === 'battlefield' ? 'mill' : id)

export function stageOnRoute({ id, warrior }, offset = 0) {
  const route = warrior === 'triangle' ? soloRoute : mainRoute
  // Older saves can still be on Watermill before Aqueduct, or Battlefield alone.
  if (id === 'mill' && warrior !== 'triangle') id = 'aqueduct'
  if (id === 'battlefield' && warrior === 'triangle') id = 'mill'
  const index = route.indexOf(id)
  if (index < 0 || !route[index + offset]) throw Error('Invalid campaign stage')
  return stageIds.indexOf(route[index + offset]) + 1
}

export function createWorld(stage, damage = 0, warrior = null) {
  const lesson = Object.hasOwn(rooms, stage)
  const {
    id = stage, name, theme, act, size: [width, height], start: [x, y], exit, route = [],
    destination = act === 3 || lesson ? 'lift' : 'path', escort, ...groups
  } = lesson ? rooms[stage] : campaign[stage - 1]
  const objects = []
  for (const [kind, positions] of Object.entries(groups)) {
    for (const [x, y, a, b] of positions) {
      const obj = { kind, id: objects.length, x, y, a, b, homeX: x, homeY: y, timer: 0 }
      if (kind === 'portal' && b > y) obj.sweep = b - y
      objects.push(obj)
    }
  }
  const role = act === 2 && !warrior ? 'mentor' : escort
  return {
    stage, id, name, theme, act, lesson, width, height, damage, warrior, destination,
    powers: lesson || (act !== 1 && theme !== 'village'),
    dangerous: !lesson && act !== 1 && theme !== 'village' && id !== 'garden',
    triangleHits: 0, objects, x, y,
    exit: { x: exit[0], y: exit[1] },
    route: route.map(([x, y, role]) => ({ x, y, role })),
    followers: role ? [{ x, y, role }] : [],
    tick: 0, facing: [exit[0] < x ? -1 : 1, 0], next: 0, done: false,
    cooldown: 0, charge: 0, immune: 0, shots: [], effects: [], history: [], serial: 1000,
  }
}
