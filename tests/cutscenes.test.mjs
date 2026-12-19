import assert from 'node:assert/strict'
import test from 'node:test'
import { CLICK, DIRECTIONS, step } from '../js/simulation.js'
import { finalStage, stageOnRoute } from '../js/levels.js'
import { checkpoint, restoreWins } from '../js/save.js'

// Exercise the real journey transitions without painting the field or panels.
const elements = new Map()
globalThis.customElements = { define: (name, element) => elements.set(name, element) }
globalThis.HTMLElement = class {}
globalThis.location = { hostname: 'example.test' }
globalThis.history = { replaceState() {} }
globalThis.document = { createElement: () => ({ configure() {}, paint() {}, depart() {} }) }
await import('../js/app.js')
const HomeJourney = elements.get('home-journey')

function journey(circle = 1) {
  const game = new HomeJourney()
  game.music.muted = true
  game.main = {}
  game.showScreen = () => {}
  game.wins = { ...restoreWins(), circle }
  game.skipCutscenes = false
  const button = {
    classList: { contains: name => name === 'cutscenes' },
    dataset: {},
    hasAttribute: () => false,
    setAttribute(name, value) { this[name] = value },
  }
  game.querySelector = selector => selector === '.cutscenes' ? button : { setAttribute() {} }
  game.showTitle()
  const toggle = () => game.clickControl({ target: { closest: () => button } })
  return { game, button, toggle }
}

async function clear(game) {
  game.world.done = true
  await game.resolveStage()
}

test('Upstream leads into a playable village departure before the Garden', async () => {
  const { game } = journey()
  game.start(checkpoint(7, 0, 7))
  const home = game.world.exit
  await clear(game)
  for (let panel = 0; panel < 7; panel++) game.advance()

  const w = game.world
  assert.equal(w.id, 'quest')
  assert.deepEqual({ x: w.x, y: w.y }, home)
  assert.ok(game.paused && !game.story && !w.powers)
  assert.deepEqual(w.followers.map(f => f.role), ['mentor'])
  const villagers = w.objects.filter(o => o.kind === 'villager')
  assert.equal(villagers.length, 6)
  assert.ok(villagers.some(o => o.a === 'parent'))
  for (const move of 'UUURRURRRRR') {
    for (let tick = 0; tick < CLICK; tick++) step(w, DIRECTIONS['RDLU'.indexOf(move)])
  }
  assert.ok(w.done)
  assert.ok(villagers.find(o => o.a === 'child').greeted)
  await game.resolveStage()
  assert.equal(game.world.id, 'garden')
  assert.ok(game.world.powers)
  assert.equal(game.world.followers[0].role, 'mentor')
})

test('only a protected warrior gets a departure slide between Mountain Railway and Floodgates', async () => {
  for (const warrior of [null, 'triangle']) {
    const { game } = journey()
    game.start(checkpoint(18, 0, 18, { warrior }))
    await clear(game)
    assert.equal(game.record.stage, 19)
    assert.equal(game.record.warrior, warrior ?? 'square')
    if (!warrior) {
      assert.equal(game.world.id, 'railway')
      assert.ok(game.story && game.after)
      game.advance()
    }
    assert.equal(game.world.id, 'floodgates')
    assert.ok(game.story && !game.after)
    assert.equal(game.page, 0)
    game.advance()
    game.advance()
    assert.ok(game.view && !game.story)
    assert.equal(game.world.followers.length, 0)
    await clear(game)
    assert.equal(game.world.id, 'gates')
    assert.equal(game.world.warrior, warrior ?? 'square')
    assert.equal(game.world.followers.length, 0)
  }
})

test('clearing Cartographer’s Tower goes directly to the Heart introduction', async () => {
  const { game } = journey()
  game.start(checkpoint(stageOnRoute({ id: 'tower' })))
  game.advance()
  assert.ok(game.view)
  await clear(game)
  assert.equal(game.world.id, 'heart')
  assert.ok(game.story && !game.after)
  assert.equal(game.page, 0)
})

test('only a circle finish unlocks skipping, and cutscenes stay on until selected', async () => {
  const { game, button, toggle } = journey(0)
  for (const damage of [2, 1]) {
    assert.equal(button.hidden, true)
    toggle()
    game.start(checkpoint(finalStage, damage, finalStage, { warrior: 'square' }))
    await clear(game)
    assert.ok(game.story)
    while (game.story) game.advance()
  }
  assert.equal(button.hidden, false)
  assert.equal(button['aria-pressed'], 'false')
  game.start(checkpoint())
  assert.ok(game.story)
  toggle()
  assert.equal(button['aria-pressed'], 'true')
  assert.equal(game.story, null)
  assert.equal(game.record.seen, 1)
  assert.ok(game.paused)
  toggle()
  await clear(game)
  assert.ok(game.story)
  assert.equal(game.world.stage, 2)
})

test('skipping saves the next stage and counts the ending once, with replays still available', async () => {
  const { game, toggle } = journey()
  toggle()
  game.start(checkpoint(18))
  await clear(game)
  assert.equal(game.story, null)
  assert.deepEqual(game.record, checkpoint(19, 0, 19, { warrior: 'square' }))
  game.start(checkpoint(finalStage, 2, 0, { warrior: 'square' }))
  await clear(game)
  assert.equal(game.record, null)
  assert.equal(game.world, null)
  assert.equal(game.wins.square, 1)
  game.replayEnding('square')
  assert.ok(game.story)
  while (game.story) game.advance()
  assert.equal(game.wins.square, 1)
  assert.equal(game.skipCutscenes, true)
})

test('skipping warrior and transformation panels keeps the solo restart and playable lessons', async () => {
  const { game, toggle } = journey()
  toggle()
  game.start(checkpoint(10))
  Object.assign(game.world, { event: 'intercept', warrior: 'triangle' })
  await game.resolveStage()
  assert.equal(game.story, null)
  assert.equal(game.world.followers.length, 0)
  assert.equal(game.record.warrior, 'triangle')
  for (const [event, damage, rooms] of [['square', 2, ['F1', 'F2']], ['triangle', 5, ['S1']]]) {
    Object.assign(game.world, { event, damage })
    await game.resolveStage()
    for (const room of rooms) {
      assert.equal(game.story, null)
      assert.equal(game.world.id, room)
      assert.equal(game.record.lessonSeen, room)
      await clear(game)
    }
    assert.equal(game.world.stage, 10)
    assert.equal(game.world.damage, damage)
    assert.equal(game.record.pending, null)
    assert.ok(game.paused)
  }
})
