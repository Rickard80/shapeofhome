export const SQUARE_DAMAGE = 2
export const TRIANGLE_DAMAGE = 5
const abilities = { circle: 'dash', square: 'force', triangle: 'shatter' }

export function heroShape(damage) {
  return damage >= TRIANGLE_DAMAGE ? 'triangle' : damage >= SQUARE_DAMAGE ? 'square' : 'circle'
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
  return abilities[heroShape(damage)]
}
