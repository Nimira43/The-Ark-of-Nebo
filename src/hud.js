import { VIEW_W, VIEW_H, HUD_H } from './config.js'
import { drawCharacter } from './sprites.js'
import { drawItemIcon, TESSERA, SCRAMBLE } from './render.js'
import { ACTIONS, keyName } from './input.js'

const GOLD = '#e8c15a'

export const WINGS = {
  hub: "The Pilgrims' Road",
  musa: "'Uyun Musa, the Springs of Moses",
  siyagha: 'Siyagha, the buried basilica',
  mukhayyat: 'Mukhayyat, the ruined town',
  pisgah: 'Pisgah, the cliffs and caves',
  sanctuary: 'The Hidden Sanctuary',
  'jer-above': 'Elias, above ground',
  'jer-below': 'Samir, below ground',
  'ds-above': 'Elias, the cliff monastery',
  'ds-below': 'Samir, the shore and the wadis',
  'mad-elias': "Elias's road to Madaba",
  'mad-samir': "Samir's road to Madaba",
}
const regionOf = (wing) =>
  wing.startsWith('jer')
    ? 'Jerusalem'
    : wing.startsWith('ds')
      ? 'The Dead Sea'
      : wing.startsWith('mad')
        ? 'The Madaba Plateau'
        : 'Mount Nebo'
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
    if (c.carrying) {
      drawItemIcon(ctx, c.carrying, x + 138, y0 + 14)
      ctx.fillStyle = '#e8d29a'
      const label = c.carrying.kind === 'rubbing' ? 'carrying a rubbing' : `carrying: ${c.carrying.name.toLowerCase()}`
      ctx.fillText(label, x + 40, y0 + 36)
    } else ctx.fillText(c.skills + (c.lamp ? ' · lamp' : ''), x + 40, y0 + 36)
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
  ctx.fillRect(60, 90, VIEW_W - 120, 230)
  ctx.textAlign = 'center'
  ctx.fillStyle = GOLD
  ctx.font = `bold 40px ${SERIF}`
  ctx.fillText('THE ARK OF NEBO', VIEW_W / 2, 160)
  ctx.font = `italic 15px ${SERIF}`
  ctx.fillStyle = '#efe4cc'
  ctx.fillText('A mystery hidden for 2,500 years', VIEW_W / 2, 190)
  ctx.font = `12px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText('Jerusalem · the Dead Sea · Madaba · Mount Nebo · 1888', VIEW_W / 2, 225)
  if (Math.floor(g.time * 2) % 2 === 0) {
    ctx.fillStyle = GOLD
    ctx.font = `bold 14px ${SERIF}`
    ctx.fillText(g.hasSave ? 'Press ENTER to continue' : 'Press ENTER to begin', VIEW_W / 2, 262)
    ctx.font = `italic 10px ${SERIF}`
    ctx.fillStyle = '#8f7a5c'
    ctx.fillText('O for options', VIEW_W / 2, 317)
  }
  if (g.hasSave) {
    ctx.fillStyle = '#c9b48f'
    ctx.font = `11px ${SERIF}`
    ctx.fillText('or N for a new game', VIEW_W / 2, 282)
  }
  ctx.font = `italic 11px ${SERIF}`
  ctx.fillStyle = '#b8a27c'
  ctx.fillText('Chapter select: 1 Jerusalem · 2 The Dead Sea · 3 Madaba · 4 Mount Nebo', VIEW_W / 2, 306)
  ctx.textAlign = 'left'
}

const HELP = [
  ['Arrows / WASD', 'Move'],
  ['Space', 'Jump'],
  ['Tab or Q', 'Switch between Samir and Elias'],
  ['E', 'Use: read, turn wheels, tie ropes, pull levers, survey'],
  ['E at lift / well', 'Send what you carry, or take what was sent (grilles too)'],
  ['Up at a rope', 'Climb it (Down to descend, Space lets go)'],
  ['C', 'Leg-up: Elias climbs onto Samir, or climbs down'],
  ['N / M', 'Notebook (Enter on two entries to connect them) / map'],
  ['R', 'Restart the room'],
  ['K / V / B', 'Spectrum mode / music / sound effects on or off'],
  ['O', 'Options: change the keys'],
  ['Gamepad', 'A jump · X use · Y switch · B leg-up · LB map · RB notebook'],
  ['Enter or X', 'Skip a message'],
]

export function drawHelp(ctx) {
  panel(ctx, 70, 26, VIEW_W - 140, 304, 'rgba(20,13,8,0.96)', GOLD)
  ctx.fillStyle = GOLD
  ctx.font = `bold 18px ${SERIF}`
  ctx.textAlign = 'center'
  ctx.fillText('Controls', VIEW_W / 2, 54)
  ctx.textAlign = 'left'
  HELP.forEach(([k, v], i) => {
    ctx.font = `bold 12px ${SERIF}`
    ctx.fillStyle = GOLD
    ctx.fillText(k, 96, 80 + i * 18)
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = '#efe4cc'
    ctx.fillText(v, 236, 80 + i * 18)
  })
  ctx.fillStyle = '#8f7a5c'
  ctx.font = `italic 11px ${SERIF}`
  ctx.fillText('Press H or Esc to close', 96, 318)
}

export function drawNotebook(ctx, g) {
  const x = 60
  const y = 18
  const w = VIEW_W - 120
  const h = VIEW_H - HUD_H - 30
  panel(ctx, x, y, w, h, '#e9dcbc', '#7a5c34')
  ctx.fillStyle = '#4a3218'
  ctx.font = `bold 17px ${SERIF}`
  ctx.fillText('Notebook · E. Ward', x + 18, y + 26)
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillStyle = '#6a5030'
  const hint =
    g.nbMark >= 0
      ? 'Now choose a second entry to connect it with (Enter) · Esc to cancel'
      : 'Up / Down to choose · Left / Right for chapters · Enter on two entries to connect them · N to close'
  ctx.fillText(hint, x + 18, y + 42)

  ctx.save()
  ctx.beginPath()
  ctx.rect(x + 8, y + 50, w - 16, h - 58)
  ctx.clip()
  if (!g.notebook.length) {
    ctx.font = `italic 12px ${SERIF}`
    ctx.fillStyle = '#6a5030'
    ctx.fillText('Nothing yet. Read inscriptions and find evidence.', x + 18, y + 68)
    ctx.restore()
    return
  }

  // Lay out every entry under its chapter's heading, then scroll so the chosen one is on screen.
  ctx.font = `12px ${SERIF}`
  const blocks = g.notebook.map((e, i) => ({
    e,
    lines: wrapText(ctx, e.text, w - 48),
    head: i === 0 || (g.notebook[i - 1].ch || 0) !== (e.ch || 0) ? CHAPTER_NAMES[e.ch] || 'Notes' : null,
  }))
  const heights = blocks.map((b) => (b.head ? 24 : 0) + 18 + b.lines.length * 14 + 8)
  let top = 0
  for (let i = 0; i < g.nbSel; i++) top += heights[i]
  const view = h - 66
  const scroll = Math.max(0, top + heights[g.nbSel] - view)
  let cy = y + 66 - scroll
  blocks.forEach(({ e, lines, head }, i) => {
    let bh = heights[i]
    if (head) {
      ctx.font = `italic bold 13px ${SERIF}`
      ctx.fillStyle = '#7a5c34'
      ctx.fillText(head, x + 18, cy + 2)
      ctx.strokeStyle = 'rgba(122,92,52,0.5)'
      ctx.beginPath()
      ctx.moveTo(x + 18, cy + 7)
      ctx.lineTo(x + w - 18, cy + 7)
      ctx.stroke()
      cy += 24
      bh -= 24
    }
    if (i === g.nbSel || i === g.nbMark) {
      ctx.fillStyle = i === g.nbMark ? 'rgba(200,150,60,0.35)' : 'rgba(120,90,40,0.15)'
      ctx.fillRect(x + 12, cy - 13, w - 24, bh - 4)
    }
    ctx.font = `bold 12px ${SERIF}`
    ctx.fillStyle = e.kind === 'Clue' ? '#2f5560' : e.kind === 'Insight' ? '#7a2e5a' : '#6b3e16'
    const label = e.kind === 'Clue' ? 'Clue' : e.kind === 'Insight' ? 'Insight' : `Evidence (${e.kind})`
    ctx.fillText(`${label}: ${e.title}`, x + 18, cy)
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = '#3b2a18'
    lines.forEach((l, k) => ctx.fillText(l, x + 24, cy + 15 + k * 14))
    cy += bh
  })
  ctx.restore()
}

const CHAPTER_NAMES = {
  1: 'Chapter 1 · Jerusalem',
  2: 'Chapter 2 · The Dead Sea',
  3: 'Chapter 3 · The Madaba Plateau',
  4: 'Chapters 4 and 5 · Mount Nebo and the Sanctuary',
}

// Options: rebind a key for each action.
export function drawOptions(ctx, g) {
  const o = g.opt
  if (!o) return
  panel(ctx, 110, 22, VIEW_W - 220, 312, 'rgba(20,13,8,0.97)', GOLD)
  ctx.textAlign = 'center'
  ctx.fillStyle = GOLD
  ctx.font = `bold 17px ${SERIF}`
  ctx.fillText('Options · Keys', VIEW_W / 2, 48)
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText(
    o.waiting
      ? 'Press the new key for this action (Esc to cancel)'
      : 'Enter to set an extra key · Backspace to clear it · Esc to close',
    VIEW_W / 2,
    64,
  )
  ctx.textAlign = 'left'
  const rows = [...ACTIONS, ['Reset all keys', null]]
  rows.forEach(([label, code], i) => {
    const y = 88 + i * 18
    if (i === o.sel) {
      ctx.fillStyle = 'rgba(232,193,90,0.18)'
      ctx.fillRect(126, y - 13, VIEW_W - 252, 17)
    }
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = i === o.sel ? GOLD : '#efe4cc'
    ctx.fillText(label, 140, y)
    if (!code) return
    ctx.fillStyle = '#c9b48f'
    ctx.fillText(keyName(code), 300, y)
    const extra = g.input.boundTo(code)
    ctx.fillStyle = o.waiting && i === o.sel ? '#ffe07a' : '#e8d29a'
    ctx.fillText(o.waiting && i === o.sel ? '...' : extra ? `+ ${keyName(extra)}` : '', 380, y)
  })
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillStyle = '#8f7a5c'
  ctx.fillText(
    g.input.pad ? `Gamepad: ${g.input.pad.slice(0, 48)}` : 'No gamepad connected (press any button on one)',
    140,
    324,
  )
}

// The credits, rolling up over the dark mosaic.
const CREDITS = [
  ['title', 'The Ark of Nebo'],
  ['', 'A Head Over Heels-style search for the Ark of the Covenant'],
  ['gap'],
  ['head', 'Game design and story'],
  ['', 'Nick'],
  ['gap'],
  ['head', 'Built with'],
  ['', 'Claude, by Anthropic'],
  ['', 'Vanilla JavaScript, Canvas 2D, the Web Audio API and Vite'],
  ['gap'],
  ['head', 'Cast'],
  ['', 'Dr Elias Ward, the Scholar'],
  ['', 'Samir Haddad, the Explorer'],
  ['', 'Brother Theodoros · Leah Mendel · Father Yannis'],
  ['', 'Yusuf, who ran between them'],
  ['', 'Augustus Crane, and his men'],
  ['', 'and the Reverend Thomas Ashdown, who went first'],
  ['gap'],
  ['head', 'The real things in this story'],
  ['', '2 Maccabees 2:4–8 and 15:15–16 · Deuteronomy 34'],
  ['', 'The Mishnah, Shekalim 6 · the Talmud, Yoma 52b'],
  ['', "Eusebius's Onomasticon · Egeria's pilgrimage to Nebo"],
  ['', "Charles Warren's shafts under Jerusalem, 1867–70"],
  ['', 'The Treatise of the Vessels, printed 1648 and 1876'],
  ['', "Trajan's New Road, AD 111–114"],
  ['', 'The Madaba mosaic map, laid 542–570, found 1884, recognised 1896'],
  ['gap'],
  ['', 'Everything else, including the Journey of Jeremiah, is invented.'],
  ['gap'],
  ['head', 'Inspired by'],
  ['', 'Head Over Heels (Jon Ritman and Bernie Drummond, Ocean, 1987)'],
  ['gap'],
  ['gap'],
  ['end', 'Thank you for playing'],
]

export function drawCredits(ctx, g) {
  ctx.fillStyle = '#07050a'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  for (let y = 0; y < VIEW_H; y += 10) {
    for (let x = 0; x < VIEW_W; x += 10) {
      const v = hash(x, y)
      ctx.fillStyle = v > 0.95 ? 'rgba(232,193,90,0.18)' : v > 0.5 ? '#110c08' : '#0d0906'
      ctx.fillRect(x + 1, y + 1, 8, 8)
    }
  }
  let y = VIEW_H + 10 - g.credits.t * 26
  ctx.textAlign = 'center'
  for (const [kind, text] of CREDITS) {
    if (kind === 'gap') {
      y += 18
      continue
    }
    const big = kind === 'title' || kind === 'end'
    const size = big ? 22 : kind === 'head' ? 13 : 12
    // The last line comes to rest in the middle of the screen.
    const at = kind === 'end' ? Math.max(y, VIEW_H / 2) : y
    if (at > -30 && at < VIEW_H + 30) {
      ctx.font = big ? `bold ${size}px ${SERIF}` : kind === 'head' ? `italic ${size}px ${SERIF}` : `${size}px ${SERIF}`
      ctx.fillStyle = big ? GOLD : kind === 'head' ? '#c9b48f' : '#efe4cc'
      ctx.fillText(text, VIEW_W / 2, at)
    }
    y += size + 10
  }
  ctx.textAlign = 'left'
  if (g.credits.t > 2 && Math.floor(g.time * 2) % 2 === 0) {
    ctx.fillStyle = '#8f7a5c'
    ctx.font = `italic 10px ${SERIF}`
    ctx.fillText('Enter to return to the mountain', 12, VIEW_H - 12)
  }
}

// The map is drawn as a mosaic: surveyed rooms are laid in tesserae, rooms you've only
// passed through are faint outlines, and the rest is blank.
const MAP_TONES = {
  nebo: ['#c99a63', '#b8884f', '#d6ab74', '#a97b48'],
  moon: ['#5d6f94', '#4f6085', '#6a7da3', '#45557a'],
  basin: ['#3f8f9e', '#4b9faa', '#357f8c', '#5aa9b0'],
  jerusalem: ['#e3d6b8', '#d4c5a4', '#ecdfc6', '#c9b994'],
  office: ['#9a6a42', '#86593a', '#c9bd9c', '#a8744a'],
  cistern: ['#6c6258', '#7f6a5a', '#5a524a', '#8a7462'],
  monastery: ['#d9b98a', '#c9a676', '#e4c99c', '#b8945f'],
  deadsea: ['#e9e4d6', '#7fc4c0', '#d8d0bc', '#5fb0ae'],
  wadi: ['#c98a56', '#b5764a', '#d89c66', '#a06438'],
  nabataean: ['#c97a6a', '#b4685a', '#d88e7c', '#a05a4c'],
  plateau: ['#c9b06a', '#b89c58', '#d8c27c', '#9a8a5a'],
  madaba: ['#a89a86', '#958774', '#bcae98', '#7f7262'],
  mosaic: ['#3f8f9e', '#d8c8a0', '#c9a24a', '#7a8a4a', '#b05a3a'],
}

function rows_(rooms) {
  return rooms.map((r) => r.map[1])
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
  const vw = g.room(g.viewChar.room).wing
  ctx.fillText(`${regionOf(vw)} · ${WINGS[vw] || ''}`, x0 + 16, y0 + 24)
  ctx.font = `italic 10px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText(
    vw === 'jer-above'
      ? "Elias's rooms are drawn from the Ordnance Survey of Jerusalem. M or Esc to close."
      : vw === 'ds-above'
        ? "Elias's rooms are drawn from Brother Theodoros's plan. M or Esc to close."
        : vw === 'mad-elias'
          ? 'Climb a watchtower and press E on top to map the road. M or Esc to close.'
          : 'Surveyed rooms are laid in mosaic. Samir surveys with E. M or Esc to close.',
    x0 + 16,
    y0 + 40,
  )

  const wing = g.room(g.viewChar.room).wing
  const rooms = [...g.rooms.values()].filter((r) => r.wing === wing)
  const minX = Math.min(...rooms.map((r) => r.map[0]))
  const minY = Math.min(...rooms.map((r) => r.map[1]))
  const cols = Math.max(...rooms.map((r) => r.map[0])) - minX + 1
  const rows = Math.max(...rows_(rooms)) - minY + 1
  // Big wings are drawn smaller so the whole wing fits on the page.
  const fit = Math.min(1, (w - 40) / (cols * 118), (h - 66) / (rows * 58))
  const cw = 118
  const ch = 58
  const ox = (x0 + 20) / fit + ((w - 40) / fit - cols * cw) / 2 + 10
  const oy = (y0 + 52) / fit
  ctx.save()
  ctx.scale(fit, fit)
  const centre = (r) => [ox + (r.map[0] - minX) * cw + 48, oy + (r.map[1] - minY) * ch + 21]

  // Passages between rooms you have seen
  const seen = (r) => r.visited || r.sighted
  for (const r of rooms) {
    if (!seen(r)) continue
    for (const e of r.exits) {
      const t = g.room(e.to)
      if (!t || !seen(t) || e.locked || t.wing !== r.wing) continue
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
    if (!seen(r)) continue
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
  ctx.restore()
}

// The scrambled lion: a big view of the panel, a cursor, and the tesserae Elias has picked out.
export function drawPuzzle(ctx, g) {
  const pz = g.puzzle
  if (!pz) return
  const art = pz.o.art
  const rows = art.length
  const cols = art[0].length
  const size = 22
  const w = cols * size
  const h = rows * size
  const x0 = Math.round((VIEW_W - w) / 2)
  const y0 = 92
  const pw = Math.max(w + 60, 500)
  panel(ctx, (VIEW_W - pw) / 2, 30, pw, h + 128, 'rgba(20,13,8,0.96)', GOLD)
  ctx.textAlign = 'center'
  ctx.fillStyle = GOLD
  ctx.font = `bold 16px ${SERIF}`
  ctx.fillText(pz.o.title || 'A damaged mosaic', VIEW_W / 2, 56)
  ctx.font = `italic 11px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText(
    pz.o.hint || 'Find the tesserae that were put in later. Arrows to move, Enter to pick one out.',
    VIEW_W / 2,
    76,
  )
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const key = `${x},${y}`
      const wrong = pz.o.wrong.includes(key) && !pz.removed.has(key)
      ctx.fillStyle = wrong ? SCRAMBLE[(x * 7 + y * 3) % SCRAMBLE.length] : TESSERA[art[y][x]] || '#d8c8a0'
      ctx.fillRect(x0 + x * size + 1, y0 + y * size + 1, size - 2, size - 2)
      if (pz.flash && pz.flash.key === key) {
        ctx.fillStyle = pz.flash.good ? 'rgba(255,230,140,0.6)' : 'rgba(200,40,40,0.55)'
        ctx.fillRect(x0 + x * size + 1, y0 + y * size + 1, size - 2, size - 2)
      }
    }
  }
  const blink = Math.floor(pz.t * 4) % 2 === 0
  ctx.strokeStyle = blink ? '#ffffff' : GOLD
  ctx.lineWidth = 2
  ctx.strokeRect(x0 + pz.cx * size, y0 + pz.cy * size, size, size)
  ctx.font = `12px ${SERIF}`
  ctx.fillStyle = '#efe4cc'
  const left = pz.o.wrong.length - pz.removed.size
  const msg =
    pz.flash && !pz.flash.good
      ? 'No, that one is original. Look again.'
      : `${left} tessera${left === 1 ? '' : 'e'} out of place.`
  ctx.fillText(msg, VIEW_W / 2, y0 + h + 26)
  ctx.font = `italic 11px ${SERIF}`
  ctx.fillStyle = '#8f7a5c'
  ctx.fillText('E or Esc to step away', VIEW_W / 2, y0 + h + 44)
  ctx.textAlign = 'left'
}

// A chapter card: the chapter, its place, and a few lines of story, over a dark mosaic.
export function drawCard(ctx, g) {
  const c = g.card
  ctx.fillStyle = '#07050a'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  for (let y = 0; y < VIEW_H; y += 10) {
    for (let x = 0; x < VIEW_W; x += 10) {
      const v = hash(x, y)
      ctx.fillStyle = v > 0.94 ? 'rgba(232,193,90,0.22)' : v > 0.5 ? '#110c08' : '#0d0906'
      ctx.fillRect(x + 1, y + 1, 8, 8)
    }
  }
  const fade = (at) => Math.max(0, Math.min(1, (c.t - at) / 1.2))
  ctx.textAlign = 'center'
  ctx.globalAlpha = fade(0)
  ctx.fillStyle = '#c9b48f'
  ctx.font = `italic 13px ${SERIF}`
  ctx.fillText(c.kicker, VIEW_W / 2, 70)
  ctx.fillStyle = GOLD
  ctx.font = `bold 30px ${SERIF}`
  ctx.fillText(c.title, VIEW_W / 2, 108)
  ctx.font = `12px ${SERIF}`
  ctx.fillStyle = '#c9b48f'
  ctx.fillText(c.sub, VIEW_W / 2, 130)
  ctx.font = `13px ${SERIF}`
  let y = 175
  c.lines.forEach((text, i) => {
    ctx.globalAlpha = fade(1 + i * 1.2)
    ctx.fillStyle = '#efe4cc'
    for (const l of wrapText(ctx, text, VIEW_W - 140)) {
      ctx.fillText(l, VIEW_W / 2, y)
      y += 18
    }
    y += 8
  })
  ctx.globalAlpha = 1
  if (c.t > 1.5 && Math.floor(g.time * 2) % 2 === 0) {
    ctx.fillStyle = GOLD
    ctx.font = `bold 12px ${SERIF}`
    ctx.fillText('Press ENTER', VIEW_W / 2, VIEW_H - 30)
  }
  ctx.textAlign = 'left'
}

// The ending: lines appear one at a time over a dark mosaic.
export function drawEnding(ctx, g) {
  const e = g.ending
  ctx.fillStyle = '#07050a'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  for (let y = 0; y < VIEW_H; y += 10) {
    for (let x = 0; x < VIEW_W; x += 10) {
      const v = hash(x, y)
      ctx.fillStyle = v > 0.92 ? 'rgba(232,193,90,0.25)' : v > 0.5 ? '#100b0e' : '#0c0810'
      ctx.fillRect(x + 1, y + 1, 8, 8)
    }
  }
  const lines = [
    ['Elias read the seal. Samir broke it. Together they stepped inside.', 0],
    ['The chamber was empty.', 3],
    ['Or perhaps something had once been there. They could not be sure.', 5.5],
    ['On the far wall, one last inscription:', 8.5],
    ['"Some treasures are preserved not by stone, but by mystery."', 11, true],
  ]
  if (e.extended) {
    lines.push(['As the lantern settled, Elias saw a faint rectangle in the dust on a low plinth,', 15])
    lines.push(['and beside it two long grooves, the kind carrying poles might leave.', 17])
    lines.push(['He measured it. Two and a half cubits by one and a half.', 19.5])
    lines.push(['He closed his notebook without writing it down.', 22.5])
  }
  const end = e.extended ? 26 : 15
  lines.push([
    'Outside, Crane found two tired men sitting in the dust of an empty room. There was nothing to take.',
    end,
  ])

  ctx.textAlign = 'center'
  lines.forEach(([text, at, quote], i) => {
    const a = Math.max(0, Math.min(1, (e.t - at) / 1.5))
    if (a <= 0) return
    ctx.globalAlpha = a
    ctx.fillStyle = quote ? GOLD : '#efe4cc'
    ctx.font = quote ? `italic bold 15px ${SERIF}` : `13px ${SERIF}`
    ctx.fillText(text, VIEW_W / 2, 60 + i * 26)
  })
  ctx.globalAlpha = 1
  if (e.t > end + 3) {
    ctx.fillStyle = GOLD
    ctx.font = `bold 26px ${SERIF}`
    ctx.fillText('THE END', VIEW_W / 2, VIEW_H - 70)
    ctx.font = `12px ${SERIF}`
    ctx.fillStyle = '#c9b48f'
    ctx.fillText(`Evidence found: ${g.fragments} of ${g.totalFragments} · Press Enter`, VIEW_W / 2, VIEW_H - 44)
  }
  ctx.textAlign = 'left'
}
