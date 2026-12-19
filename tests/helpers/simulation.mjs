import { createWorld, stageIds } from '../../js/levels.js'
import { CLICK, DIRECTIONS, step } from '../../js/simulation.js'

export function stageNumber(idStr) {
  const index = stageIds.indexOf(idStr)
  if (index < 0) throw Error(`Unknown stage: ${idStr}`)
  return index + 1
}

export function squareArena(...objectsArr) {
  const world = createWorld(stageNumber('survey'), 2)
  world.y = 7
  world.objects = objectsArr
  return world
}

export function ticks(worldObj, count, directionArr) {
  for (let i = 0; i < count; i++) step(worldObj, directionArr)
}

// One input per click, even when a stride on sticky ground takes two clicks.
export function playClicks(worldObj, pathStr) {
  for (const move of pathStr) {
    ticks(worldObj, CLICK, DIRECTIONS['RDLU'.indexOf(move)])
  }
}
