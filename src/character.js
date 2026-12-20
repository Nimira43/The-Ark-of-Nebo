// Samir can just clear one tile height (1.43) and about 2.3 tiles of gap.
// Elias manages a little over half a tile up and barely one tile across.
export const KINDS = {
  samir: {
    name: 'Samir Haddad',
    short: 'Samir',
    role: 'The Explorer',
    skills: 'climb · jump · push',
    w: 0.6,
    d: 0.6,
    h: 1.7,
    speed: 3.2,
    jumpV: 7.9,
    heavy: true,
    canPush: true,
    canRead: false,
  },
  elias: {
    name: 'Dr. Elias Ward',
    short: 'Elias',
    role: 'The Scholar',
    skills: 'read · lantern · light-footed',
    w: 0.6,
    d: 0.6,
    h: 1.5,
    speed: 2.4,
    jumpV: 5.0,
    heavy: false,
    canPush: false,
    canRead: true,
  },
}

export class Character {
  constructor(kind, start) {
    Object.assign(this, KINDS[kind])
    this.kind = kind
    this.type = 'char'
    this.isChar = true
    this.room = start.room
    this.x = start.x
    this.y = start.y
    this.z = start.z
    this.vz = 0
    this.onGround = false
    this.support = null
    this.faceLeft = false
    this.faceBack = false
    this.moving = false
    this.pushing = false
    this.walkT = 0
    this.hatPop = 0
    this.riding = false
    this.dead = false
    this.deathT = 0
    this.carrying = null
    this.lamp = false
    this.setEntry()
  }

  setEntry() {
    this.entry = { room: this.room, x: this.x, y: this.y, z: this.z }
  }

  get cx() {
    return this.x + this.w / 2
  }

  get cy() {
    return this.y + this.d / 2
  }
}
