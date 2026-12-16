export const TRIANGLE_DAMAGE = 5

export function heroShape(damage) {
  return damage >= TRIANGLE_DAMAGE ? 'triangle' : damage >= 2 ? 'square' : 'circle'
}

export function abilityName(damage) {
  return { circle: 'dash', square: 'force', triangle: 'shatter' }[heroShape(damage)]
}
