import { VIEW_W, VIEW_H, DEATH_Z, EPS } from './config.js'
import { Input, ACTIONS } from './input.js'
import { Room, OPPOSITE } from './room.js'
import { Character } from './character.js'
import { ROOMS, DEDUCTIONS, JER_START, CHAPTER_CARDS, CHAPTERS } from './rooms.js'
import { moveAxis, applyGravity, hitsAt, overlaps, overlapsXY, liftObject } from './physics.js'
import { saveGame, loadGame, hasSave, clearSave } from './save.js'
import { Renderer } from './render.js'
import { Audio } from './audio.js'

const UP = ['ArrowUp', 'KeyW']
const DOWN = ['ArrowDown', 'KeyS']
const LEFT = ['ArrowLeft', 'KeyA']
const RIGHT = ['ArrowRight', 'KeyD']

export class Game {
  // options.playtest: a room definition from the editor. The game starts straight in that room,
  // with saving switched off.
  constructor(canvas, options = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.input = new Input()
    const test = options.playtest || null
    const defs = test ? [...ROOMS.filter((d) => d.id !== test.id), test] : ROOMS
    this.playtest = !!test
    this.noSave = !!test
    this.rooms = new Map(defs.map((d) => [d.id, new Room(d)]))
    // A new game begins in Jerusalem (Chapter 1). Mount Nebo is Chapter 4: Chapters 2 and 3 are still to come.
    let start = JER_START
    this.chapter = 1
    if (test) {
      const st = test.start || {}
      const at = (v, fx, fy) => ({ room: test.id, x: v ? v[0] : fx, y: v ? v[1] : fy, z: v ? v[2] || 0 : 0 })
      start = { samir: at(st.samir, 1, 1), elias: at(st.elias, 2.2, 1) }
    }
    this.chars = [new Character('samir', start.samir), new Character('elias', start.elias)]
    this.active = test ? 0 : 1
    this.card = null
    this.combined = false
    this.notebook = []
    this.flags = new Set()
    this.nbSel = 0
    this.nbMark = -1
    this.ending = null
    this.notebookScroll = 0
    this.notebookHeight = 0
    this.fragments = 0
    this.totalFragments = defs.reduce((n, r) => n + (r.objects || []).filter((o) => o.type === 'evidence').length, 0)
    this.messages = []
    this.msg = null
    this.particles = []
    this.mode = test ? 'play' : 'title'
    this.time = 0
    this.spectrum = false
    this.tips = new Set()
    this.shake = 0
    this.hasSave = hasSave()
    this.renderer = new Renderer(this)
    this.audio = new Audio()

    for (const c of this.chars) {
      const r = this.room(c.room)
      r.takeSnapshot()
      r.visited = true
      if (r.autoMap) r.surveyed = true
    }
    this.checkSeals()
    if (test)
      this.say(
        'Tip',
        `Playtesting ${test.name || test.id}. Saving is off. Edit the room in the editor and reload this tab to try again.`,
      )

    this.resize()
    addEventListener('resize', () => this.resize())
  }

  get samir() {
    return this.chars[0]
  }

  get elias() {
    return this.chars[1]
  }

  get activeChar() {
    return this.chars[this.active]
  }

  // The character whose room is on screen.
  get viewChar() {
    return this.combined ? this.samir : this.activeChar
  }

  room(id) {
    return this.rooms.get(id)
  }

  resize() {
    const dpr = window.devicePixelRatio || 1
    const s = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H)
    this.canvas.style.width = `${Math.floor(VIEW_W * s)}px`
    this.canvas.style.height = `${Math.floor(VIEW_H * s)}px`
    this.canvas.width = Math.floor(VIEW_W * s * dpr)
    this.canvas.height = Math.floor(VIEW_H * s * dpr)
    this.scale = this.canvas.width / VIEW_W
  }

  start() {
    this.canvas.focus()
    let last = performance.now()
    const frame = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      this.update(dt)
      this.renderer.draw()
      this.input.endFrame()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  // ---------------------------------------------------------------- messages

  say(speaker, text) {
    this.messages.push({ speaker, text })
    if (!this.msg) this.nextMessage()
  }

  tip(key, text) {
    if (this.tips.has(key)) return
    this.tips.add(key)
    this.say('Tip', text)
  }

  nextMessage() {
    const m = this.messages.shift() || null
    if (m) m.t = 2.8 + m.text.length * 0.05
    this.msg = m
  }

  // ---------------------------------------------------------------- update

  update(dt) {
    this.time += dt
    const inp = this.input
    inp.pollPad()
    // Every notebook entry remembers the chapter it was written in.
    for (const e of this.notebook) if (e.ch == null) e.ch = this.chapter
    // Sound can only start after a key press.
    if (inp.pressed.size) {
      const fresh = !this.audio.ready
      this.audio.start()
      if (fresh) this.audio.setWing(this.mode === 'title' ? 'title' : this.room(this.viewChar.room).wing, false)
    }

    if (this.mode === 'title') {
      if (inp.wasPressed('KeyO')) return this.openOptions('title')
      if (inp.wasPressed('KeyN') && this.hasSave) {
        clearSave()
        this.hasSave = false
      }
      if (inp.wasPressed('Enter', 'Space', 'NumpadEnter')) {
        this.mode = 'play'
        if (this.hasSave && loadGame(this)) {
          this.say('Tip', 'Welcome back. Your notebook and map are as you left them.')
          this.checkSeals()
          this.startFlood(this.room(this.viewChar.room))
          this.musicForRoom()
          this.checkChapterEnd()
        } else this.startChapter(1)
        return
      }
      // Chapter select: start a fresh game at the beginning of a chapter.
      const pick = [
        ['Digit1', 1],
        ['Digit2', 2],
        ['Digit3', 3],
        ['Digit4', 4],
      ].find(([k]) => inp.wasPressed(k))
      if (pick) {
        clearSave()
        this.hasSave = false
        this.mode = 'play'
        this.creditEarlierChapters(pick[1])
        this.startChapter(pick[1])
      }
      return
    }

    if (this.mode === 'puzzle') {
      this.updatePuzzle(dt, inp)
      return
    }

    if (this.mode === 'card') {
      this.card.t += dt
      if (this.card.t > 1.5 && inp.wasPressed('Enter', 'Space', 'NumpadEnter', 'Escape')) {
        const then = this.card.then
        this.card = null
        this.mode = 'play'
        if (then) then()
      }
      return
    }

    if (this.mode === 'map') {
      if (inp.wasPressed('KeyM', 'Escape')) this.mode = 'play'
      return
    }

    if (this.mode === 'help') {
      if (inp.wasPressed('KeyH', 'Escape')) this.mode = 'play'
      return
    }

    if (this.mode === 'options') {
      this.updateOptions(inp)
      return
    }

    if (this.mode === 'credits') {
      this.credits.t += dt
      if (this.credits.t > 2 && inp.wasPressed('Enter', 'Space', 'NumpadEnter', 'Escape')) {
        this.credits = null
        this.mode = 'play'
        this.musicForRoom()
      }
      return
    }

    if (this.mode === 'notebook') {
      if (inp.wasPressed('KeyN', 'Escape')) {
        this.mode = 'play'
        this.nbMark = -1
      }
      const n = this.notebook.length
      if (n) {
        if (inp.wasPressed(...UP)) this.nbSel = (this.nbSel + n - 1) % n
        if (inp.wasPressed(...DOWN)) this.nbSel = (this.nbSel + 1) % n
        // Left and Right jump a whole chapter.
        const ch = (i) => this.notebook[i].ch || 0
        if (inp.wasPressed('ArrowRight', 'KeyD')) {
          const i = this.notebook.findIndex((e, k) => k > this.nbSel && ch(k) !== ch(this.nbSel))
          if (i >= 0) this.nbSel = i
        }
        if (inp.wasPressed('ArrowLeft', 'KeyA')) {
          let i = this.nbSel
          while (i > 0 && ch(i - 1) === ch(this.nbSel)) i--
          if (i === this.nbSel && i > 0) {
            i--
            while (i > 0 && ch(i - 1) === ch(i)) i--
          }
          this.nbSel = i
        }
        if (inp.wasPressed('Enter', 'Space', 'NumpadEnter')) this.markClue()
      }
      return
    }

    if (this.mode === 'ending') {
      this.ending.t += dt
      if (this.ending.t > 6 && inp.wasPressed('Enter', 'Space', 'NumpadEnter', 'Escape')) {
        // After the ending, the credits.
        this.ending = null
        this.credits = { t: 0 }
        this.mode = 'credits'
      }
      return
    }

    if (inp.wasPressed('KeyH')) this.mode = 'help'
    if (inp.wasPressed('KeyO')) return this.openOptions('play')
    if (inp.wasPressed('KeyN')) {
      this.mode = 'notebook'
      this.audio.page()
      this.nbSel = Math.max(0, Math.min(this.nbSel, this.notebook.length - 1))
      this.nbMark = -1
    }
    if (inp.wasPressed('KeyM')) {
      this.mode = 'map'
      this.audio.page()
    }
    if (inp.wasPressed('KeyV')) this.say('Tip', this.audio.toggleMusic() ? 'Music on (V).' : 'Music off (V).')
    if (inp.wasPressed('KeyB'))
      this.say('Tip', this.audio.toggleSfx() ? 'Sound effects on (B).' : 'Sound effects off (B).')
    if (inp.wasPressed('KeyK')) this.spectrum = !this.spectrum
    if (inp.wasPressed('Enter', 'KeyX', 'NumpadEnter') && this.msg) this.nextMessage()
    if (this.msg) {
      this.msg.t -= dt
      if (this.msg.t <= 0) this.nextMessage()
    }

    if (inp.wasPressed('Tab', 'KeyQ')) this.switchCharacter()
    if (inp.wasPressed('KeyC')) this.toggleLegUp()
    if (inp.wasPressed('KeyE')) this.tryUse()
    if (inp.wasPressed('KeyR') && !this.viewChar.dead) this.kill(this.viewChar, true)

    const ctrl = this.viewChar
    const room = this.room(ctrl.room)

    if (!ctrl.dead) {
      this.moveControlled(ctrl, dt)
      if (inp.wasPressed('Space') && ctrl.onGround && !this.combined) {
        ctrl.vz = ctrl.jumpV
        ctrl.onGround = false
        if (ctrl.kind === 'elias') ctrl.hatPop = 5
        this.audio.jump(ctrl.kind)
      }
    }

    // Physics for everyone in the room on screen. Other rooms stay frozen until you return.
    for (const c of this.chars) {
      c.hatPop = Math.max(0, c.hatPop - dt * 18)
      if (c.room !== room.id) continue
      if (c.dead) {
        c.deathT -= dt
        if (c.deathT <= 0) this.respawn(c)
        continue
      }
      if (c !== ctrl) c.moving = false
      if (c.riding) {
        this.seatRider()
        continue
      }
      if (c.climbing) {
        c.onGround = false
        continue
      }
      const impact = applyGravity(this, c, dt)
      if (impact > 4 && c.room === this.viewChar.room) this.audio.land(impact, c.kind)
      if (impact > 6 && c.kind === 'elias') this.puff(c, 6, '#d9c3a0')
      if (c.z < DEATH_Z) this.kill(c)
      this.updateBreath(c, room, dt)
      this.updateSurvey(c, room, dt)
      if (c.caughtT > 0) c.caughtT -= dt
    }

    this.updateWater(dt)
    this.updateObjects(room, dt)
    if (!ctrl.dead) this.tryKeys(ctrl)
    if (!ctrl.dead) this.checkExit(ctrl)
    this.updateParticles(dt)
    this.shake = Math.max(0, this.shake - dt)
  }

  // ---------------------------------------------------------------- water

  // Water levels move towards their targets in every room, even off screen, so a
  // sluice opened in one room is still filling another when you get there.
  updateWater(dt) {
    for (const room of this.rooms.values()) {
      const diff = room.waterTarget - room.water
      if (Math.abs(diff) > 1e-4) room.water += Math.sign(diff) * Math.min(Math.abs(diff), room.waterRate * dt)

      if (room.drainT > 0) {
        room.drainT -= dt
        if (room.drainT <= 0) {
          room.waterTarget = 0
          room.waterRate = 0.35
        }
      }

      const f = room.flood
      if (!f) continue
      if (f.state === 'rumble') {
        f.t -= dt
        if (room.id === this.viewChar.room) this.shake = 0.15
        if (f.t <= 0) {
          f.state = 'rising'
          room.waterTarget = f.to
          room.waterRate = f.rate
        }
      }
      if (room.id === this.viewChar.room) this.audio.loop('flood', f.state === 'rising', { f: 500, gain: 0.22 })
      if (f.state === 'rising' && room.water >= f.to - 1e-3) {
        f.state = 'full'
      }
    }
  }

  startFlood(room) {
    const f = room.flood
    if (!f || f.state !== 'ready') return
    f.state = 'rumble'
    this.audio.rumble(f.delay)
    f.t = f.delay
    this.say(this.viewChar.short, "Hear that rumble? Water's coming! Get up high, now!")
  }

  // A flooded room drains once nobody is left in it, ready to catch the next visitor.
  resetFloodIfEmpty(room) {
    if (!room.flood || this.chars.some((c) => c.room === room.id)) return
    room.flood.state = 'ready'
    room.water = 0
    room.waterTarget = 0
  }

  depthAt(c) {
    return this.room(c.room).water - c.z
  }

  updateBreath(c, room, dt) {
    const max = 2
    if (c.breath === undefined) c.breath = max
    if (room.water > c.z + c.h - 0.2) {
      c.breath -= dt
      if (c.breath <= 0) {
        c.breath = max
        this.say(c.short, c.kind === 'elias' ? 'Glub...' : 'Too... deep...')
        this.audio.death('drown')
        this.kill(c)
      }
    } else {
      c.breath = Math.min(max, c.breath + dt * 2)
    }
  }

  moveControlled(c, dt) {
    const inp = this.input
    if (c.climbing) {
      this.climb(c, dt)
      return
    }
    if (!this.combined && inp.isDown(...UP) && this.tryGrabRope(c)) return
    let dx = 0
    let dy = 0
    if (inp.isDown(...UP)) {
      dx -= 1
      dy -= 1
    }
    if (inp.isDown(...DOWN)) {
      dx += 1
      dy += 1
    }
    if (inp.isDown(...LEFT)) {
      dx -= 1
      dy += 1
    }
    if (inp.isDown(...RIGHT)) {
      dx += 1
      dy -= 1
    }
    const len = Math.hypot(dx, dy)
    c.pushing = false
    if (len < 0.01) {
      c.moving = false
      return
    }
    dx /= len
    dy /= len
    c.moving = true
    c.walkT += dt
    const screenX = dx - dy
    const screenY = dx + dy
    if (screenX < -0.01) c.faceLeft = true
    if (screenX > 0.01) c.faceLeft = false
    c.faceBack = screenY < -0.01

    const wading = this.depthAt(c) > 0.3
    const speed = c.speed * (this.combined ? 0.8 : 1) * (wading ? 0.6 : 1)
    const before = { x: c.x, y: c.y, z: c.z }
    moveAxis(this, c, 'x', dx * speed * dt)
    moveAxis(this, c, 'y', dy * speed * dt)
    if (c.onGround) this.audio.step(c.kind, wading)
    this.doorAssist(c, dx, dy, speed * dt)

    // With Elias on his shoulders, Samir can't walk anywhere Elias wouldn't fit.
    if (this.combined && !this.riderFits()) {
      c.x = before.x
      c.y = before.y
      c.z = before.z
      this.tip('lowceiling', 'Too low for the pair of you. Press C to let Elias climb down.')
    }
    if (this.combined) {
      this.elias.faceLeft = c.faceLeft
      this.elias.faceBack = c.faceBack
    }
  }

  // Ease a character into a doorway when they're walking at the wall close to it.
  doorAssist(c, dx, dy, step) {
    const room = this.room(c.room)
    for (const e of room.exits) {
      if (Math.abs((e.z || 0) - c.z) > 0.15) continue
      const centre = e.at + 0.5
      if ((e.side === 'n' && dy < -0.3 && c.y < 0.08) || (e.side === 's' && dy > 0.3 && c.y + c.d > room.d - 0.08)) {
        const off = centre - c.cx
        if (Math.abs(off) < 0.65 && Math.abs(off) > 0.01)
          moveAxis(this, c, 'x', Math.sign(off) * Math.min(Math.abs(off), step))
      }
      if ((e.side === 'w' && dx < -0.3 && c.x < 0.08) || (e.side === 'e' && dx > 0.3 && c.x + c.w > room.w - 0.08)) {
        const off = centre - c.cy
        if (Math.abs(off) < 0.65 && Math.abs(off) > 0.01)
          moveAxis(this, c, 'y', Math.sign(off) * Math.min(Math.abs(off), step))
      }
    }
  }

  checkExit(c) {
    const room = this.room(c.room)
    let side = null
    let along = 0
    if (c.cy < 0) [side, along] = ['n', c.cx]
    else if (c.cy > room.d) [side, along] = ['s', c.cx]
    else if (c.cx < 0) [side, along] = ['w', c.cy]
    else if (c.cx > room.w) [side, along] = ['e', c.cy]
    if (!side) return
    const exit = room.exits.find((e) => e.side === side && along >= e.at && along <= e.at + 1)
    if (exit) this.enterRoom(c, room, exit)
  }

  enterRoom(c, from, exit) {
    const to = this.room(exit.to)
    if (!to) return
    const back = to.exits.find((e) => e.to === from.id && e.side === OPPOSITE[exit.side])
    if (!back) return
    c.room = to.id
    c.z = (back.z || 0) + EPS
    c.vz = 0
    if (back.side === 'n') [c.x, c.y] = [back.at + 0.5 - c.w / 2, 0.05]
    if (back.side === 's') [c.x, c.y] = [back.at + 0.5 - c.w / 2, to.d - c.d - 0.05]
    if (back.side === 'w') [c.x, c.y] = [0.05, back.at + 0.5 - c.d / 2]
    if (back.side === 'e') [c.x, c.y] = [to.w - c.w - 0.05, back.at + 0.5 - c.d / 2]
    c.setEntry()
    if (back.locked) {
      back.locked = false
      to.rebuild()
      this.say(
        c.short,
        c.kind === 'samir'
          ? "The sealed door! It opens from this side. A shortcut back to the Pilgrims' Road."
          : 'Well I never: the sealed door opens from this side. A shortcut back to the road!',
      )
    }
    this.runEnterEvents(to)
    to.takeSnapshot()
    this.resetFloodIfEmpty(from)
    if (!this.audio.loops.flood || !to.flood) this.audio.loop('flood', false)
    if (c === this.viewChar) this.musicForRoom()
    this.startFlood(to)
    if (to.ending && !this.ended) this.startEnding()
    this.particles = this.particles.filter((q) => q.room !== from.id || this.chars.some((o) => o.room === from.id))

    if (to.autoMap) to.surveyed = true
    if (to.dark && c.kind === 'samir' && !c.lamp && !this.chars.some((o) => o !== c && o.room === to.id))
      this.tip('nolamp', "It's pitch dark down here. Samir needs a light of his own, or Elias and his lantern.")
    if (!to.visited) {
      to.visited = true
      if (to.firstVisit) {
        const [who, text] = to.firstVisit
        if (to.dark && c.kind === 'elias')
          this.say('Elias', 'Good thing I brought the lantern. Mind the channel, it runs right across.')
        else this.say(who, text)
      }
    }
    this.checkChapterEnd()
    if (c.kind === 'samir' && !to.surveyed) {
      const visited = [...this.rooms.values()].filter((r) => r.visited).length
      if (visited >= 3)
        this.tip(
          'survey',
          'Samir can survey a room for the map: press E away from inscriptions and wheels, and keep still. M opens the map.',
        )
    }
    saveGame(this)
  }

  // ---------------------------------------------------------------- abilities

  switchCharacter() {
    if (this.combined) {
      this.say('Tip', 'Press C to let Elias climb down before switching.')
      return
    }
    this.active = 1 - this.active
    this.audio.switchTo(this.activeChar.kind)
    this.audio.setVoice(this.activeChar.kind)
    this.musicForRoom()
    const c = this.activeChar
    this.sparkle(c, 8)
    this.tip(
      `switch-${c.kind}`,
      c.kind === 'elias'
        ? "Elias: slow, a poor jumper, but he can read (E), he carries the lantern and he's light enough for rotten floors."
        : 'Samir: quick, strong and a good jumper. He can push crates, but he is too heavy for rotten floors.',
    )
  }

  toggleLegUp() {
    const s = this.samir
    const e = this.elias
    if (this.combined) {
      // Climb down to the first free spot beside Samir.
      for (const [ox, oy] of [
        [0.75, 0],
        [-0.75, 0],
        [0, 0.75],
        [0, -0.75],
        [0.75, 0.75],
        [-0.75, -0.75],
      ]) {
        const room = this.room(s.room)
        const solids = room.solidsFor(e, this.chars)
        if (hitsAt(e, solids, s.x + ox, s.y + oy, s.z + EPS).length) continue
        e.x = s.x + ox
        e.y = s.y + oy
        e.z = s.z + EPS
        e.vz = 0
        e.riding = false
        this.combined = false
        this.active = 1
        return
      }
      this.say('Elias', "There's nowhere to put my feet down here.")
      return
    }

    if (s.room !== e.room) {
      this.say('Tip', 'Elias and Samir need to be in the same room for a leg-up.')
      return
    }
    if (Math.hypot(s.cx - e.cx, s.cy - e.cy) > 1.3 || Math.abs(s.z - e.z) > 0.2 || !s.onGround || !e.onGround) {
      this.say('Tip', 'Stand Elias and Samir next to each other, on the same level, for a leg-up.')
      return
    }
    const room = this.room(s.room)
    const solids = room.solidsFor(e, this.chars, s)
    if (hitsAt(e, solids, s.x, s.y, s.z + s.h + EPS).length) {
      this.say('Samir', 'No room above me for you here, Doctor.')
      return
    }
    this.combined = true
    e.riding = true
    this.seatRider()
    this.tip(
      'legup',
      "Leg-up! Samir walks, Elias reads from up high. No jumping, and you won't fit through doorways. Press C to climb down.",
    )
  }

  seatRider() {
    const s = this.samir
    const e = this.elias
    e.room = s.room
    e.x = s.x
    e.y = s.y
    e.z = s.z + s.h + EPS
    e.vz = 0
    e.onGround = true
    e.moving = false
  }

  riderFits() {
    const s = this.samir
    const e = this.elias
    const room = this.room(s.room)
    const solids = room.solidsFor(e, this.chars, s)
    return !hitsAt(e, solids, s.x, s.y, s.z + s.h + EPS).length
  }

  // E does what makes sense where you stand: read, turn a wheel, or (for Samir) survey the room.
  tryUse() {
    const reader = this.combined ? this.elias : this.activeChar
    const room = this.room(reader.room)
    let best = null
    let bestD = 1.7
    for (const o of room.objects) {
      if (!['stele', 'plaque', 'wheel', 'lever', 'rope', 'hatch', 'tower', 'dial', 'panel', 'socket'].includes(o.type))
        continue
      if (o.type === 'rope' && (o.tied || Math.abs(reader.z - (o.z + o.h)) > 0.35)) continue
      const d = Math.hypot(o.x + o.w / 2 - reader.cx, o.y + o.d / 2 - reader.cy)
      if (d < bestD) {
        best = o
        bestD = d
      }
    }

    if (!best) {
      if (reader.kind === 'samir' && !this.combined) this.startSurvey(reader, room)
      return
    }
    if (best.type === 'wheel') {
      this.turnWheel(reader, room, best)
      return
    }
    if (best.type === 'lever') {
      this.pullLever(reader, room, best)
      return
    }
    if (best.type === 'rope') {
      this.tieRope(reader, room, best)
      return
    }
    if (best.type === 'hatch') {
      this.useHatch(reader, room, best)
      return
    }
    if (best.type === 'tower') return this.useTower(reader, room, best)
    if (best.type === 'dial') return this.turnDial(reader, room, best)
    if (best.type === 'panel') return this.openPanel(reader, room, best)
    if (best.type === 'socket') return this.fillSocket(reader, room, best)
    this.read(reader, room, best)
  }

  read(reader, room, best) {
    if (!reader.canRead) {
      if (best.rubbing && !best.read) this.takeRubbing(reader, room, best)
      else this.say('Samir', 'Squiggles and birds. This one needs Elias.')
      return
    }
    if (reader.z + reader.h < best.readZ - 0.05) {
      this.say(
        'Elias',
        "There's writing up there, but I can't make it out from down here. If only I were a good deal taller...",
      )
      this.tip('legup-hint', 'Bring Samir over and press C: Elias can climb onto his shoulders.')
      return
    }

    this.understand(room, best)
  }

  // What reading an inscription does, whether Elias reads it on the wall or from Samir's rubbing.
  understand(room, best, fromRubbing = false) {
    this.say('Inscription', best.text)
    this.audio.read()
    if (best.requires && !this.flags.has(best.requires)) {
      // An Understood gate: the words make sense only once you've worked something out.
      this.say('Elias', best.notYet || "I can read the words, but I don't yet see what they're telling me.")
      this.tip(
        'deduce',
        'Some clues only make sense together. In the notebook (N), pick two with Enter to connect them.',
      )
      return
    }
    this.say('Elias', fromRubbing && best.rubbingGloss ? best.rubbingGloss : best.gloss)
    if (!best.read) {
      best.read = true
      // Join the inscription and Elias's reading without doubling a full stop.
      const said = /[.!?]['’"]?$/.test(best.text) ? best.text : `${best.text}.`
      this.notebook.push({ id: best.id, kind: 'Clue', title: best.title, text: `${said} ${best.gloss}` })
    }
    if (best.reveals) this.reveal(room, best.reveals)
    if (best.sets) this.flags.add(best.sets)
    this.checkSeals(true)
    saveGame(this)
  }

  turnWheel(c, room, w) {
    if (c.kind !== 'samir' || this.combined) {
      this.say('Elias', "It won't budge an inch. This needs Samir's arms, not mine.")
      return
    }
    if (w.turned) {
      this.say('Samir', 'Rusted solid again. It has done its work.')
      return
    }
    const a = w.action
    const target = this.room(a.room)
    w.spin = 1.2
    this.audio.wheel()
    this.audio.water(!a.drain)
    target.waterTarget = a.level
    target.waterRate = a.rate
    if (a.drain) {
      // The wrong wheel: water floods in, then drains away.
      target.drainT = a.drain
      this.shake = 0.4
      this.say('Samir', 'Water! Wrong wheel, wrong wheel!')
      return
    }
    w.turned = true
    for (const o of room.objects) if (o.type === 'wheel') o.turned = true
    this.shake = 0.5
    this.say('Samir', 'There! Hear that? Water, running through the old channels. Towards the cistern hall, I think.')
    saveGame(this)
  }

  startSurvey(c, room) {
    if (room.unmappable) {
      this.say('Samir', "The measurements won't add up. Every time I check, the walls are somewhere else.")
      return
    }
    if (room.surveyed) {
      this.say('Samir', 'Already surveyed this one.')
      return
    }
    if (!c.onGround) return
    c.surveyT = 1.2
    this.say('Samir', 'Hold still... measuring...')
  }

  updateSurvey(c, room, dt) {
    if (!(c.surveyT > 0)) return
    if (c.moving || !c.onGround) {
      c.surveyT = 0
      return
    }
    c.surveyT -= dt
    if (c.surveyT <= 0) {
      room.surveyed = true
      this.audio.survey()
      this.say('Samir', `${room.name}: surveyed. It's on the map now. (M)`)
      saveGame(this)
    }
  }

  reveal(room, group) {
    if (
      room.objects.some((o) => o.type === 'ghost' && o.group === group && !o.revealed) &&
      room.id === this.viewChar.room
    )
      this.audio.reveal()
    for (const o of room.objects) {
      if (o.type !== 'ghost' || o.group !== group || o.revealed) continue
      o.revealed = true
      o.revealT = 0
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          room: room.id,
          x: o.x + Math.random() * o.w,
          y: o.y + Math.random() * o.d,
          z: o.z + o.h,
          vx: 0,
          vy: 0,
          vz: 1 + Math.random() * 1.5,
          life: 1.2,
          max: 1.2,
          size: 2,
          color: '#ffe39a',
          grav: 0,
        })
      }
    }
  }

  // ---------------------------------------------------------------- objects

  updateObjects(room, dt) {
    for (const o of room.objects) {
      if (o.type === 'ghost') {
        if (o.revealed) o.revealT += dt
        else if (Math.random() < dt * 1.2) {
          // A faint glint gives away hidden geometry to a sharp eye.
          this.particles.push({
            room: room.id,
            x: o.x + Math.random() * o.w,
            y: o.y + Math.random() * o.d,
            z: o.z + o.h + 0.05,
            vx: 0,
            vy: 0,
            vz: 0.3,
            life: 0.7,
            max: 0.7,
            size: 1.5,
            color: '#ffe39a',
            alpha: 0.6,
            grav: 0,
          })
        }
      }

      if (o.type === 'pushable') {
        if (o.floats && room.water > o.z + 0.15) {
          // Buoyant: ride the water up, carrying anyone standing on it.
          const target = room.water - 0.2
          if (o.z < target - 0.005) liftObject(this, o, Math.min(target - o.z, 1.2 * dt))
          o.vz = 0
        } else {
          applyGravity(this, o, dt)
        }
      }

      if (o.type === 'wheel' && o.spin > 0) {
        o.spin -= dt
        o.angle += dt * 6
      }

      if (o.type === 'patrol') this.updatePatrol(room, o, dt)
      if (o.type === 'plate') {
        const down = this.plateWeighed(room, o)
        if (down !== o.pressed) this.audio.plate(down)
        o.pressed = down
      }
      if (o.type === 'gate') this.updateGate(room, o, dt)

      if ((o.type === 'fragile' || o.type === 'trap') && !o.broken && o.timer >= 0) {
        o.timer -= dt
        if (o.timer < 0) {
          o.broken = true
          this.crumble(room, o)
        }
      }

      if (o.type === 'item' && !o.collected) {
        for (const c of this.chars) {
          if (c.room !== room.id || c.dead || !overlaps(c, o)) continue
          if (this.pickUp(c, room, o.item)) o.collected = true
          break
        }
      }

      if (o.type === 'evidence' && !o.collected) {
        for (const c of this.chars) {
          if (c.room !== room.id || c.dead || !overlaps(c, o)) continue
          this.collect(room, o)
          break
        }
      }
    }

    // Who is standing on what?
    for (const c of this.chars) {
      if (c.room !== room.id || c.dead || !c.onGround || !c.support) continue
      const sup = c.support
      if (sup.type === 'trap' && sup.timer < 0) sup.timer = 0.22
      if (sup.type === 'fragile' && sup.timer < 0 && c.heavy) {
        sup.timer = 0.08
        this.tip('fragile', "Rotten floor! Samir's too heavy for it. Elias is light enough to cross.")
      }
    }
  }

  musicForRoom() {
    const room = this.room(this.viewChar.room)
    this.audio.setVoice(this.combined ? 'elias' : this.activeChar.kind)
    this.audio.setWing(room.music || room.wing, room.dark)
  }

  // ---------------------------------------------------------------- notebook deductions

  markClue() {
    const i = this.nbSel
    if (this.nbMark < 0) {
      this.nbMark = i
      return
    }
    if (this.nbMark === i) {
      this.nbMark = -1
      return
    }
    const a = this.notebook[this.nbMark]
    const b = this.notebook[i]
    this.nbMark = -1
    this.deduce(a, b)
  }

  deduce(a, b) {
    const d = DEDUCTIONS.find((x) => (x.a === a.id && x.b === b.id) || (x.a === b.id && x.b === a.id))
    if (!d) {
      this.say('Elias', "No... I can't see a connection between those two.")
      this.audio.nope()
      this.mode = 'play'
      return
    }
    if (this.flags.has(d.id)) {
      this.say('Elias', 'Yes, we worked that out already.')
      this.mode = 'play'
      return
    }
    this.flags.add(d.id)
    this.notebook.push({ id: d.id, kind: 'Insight', title: d.title, text: d.text })
    this.nbSel = this.notebook.length - 1
    this.mode = 'play'
    this.say('Elias', d.say || `Of course! ${d.title}.`)
    this.audio.insight()
    if (d.reveals) {
      for (const room of this.rooms.values()) this.reveal(room, d.reveals)
    }
    this.checkSeals(true)
    saveGame(this)
    this.checkChapterEnd()
  }

  // ---------------------------------------------------------------- sealed doors, events, ending

  // Doors that ask for a number of fragments open once you have them.
  checkSeals(announce = false) {
    for (const room of this.rooms.values()) {
      let changed = false
      for (const e of room.exits) {
        if (e.flag && e.locked && this.flags.has(e.flag)) {
          e.locked = false
          changed = true
          if (announce && e.opens) this.say(e.opens[0], e.opens[1])
        }
        if (e.needs && e.locked && this.fragments >= e.needs) {
          e.locked = false
          changed = true
          if (announce) {
            this.shake = 0.6
            this.audio.sealOpen()
            this.say(
              'Elias',
              `Listen! Stone moving, somewhere on the mountain. ${e.needs} fragments... the sealed door must have opened.`,
            )
          }
        }
      }
      if (changed) room.rebuild()
    }
  }

  runEnterEvents(room) {
    const ev = room.onEnter
    if (!ev || (room.fired && ev.once !== false)) return
    room.fired = true
    for (const [who, text] of ev.say || []) this.say(who, text)
    for (const o of room.objects) {
      if (ev.show && ev.show.includes(o.group)) o.absent = false
      if (ev.hide && ev.hide.includes(o.group)) o.absent = true
    }
    if (ev.shake) this.shake = ev.shake
    if (ev.shake >= 1) this.audio.boom()
    if (ev.sets) this.flags.add(ev.sets)
  }

  startEnding() {
    this.ended = true
    this.ending = { t: 0, extended: this.fragments >= this.totalFragments }
    this.mode = 'ending'
    this.audio.loop('flood', false)
    this.audio.ending()
    this.messages = []
    this.msg = null
    saveGame(this)
  }

  // ---------------------------------------------------------------- options: key rebinding

  openOptions(back) {
    this.opt = { sel: 0, waiting: false, back, fresh: true }
    this.mode = 'options'
    this.audio.page()
  }

  updateOptions(inp) {
    const o = this.opt
    if (o.fresh) {
      o.fresh = false
      return
    }
    if (o.waiting) {
      const code = inp.lastCode
      if (!code) return
      o.waiting = false
      if (code === 'Escape') return
      this.input.bind(code, ACTIONS[o.sel][1])
      this.audio.reveal()
      return
    }
    if (inp.wasPressed('Escape', 'KeyO')) {
      this.mode = o.back
      this.opt = null
      return
    }
    const n = ACTIONS.length + 1
    if (inp.wasPressed(...UP)) o.sel = (o.sel + n - 1) % n
    if (inp.wasPressed(...DOWN)) o.sel = (o.sel + 1) % n
    if (inp.wasPressed('Enter', 'NumpadEnter', 'Space')) {
      if (o.sel === ACTIONS.length) {
        for (const [, code] of ACTIONS) this.input.clear(code)
        this.audio.page()
      } else o.waiting = true
    }
    if (inp.wasPressed('Backspace', 'Delete') && o.sel < ACTIONS.length) this.input.clear(ACTIONS[o.sel][1])
  }

  // ---------------------------------------------------------------- chapters

  showCard(card, then) {
    this.card = { ...card, t: 0, then }
    this.mode = 'card'
    this.messages = []
    this.msg = null
    this.audio.loop('flood', false)
    this.audio.setWing('title', false)
  }

  // A chapter ends in a room marked chapterEnd: when both men are in it (or only `endWho`),
  // and, if it has one, once its `endFlag` is set.
  checkChapterEnd() {
    if (this.mode !== 'play') return
    for (const c of this.chars) {
      const r = this.room(c.room)
      if (!r || !r.chapterEnd) continue
      const who = r.endWho ? [r.endWho === 'samir' ? this.samir : this.elias] : this.chars
      if (!who.every((o) => o.room === r.id)) continue
      if (r.endFlag && !this.flags.has(r.endFlag)) continue
      this.endChapter(r.chapterEnd)
      return
    }
  }

  // The end of a chapter: a card, then both men move on to where the next chapter begins.
  endChapter(id) {
    if (this.flags.has(`done-${id}`) || this.mode === 'card') return
    const card = CHAPTER_CARDS[id]
    this.showCard(card, () => {
      this.flags.add(`done-${id}`)
      if (card.next) this.startChapter(card.next)
    })
    saveGame(this)
  }

  // Starting at a later chapter counts the fragments of the chapters before it as found,
  // so the sealed doors on Mount Nebo stay fair.
  creditEarlierChapters(n) {
    const chapterOf = (r) =>
      r.wing.startsWith('jer') ? 1 : r.wing.startsWith('ds') ? 2 : r.wing.startsWith('mad') ? 3 : 4
    for (const r of this.rooms.values()) {
      const ch = chapterOf(r)
      if (ch >= n) continue
      for (const o of r.objects) {
        if (o.type !== 'evidence' || o.collected) continue
        o.collected = true
        this.fragments++
        this.notebook.push({ id: o.id, kind: o.kind, title: o.title, text: o.text, ch })
      }
    }
  }

  // Put both men where a chapter begins, show its card, then its opening lines.
  startChapter(n) {
    const ch = CHAPTERS[n]
    this.chapter = n
    const at = [ch.start.samir, ch.start.elias]
    this.chars.forEach((c, i) => {
      Object.assign(c, { room: at[i].room, x: at[i].x, y: at[i].y, z: at[i].z, vz: 0, climbing: null })
      c.riding = false
      c.carrying = null
      c.dead = false
      c.setEntry()
      const r = this.room(c.room)
      r.visited = true
      if (r.autoMap) r.surveyed = true
      r.takeSnapshot()
    })
    // Samir keeps the lamp Elias sent him in Jerusalem, until the flash flood takes it.
    this.samir.lamp = n === 2 ? true : n >= 3 ? false : this.samir.lamp
    this.combined = false
    this.active = ch.active
    this.showCard(ch.card, () => {
      for (const [s, t] of ch.intro) this.say(s, t)
      this.musicForRoom()
      this.startFlood(this.room(this.viewChar.room))
      saveGame(this)
    })
  }

  // ---------------------------------------------------------------- carrying and exchanging

  itemNoun(item) {
    return item.kind === 'rubbing' ? 'the rubbing' : `the ${item.name.toLowerCase()}`
  }

  // Walk into a small object to pick it up. Each man carries one thing at a time.
  pickUp(c, room, item) {
    if (item.kind === 'lamp' && c.kind === 'samir') {
      c.lamp = true
      this.flags.add('samir-lamp')
      this.audio.evidence()
      this.say('Samir', "A lamp of my own. Now let's see what's down in the dark.")
      this.checkSeals(true)
      saveGame(this)
      return true
    }
    if (item.kind === 'rubbing' && c.kind === 'elias') {
      this.readRubbing(item)
      return true
    }
    if (c.carrying) {
      this.tip(`full-${c.kind}`, `${c.short}'s hands are full. Send ${this.itemNoun(c.carrying)} on first.`)
      return false
    }
    c.carrying = item
    this.audio.page()
    this.say(c.short, item.pickup || `${item.name}. I'll take that.`)
    saveGame(this)
    return true
  }

  // Samir can't read, but he can take a rubbing for Elias to read up above.
  takeRubbing(c, room, stele) {
    if (c.carrying) {
      this.say('Samir', `I can't take a rubbing with ${this.itemNoun(c.carrying)} in my hands.`)
      return
    }
    c.carrying = { kind: 'rubbing', name: `Rubbing: ${stele.title}`, of: stele.id, room: room.id }
    this.audio.page()
    this.say('Samir', "Squiggles and birds. But paper and charcoal: I'll take a rubbing and send it up to the Doctor.")
    this.tip(
      'rubbing',
      'Samir has a rubbing. Send it to Elias through a lift, grille or well (E), and Elias can read it.',
    )
    saveGame(this)
  }

  readRubbing(item) {
    const room = this.room(item.room)
    const stele = room && room.objects.find((o) => o.id === item.of)
    if (!stele) return
    this.say('Elias', "Samir's rubbing! Smudged, but legible. Let me see...")
    this.understand(room, stele, true)
  }

  // E at a book lift, grille or well: send what you carry to its twin, or take what's waiting.
  useHatch(c, room, h) {
    const twin = this.findObject(h.pair)
    const how =
      {
        lift: 'the book lift',
        grille: 'the grille',
        well: 'the well bucket',
        basket: 'the cliff basket',
        messenger: 'Yusuf',
      }[h.style] || 'the hatch'
    const other = c.kind === 'samir' ? this.elias : this.samir
    // Things that don't need hands (Samir's lamp, a rubbing for Elias) can always be taken.
    const handsFree = (it) =>
      (it.kind === 'lamp' && c.kind === 'samir') || (it.kind === 'rubbing' && c.kind === 'elias')
    if (h.tray && (!c.carrying || handsFree(h.tray))) {
      const item = h.tray
      if (item.kind === 'rubbing' && c.kind === 'samir') {
        this.say('Samir', 'My own rubbing, back again. It needs to go up to the Doctor.')
        return
      }
      h.tray = null
      if (!this.pickUp(c, room, item)) h.tray = item
      return
    }
    if (c.carrying) {
      if (!twin) return
      if (twin.tray) {
        this.say(
          c.short,
          h.style === 'messenger'
            ? `Yusuf is still waiting to hand ${other.short} the last thing.`
            : `There's something still waiting at the other end of ${how}.`,
        )
        return
      }
      if (h.tray) {
        this.say(c.short, `Something has come through ${how}. I'll need my hands free to take it.`)
        return
      }
      twin.tray = c.carrying
      c.carrying = null
      this.audio.rope()
      this.say(c.short, h.sendLine || `Into ${how} it goes.`)
      this.tip(
        `sent-${c.kind}`,
        h.style === 'messenger'
          ? `Switch to ${other.short} (Tab) and press E by Yusuf to take it.`
          : `Switch to ${other.short} (Tab) and press E at ${how} to take it out.`,
      )
      saveGame(this)
      return
    }
    this.say(c.short, h.emptyLine || `${how[0].toUpperCase()}${how.slice(1)} is empty.`)
  }

  // ---------------------------------------------------------------- Madaba: towers, the compass, the lion, the gap

  // From a watchtower, a whole stretch of the plateau goes on the map at once.
  useTower(c, room, o) {
    if (o.used) {
      this.say(c.short, 'Already taken my bearings from up here.')
      return
    }
    if (c.z < o.z - 0.1) {
      this.say(c.short, 'I need to be up on top of the tower to see anything.')
      return
    }
    o.used = true
    for (const id of o.surveys || []) {
      const r = this.room(id)
      if (!r) continue
      r.sighted = true
      r.surveyed = true
    }
    this.audio.survey()
    this.say(c.short, o.useLine || 'The whole road laid out below. That goes on the map. (M)')
    saveGame(this)
  }

  // A notebook entry for something worked out on the spot (a compass, a mosaic).
  addClue(id, title, text) {
    if (this.notebook.some((n) => n.id === id)) return
    this.notebook.push({ id, kind: 'Clue', title, text })
    this.audio.reveal()
  }

  turnDial(c, room, o) {
    if (o.solved) {
      this.say(c.short, o.doneLine || "It's right as it is.")
      return
    }
    o.state = (o.state + 1) % 4
    this.audio.wheel()
    const lines = o.lines || []
    if (o.state === o.solution) {
      o.solved = true
      if (o.sets) this.flags.add(o.sets)
      if (o.reveals) for (const r of this.rooms.values()) this.reveal(r, o.reveals)
      if (o.clue) this.addClue(o.id, o.clue[0], o.clue[1])
      this.say(c.short, lines[o.state] || 'That fits!')
      this.checkSeals(true)
      saveGame(this)
      return
    }
    this.say(c.short, lines[o.state] || 'Not like that.')
  }

  // The scrambled lion: pick out the tesserae that were put in later.
  openPanel(c, room, o) {
    if (!c.canRead || this.combined) {
      this.say(c.short, c.canRead ? 'Get down first.' : 'Pretty tiles. The Doctor will make sense of them.')
      return
    }
    if (o.solved) {
      this.say('Elias', o.doneLine || 'Whole again.')
      return
    }
    this.puzzle = { o, room, cx: 0, cy: 0, removed: new Set(), flash: null, t: 0 }
    this.mode = 'puzzle'
    this.audio.page()
  }

  updatePuzzle(dt, inp) {
    const pz = this.puzzle
    const art = pz.o.art
    pz.t += dt
    if (pz.flash) pz.flash.t -= dt
    if (pz.flash && pz.flash.t <= 0) pz.flash = null
    if (inp.wasPressed('Escape', 'KeyE')) {
      this.mode = 'play'
      this.puzzle = null
      return
    }
    const mv = [
      [['ArrowLeft', 'KeyA'], -1, 0],
      [['ArrowRight', 'KeyD'], 1, 0],
      [['ArrowUp', 'KeyW'], 0, -1],
      [['ArrowDown', 'KeyS'], 0, 1],
    ]
    for (const [keys, dx, dy] of mv) {
      if (inp.wasPressed(...keys)) {
        pz.cx = (pz.cx + dx + art[0].length) % art[0].length
        pz.cy = (pz.cy + dy + art.length) % art.length
      }
    }
    if (inp.wasPressed('Enter', 'Space', 'NumpadEnter')) {
      const key = `${pz.cx},${pz.cy}`
      if (pz.removed.has(key)) return
      if (pz.o.wrong.includes(key)) {
        pz.removed.add(key)
        this.audio.crumble()
        pz.flash = { key, good: true, t: 0.35 }
        if (pz.removed.size === pz.o.wrong.length) this.solvePanel(pz)
      } else {
        this.audio.nope()
        pz.flash = { key, good: false, t: 0.5 }
      }
    }
  }

  solvePanel(pz) {
    const o = pz.o
    o.solved = true
    if (o.sets) this.flags.add(o.sets)
    if (o.reveals) for (const r of this.rooms.values()) this.reveal(r, o.reveals)
    if (o.clue) this.addClue(o.id, o.clue[0], o.clue[1])
    this.mode = 'play'
    this.puzzle = null
    this.say('Elias', o.solvedLine || 'There!')
    this.checkSeals(true)
    saveGame(this)
  }

  // Put the right piece back in the mosaic.
  fillSocket(c, room, o) {
    if (o.filled) {
      this.say(c.short, o.doneLine || "It's back where it belongs.")
      return
    }
    if (!c.carrying || c.carrying.kind !== o.accepts) {
      this.say(c.short, o.emptyLine || 'Something is missing here.')
      return
    }
    c.carrying = null
    o.filled = true
    if (o.sets) this.flags.add(o.sets)
    if (o.reveals) for (const r of this.rooms.values()) this.reveal(r, o.reveals)
    if (o.clue) this.addClue(o.id, o.clue[0], o.clue[1])
    this.audio.sealOpen()
    this.say(c.short, o.fillLine || 'It fits.')
    this.checkSeals(true)
    saveGame(this)
  }

  findObject(id) {
    for (const r of this.rooms.values()) {
      const o = r.objects.find((ob) => ob.id === id)
      if (o) return o
    }
    return null
  }

  // A key opens its door when you walk up to it.
  tryKeys(c) {
    if (!c.carrying || c.carrying.kind !== 'key') return
    const room = this.room(c.room)
    for (const e of room.exits) {
      if (!e.locked || e.key !== c.carrying.opens) continue
      const cx = e.side === 'n' || e.side === 's' ? e.at + 0.5 : e.side === 'w' ? 0 : room.w
      const cy = e.side === 'w' || e.side === 'e' ? e.at + 0.5 : e.side === 'n' ? 0 : room.d
      if (Math.hypot(c.cx - cx, c.cy - cy) > 1.1) continue
      e.locked = false
      room.rebuild()
      const t = this.room(e.to)
      const back = t && t.exits.find((b) => b.to === room.id && b.side === OPPOSITE[e.side])
      if (back && back.key === e.key) {
        back.locked = false
        t.rebuild()
      }
      c.carrying = null
      this.audio.gate()
      this.say(c.short, e.unlockLine || 'The key turns. Open!')
      saveGame(this)
    }
  }

  // ---------------------------------------------------------------- ropes, plates, gates, levers

  tieRope(c, room, rope) {
    if (c.kind !== 'samir' || this.combined) {
      this.say('Elias', "Knots were never my strong suit. That's a job for Samir.")
      return
    }
    rope.tied = true
    this.audio.rope()
    this.say('Samir', 'Tied fast. That will hold the Doctor, and then some. Walk into it and press Up to climb.')
    saveGame(this)
  }

  ropeAt(c) {
    const room = this.room(c.room)
    return room.objects.find(
      (o) =>
        o.type === 'rope' &&
        o.tied &&
        c.x < o.x + o.w + 0.15 &&
        c.x + c.w > o.x - 0.15 &&
        c.y < o.y + o.d + 0.15 &&
        c.y + c.d > o.y - 0.15 &&
        c.z < o.z + o.h - 0.1 &&
        c.z >= o.z - 0.05,
    )
  }

  tryGrabRope(c) {
    const rope = this.ropeAt(c)
    if (!rope) return false
    c.climbing = rope
    c.vz = 0
    // Hang on the open side of the rope, away from the ledge.
    c.x = rope.x + rope.w / 2 - c.w / 2
    c.y = rope.y + rope.d / 2 - c.d / 2
    if (rope.ledge === 'n') c.y = rope.y + 0.01
    if (rope.ledge === 'w') c.x = rope.x + 0.01
    if (rope.ledge === 's') c.y = rope.y + rope.d - c.d - 0.01
    if (rope.ledge === 'e') c.x = rope.x + rope.w - c.w - 0.01
    c.faceBack = rope.ledge === 'n' || rope.ledge === 'w'
    this.tip('rope', 'Up and Down to climb. Space lets go.')
    return true
  }

  climb(c, dt) {
    const inp = this.input
    const rope = c.climbing
    const room = this.room(c.room)
    const solids = room.solidsFor(c, this.chars)
    const top = rope.z + rope.h
    const speed = c.kind === 'samir' ? 1.8 : 1.1
    c.moving = false

    if (inp.wasPressed('Space')) {
      c.climbing = null
      return
    }
    if (inp.isDown(...UP)) {
      c.moving = true
      c.walkT += dt
      if (c.z >= top - 0.02) {
        // Step off onto the ledge.
        const off = { n: [0, -0.7], s: [0, 0.7], w: [-0.7, 0], e: [0.7, 0] }[rope.ledge]
        const nx = c.x + off[0]
        const ny = c.y + off[1]
        if (!hitsAt(c, solids, nx, ny, top + EPS).length) {
          c.x = nx
          c.y = ny
          c.z = top + EPS
          c.climbing = null
        }
        return
      }
      const nz = Math.min(top, c.z + speed * dt)
      if (!hitsAt(c, solids, c.x, c.y, nz).length) c.z = nz
    } else if (inp.isDown(...DOWN)) {
      c.moving = true
      c.walkT += dt
      const nz = c.z - speed * dt
      if (hitsAt(c, solids, c.x, c.y, nz).length || nz <= rope.z) c.climbing = null
      else c.z = nz
    }
  }

  plateWeighed(room, plate) {
    const top = plate.z + plate.h
    const on = (o) => Math.abs(o.z - top) < 0.06 && overlapsXY(o, plate)
    for (const c of this.chars) {
      if (c.room !== room.id || c.dead) continue
      if (on(c) && (c.heavy || !plate.heavy)) return true
    }
    return room.objects.some((o) => o.type === 'pushable' && on(o))
  }

  updateGate(room, g, dt) {
    const plate = room.objects.find((o) => o.id === g.plate)
    const open = g.locked || (plate && plate.pressed)
    const target = open ? 2 : 0
    if (g.lift === target) return
    if (!open) {
      // Never drop the gate on anyone standing under it.
      const under = this.chars.some((c) => c.room === room.id && !c.dead && overlapsXY(c, g) && c.z < g.z + g.h)
      if (under) return
    }
    const was = g.lift
    g.lift = Math.max(0, Math.min(2, g.lift + Math.sign(target - g.lift) * 3 * dt))
    if (was === 0 && g.lift > 0) {
      this.shake = 0.12
      this.audio.gate()
    }
  }

  pullLever(c, room, lever) {
    if (lever.pulled) {
      this.say(c.short, "It's jammed in place now. The gate will stay up.")
      return
    }
    lever.pulled = true
    this.audio.lever()
    const gate = room.objects.find((o) => o.id === lever.gate)
    if (gate) gate.locked = true
    this.shake = 0.3
    this.say(
      c.short,
      c.kind === 'elias'
        ? 'There! The counterweight has caught. The gate will stay up now.'
        : 'That will hold it open.',
    )
    saveGame(this)
  }

  updatePatrol(room, o, dt) {
    if (o.wait > 0) {
      o.wait -= dt
      o.walkT = 0
    } else {
      const [tx, ty] = o.path[o.leg]
      const dx = tx - o.x
      const dy = ty - o.y
      const dist = Math.hypot(dx, dy)
      const step = o.speed * dt
      if (dist <= step) {
        o.x = tx
        o.y = ty
        o.leg = (o.leg + 1) % o.path.length
        o.wait = 0.8
        if (room.id === this.viewChar.room && Math.random() < 0.35) this.audio.whistle()
      } else {
        o.x += (dx / dist) * step
        o.y += (dy / dist) * step
        o.walkT += dt
        const sx = dx - dy
        if (Math.abs(sx) > 0.01) o.faceLeft = sx < 0
        o.faceBack = dx + dy < -0.01
      }
    }

    for (const c of this.chars) {
      if (c.room !== room.id || c.dead || c.riding || c.caughtT > 0) continue
      const near = Math.hypot(c.cx - (o.x + o.w / 2), c.cy - (o.y + o.d / 2)) < 0.62
      if (near && c.z < o.z + o.h && c.z + c.h > o.z) this.caught(c, o)
    }
  }

  caught(c, man) {
    this.audio.caught()
    const lines = (man && man.lines) || [
      "Oi! This is Mr Crane's dig. Out you go.",
      'Back the way you came, and stay there!',
      'Mr Rook said no visitors. That means you.',
    ]
    this.say(man && man.lines ? "Crane's man" : "Rook's man", lines[Math.floor(Math.random() * lines.length)])
    if (this.combined) {
      this.combined = false
      this.elias.riding = false
      this.sendToEntry(this.elias)
    }
    this.sendToEntry(c)
    c.caughtT = 1.5
  }

  sendToEntry(c) {
    c.climbing = null
    c.room = c.entry.room
    c.x = c.entry.x
    c.y = c.entry.y
    c.z = c.entry.z
    c.vz = 0
    c.onGround = false
  }

  collect(room, o) {
    o.collected = true
    this.fragments++
    this.audio.evidence()
    this.notebook.push({ id: o.id, kind: o.kind, title: o.title, text: o.text })
    for (let i = 0; i < 18; i++) {
      this.particles.push({
        room: room.id,
        x: o.x + 0.2,
        y: o.y + 0.2,
        z: o.z + 0.3,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        vz: 1 + Math.random() * 2,
        life: 0.9,
        max: 0.9,
        size: 2,
        color: '#ffd76a',
        grav: 3,
      })
    }
    this.say('Evidence', `${o.title}. (Added to the notebook: press N to read it.)`)
    if (this.fragments === this.totalFragments) {
      this.say(
        'Elias',
        `All ${this.totalFragments} fragments. Ashdown was right to come here, Samir. Whatever the Journey describes, it starts on this mountain.`,
      )
    }
    this.checkSeals(true)
    saveGame(this)
  }

  crumble(room, o) {
    if (room.id === this.viewChar.room) this.audio.crumble()
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        room: room.id,
        x: o.x + Math.random(),
        y: o.y + Math.random(),
        z: -0.05,
        vx: 0,
        vy: 0,
        vz: -Math.random() * 2,
        life: 0.8,
        max: 0.8,
        size: 3,
        color: o.type === 'trap' ? '#b18455' : '#c9a578',
        grav: 14,
      })
    }
  }

  // ---------------------------------------------------------------- death and reset

  kill(c, quiet = false) {
    if (c.dead) return
    if (!quiet && c.z < 0) this.audio.death('fall')
    c.dead = true
    c.deathT = quiet ? 0.01 : 0.9
    if (this.combined) {
      this.combined = false
      this.elias.riding = false
      if (c === this.samir) this.kill(this.elias, quiet)
    }
  }

  respawn(c) {
    const room = this.room(c.entry.room)
    room.restore()
    c.room = c.entry.room
    c.x = c.entry.x
    c.y = c.entry.y
    c.z = c.entry.z
    c.vz = 0
    c.dead = false
    c.onGround = false
    c.riding = false
    c.breath = 2
    c.surveyT = 0
    c.climbing = null
    this.startFlood(room)
  }

  // ---------------------------------------------------------------- particles

  puff(c, n, color) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        room: c.room,
        x: c.cx,
        y: c.cy,
        z: c.z + 0.05,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5,
        vz: Math.random() * 0.8,
        life: 0.5,
        max: 0.5,
        size: 2.5,
        color,
        grav: 2,
      })
    }
  }

  sparkle(c, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        room: c.room,
        x: c.cx + (Math.random() - 0.5) * 0.6,
        y: c.cy + (Math.random() - 0.5) * 0.6,
        z: c.z + Math.random() * c.h,
        vx: 0,
        vy: 0,
        vz: 1,
        life: 0.6,
        max: 0.6,
        size: 2,
        color: '#f2cf5a',
        grav: 0,
      })
    }
  }

  updateParticles(dt) {
    for (const q of this.particles) {
      q.life -= dt
      q.vz -= (q.grav || 0) * dt
      q.x += q.vx * dt
      q.y += q.vy * dt
      q.z += q.vz * dt
    }
    this.particles = this.particles.filter((q) => q.life > 0)
  }
}
