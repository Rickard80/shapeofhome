import { heroShape } from './forms.js'

// Most mobile browsers require a user gesture and fullscreen before locking.
export async function preferLandscape() {
  if (!matchMedia('(pointer: coarse)').matches || !screen.orientation?.lock) return
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.()
    await screen.orientation.lock('landscape')
  } catch {
    // The portrait layout stays playable when locking is unavailable.
  }
}

const melody = [0, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 4, 2, -3]
const cues = {
  walk: [112, 0.05],
  dash: [720, 0.22],
  land: [180, 0.11],
  warp: [620, 0.29],
  hit: [135, 0.35],
  shatter: [85, 0.55],
  charge: [415, 0.45],
  burst: [98, 0.27],
  force: [170, 0.18],
  change: [940, 0.85],
  star: [985, 0.45],
  shot: [365, 0.09],
  pause: [594, 0.2],
  panel: [425, 0.16],
  goal: [790, 0.64],
}

export class Soundtrack {
  muted = false
  musicMuted = false
  index = 0
  next = 0
  enable() {
    if (this.muted || !window.AudioContext) return
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.score = this.ctx.createGain()
      this.score.gain.value = this.musicMuted ? 0 : 1
      this.score.connect(this.ctx.destination)
      this.effects = this.ctx.createGain()
      this.effects.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
  }
  toggle() {
    this.muted = !this.muted
    if (this.muted) this.ctx?.suspend()
    else this.enable()
  }
  toggleMusic() {
    this.musicMuted = !this.musicMuted
    this.score?.gain.setTargetAtTime(this.musicMuted || this.quiet ? 0 : 1, this.ctx.currentTime, 0.008)
  }
  giggle() {
    if (this.muted || !this.ctx) return
    const ctx = this.ctx
    const start = ctx.currentTime
    // Three voiced syllables, each rising and falling with a bounce.
    for (const [index, pitch] of [440, 523, 466].entries()) {
      const time = start + index * 0.16
      const voice = ctx.createOscillator()
      voice.type = 'triangle'
      voice.frequency.setValueAtTime(pitch * 0.82, time)
      voice.frequency.exponentialRampToValueAtTime(pitch * 1.24, time + 0.044)
      voice.frequency.exponentialRampToValueAtTime(pitch * 0.76, time + 0.14)
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0, time)
      envelope.gain.linearRampToValueAtTime(0.115, time + 0.029)
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.15)
      const vowel = ctx.createBiquadFilter()
      vowel.type = 'peaking'
      vowel.frequency.value = 1650
      vowel.gain.value = 10
      voice.connect(vowel).connect(envelope).connect(this.effects)
      voice.start(time)
      voice.stop(time + 0.15)
    }
  }
  tone({ pitch, length, volume, type = 'sine', end = pitch }, output = this.effects) {
    if (this.muted || this.ctx?.state !== 'running') return
    const osc = this.ctx.createOscillator()
    const envelope = this.ctx.createGain()
    const now = this.ctx.currentTime
    osc.type = type
    osc.frequency.setValueAtTime(pitch, now)
    osc.frequency.exponentialRampToValueAtTime(end, now + length)
    envelope.gain.setValueAtTime(0.0001, now)
    envelope.gain.exponentialRampToValueAtTime(volume, now + 0.017)
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + length)
    osc.connect(envelope).connect(output)
    osc.start()
    osc.stop(now + length)
  }
  cue(nameStr) {
    const [pitch, length] = cues[nameStr]
    this.tone({
      pitch,
      length,
      volume: nameStr === 'shot' ? 0.008 : 0.047,
      type: 'triangle',
      end: nameStr === 'charge' ? 1250 : pitch * 0.55,
    })
    if (nameStr === 'hit' || nameStr === 'shatter') {
      for (const frequency of [1360, 1722, 2095])
        this.tone({ pitch: frequency, length: 0.35, volume: 0.017, end: frequency * 0.51 })
    }
    if (nameStr === 'goal' || nameStr === 'star') this.tone({ pitch: pitch * 1.5, length: 1, volume: 0.04 })
  }
  // A filtered noise bed changes from wind to water or the rumble of machinery.
  ambience(stage) {
    if (stage === this.ambientStage) return
    this.ambientStage = stage
    const ctx = this.ctx
    if (!this.noise) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
      this.noise = ctx.createBufferSource()
      this.noise.buffer = buffer
      this.noise.loop = true
      this.filter = ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.level = ctx.createGain()
      this.level.gain.value = 0
      this.noise.connect(this.filter).connect(this.level).connect(this.effects)
      this.noise.start()
    }
    const river = stage === 'water'
    const factory = stage === 'city'
    const frequency = river ? 1050 : factory ? 120 : 420
    this.filter.frequency.setTargetAtTime(frequency, ctx.currentTime, 0.5)
    this.level.gain.setTargetAtTime(factory ? 0.042 : river ? 0.021 : 0.009, ctx.currentTime, 0.7)
    this.index = 0
  }
  music(world, scene, paused = false) {
    if (this.ctx?.state !== 'running' || this.muted) return
    if (paused !== this.effectsPaused) {
      this.effectsPaused = paused
      this.effects.gain.setTargetAtTime(paused ? 0 : 1, this.ctx.currentTime, 0.008)
    }
    const quiet = ['drain', 'match', 'freerivers', 'blackout', 'darkcity', 'alone', 'triangleturn'].includes(scene)
    const dark = world?.act === 3 && world.id !== 'home'
    const river = (scene !== 'reseal' && ['stream', 'falls', 'mill', 'water', 'village'].includes(world?.theme)) ||
      ['headwaters', 'refill', 'freerivers', 'valley'].includes(scene)
    const dry = world?.id === 'quest' || ['drain', 'match', 'upstream', 'haven'].includes(scene)
    this.ambience(dry ? 'wind' : river ? 'water' : dark ? 'city' : 'wind')
    if (quiet !== this.quiet) {
      this.quiet = quiet
      this.score.gain.setTargetAtTime(quiet || this.musicMuted ? 0 : 1, this.ctx.currentTime, 0.08)
    }
    if (quiet || this.musicMuted || this.ctx.currentTime < this.next) return
    const endingShape = world?.id === 'home' ? heroShape(world.damage) : null
    const beat = this.index++ % melody.length
    const base = dark ? 196 : 261.63
    const minor = dark || endingShape === 'triangle'
    const note = melody[beat]
    const pitch = base * 2 ** ((minor && [4, 9, 11].includes(note) ? note - 1 : note) / 12)
    const noteOn = (options) => this.tone(options, this.score)
    noteOn({ pitch, length: 1.75, volume: 0.027, type: dark ? 'triangle' : 'sine' })
    if (!(beat % 4)) noteOn({ pitch: base / (beat % 8 ? 3 : 2), length: 3, volume: 0.025 })
    if (endingShape === 'square') noteOn({ pitch: pitch * 0.75, length: 1.8, volume: 0.02 })
    if (!dark && beat === 5) noteOn({ pitch: 1490, end: 2220, length: 0.23, volume: 0.009 })
    if (dark && !(beat % 2)) noteOn({ pitch: 104, end: 49, length: 0.27, volume: 0.032, type: 'triangle' })
    this.next = this.ctx.currentTime + (dark ? 0.32 : endingShape ? 0.65 : 0.49)
  }
}
