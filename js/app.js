import { actor, endingCards, endingTiles, village } from './art.js'
import { endingFor } from './forms.js'
import { createWorld, firstSoloStage, finalStage, stageChoices, stageOnRoute } from './levels.js'
import {
  step,
  ability,
  needsRetry,
  inspectEnemy,
  stepInspection,
  sources,
  TICKS_PER_SECOND,
  CLICK,
  DIRECTIONS,
} from './simulation.js'
import { preferLandscape, Soundtrack } from './platform.js'
import { checkpoint, openProfile, restoreWins } from './save.js'
import { scenes } from './story.js'
import './stage.js'

class TitleScreen extends HTMLElement {
  connectedCallback() {
    if (this.children.length) return
    this.innerHTML = `${village()}
      <finish-tally role="group" aria-label="Endings"></finish-tally>
      <h1>The Shape<span><em>of</em> Home</span><i class="sprig"></i></h1>
      <nav>
        <button class="play" aria-label="Play"><i></i></button>
        <button class="new" aria-label="New journey" hidden>↻</button>
      </nav>
      <button class="traveller" aria-label="Make the circle giggle">${actor()}</button>
      <button class="about" aria-label="About the game" title="About the game" aria-haspopup="dialog" aria-controls="about-game">i</button>`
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
      <button class="full" aria-label="Fullscreen"><i></i></button>
      <button class="cutscenes" aria-label="Skip cutscenes" hidden><i></i></button>`
  }
}
customElements.define('game-tools', GameTools)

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
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
function logStage(world) {
  if (isLocal) {
    console.log(`Stage ${world.stage} · ${world.name} (${world.id})`)
  }
}
// Allow 1 ms for rounded frame timestamps. Still deduct a full tick to avoid drift.
const tickThreshold = frameTime - 1

class HomeJourney extends HTMLElement {
  music = new Soundtrack()
  held = new Map()
  elapsed = 0
  impactUntil = 0
  pauseReason = 'auto'
  onFrame = time => this.loop(time)

  get paused() {
    return this.pauseReason !== null
  }

  connectedCallback() {
    this.listeners = new AbortController()
    const options = { signal: this.listeners.signal }
    if (!this.main) {
      this.innerHTML = `<main aria-label="The Shape of Home"></main>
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
      this.about = document.getElementById('about-game')
      this.record = profile?.data.record ?? null
      this.wins = profile?.data.wins ?? restoreWins()
      this.skipCutscenes = profile?.data.skipCutscenes ?? false
      this.updateCutscenes()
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
    this.frame = requestAnimationFrame(this.onFrame)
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
        const changed = Object.keys(data.wins).some((id) => data.wins[id] !== this.wins[id])
        this.wins = data.wins
        if (changed) this.renderEndings()
      }
    } catch (error) {
      console.error('Could not save progress.', error)
      this.notice('Storage unavailable. Progress lasts for this tab.')
    }
  }

  showTitle(finish) {
    history.replaceState(null, '', location.pathname + location.search)
    this.inspection = null
    this.view = null
    this.world = null
    this.story = null
    this.main.innerHTML = '<title-screen></title-screen>'
    this.renderEndings(finish)
    this.querySelector('.new').hidden = !this.record
    this.querySelector('.play').setAttribute('aria-label', this.record ? 'Continue journey' : 'Play')
  }

  renderEndings(finish) {
    const tally = this.querySelector('finish-tally')
    if (tally) tally.innerHTML = endingTiles(this.wins, finish, isLocal)
    this.updateCutscenes()
  }

  replayEnding(id) {
    if (!isLocal && !this.wins[id]) return
    const { damage, warrior } = endingCards[id]
    this.world = createWorld(finalStage, damage, warrior)
    this.world.replay = true
    this.showScene(true, 0)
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
    history.replaceState(null, '', '#journey')
    this.record = record
    this.world = createWorld(record.stage, record.damage, record.warrior)
    this.impactUntil = 0
    if (record.pending) return this.openLesson(record.pending, record.lessonSeen === record.pending)
    logStage(this.world)
    if (this.skipCutscenes || record.seen === record.stage || !scenes(this.world).length) this.play()
    else {
      this.store(record)
      this.showScene(false, 0)
    }
  }

  showScreen(screen) {
    this.main.replaceChildren(screen)
    if (!isLocal) return
    const { stage, name } = this.world
    const title = document.createElement('button')
    title.className = 'local-title'
    title.disabled = !!this.world.replay
    if (!title.disabled) {
      title.title = (stage === 1 ? '' : 'Click for previous stage · ') + 'Right-click to choose a stage'
      title.setAttribute('aria-haspopup', 'dialog')
      title.addEventListener('contextmenu', (event) => {
        event.preventDefault()
        this.showStagePicker()
      })
    }
    title.textContent = `${stage} · ${name}`
    if (screen.scene) {
      const scene = screen.scene
      title.textContent += ` · ${scene[0].toUpperCase()}${scene.slice(1)} (${this.page + 1}/${scenes(this.world, this.after).length})`
    }
    this.main.append(title)
  }

  showStagePicker() {
    if (!isLocal || this.world.replay || this.view?.inert || this.picker) return
    const current = this.world.lesson ? this.record.stage : this.world.stage
    const picker = document.createElement('dialog')
    picker.className = 'stage-picker'
    picker.setAttribute('aria-label', 'Choose a stage')
    const acts = ['Act I', 'Act II', 'Act III'].map((label, index) => {
      const choices = stageChoices.filter(({ act }) => act === index + 1)
      return `<section><h3>${label}</h3>${choices.map(({ stage, name }) =>
        `<button value="${stage}" ${stage === current ? 'aria-current="step"' : ''}>
          <span>${stage}</span>${name}</button>`
      ).join('')}</section>`
    })
    picker.innerHTML = `<form method="dialog">
      <header><h2>Choose a stage</h2><button value="" aria-label="Close" autofocus>×</button></header>
      <p>Start as a circle and replace the current checkpoint.</p>
      <div>${acts.join('')}</div>
    </form>`
    picker.addEventListener('close', () => {
      picker.remove()
      this.picker = null
      const choice = stageChoices.find(({ stage }) => stage === Number(picker.returnValue))
      if (choice) this.start(checkpoint(choice.stage, 0, 0, { warrior: choice.warrior }))
    })
    this.held.clear()
    this.buffer = null
    this.picker = picker
    this.append(picker)
    picker.showModal()
    picker.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }

  previousStage() {
    const { stage, lesson, damage, warrior, id } = this.world
    if (!isLocal || stage === 1 || this.world.replay) return
    if (lesson) {
      // The first lesson follows the campaign stage that triggered the change.
      const pending = id === 'F2' ? 'F1' : null
      this.start({ ...this.record, pending, lessonSeen: null })
      return
    }
    // The garden requires Dash. Stepping back into Act II restores a protected warrior.
    if (id === 'outpost') return this.start(checkpoint(stage - 1))
    const previous = stageOnRoute(this.world, -1)
    this.start(checkpoint(previous, damage, 0, {
      warrior: stage === firstSoloStage && warrior === 'square' ? null : warrior,
      learned: this.record?.learned,
    }))
  }

  showScene(isAfter, index) {
    this.after = isAfter
    if (this.skipCutscenes && !this.world.replay) return this.finishScene()
    this.view = null
    this.freeze('auto')
    this.music.cue('panel')
    this.story = document.createElement('story-panel')
    this.page = index
    this.story.configure(this.world, isAfter, index)
    this.showScreen(this.story)
  }

  advance() {
    if (this.page + 1 < scenes(this.world, this.after).length) this.showScene(this.after, this.page + 1)
    else this.finishScene()
  }

  finishScene() {
    const w = this.world
    if (w.replay) this.showTitle()
    else if (w.event) {
      if (this.record.pending) this.openLesson(this.record.pending, true)
      else this.start(this.record)
    } else if (this.after) this.nextStage()
    else this.play()
  }

  play() {
    this.story = null
    this.view = null
    this.freeze('auto')
    this.view = document.createElement('stage-view')
    this.view.configure(this.world)
    this.paintStage()
    this.showScreen(this.view)
    if (this.world.lesson) this.store({ ...this.record, lessonSeen: this.world.id })
    else this.store({ ...this.record, seen: this.world.stage })
  }

  openLesson(room, demonstrated) {
    this.world = createWorld(room, this.record.damage)
    logStage(this.world)
    if (demonstrated) this.play()
    else this.showScene(false, 0)
  }

  finishLesson() {
    const room = this.world.id
    const learned = [...new Set([...this.record.learned, room])]
    this.store({ ...this.record, learned, pending: room === 'F1' ? 'F2' : null, lessonSeen: null })
    if (room === 'F1') this.openLesson('F2', false)
    else this.start(this.record)
  }

  resolveStage() {
    const w = this.world
    if (needsRetry(w)) {
      this.retryStage()
      return
    }
    if (w.event) {
      const room = { square: 'F1', triangle: 'S1' }[w.event]
      const pending = room && !this.record.learned.includes(room) ? room : null
      this.store({ ...this.record, damage: w.damage, warrior: w.warrior, pending })
      this.music.cue('change')
      this.showScene(true, 0)
      return
    }
    if (w.damage !== this.record.damage) this.store({ ...this.record, damage: w.damage })
    if (!w.done) return
    return this.finishStage(w)
  }

  async finishStage(w) {
    this.pauseReason = 'auto'
    this.music.cue('goal')
    if (w.lesson) {
      this.finishLesson()
      return
    }
    if (w.stage === finalStage) {
      const finish = endingFor(w)
      this.record = null
      this.wins[finish]++
      this.persist({ finish })
    } else {
      this.store(checkpoint(stageOnRoute(w, 1), w.damage, 0, this.record))
    }
    if (this.skipCutscenes) return this.nextStage()
    const previous = this.view
    await previous.depart(w)
    if (this.view !== previous) return
    if (scenes(w, true).length) this.showScene(true, 0)
    else this.nextStage()
  }

  async retryStage() {
    const { stage, damage, lesson } = this.world
    const previous = this.view
    this.freeze()
    await previous.transitionRetry('close', '.player')
    if (this.view !== previous) return
    if (lesson) this.openLesson(stage, true)
    else this.start({ ...this.record, damage })
    await this.view.transitionRetry('open', '.player')
  }

  nextStage() {
    if (this.world.stage === finalStage) this.showTitle(endingFor(this.world))
    else this.start(this.record)
  }

  updateSound() {
    const master = this.querySelector('.sound')
    master.setAttribute('aria-pressed', String(this.music.muted))
    master.title = this.music.muted ? 'Unmute all sound' : 'Mute all sound'
    const music = this.querySelector('.music')
    music.setAttribute('aria-pressed', String(this.music.musicMuted))
    music.title = this.music.musicMuted ? 'Unmute music' : 'Mute music'
  }

  updateCutscenes() {
    const button = this.querySelector('.cutscenes')
    button.hidden = !this.wins.circle
    button.setAttribute('aria-pressed', String(this.skipCutscenes))
    button.title = this.skipCutscenes ? 'Show cutscenes' : 'Skip cutscenes'
  }

  clickControl(e) {
    const button = e.target.closest('button')
    if (button?.classList.contains('about')) return this.about.showModal()
    this.music.enable()
    if (!button) {
      if (e.target.closest('story-panel')) this.advance()
      else if (this.inspection && e.target.closest('stage-view')) this.stopInspection()
      return
    }
    if (e.detail) button.blur()
    const cls = button.classList
    if (button.dataset.ending) return this.replayEnding(button.dataset.ending)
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
    if (cls.contains('local-title')) return this.previousStage()
    if (cls.contains('next')) this.advance()
    if (cls.contains('skip')) this.play()
    if (cls.contains('home')) this.showTitle()
    if (cls.contains('cutscenes') && this.wins.circle) {
      this.skipCutscenes = !this.skipCutscenes
      this.persist({ skipCutscenes: this.skipCutscenes })
      this.updateCutscenes()
      if (this.skipCutscenes && this.story && !this.world.replay) this.finishScene()
    }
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
    if (cls.contains('pause') || cls.contains('start-prompt')) this.togglePause()
    if (cls.contains('restart')) this.retryStage()
    if (cls.contains('ability')) this.activate()
    if (e.detail === 0 && button.hasAttribute('data-dir')) {
      this.direction('click', Number(button.dataset.dir))
      this.held.delete('click')
    }
  }

  keyDown(e) {
    if (this.confirm.open || this.about?.open || this.picker || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(e.code)) return
    const code = e.code
    if (!keys.has(code) && !['Escape', 'Enter', 'Space', 'ShiftLeft', 'ShiftRight'].includes(code)) return
    e.preventDefault()
    if (e.repeat || this.view?.inert) return
    this.music.enable()
    if (this.story && (code === 'ArrowLeft' || code === 'KeyA')) {
      if (this.page > 0) this.showScene(this.after, this.page - 1)
      return
    }
    if (this.story && (code === 'ArrowRight' || code === 'KeyD')) {
      this.advance()
      return
    }
    if (!this.view) {
      if (this.world?.replay && code === 'Escape') return this.showTitle()
      if (this.story && !this.after && code === 'Escape') this.play()
      if (code === 'Enter' || code === 'Space') {
        if (this.story) this.advance()
        else this.beginJourney(this.record ?? checkpoint())
      }
    } else if (code === 'Escape' && this.inspection) this.stopInspection()
    else if (keys.has(code)) this.direction(code, keys.get(code))
    else if (code === 'Space' || code === 'Escape') this.togglePause()
    else if (code.startsWith('Shift')) this.activate()
  }

  paintStage() {
    this.view?.paint(this.world, this.pauseReason, { inspection: this.inspection })
  }

  inspect(id) {
    if (!this.paused || !this.view || this.view.inert) return
    this.elapsed = 0
    this.inspection = inspectEnemy(this.world, id)
    this.paintStage()
  }

  stopInspection() {
    this.inspection = null
    this.paintStage()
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
    this.paintStage()
  }

  acceptHeroInput() {
    if (!this.view || this.view.inert || this.pauseReason === 'manual') return false
    if (this.paused) this.resume()
    return true
  }

  direction(key, index) {
    if (!this.acceptHeroInput()) return
    const dir = DIRECTIONS[index]
    this.held.set(key, dir)
    this.buffer = dir
  }

  activate() {
    if (!this.acceptHeroInput()) return
    const w = this.world
    if (w.move?.shatter) return
    if (this.buffer && !w.carried) w.facing = this.buffer
    const before = w.charge
    ability(w)
    if (w.charge && !before) this.music.cue('charge')
    if (w.move?.dash) this.buffer = null
    this.cues()
  }

  freeze(reason = this.pauseReason ?? 'auto') {
    this.inspection = null
    this.pauseReason = reason
    this.held.clear()
    this.buffer = null
    this.elapsed = 0
    this.paintStage()
  }

  resume() {
    this.inspection = null
    this.elapsed = 0
    this.pauseReason = null
    this.paintStage()
  }

  togglePause() {
    if (this.paused) this.resume()
    else this.freeze('manual')
    this.music.cue('pause')
  }

  cues() {
    if (this.world.childGiggleTick === this.world.tick) this.music.giggle()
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
    while (this.elapsed >= tickThreshold && !w.done && !needsRetry(w) && !w.event) {
      this.elapsed -= frameTime
      let dir
      if (!w.move) {
        dir = this.buffer
        if (!dir) {
          // Map iteration leaves the most recently pressed direction last.
          for (const heldDirection of this.held.values()) dir = heldDirection
        }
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
    if (!w.event) this.paintStage()
    this.resolveStage()
  }

  loop(time) {
    this.frame = requestAnimationFrame(this.onFrame)
    const delta = Math.min(100, time - this.last)
    this.last = time
    if (this.picker) return
    const w = this.world
    if (!document.hidden) this.music.music(w, this.story?.scene, !!this.view && this.paused && !this.view.inert)
    const playing = this.view && !this.paused && time >= this.impactUntil
    if (!playing && !this.inspection) return

    this.elapsed += delta
    if (this.elapsed < tickThreshold) return
    if (this.inspection) this.animateInspection()
    else this.animateWorld(time)
  }
}
const profile = await openProfile().catch((error) => {
  console.error('Could not open saved progress.', error)
  return null
})
customElements.define('home-journey', HomeJourney)
