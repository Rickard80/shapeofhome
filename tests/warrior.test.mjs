import assert from 'node:assert/strict'
import test from 'node:test'
import { actor } from '../js/art.js'
import { createWorld } from '../js/levels.js'
import { CLICK, DIRECTIONS, step } from '../js/simulation.js'
import { playClicks, stageNumber, ticks } from './helpers/simulation.mjs'

// Render the real panel markup without a browser layout engine.
const elements = new Map()
globalThis.customElements = { define: (name, element) => elements.set(name, element) }
globalThis.HTMLElement = class {
  style = { setProperty() {} }
  classList = {
    add: name => { this.className += ' ' + name },
    contains: name => this.className.split(' ').includes(name),
    toggle() {},
  }
}
await import('../js/story.js')
const StoryPanel = elements.get('story-panel')

test('the hero carries the diamond through the shared Garden jump', () => {
  const panel = new StoryPanel()
  panel.configure(createWorld(stageNumber('garden')), false, 0)
  assert.equal(panel.scene, 'together')
  assert.equal(panel.innerHTML.match(/class="jewel"/g)?.length, 1)
  assert.ok(panel.innerHTML.includes(actor('hero', { carriesKey: true })))
})

// One character per click, with a dot for a wait. Watermill normally runs
// solo, but its spinner can also be exercised with a companion in the layout.
const routes = [
  ['outpost', 'RRR.....', 'shot', 'sentinel'],
  ['outpost', '...RRRR.', 'shot', 'sentinel', 'struck'],
  ['outpost', 'UUUURRR', 'emitter', 'sentinel'],
  ['stones', 'DDDDRRRRUR.', 'shot', 'sentinel'],
  ['stones', 'RRR', 'hole', 'hole'],
  ['shrine', 'RRRRRRRR', 'hole', 'hole'],
  ['forest', 'RRRRRDRRRRRUUUUULLLL', 'enemy', 'hunter'],
  ['forest', 'UUUUUURRUU', 'enemy', 'sleeper', 'struck'],
  ['mill', 'RRURRRRRDDL', 'shot', 'spinner'],
  ['mill', '...RRURRRRD', 'emitter', 'spinner'],
  ['aqueduct', 'UUR........', 'shot', 'sentinel'],
  ['aqueduct', 'RU.', 'shot', 'sentinel', 'intercept', true],
  ['aqueduct', 'RUR', 'shot', 'sentinel', 'struck', true],
  ['hilltop', 'RRRR', 'enemy', 'guardian'],
  ['railway', 'UUUUU', 'shot', 'ring'],
  ['railway', '.........UUUUUURR', 'emitter', 'ring'],
  ['railway', 'RRRRRRRRRRRRRR....', 'shot', 'ring'],
  ['railway', '..RRRRRRURRRRUU', 'emitter', 'ring'],
]

test('only the traveller faces the guardian and beam at City Gates', () => {
  // Count both clicks on the sticky tile at (5, 2). The beam sweeps the exit.
  const approach = 'UURRRRRRRDRRRRRRRR'
  for (const [path, damage] of [
    ['RRR', 1],
    [approach + 'D', 1],
    [approach + '..D', 1],
    [approach + '...D', 0],
  ]) {
    const w = createWorld(stageNumber('gates'), 0, 'square')
    playClicks(w, path)
    if (path.startsWith(approach)) assert.ok(w.done, path)
    assert.deepEqual([w.damage, w.warrior, w.event, w.followers.length], [damage, 'square', undefined, 0], path)
  }
})

test('the first hit selects the hazard, impact and transformation on each crossing', () => {
  for (const [id, path, kind, source, event = 'intercept', viaPortal = false] of routes) {
    const w = createWorld(stageNumber(id))
    const label = id + ' ' + path
    playClicks(w, path)
    assert.deepEqual([w.event, w.warrior, w.damage, w.followers.length], [event, 'triangle', 0, 0], label)
    assert.deepEqual(w.warriorHit, kind === 'shot' ? { kind, source, viaPortal } : { kind, source }, label)

    const panel = new StoryPanel()
    panel.configure(w, true, 0)
    assert.equal(panel.scene, event)
    assert.ok(panel.classList.contains('hit-' + kind))
    assert.match(panel.innerHTML, /mentor square sad" data-damage="2"/)
    const prop = kind === 'enemy' ? 'enemy ' + source : kind === 'hole' ? 'hole' : 'source ' + source
    assert.ok(panel.innerHTML.includes('class="piece ' + prop), label)
    const shots = kind === 'shot' ? (source === 'ring' ? 15 : 1) : 0
    assert.equal(panel.innerHTML.match(/class="piece bullet"/g)?.length ?? 0, shots, label)
    assert.equal(panel.innerHTML.includes('class="piece portal"'), viaPortal, label)
    assert.equal(panel.innerHTML.includes('class="laser"'), kind === 'beam', label)
    const first = panel.innerHTML
    panel.configure(w, true, 1)
    assert.ok(panel.classList.contains('hit-' + kind))
    assert.match(panel.innerHTML, /mentor triangle sad/)
    panel.configure(w, true, 2)
    assert.equal(panel.scene, 'leave')
    assert.ok(!panel.classList.contains('hit-' + kind))
    panel.configure(w, true, 0)
    assert.equal(panel.innerHTML, first)
  }
})

test('simultaneous hazards cannot replace the cause and the solo restart clears it', () => {
  const w = createWorld(stageNumber('stones'))
  w.x = 2
  ticks(w, CLICK / 2 - 1, DIRECTIONS[0])
  w.shots.push({ x: 2, y: w.y, vx: 0, vy: .01, age: 0, source: 'sentinel' })
  step(w)
  assert.equal(w.warriorHit.kind, 'hole')
  assert.equal(w.damage, 0)
  const solo = createWorld(w.stage, w.damage, w.warrior)
  assert.equal(solo.warriorHit, undefined)
  assert.equal(solo.followers.length, 0)
})
