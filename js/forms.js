export const TRIANGLE_DAMAGE = 5

export function heroShape(damage) {
  return damage >= TRIANGLE_DAMAGE ? 'triangle' : damage >= 2 ? 'square' : 'circle'
}

export function endingFor({ damage, warrior }) {
  const form = heroShape(damage)
  if (warrior === 'triangle') {
    if (form === 'square') return 'squareTriangle'
    if (form === 'triangle') return 'ruins'
  }
  return form
}

export function abilityName(damage) {
  return { circle: 'dash', square: 'force', triangle: 'shatter' }[heroShape(damage)]
}
