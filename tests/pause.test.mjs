import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../js/levels.js'
import { CLICK, TICKS_PER_SECOND } from '../js/simulation.js'
import { createJourney } from './helpers/journey.mjs'

function openStage(stage) {
  const game = createJourney()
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

test('a held direction resumes when the more recent key is released', () => {
  const game = openStage(2)
  const advance = () => {
    game.elapsed = CLICK * 1000 / TICKS_PER_SECOND
    game.animateWorld(0)
    return [game.world.x, game.world.y]
  }
  game.keyDown({ code: 'ArrowRight', preventDefault() {} })
  game.keyDown({ code: 'ArrowUp', preventDefault() {} })
  assert.deepEqual(advance(), [1, 4])
  assert.deepEqual(advance(), [1, 3])
  game.held.delete('ArrowUp')
  assert.deepEqual(advance(), [2, 3])
})

test('Shift starts the crossing and dashes on the same press', () => {
  const game = openStage(9)
  tap(game, 'ShiftRight')
  assert.equal(game.paused, false)
  assert.equal(game.world.move.dash, true)
})

test('manual pause survives loss of focus and discards hero inputs until Space', () => {
  const game = openStage(9)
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
