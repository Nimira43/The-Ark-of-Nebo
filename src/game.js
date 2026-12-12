import { VIEW_W, VIEW_H, DEATH_Z, EPS } from './config.js'
import { Input } from './input.js'
import { Room, OPPOSITE } from './room.js'
import { Character } from './character.js'
import { ROOMS, START, INTRO } from './rooms.js'
import { moveAxis, applyGravity, hitsAt, overlaps } from './physics.js'
import { Renderer } from './render.js'

const UP = ['ArrowUp', 'KeyW']
const DOWN = ['ArrowDown', 'KeyS']
const LEFT = ['ArrowLeft', 'KeyA']
const RIGHT = ['ArrowRight', 'KeyD']

export class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.input = new Input()
    this.rooms = new Map(ROOMS.map((d) => [d.id, new Room(d)]))
    this.chars = [new Character('samir', START.samir), new Character('elias', START.elias)]
    this.active = 0
    this.combined = false
    this.notebook = []
    this.notebookScroll = 0
    this.notebookHeight = 0
    this.fragments = 0
    this.totalFragments = ROOMS.reduce((n, r) => n + (r.objects || []).filter((o) => o.type === 'evidence').length, 0)
    this.messages = []
    this.msg = null
    this.particles = []
    this.mode = 'title'
    this.time = 0
    this.spectrum = false
    this.tips = new Set()
    this.renderer = new Renderer(this)

    for (const c of this.chars) this.room(c.room).takeSnapshot()
    this.room(START.samir.room).visited = true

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

    if (this.mode === 'title') {
      if (inp.wasPressed('Enter', 'Space', 'NumpadEnter')) {
        this.mode = 'play'
        for (const [s, t] of INTRO) this.say(s, t)
      }
      return
    }

    if (this.mode === 'help') {
      if (inp.wasPressed('KeyH', 'Escape')) this.mode = 'play'
      return
    }

    if (this.mode === 'notebook') {
      if (inp.wasPressed('KeyN', 'Escape')) this.mode = 'play'
      const max = Math.max(0, this.notebookHeight - 250)
      if (inp.isDown(...UP)) this.notebookScroll = Math.max(0, this.notebookScroll - 200 * dt)
      if (inp.isDown(...DOWN)) this.notebookScroll = Math.min(max, this.notebookScroll + 200 * dt)
      return
    }

    if (inp.wasPressed('KeyH')) this.mode = 'help'
    if (inp.wasPressed('KeyN')) {
      this.mode = 'notebook'
      this.notebookScroll = 0
    }
    if (inp.wasPressed('KeyM')) this.spectrum = !this.spectrum
    if (inp.wasPressed('Enter', 'KeyX', 'NumpadEnter') && this.msg) this.nextMessage()
    if (this.msg) {
      this.msg.t -= dt
      if (this.msg.t <= 0) this.nextMessage()
    }

    if (inp.wasPressed('Tab', 'KeyQ')) this.switchCharacter()
    if (inp.wasPressed('KeyC')) this.toggleLegUp()
    if (inp.wasPressed('KeyE')) this.tryRead()
    if (inp.wasPressed('KeyR') && !this.viewChar.dead) this.kill(this.viewChar, true)

    const ctrl = this.viewChar
    const room = this.room(ctrl.room)

    if (!ctrl.dead) {
      this.moveControlled(ctrl, dt)
      if (inp.wasPressed('Space') && ctrl.onGround && !this.combined) {
        ctrl.vz = ctrl.jumpV
        ctrl.onGround = false
        if (ctrl.kind === 'elias') ctrl.hatPop = 5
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
      const impact = applyGravity(this, c, dt)
      if (impact > 6 && c.kind === 'elias') this.puff(c, 6, '#d9c3a0')
      if (c.z < DEATH_Z) this.kill(c)
    }

    this.updateObjects(room, dt)
    if (!ctrl.dead) this.checkExit(ctrl)
    this.updateParticles(dt)
  }

  moveControlled(c, dt) {
    const inp = this.input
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

    const speed = c.speed * (this.combined ? 0.8 : 1)
    const before = { x: c.x, y: c.y, z: c.z }
    moveAxis(this, c, 'x', dx * speed * dt)
    moveAxis(this, c, 'y', dy * speed * dt)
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
    to.takeSnapshot()
    this.particles = this.particles.filter((q) => q.room !== from.id || this.chars.some((o) => o.room === from.id))

    if (!to.visited) {
      to.visited = true
      if (to.firstVisit) {
        const [who, text] = to.firstVisit
        if (to.dark && c.kind === 'elias')
          this.say('Elias', 'Good thing I brought the lantern. Mind the channel, it runs right across.')
        else this.say(who, text)
      }
    }
  }

  // ---------------------------------------------------------------- abilities

  switchCharacter() {
    if (this.combined) {
      this.say('Tip', 'Press C to let Elias climb down before switching.')
      return
    }
    this.active = 1 - this.active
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

  tryRead() {
    const reader = this.combined ? this.elias : this.activeChar
    const room = this.room(reader.room)
    let best = null
    let bestD = 1.7
    for (const o of room.objects) {
      if (o.type !== 'stele' && o.type !== 'plaque') continue
      const d = Math.hypot(o.x + o.w / 2 - reader.cx, o.y + o.d / 2 - reader.cy)
      if (d < bestD) {
        best = o
        bestD = d
      }
    }
    if (!best) return

    if (!reader.canRead) {
      this.say('Samir', 'Squiggles and birds. This one needs Elias.')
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

    this.say('Inscription', best.text)
    this.say('Elias', best.gloss)
    if (!best.read) {
      best.read = true
      this.notebook.push({ kind: 'Clue', title: best.title, text: `${best.text}. ${best.gloss}` })
    }
    if (best.reveals) this.reveal(room, best.reveals)
  }

  reveal(room, group) {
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
        applyGravity(this, o, dt)
      }

      if ((o.type === 'fragile' || o.type === 'trap') && !o.broken && o.timer >= 0) {
        o.timer -= dt
        if (o.timer < 0) {
          o.broken = true
          this.crumble(room, o)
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

  collect(room, o) {
    o.collected = true
    this.fragments++
    this.notebook.push({ kind: o.kind, title: o.title, text: o.text })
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
        'Five fragments. Ashdown was right to come here, Samir. Whatever the Journey describes, it starts on this mountain.',
      )
      this.say('Tip', 'That completes part 1 of the vertical slice. The Springs of Moses come next.')
    }
  }

  crumble(room, o) {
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
