import { actor, heroShape, village } from './art.js'
import { createWorld } from './levels.js'
import {
  step,
  ability,
  abilityReady,
  canPlan,
  needsRetry,
  preview,
  inspectEnemy,
  stepInspection,
  sources,
  TICKS_PER_SECOND,
  CLICK,
  DIRECTIONS,
} from './simulation.js'
import { preferLandscape, Soundtrack } from './platform.js'
import { checkpoint, openProfile, shapes } from './save.js'
import { scenes } from './story.js'
import './stage.js'

class TitleScreen extends HTMLElement {
  connectedCallback() {
    if (this.children.length) return
    this.innerHTML = `${village()}
      <h1>The Shape<span><em>of</em> Home</span><i class="sprig"></i></h1>
      <nav>
        <button class="play" aria-label="Play"><i></i></button>
        <button class="new" aria-label="New journey" hidden>↻</button>
      </nav>
      <button class="traveller" aria-label="Make the circle giggle">${actor()}</button>`
  }

  giggle() {
    const circle = this.querySelector('.traveller')
    if (circle.classList.contains('giggling')) return false
    circle.classList.add('giggling')
    circle.addEventListener('animationend', () => circle.classList.remove('giggling'), { once: true })
    return true
  }
}
customElements.define('title-screen', TitleScreen)

class GameTools extends HTMLElement {
  connectedCallback() {
    if (this.children.length) return
    this.innerHTML = `<button class="music" aria-label="Mute music"><i></i></button>
      <button class="sound" aria-label="Mute all sound"><i></i></button>
      <button class="full" aria-label="Fullscreen"><i></i></button>`
  }
}
customElements.define('game-tools', GameTools)

class FinishTally extends HTMLElement {
  update(wins) {
    const earned = shapes.filter((shape) => wins[shape] > 0)
    this.hidden = !earned.length
    this.innerHTML = earned
      .map(
        (shape) =>
          `<span role="img" data-form="${shape}" aria-label="Finishes as a ${shape}: ${wins[shape]}">${wins[shape]}</span>`,
      )
      .join('')
  }
}
customElements.define('finish-tally', FinishTally)

const keys = new Map([
  ['ArrowRight', 0],
  ['ArrowDown', 1],
  ['ArrowLeft', 2],
  ['ArrowUp', 3],
  ['KeyD', 0],
  ['KeyS', 1],
  ['KeyA', 2],
  ['KeyW', 3],
])
const frameTime = 1000 / TICKS_PER_SECOND
// Allow 1 ms for rounded frame timestamps. Still deduct a full tick to avoid drift.
const tickThreshold = frameTime - 1

class HomeJourney extends HTMLElement {
  music = new Soundtrack()
  held = new Map()
  elapsed = 0
  impactUntil = 0
  paused = true
  connectedCallback() {
    this.listeners = new AbortController()
    const options = { signal: this.listeners.signal }
    if (!this.main) {
      this.innerHTML = `<main aria-label="The Shape of Home"></main>
        <finish-tally hidden></finish-tally>
        <game-tools></game-tools>
        <dialog aria-label="Restart journey?">
          <form method="dialog"><nav>
            <button value="cancel" aria-label="Keep journey" autofocus>×</button>
            <button value="new" aria-label="Start over">↻</button>
          </nav></form>
        </dialog>
        <output role="status"></output>`
      this.main = this.querySelector('main')
      this.confirm = this.querySelector('dialog')
      this.tally = this.querySelector('finish-tally')
      this.record = profile?.data.record ?? null
      this.wins = profile?.data.wins ?? { circle: 0, square: 0, triangle: 0 }
      this.tally.update(this.wins)
      this.music.muted = profile?.data.muted ?? false
      this.music.musicMuted = profile?.data.musicMuted ?? false
      if (!profile) this.notice('Encrypted storage unavailable. Progress lasts for this tab.')
      const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
      if (location.hash === '#play') this.openField()
      else if (reload && this.record && location.hash === '#journey') this.start(this.record)
      else this.showTitle()
    }
    window.addEventListener(
      'hashchange',
      () => {
        if (location.hash === '#play') this.openField()
      },
      options,
    )
    this.updateSound()
    this.confirm.addEventListener(
      'close',
      () => {
        if (this.confirm.returnValue === 'new') this.beginJourney(checkpoint())
      },
      options,
    )
    this.addEventListener('click', (e) => this.clickControl(e), options)
    this.addEventListener(
      'pointerdown',
      (e) => {
        const button = e.target.closest('[data-dir]')
        if (button) {
          this.music.enable()
          button.setPointerCapture(e.pointerId)
          this.direction(e.pointerId, Number(button.dataset.dir))
        }
      },
      options,
    )
    for (const event of ['pointerup', 'pointercancel']) {
      window.addEventListener(event, (e) => this.held.delete(e.pointerId), options)
    }
    window.addEventListener('keydown', (e) => this.keyDown(e), options)
    window.addEventListener('keyup', (e) => this.held.delete(e.code), options)
    window.addEventListener('blur', () => this.freeze(), options)
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) {
          this.freeze()
          this.music.ctx?.suspend()
        } else if (!this.music.muted) this.music.ctx?.resume().catch(() => {})
      },
      options,
    )
    this.last = performance.now()
    this.frame = requestAnimationFrame((time) => this.loop(time))
    this.setAttribute('ready', '')
  }

  disconnectedCallback() {
    this.listeners.abort()
    cancelAnimationFrame(this.frame)
    this.music.ctx?.suspend()
    this.freeze()
  }

  notice(messageStr) {
    this.querySelector('output').textContent = messageStr
  }

  store(record) {
    this.record = record
    this.persist({ record })
  }

  async persist(change) {
    if (!profile) return
    try {
      const data = await profile.update(change)
      if (change.finish) {
        this.wins = data.wins
        this.tally.update(this.wins)
      }
    } catch {
      this.notice('Storage unavailable. Progress lasts for this tab.')
    }
  }

  showTitle() {
    history.replaceState(null, '', location.pathname + location.search)
    this.inspection = null
    this.view = null
    this.world = null
    this.story = null
    this.main.innerHTML = '<title-screen></title-screen>'
    this.querySelector('.new').hidden = !this.record
    this.querySelector('.play').setAttribute('aria-label', this.record ? 'Continue journey' : 'Play')
  }

  openField() {
    const record = this.record ?? checkpoint()
    this.start({ ...record, seen: record.stage })
  }

  beginJourney(record) {
    preferLandscape()
    this.start(record)
  }

  start(record) {
    this.inspection = null
    history.replaceState(null, '', '#journey')
    this.record = record
    this.world = createWorld(record.stage, record.damage, record.entryShape)
    this.paused = true
    this.held.clear()
    this.buffer = null
    this.plan = null
    this.impactUntil = 0
    this.view = null
    if (record.seen === record.stage) this.play()
    else {
      this.store(record)
      this.showScene(false, 0)
    }
  }

  showScene(isAfter, index) {
    this.held.clear()
    this.view = null
    this.music.cue('panel')
    this.story = document.createElement('story-panel')
    this.after = isAfter
    this.page = index
    this.story.configure(this.world, isAfter, index)
    this.main.replaceChildren(this.story)
  }

  advance() {
    const w = this.world
    if (this.page + 1 < scenes(w, this.after).length) this.showScene(this.after, this.page + 1)
    else if (this.after) this.nextStage()
    else this.play()
  }

  play() {
    this.story = null
    this.freeze()
    this.view = document.createElement('stage-view')
    this.view.configure(this.world)
    this.main.replaceChildren(this.view)
    this.store({ ...this.record, seen: this.world.stage })
  }

  resolveStage() {
    if (needsRetry(this.world)) {
      this.retryStage()
      return
    }
    if (!this.world.done) return
    this.paused = true
    if (this.world.stage === 20 && this.record) {
      const finish = heroShape(this.world.damage)
      this.record = null
      this.wins[finish]++
      this.tally.update(this.wins)
      this.persist({ finish })
    }
    this.music.cue('goal')
    if (scenes(this.world, true).length) this.showScene(true, 0)
    else this.nextStage()
  }

  async retryStage() {
    const { stage, damage, patrolHit, entryShape } = this.world
    const previous = this.view
    this.freeze()
    if (patrolHit) this.music.cue('hit')
    await previous.transitionRetry('close', patrolHit ? '.patrol' : '.player')
    if (this.view !== previous) return
    // A retry keeps damage, but the lesson still belongs to the whole stage.
    this.start({ ...checkpoint(stage, damage, stage), entryShape })
    await this.view.transitionRetry('open', '.player')
  }

  nextStage() {
    const { stage, damage } = this.world
    if (stage === 20) {
      this.showTitle()
      return
    }
    this.start(checkpoint(stage + 1, damage, stage))
  }

  updateSound() {
    const master = this.querySelector('.sound')
    master.setAttribute('aria-pressed', String(this.music.muted))
    master.title = this.music.muted ? 'Unmute all sound' : 'Mute all sound'
    const music = this.querySelector('.music')
    music.setAttribute('aria-pressed', String(this.music.musicMuted))
    music.title = this.music.musicMuted ? 'Unmute music' : 'Mute music'
  }

  clickControl(e) {
    this.music.enable()
    const button = e.target.closest('button')
    if (!button) {
      if (e.target.closest('story-panel')) this.advance()
      else if (this.inspection && e.target.closest('stage-view')) this.stopInspection()
      return
    }
    if (e.detail) button.blur()
    const cls = button.classList
    if (button.hasAttribute('data-enemy')) {
      const id = Number(button.dataset.enemy)
      if (this.inspection?.enemy.id === id) this.stopInspection()
      else this.inspect(id)
      return
    }
    if (cls.contains('traveller') && button.closest('title-screen').giggle()) this.music.giggle()
    if (cls.contains('play')) this.beginJourney(this.record ?? checkpoint())
    if (cls.contains('new')) {
      this.confirm.returnValue = ''
      this.confirm.showModal()
    }
    if (cls.contains('next')) this.advance()
    if (cls.contains('skip')) this.play()
    if (cls.contains('home')) this.showTitle()
    if (cls.contains('sound') || cls.contains('music')) {
      if (cls.contains('music')) this.music.toggleMusic()
      else this.music.toggle()
      this.persist({ muted: this.music.muted, musicMuted: this.music.musicMuted })
      this.updateSound()
    }
    if (cls.contains('full')) {
      const task = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.().then(preferLandscape)
      task?.catch(() => this.notice('Fullscreen unavailable.'))
    }
    if (cls.contains('pause')) this.togglePause()
    if (cls.contains('commit')) this.commit()
    if (cls.contains('ability')) this.activate()
    if (e.detail === 0 && button.hasAttribute('data-dir')) {
      this.direction('click', Number(button.dataset.dir))
      this.held.delete('click')
    }
  }

  keyDown(e) {
    if (this.confirm.open || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(e.code)) return
    const code = e.code
    if (!keys.has(code) && !['Escape', 'Enter', 'Space', 'ShiftLeft', 'ShiftRight'].includes(code)) return
    e.preventDefault()
    if (e.repeat || this.view?.inert) return
    this.music.enable()
    if (!this.view) {
      if (this.story && !this.after && code === 'Escape') this.play()
      if (code === 'Enter' || code === 'Space') {
        if (this.story) this.advance()
        else this.beginJourney(this.record ?? checkpoint())
      }
    } else if (code === 'Escape' && this.inspection) this.stopInspection()
    else if (keys.has(code)) this.direction(code, keys.get(code))
    else if (code === 'Space' || code === 'Escape') this.togglePause()
    else if (code === 'Enter') this.commit()
    else this.activate()
  }

  inspect(id) {
    if (!this.paused || !this.view || this.view.inert) return
    this.inspection = inspectEnemy(this.plan?.future ?? this.world, id)
    this.view.paint(this.world, true, { plan: this.plan, inspection: this.inspection })
  }

  stopInspection() {
    this.inspection = null
    this.view.paint(this.world, true, { plan: this.plan })
  }

  animateInspection() {
    while (this.elapsed >= tickThreshold) {
      this.elapsed -= frameTime
      stepInspection(this.inspection)
      // Let firing patterns continue so a preview loop never cuts off a volley.
      if (this.inspection.elapsed >= 32 * CLICK && !sources.has(this.inspection.enemy.kind)) {
        this.inspect(this.inspection.enemy.id)
        return
      }
    }
    this.view.paint(this.world, true, { plan: this.plan, inspection: this.inspection })
  }

  direction(key, index) {
    const dir = DIRECTIONS[index]
    const w = this.world
    if (this.paused && w.move?.dash) return
    this.inspection = null
    if (this.paused && canPlan(w)) {
      this.planStep(dir, this.plan?.useAbility ?? false)
      return
    }
    this.paused = false
    this.held.set(key, dir)
    this.buffer = dir
  }

  planStep(dir, useAbility) {
    // Keep the intended direction even when a crate or hole blocks a normal step.
    const future = preview(this.world, dir, useAbility)
    this.inspection = null
    this.plan = { dir, useAbility, future }
    this.view.paint(this.world, true, { plan: this.plan })
  }

  activate() {
    const w = this.world
    if (this.paused) {
      if (canPlan(w) && abilityReady(w)) this.planStep(this.plan?.dir ?? w.facing, !this.plan?.useAbility)
      return
    }
    if (this.buffer) w.facing = this.buffer
    const before = w.charge
    ability(w)
    if (w.charge && !before) this.music.cue('charge')
    if (w.move?.dash) this.buffer = null
    this.cues()
  }

  freeze() {
    this.inspection = null
    this.paused = true
    this.held.clear()
    this.buffer = null
    this.plan = null
    this.elapsed = 0
    this.view?.paint(this.world, true)
  }

  togglePause() {
    if (!this.paused || this.plan) this.freeze()
    else {
      this.inspection = null
      this.paused = false
      this.view.paint(this.world, false)
    }
    this.music.cue('pause')
  }

  commit() {
    if (!this.plan?.future) return
    if (this.plan.useAbility) {
      const { damage } = this.world
      this.music.cue(damage < 2 ? 'dash' : heroShape(damage) === 'square' ? 'push' : 'charge')
    }
    this.world = this.plan.future
    this.cues()
    this.freeze()
    this.resolveStage()
  }

  cues() {
    if (this.world.theme === 'village') {
      for (const obj of this.world.objects) {
        if (obj.giggleTick === this.world.tick) this.music.giggle()
      }
    }
    for (const effect of this.world.effects) {
      if (effect.life === CLICK) this.music.cue(effect.kind)
    }
  }

  animateWorld(time) {
    const w = this.world
    while (this.elapsed >= tickThreshold && !w.done) {
      this.elapsed -= frameTime
      let dir
      if (!w.move) {
        dir = this.buffer ?? [...this.held.values()].at(-1)
        this.buffer = null
      }
      const shots = w.shots.length
      const damage = w.damage
      step(w, dir)
      if (w.shots.length > shots) this.music.cue('shot')
      if (w.move?.elapsed === 1 && !w.move.dash) this.music.cue('walk')
      this.cues()
      if (w.damage !== damage) {
        this.impactUntil = time + 85
        break
      }
    }
    this.view.paint(w, false)
    this.resolveStage()
  }

  loop(time) {
    this.frame = requestAnimationFrame((next) => this.loop(next))
    const delta = Math.min(100, time - this.last)
    this.last = time
    const w = this.world
    if (!document.hidden) this.music.music(w?.stage ?? 1, w?.damage ?? 0)
    const playing = this.view && !this.paused && time >= this.impactUntil
    if (!playing && !this.inspection) return

    this.elapsed += delta
    if (this.elapsed < tickThreshold) return
    if (this.inspection) this.animateInspection()
    else this.animateWorld(time)
  }
}
const profile = await openProfile().catch(() => null)
customElements.define('home-journey', HomeJourney)
