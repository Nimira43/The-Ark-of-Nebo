// Keyboard and gamepad input.
// The game asks about fixed key codes (ArrowUp, Space, KeyE, ...). A key the player has
// rebound to an action is an alias for that action's code; the original keys keep working.
// A gamepad is read every frame and pressed as if it were those same keys.
const BLOCKED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'])
const KEYS_SAVE = 'ark-of-nebo-keys'

// The actions the player can rebind, with the code the game listens for.
export const ACTIONS = [
  ['Move up', 'ArrowUp'],
  ['Move down', 'ArrowDown'],
  ['Move left', 'ArrowLeft'],
  ['Move right', 'ArrowRight'],
  ['Jump', 'Space'],
  ['Use', 'KeyE'],
  ['Switch man', 'Tab'],
  ['Leg-up', 'KeyC'],
  ['Notebook', 'KeyN'],
  ['Map', 'KeyM'],
  ['Restart room', 'KeyR'],
  ['Help', 'KeyH'],
]

// Standard gamepad layout: A jump, X use, Y switch, B leg-up, LB map, RB notebook,
// Back = Escape, Start = Enter, d-pad and left stick to move.
const PAD_BUTTONS = {
  0: 'Space',
  1: 'KeyC',
  2: 'KeyE',
  3: 'Tab',
  4: 'KeyM',
  5: 'KeyN',
  8: 'Escape',
  9: 'Enter',
  12: 'ArrowUp',
  13: 'ArrowDown',
  14: 'ArrowLeft',
  15: 'ArrowRight',
}

export class Input {
  constructor() {
    this.down = new Set()
    this.pressed = new Set()
    this.padDown = new Set()
    this.lastCode = null
    this.alias = {}
    try {
      this.alias = JSON.parse(localStorage.getItem(KEYS_SAVE)) || {}
    } catch {
      this.alias = {}
    }

    addEventListener('keydown', (e) => {
      const to = this.alias[e.code]
      if (BLOCKED.has(e.code) || (to && BLOCKED.has(to))) e.preventDefault()
      if (!e.repeat) {
        this.lastCode = e.code
        this.pressed.add(e.code)
        if (to) this.pressed.add(to)
      }
      this.down.add(e.code)
      if (to) this.down.add(to)
    })
    addEventListener('keyup', (e) => {
      this.down.delete(e.code)
      const to = this.alias[e.code]
      if (to) this.down.delete(to)
    })
    addEventListener('blur', () => this.down.clear())
  }

  isDown(...codes) {
    return codes.some((c) => this.down.has(c) || this.padDown.has(c))
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c))
  }

  endFrame() {
    this.pressed.clear()
    this.lastCode = null
  }

  // Read the first connected gamepad and press its buttons as keys.
  pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []
    const pad = [...(pads || [])].find((p) => p && p.connected)
    const now = new Set()
    if (pad) {
      for (const [i, code] of Object.entries(PAD_BUTTONS)) {
        const b = pad.buttons[i]
        if (b && (b.pressed || b.value > 0.5)) now.add(code)
      }
      const [ax = 0, ay = 0] = pad.axes
      if (ax < -0.5) now.add('ArrowLeft')
      if (ax > 0.5) now.add('ArrowRight')
      if (ay < -0.5) now.add('ArrowUp')
      if (ay > 0.5) now.add('ArrowDown')
    }
    for (const c of now) if (!this.padDown.has(c)) this.pressed.add(c)
    this.padDown = now
    this.pad = pad ? pad.id : null
  }

  // The extra key bound to an action, if any.
  boundTo(code) {
    return Object.keys(this.alias).find((k) => this.alias[k] === code) || null
  }

  bind(physical, code) {
    for (const k of Object.keys(this.alias)) if (this.alias[k] === code) delete this.alias[k]
    if (physical && physical !== code) this.alias[physical] = code
    this.save()
  }

  clear(code) {
    this.bind(null, code)
  }

  save() {
    try {
      localStorage.setItem(KEYS_SAVE, JSON.stringify(this.alias))
    } catch {
      /* private mode: bindings last for this session */
    }
  }
}

// A key code as people would name it: KeyE -> E, ArrowUp -> Up, Space -> Space.
export function keyName(code) {
  if (!code) return ''
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Arrow')) return code.slice(5)
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`
  return code
}
