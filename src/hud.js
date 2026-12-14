import { VIEW_W, VIEW_H, HUD_H } from './config.js'
import { drawCharacter } from './sprites.js'

const GOLD = '#e8c15a'
const SERIF = 'Georgia, "Times New Roman", serif'

export function wrapText(ctx, text, maxW) {
  const words = text.split(' ')
  const lines = []
  let cur = ''
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur)
      cur = w
    } else {
      cur = test
    }
  }
  if (cur) lines.push(cur)
  return lines
}

function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
}

export function drawHud(ctx, g) {
  const y0 = VIEW_H - HUD_H
  ctx.fillStyle = '#140d08'
  ctx.fillRect(0, y0, VIEW_W, HUD_H)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, y0, VIEW_W, 1)

  const viewRoom = g.room(g.viewChar.room)
  g.chars.forEach((c, i) => {
    const x = 8 + i * 158
    const active = g.combined || c === g.activeChar
    panel(ctx, x, y0 + 6, 150, 52, active ? '#33241a' : '#1c140e', active ? GOLD : '#4a3826')
    ctx.save()
    ctx.beginPath()
    ctx.rect(x + 2, y0 + 7, 34, 50)
    ctx.clip()
    drawCharacter(ctx, c, x + 19, y0 + 55, { scale: 1 })
    ctx.restore()
    ctx.fillStyle = active ? GOLD : '#a08a6a'
    ctx.font = `bold 12px ${SERIF}`
    ctx.textAlign = 'left'
    ctx.fillText(c.short, x + 40, y0 + 22)
    ctx.font = `10px ${SERIF}`
    ctx.fillStyle = '#c9b48f'
    ctx.fillText(c.skills, x + 40, y0 + 36)
    ctx.fillStyle = '#8f7a5c'
    const where = c.room === viewRoom.id ? (g.combined ? 'Leg-up' : 'here') : g.room(c.room).name
    ctx.fillText(where, x + 40, y0 + 50)
  })

  ctx.textAlign = 'right'
  ctx.fillStyle = GOLD
  ctx.font = `italic 14px ${SERIF}`
  ctx.fillText(viewRoom.name, VIEW_W - 12, y0 + 24)
  ctx.font = `11px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText(`Evidence ${g.fragments} / ${g.totalFragments}`, VIEW_W - 12, y0 + 40)
  ctx.fillStyle = '#8f7a5c'
  ctx.fillText('H help · N notebook · M map', VIEW_W - 12, y0 + 54)
  ctx.textAlign = 'left'
}

export function drawMessage(ctx, msg) {
  ctx.font = `12px ${SERIF}`
  const lines = wrapText(ctx, msg.text, 520)
  const h = 24 + lines.length * 15
  const x = 40
  const y = VIEW_H - HUD_H - h - 8
  panel(ctx, x, y, VIEW_W - 80, h, 'rgba(20,13,8,0.93)', GOLD)
  ctx.fillStyle = msg.speaker === 'Tip' ? '#9fc6d8' : GOLD
  ctx.font = `bold 12px ${SERIF}`
  ctx.fillText(msg.speaker, x + 12, y + 17)
  ctx.fillStyle = '#efe4cc'
  ctx.font = msg.speaker === 'Inscription' ? `italic 13px ${SERIF}` : `12px ${SERIF}`
  lines.forEach((l, i) => ctx.fillText(l, x + 12, y + 33 + i * 15))
}

let mosaic = null
function makeMosaic() {
  const c = document.createElement('canvas')
  c.width = VIEW_W
  c.height = VIEW_H
  const m = c.getContext('2d')
  const tones = ['#5a3b22', '#6b4728', '#4a2f1a', '#7a5530', '#3e2817', '#634026']
  for (let y = 0; y < VIEW_H; y += 8) {
    for (let x = 0; x < VIEW_W; x += 8) {
      m.fillStyle = tones[(Math.random() * tones.length) | 0]
      m.fillRect(x + 0.5, y + 0.5, 7, 7)
    }
  }
  // A border of gold tesserae
  for (let x = 0; x < VIEW_W; x += 8) {
    for (const y of [16, VIEW_H - 24]) {
      m.fillStyle = (x / 8) % 2 ? '#c9a24a' : '#e2bf5e'
      m.fillRect(x + 0.5, y + 0.5, 7, 7)
    }
  }
  return c
}

export function drawTitle(ctx, g) {
  if (!mosaic) mosaic = makeMosaic()
  ctx.drawImage(mosaic, 0, 0)
  ctx.fillStyle = 'rgba(10,6,3,0.55)'
  ctx.fillRect(60, 90, VIEW_W - 120, 210)
  ctx.textAlign = 'center'
  ctx.fillStyle = GOLD
  ctx.font = `bold 40px ${SERIF}`
  ctx.fillText('THE ARK OF NEBO', VIEW_W / 2, 160)
  ctx.font = `italic 15px ${SERIF}`
  ctx.fillStyle = '#efe4cc'
  ctx.fillText('A mystery hidden for 2,500 years', VIEW_W / 2, 190)
  ctx.font = `12px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText("Mount Nebo · 1888 · Vertical slice: the Pilgrims' Road and the Springs of Moses", VIEW_W / 2, 225)
  if (Math.floor(g.time * 2) % 2 === 0) {
    ctx.fillStyle = GOLD
    ctx.font = `bold 14px ${SERIF}`
    ctx.fillText(g.hasSave ? 'Press ENTER to continue' : 'Press ENTER to begin', VIEW_W / 2, 262)
  }
  if (g.hasSave) {
    ctx.fillStyle = '#c9b48f'
    ctx.font = `11px ${SERIF}`
    ctx.fillText('or N for a new game', VIEW_W / 2, 282)
  }
  ctx.textAlign = 'left'
}

const HELP = [
  ['Arrows / WASD', 'Move'],
  ['Space', 'Jump'],
  ['Tab or Q', 'Switch between Samir and Elias'],
  ['E', 'Use: read, turn wheels, tie ropes, pull levers, survey'],
  ['Up at a rope', 'Climb it (Down to descend, Space lets go)'],
  ['C', 'Leg-up: Elias climbs onto Samir, or climbs down'],
  ['N / M', 'Notebook / mosaic map'],
  ['R', 'Restart the room'],
  ['K', 'Spectrum colour mode on / off'],
  ['Enter or X', 'Skip a message'],
]

export function drawHelp(ctx) {
  panel(ctx, 110, 40, VIEW_W - 220, 280, 'rgba(20,13,8,0.96)', GOLD)
  ctx.fillStyle = GOLD
  ctx.font = `bold 18px ${SERIF}`
  ctx.textAlign = 'center'
  ctx.fillText('Controls', VIEW_W / 2, 68)
  ctx.textAlign = 'left'
  HELP.forEach(([k, v], i) => {
    ctx.font = `bold 12px ${SERIF}`
    ctx.fillStyle = GOLD
    ctx.fillText(k, 140, 96 + i * 19)
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = '#efe4cc'
    ctx.fillText(v, 250, 96 + i * 19)
  })
  ctx.fillStyle = '#8f7a5c'
  ctx.font = `italic 11px ${SERIF}`
  ctx.fillText('Press H or Esc to close', 140, 306)
}

export function drawNotebook(ctx, g) {
  const x = 70
  const y = 24
  const w = VIEW_W - 140
  const h = VIEW_H - HUD_H - 40
  panel(ctx, x, y, w, h, '#e9dcbc', '#7a5c34')
  ctx.fillStyle = '#4a3218'
  ctx.font = `bold 17px ${SERIF}`
  ctx.fillText('Notebook · E. Ward', x + 18, y + 26)
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillText('Up / Down to scroll · N or Esc to close', x + w - 190, y + 26)

  ctx.save()
  ctx.beginPath()
  ctx.rect(x + 8, y + 36, w - 16, h - 44)
  ctx.clip()
  let cy = y + 52 - g.notebookScroll
  if (!g.notebook.length) {
    ctx.font = `italic 12px ${SERIF}`
    ctx.fillStyle = '#6a5030'
    ctx.fillText('Nothing yet. Read inscriptions and find evidence.', x + 18, cy)
  }
  for (const e of g.notebook) {
    ctx.font = `bold 12px ${SERIF}`
    ctx.fillStyle = e.kind === 'Clue' ? '#2f5560' : '#6b3e16'
    ctx.fillText(`${e.kind === 'Clue' ? 'Clue' : `Evidence (${e.kind})`}: ${e.title}`, x + 18, cy)
    cy += 15
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = '#3b2a18'
    for (const l of wrapText(ctx, e.text, w - 40)) {
      ctx.fillText(l, x + 24, cy)
      cy += 14
    }
    cy += 10
  }
  g.notebookHeight = cy + g.notebookScroll - (y + 52)
  ctx.restore()
}

// The map is drawn as a mosaic: surveyed rooms are laid in tesserae, rooms you've only
// passed through are faint outlines, and the rest is blank.
const MAP_TONES = {
  nebo: ['#c99a63', '#b8884f', '#d6ab74', '#a97b48'],
  moon: ['#5d6f94', '#4f6085', '#6a7da3', '#45557a'],
  basin: ['#3f8f9e', '#4b9faa', '#357f8c', '#5aa9b0'],
}

function hash(a, b) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return n - Math.floor(n)
}

export function drawMap(ctx, g) {
  const x0 = 40
  const y0 = 16
  const w = VIEW_W - 80
  const h = VIEW_H - HUD_H - 28
  panel(ctx, x0, y0, w, h, '#2a1c12', GOLD)
  for (let y = y0 + 4; y < y0 + h - 4; y += 8) {
    for (let x = x0 + 4; x < x0 + w - 4; x += 8) {
      ctx.fillStyle = hash(x, y) > 0.5 ? '#33231a' : '#2d1f15'
      ctx.fillRect(x, y, 7, 7)
    }
  }
  ctx.fillStyle = GOLD
  ctx.font = `bold 15px ${SERIF}`
  ctx.fillText("Mount Nebo · the Pilgrims' Road and 'Uyun Musa", x0 + 16, y0 + 24)
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText('Surveyed rooms are laid in mosaic. Samir surveys with E. M or Esc to close.', x0 + 16, y0 + 40)

  const rooms = [...g.rooms.values()]
  const minX = Math.min(...rooms.map((r) => r.map[0]))
  const minY = Math.min(...rooms.map((r) => r.map[1]))
  const cw = 118
  const ch = 58
  const ox = x0 + 40
  const oy = y0 + 54
  const centre = (r) => [ox + (r.map[0] - minX) * cw + 48, oy + (r.map[1] - minY) * ch + 21]

  // Passages between rooms you have seen
  for (const r of rooms) {
    if (!r.visited) continue
    for (const e of r.exits) {
      const t = g.room(e.to)
      if (!t || !t.visited || e.locked) continue
      const [ax, ay] = centre(r)
      const [bx, by] = centre(t)
      const steps = Math.max(1, Math.floor(Math.hypot(bx - ax, by - ay) / 7))
      for (let i = 0; i <= steps; i++) {
        ctx.fillStyle = '#c9a24a'
        ctx.fillRect(ax + ((bx - ax) * i) / steps - 2, ay + ((by - ay) * i) / steps - 2, 4, 4)
      }
    }
  }

  for (const r of rooms) {
    if (!r.visited) continue
    const [cx, cy] = centre(r)
    const rx = cx - 48
    const ry = cy - 21
    if (r.surveyed) {
      const tones = MAP_TONES[r.palette] || MAP_TONES.nebo
      for (let y = 0; y < 42; y += 6) {
        for (let x = 0; x < 96; x += 6) {
          ctx.fillStyle = tones[Math.floor(hash(rx + x, ry + y) * tones.length)]
          ctx.fillRect(rx + x + 0.5, ry + y + 0.5, 5, 5)
        }
      }
      ctx.strokeStyle = GOLD
      ctx.lineWidth = 1
      ctx.strokeRect(rx - 0.5, ry - 0.5, 97, 43)
    } else {
      ctx.setLineDash([3, 3])
      ctx.strokeStyle = '#8f7a5c'
      ctx.strokeRect(rx + 0.5, ry + 0.5, 95, 41)
      ctx.setLineDash([])
    }
    ctx.font = `10px ${SERIF}`
    const name = r.surveyed ? r.name : '? unsurveyed'
    const tw = ctx.measureText(name).width
    ctx.fillStyle = 'rgba(20,13,8,0.75)'
    ctx.fillRect(cx - tw / 2 - 3, cy + 6, tw + 6, 13)
    ctx.fillStyle = r.surveyed ? '#f3e7cc' : '#a08a6a'
    ctx.textAlign = 'center'
    ctx.fillText(name, cx, cy + 16)
    ctx.textAlign = 'left'

    // Where are Samir and Elias?
    g.chars.forEach((c, i) => {
      if (c.room !== r.id) return
      ctx.fillStyle = c.kind === 'samir' ? '#7d5d3c' : '#ebe1c8'
      ctx.beginPath()
      ctx.arc(cx - 8 + i * 16, cy - 6, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#1a120c'
      ctx.stroke()
      ctx.fillStyle = c.kind === 'samir' ? '#f3e7cc' : '#2a1c12'
      ctx.font = `bold 8px ${SERIF}`
      ctx.textAlign = 'center'
      ctx.fillText(c.short[0], cx - 8 + i * 16, cy - 3)
      ctx.textAlign = 'left'
    })
  }
}
