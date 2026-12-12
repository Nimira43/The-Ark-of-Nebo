const BLOCKED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'])

export class Input {
  constructor() {
    this.down = new Set()
    this.pressed = new Set()

    addEventListener('keydown', (e) => {
      if (BLOCKED.has(e.code)) e.preventDefault()
      if (!e.repeat) this.pressed.add(e.code)
      this.down.add(e.code)
    })
    addEventListener('keyup', (e) => this.down.delete(e.code))
    addEventListener('blur', () => this.down.clear())
  }

  isDown(...codes) {
    return codes.some((c) => this.down.has(c))
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c))
  }

  endFrame() {
    this.pressed.clear()
  }
}
