import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { CLICK, TICKS_PER_SECOND } from '../js/simulation.js'

// Run the journey's input handlers and simulation without a browser renderer.
const elements = new Map()
globalThis.customElements = { define: (name, element) => elements.set(name, element) }
globalThis.HTMLElement = class {}
globalThis.HTMLButtonElement = class {}
globalThis.location = { hostname: 'example.test' }
globalThis.document = { createElement: () => ({ configure() {}, paint() {} }) }
await import('../js/app.js')
const HomeJourney = elements.get('home-journey')

function openStage(stage) {
  const game = new HomeJourney()
  game.music.muted = true
  game.confirm = { open: false }
  game.showScreen = () => {}
  game.world = createWorld(stage)
  game.play()
  return game
}

function tap(game, code) {
  game.keyDown({ code, preventDefault() {} })
  game.held.delete(code)
}

test('a short direction tap starts the crossing and moves one tile', () => {
  const game = openStage(1)
  assert.equal(game.paused, true)
  tap(game, 'ArrowRight')
  assert.equal(game.paused, false)
  game.elapsed = CLICK * 1000 / TICKS_PER_SECOND
  game.animateWorld(0)
  assert.equal(game.world.x, 1)
})

test('Shift starts the crossing and dashes on the same press', () => {
  const game = openStage(8)
  tap(game, 'ShiftRight')
  assert.equal(game.paused, false)
  assert.equal(game.world.move.dash, true)
})

test('manual pause survives loss of focus and discards hero inputs until Space', () => {
  const game = openStage(8)
  tap(game, 'Space')
  tap(game, 'Space')
  game.freeze()
  tap(game, 'KeyD')
  tap(game, 'ShiftLeft')
  assert.equal(game.paused, true)
  tap(game, 'Space')
  assert.equal(game.paused, false)
  assert.equal(game.buffer, null)
  assert.ok(!game.world.move)
  assert.equal(game.world.cooldown, 0)
})
