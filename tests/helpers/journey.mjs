// Run the real input and transition handlers with stand-ins for browser views.
const elements = new Map()
globalThis.customElements = { define: (nameStr, elementClass) => elements.set(nameStr, elementClass) }
globalThis.HTMLElement = class {}
globalThis.HTMLButtonElement = class {}
globalThis.location = { hostname: 'example.test' }
globalThis.history = { replaceState() {} }
globalThis.document = { createElement: () => ({ configure() {}, paint() {}, depart() {} }) }
await import('../../js/app.js')
const HomeJourney = elements.get('home-journey')

export function createJourney() {
  const game = new HomeJourney()
  game.music.muted = true
  game.confirm = { open: false }
  game.main = {}
  game.showScreen = () => {}
  return game
}
