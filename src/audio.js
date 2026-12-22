// Sound and music, synthesised with Web Audio: no sound files.
//
// Music is in a Hijaz-style mode (a minor second and a major third above the root, the
// sound people associate with the eastern Mediterranean), built around the Ark motif:
// the first four notes of that mode, rising. Each wing has its own root, pace and colour.
// Elias's melodies are played on a plucked oud, Samir's on a breathy ney flute.

const SETTINGS_KEY = 'ark-of-nebo-audio'

// Semitone steps of the mode from its root.
const MODE = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19]
// The Ark motif, as positions in MODE.
const MOTIF = [0, 1, 2, 3]

const WINGS = {
  title: { root: 50, beat: 0.62, density: 0.45, drum: 0, pad: 0.5, voice: null },
  hub: { root: 50, beat: 0.55, density: 0.5, drum: 0, pad: 0.45 },
  musa: { root: 52, beat: 0.42, density: 0.5, drum: 0.35, pad: 0.25, ripple: true },
  siyagha: { root: 48, beat: 0.7, density: 0.32, drum: 0, pad: 0.7 },
  mukhayyat: { root: 53, beat: 0.38, density: 0.45, drum: 0.75, pad: 0.2 },
  pisgah: { root: 55, beat: 0.6, density: 0.35, drum: 0, pad: 0.45, wide: true },
  sanctuary: { root: 46, beat: 1.4, density: 0.08, drum: 0, pad: 0.2 },
  'jer-above': { root: 51, beat: 0.5, density: 0.42, drum: 0.2, pad: 0.4 },
  'jer-below': { root: 47, beat: 0.8, density: 0.22, drum: 0, pad: 0.3, ripple: true },
  'ds-above': { root: 50, beat: 0.9, density: 0.28, drum: 0, pad: 0.55 },
  'ds-below': { root: 45, beat: 0.45, density: 0.36, drum: 0.28, pad: 0.25 },
  'mad-elias': { root: 52, beat: 0.6, density: 0.34, drum: 0.12, pad: 0.45 },
  'mad-samir': { root: 47, beat: 0.5, density: 0.38, drum: 0.24, pad: 0.3 },
  reunion: { root: 50, beat: 0.55, density: 0.5, drum: 0.2, pad: 0.5, voice: 'both' },
  ending: { root: 50, beat: 0.9, density: 0.25, drum: 0, pad: 0.8, voice: 'both' },
}

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12)

// ------------------------------------------------------------------ instruments
// Each takes the audio context, a destination node, a start time and a frequency,
// so the same code plays live and renders offline.

function envGain(ctx, dest, t, attack, hold, release, peak) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.setValueAtTime(peak, t + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release)
  g.connect(dest)
  return g
}

// A plucked oud: bright attack, quick decay, a little pitch drop.
export function oud(ctx, dest, t, f, vel = 1, dur = 1.2) {
  const g = envGain(ctx, dest, t, 0.005, 0.02, dur, 0.22 * vel)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(f * 7, t)
  lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + dur * 0.6)
  lp.Q.value = 2
  lp.connect(g)
  for (const [type, mul, lvl] of [
    ['sawtooth', 1, 0.6],
    ['triangle', 2.002, 0.35],
  ]) {
    const o = ctx.createOscillator()
    const og = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f * mul * 1.012, t)
    o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.05)
    og.gain.value = lvl
    o.connect(og).connect(lp)
    o.start(t)
    o.stop(t + dur + 0.1)
  }
}

// A ney flute: soft attack, breath noise, gentle vibrato.
export function ney(ctx, dest, t, f, vel = 1, dur = 1.2, noise) {
  const g = envGain(ctx, dest, t, 0.12, Math.max(0.05, dur - 0.3), 0.35, 0.16 * vel)
  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.value = f
  const vib = ctx.createOscillator()
  const vibG = ctx.createGain()
  vib.frequency.value = 5.2
  vibG.gain.setValueAtTime(0, t)
  vibG.gain.linearRampToValueAtTime(f * 0.012, t + 0.4)
  vib.connect(vibG).connect(o.frequency)
  const o2 = ctx.createOscillator()
  const o2g = ctx.createGain()
  o2.type = 'triangle'
  o2.frequency.value = f * 2
  o2g.gain.value = 0.18
  o.connect(g)
  o2.connect(o2g).connect(g)
  if (noise) {
    const n = ctx.createBufferSource()
    n.buffer = noise
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = f * 2
    bp.Q.value = 1.5
    const ng = ctx.createGain()
    ng.gain.value = 0.35
    n.connect(bp).connect(ng).connect(g)
    n.start(t, Math.random())
    n.stop(t + dur + 0.4)
  }
  for (const osc of [o, vib, o2]) {
    osc.start(t)
    osc.stop(t + dur + 0.45)
  }
}

// A frame drum: low 'doum' or bright 'tek'.
export function drum(ctx, dest, t, kind, vel = 1, noise) {
  if (kind === 'doum') {
    const g = envGain(ctx, dest, t, 0.003, 0.01, 0.35, 0.5 * vel)
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(110, t)
    o.frequency.exponentialRampToValueAtTime(55, t + 0.25)
    o.connect(g)
    o.start(t)
    o.stop(t + 0.45)
  } else if (noise) {
    const g = envGain(ctx, dest, t, 0.002, 0.005, 0.09, 0.22 * vel)
    const n = ctx.createBufferSource()
    n.buffer = noise
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2400
    bp.Q.value = 1.2
    n.connect(bp).connect(g)
    n.start(t, Math.random())
    n.stop(t + 0.15)
  }
}

// A soft choir-like pad: detuned sines with a slow swell.
export function pad(ctx, dest, t, f, dur, level) {
  const g = envGain(ctx, dest, t, dur * 0.35, dur * 0.3, dur * 0.35, 0.06 * level)
  for (const d of [-4, 0, 4]) {
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    o.detune.value = d
    o.connect(g)
    o.start(t)
    o.stop(t + dur + 0.1)
  }
}

export function makeNoise(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

// ------------------------------------------------------------------ the composer

// Writes music a little ahead of time. Works on a live context or an offline one.
export class Composer {
  constructor(ctx, dest, noise) {
    this.ctx = ctx
    this.dest = dest
    this.noise = noise
    this.wing = 'title'
    this.voice = 'elias'
    this.dark = false
    this.next = 0
    this.beatN = 0
    this.deg = 0
    this.motifAt = -1
    this.droneSet = null
  }

  setWing(wing, dark = false) {
    if (wing === this.wing && dark === this.dark) return
    this.wing = wing
    this.dark = dark
    this.beatN = 0
    this.motifAt = 0
    this.drone(true)
  }

  // The drone: root and fifth, darker in dark rooms; crossfades when the wing changes.
  drone(change) {
    const ctx = this.ctx
    const t = Math.max(ctx.currentTime, 0)
    if (this.droneSet && change) {
      const old = this.droneSet
      old.g.gain.cancelScheduledValues(t)
      old.g.gain.setValueAtTime(old.g.gain.value, t)
      old.g.gain.linearRampToValueAtTime(0, t + 2)
      for (const o of old.oscs) o.stop(t + 2.2)
      this.droneSet = null
    }
    if (this.droneSet) return
    const w = WINGS[this.wing]
    const g = ctx.createGain()
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = this.dark ? 260 : 520
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(this.wing === 'sanctuary' ? 0.025 : 0.04, t + 3)
    lp.connect(g).connect(this.dest)
    const oscs = []
    for (const [n, det] of [
      [w.root - 12, -5],
      [w.root - 12, 5],
      [w.root - 5, 0],
    ]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = midi(n)
      o.detune.value = det
      o.connect(lp)
      o.start(t)
      oscs.push(o)
    }
    this.droneSet = { g, oscs }
  }

  stopDrone(t) {
    if (!this.droneSet) return
    this.droneSet.g.gain.linearRampToValueAtTime(0, t + 1)
    for (const o of this.droneSet.oscs) o.stop(t + 1.2)
    this.droneSet = null
  }

  // Schedule every beat up to time `until`.
  scheduleUntil(until) {
    const ctx = this.ctx
    if (!this.droneSet) this.drone(false)
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.05
    while (this.next < until) {
      this.beat(this.next)
      this.next += WINGS[this.wing].beat
    }
  }

  beat(t) {
    const w = WINGS[this.wing]
    const ctx = this.ctx
    const n = this.beatN++
    const bar = Math.floor(n / 8)
    const density = w.density * (this.dark ? 0.6 : 1)

    // The Ark motif opens each wing and returns every 8 bars.
    if (n % 64 === 0) this.motifAt = n
    const inMotif = this.motifAt >= 0 && n - this.motifAt < MOTIF.length * 2
    let deg = null
    let len = 1
    if (inMotif) {
      const k = n - this.motifAt
      if (k % 2 === 0) {
        deg = MOTIF[k / 2]
        len = k === 6 ? 4 : 2
      }
    } else if (Math.random() < density) {
      // A gentle random walk around the mode, leaning back towards the root.
      const stepMax = w.wide ? 3 : 2
      this.deg += Math.floor(Math.random() * (stepMax * 2 + 1)) - stepMax
      if (this.deg > 8) this.deg -= 3
      if (this.deg < 0) this.deg += 2
      if (Math.random() < 0.15) this.deg = 0
      deg = this.deg
      len = [1, 1, 2, 2, 3][Math.floor(Math.random() * 5)]
    }

    if (deg !== null) {
      const note = w.root + MODE[Math.max(0, Math.min(MODE.length - 1, deg))]
      const f = midi(note)
      const dur = len * w.beat
      const who = w.voice === undefined ? this.voice : w.voice
      if (who === 'samir') ney(ctx, this.dest, t, f, 0.9, dur, this.noise)
      else if (who === 'both') {
        oud(ctx, this.dest, t, f, 0.8, dur * 1.2)
        ney(ctx, this.dest, t, f * 2, 0.4, dur, this.noise)
      } else if (who === null) ney(ctx, this.dest, t, f, 0.7, dur, this.noise)
      else oud(ctx, this.dest, t, f, 1, Math.min(2.2, dur * 1.3))
      // In Musa, water: a quiet echo an octave up.
      if (w.ripple && Math.random() < 0.5) oud(ctx, this.dest, t + w.beat / 2, f * 2, 0.35, 0.6)
    }

    // Pads change every two bars.
    if (n % 16 === 0 && w.pad > 0) {
      const chord = Math.random() < 0.6 ? [0, 4] : [1, 5]
      for (const c of chord) pad(ctx, this.dest, t, midi(w.root + MODE[c]), w.beat * 16, w.pad)
    }

    // Frame drum: a slow doum-tek pattern.
    if (w.drum > 0 && !this.dark) {
      const pos = n % 8
      if (pos === 0 || pos === 3) drum(ctx, this.dest, t, 'doum', w.drum, this.noise)
      else if (pos === 2 || pos === 6 || (pos === 7 && bar % 2))
        drum(ctx, this.dest, t, 'tek', w.drum * 0.8, this.noise)
    }
  }
}

// ------------------------------------------------------------------ the engine

export class Audio {
  constructor() {
    this.ctx = null
    this.settings = { music: true, sfx: true }
    try {
      Object.assign(this.settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'))
    } catch {
      // defaults
    }
    this.loops = {}
    this.lastStep = 0
  }

  // Browsers only allow sound after the player presses something, so this runs on the first key.
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx
    this.noise = makeNoise(ctx)
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    comp.connect(ctx.destination)
    this.master = ctx.createGain()
    this.master.gain.value = 0.9
    this.master.connect(comp)
    this.musicBus = ctx.createGain()
    this.musicBus.gain.value = this.settings.music ? 0.55 : 0
    this.musicBus.connect(this.master)
    this.sfxBus = ctx.createGain()
    this.sfxBus.gain.value = this.settings.sfx ? 0.8 : 0
    this.sfxBus.connect(this.master)
    this.composer = new Composer(ctx, this.musicBus, this.noise)
    this.timer = setInterval(() => this.composer.scheduleUntil(ctx.currentTime + 0.6), 150)
  }

  get ready() {
    return !!this.ctx
  }

  save() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings))
    } catch {
      // best effort
    }
  }

  toggleMusic() {
    this.settings.music = !this.settings.music
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(this.settings.music ? 0.55 : 0, this.ctx.currentTime, 0.2)
    this.save()
    return this.settings.music
  }

  toggleSfx() {
    this.settings.sfx = !this.settings.sfx
    if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(this.settings.sfx ? 0.8 : 0, this.ctx.currentTime, 0.05)
    this.save()
    return this.settings.sfx
  }

  setWing(wing, dark) {
    if (this.composer) this.composer.setWing(wing, dark)
  }

  setVoice(kind) {
    if (this.composer) this.composer.voice = kind
  }

  // ---------------------------------------------------------------- primitives

  tone({ type = 'sine', f, f2, t = 0, dur = 0.2, attack = 0.005, gain = 0.3, lp }) {
    if (!this.ctx) return
    const ctx = this.ctx
    const at = ctx.currentTime + t
    const g = envGain(ctx, this.sfxBus, at, attack, 0.01, dur, gain)
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, at)
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur)
    if (lp) {
      const filt = ctx.createBiquadFilter()
      filt.type = 'lowpass'
      filt.frequency.value = lp
      o.connect(filt).connect(g)
    } else o.connect(g)
    o.start(at)
    o.stop(at + dur + 0.05)
  }

  hiss({ t = 0, dur = 0.3, gain = 0.3, type = 'lowpass', f = 800, f2, q = 0.7, attack = 0.005 }) {
    if (!this.ctx) return
    const ctx = this.ctx
    const at = ctx.currentTime + t
    const g = envGain(ctx, this.sfxBus, at, attack, 0.01, dur, gain)
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const filt = ctx.createBiquadFilter()
    filt.type = type
    filt.frequency.setValueAtTime(f, at)
    if (f2) filt.frequency.exponentialRampToValueAtTime(f2, at + dur)
    filt.Q.value = q
    src.connect(filt).connect(g)
    src.start(at, Math.random())
    src.stop(at + dur + 0.05)
  }

  // A looping noise bed (flood water, rumbles) that fades in and out.
  loop(name, on, { f = 300, gain = 0.25, type = 'lowpass' } = {}) {
    if (!this.ctx) return
    const ctx = this.ctx
    const cur = this.loops[name]
    if (on && !cur) {
      const src = ctx.createBufferSource()
      src.buffer = this.noise
      src.loop = true
      const filt = ctx.createBiquadFilter()
      filt.type = type
      filt.frequency.value = f
      const g = ctx.createGain()
      g.gain.value = 0
      g.gain.setTargetAtTime(gain, ctx.currentTime, 0.4)
      src.connect(filt).connect(g).connect(this.sfxBus)
      src.start()
      this.loops[name] = { src, g }
    } else if (!on && cur) {
      cur.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3)
      cur.src.stop(ctx.currentTime + 1.5)
      delete this.loops[name]
    }
  }

  // ---------------------------------------------------------------- sound effects

  jump(kind) {
    if (kind === 'elias') this.tone({ type: 'triangle', f: 330, f2: 520, dur: 0.14, gain: 0.18 })
    else this.tone({ type: 'triangle', f: 160, f2: 300, dur: 0.16, gain: 0.22 })
    this.hiss({ dur: 0.12, gain: 0.06, type: 'highpass', f: 2000 })
  }

  land(impact, kind) {
    const v = Math.min(1, impact / 10)
    this.tone({ f: kind === 'samir' ? 90 : 120, f2: 50, dur: 0.12, gain: 0.25 * v + 0.05 })
    this.hiss({ dur: 0.1, gain: 0.08 * v, f: 600 })
  }

  step(kind, wading) {
    const now = this.ctx ? this.ctx.currentTime : 0
    if (now - this.lastStep < (kind === 'samir' ? 0.27 : 0.33)) return
    this.lastStep = now
    if (wading) this.hiss({ dur: 0.14, gain: 0.07, type: 'bandpass', f: 900, q: 1.5 })
    else
      this.hiss({
        dur: 0.04,
        gain: kind === 'samir' ? 0.07 : 0.045,
        type: 'bandpass',
        f: kind === 'samir' ? 500 : 900,
        q: 2,
      })
  }

  switchTo(kind) {
    const base = kind === 'elias' ? 660 : 440
    this.tone({ type: 'sine', f: base, dur: 0.15, gain: 0.12 })
    this.tone({ type: 'sine', f: base * 1.5, t: 0.08, dur: 0.25, gain: 0.1 })
  }

  read() {
    this.tone({ type: 'sine', f: 880, dur: 0.8, gain: 0.08, attack: 0.02 })
    this.tone({ type: 'sine', f: 1320, t: 0.05, dur: 0.6, gain: 0.05, attack: 0.02 })
  }

  reveal() {
    ;[0, 1, 2, 3, 4, 7].forEach((d, i) =>
      this.tone({ type: 'sine', f: midi(74 + MODE[d]), t: i * 0.09, dur: 1.2, gain: 0.08, attack: 0.01 }),
    )
    this.hiss({ dur: 1.4, gain: 0.05, type: 'highpass', f: 5000, attack: 0.3 })
  }

  evidence() {
    // The Ark motif, bright and quick.
    MOTIF.forEach((d, i) =>
      this.tone({ type: 'triangle', f: midi(74 + MODE[d]), t: i * 0.11, dur: i === 3 ? 0.9 : 0.25, gain: 0.14 }),
    )
  }

  insight() {
    MOTIF.forEach((d, i) => this.tone({ type: 'sine', f: midi(62 + MODE[d]), t: i * 0.16, dur: 0.5, gain: 0.12 }))
    for (const d of [0, 2, 4])
      this.tone({ type: 'sine', f: midi(74 + MODE[d]), t: 0.7, dur: 1.6, gain: 0.07, attack: 0.05 })
  }

  nope() {
    this.tone({ type: 'triangle', f: 300, f2: 220, dur: 0.25, gain: 0.12 })
  }

  page() {
    this.hiss({ dur: 0.18, gain: 0.08, type: 'bandpass', f: 3000, f2: 1500, q: 0.8 })
  }

  wheel() {
    for (let i = 0; i < 5; i++)
      this.hiss({ t: i * 0.16, dur: 0.12, gain: 0.12, type: 'bandpass', f: 400 + i * 40, q: 6 })
    this.tone({ type: 'sawtooth', f: 70, f2: 60, dur: 0.8, gain: 0.08, lp: 300 })
  }

  water(big) {
    this.hiss({ dur: big ? 2.2 : 1.2, gain: big ? 0.25 : 0.15, f: 1400, f2: 400, attack: 0.15 })
  }

  rumble(seconds) {
    this.tone({ type: 'sawtooth', f: 38, f2: 32, dur: seconds, gain: 0.2, attack: 0.6, lp: 120 })
    this.hiss({ dur: seconds, gain: 0.18, f: 180, attack: 0.8 })
  }

  boom() {
    this.tone({ type: 'sine', f: 70, f2: 30, dur: 1.2, gain: 0.6 })
    this.hiss({ dur: 1.6, gain: 0.5, f: 900, f2: 120 })
    this.hiss({ t: 0.25, dur: 1.2, gain: 0.12, type: 'bandpass', f: 2500, q: 0.5, attack: 0.2 })
  }

  whistle() {
    this.tone({ type: 'sine', f: 1500, f2: 2100, dur: 0.18, gain: 0.08 })
    this.tone({ type: 'sine', f: 2100, f2: 1600, t: 0.22, dur: 0.22, gain: 0.08 })
  }

  caught() {
    this.whistle()
    this.tone({ type: 'square', f: 220, f2: 180, t: 0.1, dur: 0.3, gain: 0.06, lp: 900 })
  }

  death(kind) {
    if (kind === 'drown') {
      for (let i = 0; i < 6; i++)
        this.tone({ type: 'sine', f: 500 + Math.random() * 400, f2: 900, t: i * 0.08, dur: 0.06, gain: 0.08 })
    } else this.tone({ type: 'triangle', f: 500, f2: 80, dur: 0.7, gain: 0.18 })
  }

  gate() {
    this.tone({ type: 'square', f: 140, f2: 120, dur: 0.15, gain: 0.07, lp: 700 })
    this.hiss({ dur: 0.7, gain: 0.08, type: 'bandpass', f: 1800, q: 3 })
  }

  lever() {
    this.tone({ type: 'square', f: 180, f2: 90, dur: 0.18, gain: 0.09, lp: 800 })
    this.tone({ type: 'sine', f: 70, dur: 0.3, gain: 0.25 })
  }

  rope() {
    for (let i = 0; i < 3; i++) this.hiss({ t: i * 0.12, dur: 0.1, gain: 0.08, type: 'bandpass', f: 700, q: 8 })
  }

  plate(down) {
    this.tone({ type: 'sine', f: down ? 140 : 180, f2: down ? 100 : 220, dur: 0.12, gain: 0.15 })
  }

  survey() {
    for (let i = 0; i < 3; i++) this.tone({ type: 'square', f: 1200, t: i * 0.1, dur: 0.03, gain: 0.04, lp: 3000 })
  }

  crumble() {
    this.hiss({ dur: 0.6, gain: 0.2, f: 900, f2: 200 })
  }

  sealOpen() {
    this.rumble(2.5)
    for (const d of [0, 4, 7])
      this.tone({ type: 'sine', f: midi(50 + MODE[d]), t: 1.2, dur: 3, gain: 0.08, attack: 0.6 })
  }

  ending() {
    if (!this.composer) return
    this.composer.setWing('ending', false)
  }
}
