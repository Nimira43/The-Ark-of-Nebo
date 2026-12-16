// The Ark of Nebo room editor. It edits plain room definitions (the same shape as src/rooms.js),
// draws them with the game's own renderer, and can send a room to the game to playtest.

import { VIEW_W, VIEW_H, HUD_H, HW, HH, ZS } from './config.js'
import { ROOMS } from './rooms.js'
import { Room } from './room.js'
import { Renderer } from './render.js'
import { makeProjector } from './iso.js'
import { drawCharacter } from './sprites.js'
import { KINDS } from './character.js'

const STORE = 'ark-editor-rooms'
const PLAYTEST = 'ark-editor-playtest'
const $ = (id) => document.getElementById(id)
const clone = (o) => JSON.parse(JSON.stringify(o))
const round = (v) => Math.round(v * 100) / 100

const TOOLS = [
  ['select', 'Select'],
  ['block', 'Block'],
  ['column', 'Column'],
  ['crate', 'Crate'],
  ['raft', 'Raft'],
  ['hole', 'Hole'],
  ['fragile', 'Rotten floor'],
  ['trap', 'False tile'],
  ['ghost', 'Ghost'],
  ['stele', 'Stele'],
  ['evidence', 'Evidence'],
  ['wheel', 'Wheel'],
  ['plate', 'Plate'],
  ['gate', 'Gate'],
  ['lever', 'Lever'],
  ['rope', 'Rope'],
  ['patrol', 'Patrol'],
  ['samir', 'Samir start'],
  ['elias', 'Elias start'],
]

// ------------------------------------------------------------------ state

let rooms = loadRooms()
let def = rooms.get(ROOMS[0].id)
let preview = null
let tool = 'select'
let selected = -1
let hover = null

function loadRooms() {
  const map = new Map(ROOMS.map((r) => [r.id, clone(r)]))
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null')
    if (saved) for (const r of saved) map.set(r.id, r)
  } catch {
    // ignore a broken store
  }
  return map
}

function persist() {
  rooms.set(def.id, def)
  try {
    localStorage.setItem(STORE, JSON.stringify([...rooms.values()]))
  } catch {
    // best effort
  }
}

// ------------------------------------------------------------------ canvas and renderer

const canvas = $('view')
const ctx = canvas.getContext('2d')
const fake = {
  canvas,
  ctx,
  scale: 1,
  time: 0,
  chars: [],
  particles: [],
  spectrum: false,
  shake: 0,
  elias: { room: null },
}
const renderer = new Renderer(fake)

function resize() {
  const dpr = window.devicePixelRatio || 1
  const avail = Math.min(window.innerWidth - 400, (window.innerHeight - 60) * (VIEW_W / VIEW_H))
  const cssW = Math.max(480, Math.floor(avail))
  const cssH = Math.floor((cssW * VIEW_H) / VIEW_W)
  canvas.style.width = `${cssW}px`
  canvas.style.height = `${cssH}px`
  canvas.width = Math.floor(cssW * dpr)
  canvas.height = Math.floor(cssH * dpr)
  fake.scale = canvas.width / VIEW_W
}
addEventListener('resize', resize)

// A Room built from the definition, with hidden things shown so you can see what you're placing.
function rebuild() {
  const d = clone(def)
  d.dark = false
  preview = new Room(d)
  preview.water = def.water || 0
  for (const o of preview.objects) {
    if (o.type === 'ghost') {
      o.revealed = true
      o.revealT = 0.45
    }
    if (o.type === 'rope') o.tied = true
  }
  syncPanel()
}

// ------------------------------------------------------------------ picking

function toBase(e) {
  const r = canvas.getBoundingClientRect()
  return { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H }
}

function inverse(bx, by, z) {
  const p = makeProjector(preview)
  const o = p(0, 0, 0)
  const u = (bx - o.x) / HW
  const v = (by - o.y + z * ZS) / HH
  return { x: (u + v) / 2, y: (v - u) / 2 }
}

function silhouette(p, b) {
  const x2 = b.x + b.w
  const y2 = b.y + b.d
  const z2 = b.z + b.h
  return [p(b.x, b.y, z2), p(x2, b.y, z2), p(x2, b.y, b.z), p(x2, y2, b.z), p(b.x, y2, b.z), p(b.x, y2, z2)]
}

function inside(pt, poly) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > pt.y !== b.y > pt.y && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) c = !c
  }
  return c
}

// What is under the pointer: the frontmost object, and the tile (and height) to build on.
function pick(bx, by) {
  const p = makeProjector(preview)
  const hits = []
  preview.objects.forEach((o, i) => {
    if (inside({ x: bx, y: by }, silhouette(p, o))) hits.push(i)
  })
  hits.sort((a, b) => key(preview.objects[b]) - key(preview.objects[a]))
  const obj = hits.length ? hits[0] : -1

  let tx
  let ty
  let z = 0
  if (obj >= 0) {
    const o = preview.objects[obj]
    const top = o.z + o.h
    const q = inverse(bx, by, top)
    if (q.x >= o.x && q.x <= o.x + o.w && q.y >= o.y && q.y <= o.y + o.d && top > 0.01) {
      tx = Math.floor(q.x)
      ty = Math.floor(q.y)
      z = top
    }
  }
  const floor = inverse(bx, by, 0)
  const fx = Math.floor(floor.x)
  const fy = Math.floor(floor.y)
  if (tx === undefined) {
    tx = fx
    ty = fy
  }
  const inRoom = (x, y) => x >= 0 && y >= 0 && x < def.w && y < def.d
  return { obj, tx, ty, z: round(z), fx, fy, ok: inRoom(tx, ty), floorOk: inRoom(fx, fy) }
}

function key(o) {
  return o.x + o.w + o.y + o.d + o.z + o.h
}

// ------------------------------------------------------------------ editing

function nextId(prefix) {
  const used = new Set()
  for (const r of rooms.values()) for (const o of r.objects || []) if (o.id) used.add(o.id)
  for (const o of def.objects || []) if (o.id) used.add(o.id)
  let n = 1
  while (used.has(`${prefix}${n}`)) n++
  return `${prefix}${n}`
}

function last(type) {
  const list = (def.objects || []).filter((o) => o.type === type)
  return list.length ? list[list.length - 1].id || '' : ''
}

function brush() {
  return { w: +$('bW').value || 1, d: +$('bD').value || 1, h: +$('bH').value || 1 }
}

function isHole(x, y) {
  return (def.holes || []).some(([hx, hy]) => hx === x && hy === y)
}

function setHole(x, y, on) {
  def.holes = (def.holes || []).filter(([hx, hy]) => hx !== x || hy !== y)
  if (on) def.holes.push([x, y])
}

function place(h) {
  if (!h.ok && tool !== 'hole' && tool !== 'fragile' && tool !== 'trap') return
  const { tx, ty, z } = h
  const b = brush()
  def.objects = def.objects || []
  let o = null

  switch (tool) {
    case 'block':
      o = { type: 'block', x: tx, y: ty, z, w: b.w, d: b.d, h: b.h }
      break
    case 'column':
      o = { type: 'block', x: tx + 0.1, y: ty + 0.1, z, w: 0.8, d: 0.8, h: 2.6, material: 'column' }
      break
    case 'crate':
      o = { type: 'pushable', id: nextId('crate-'), x: tx, y: ty, z, w: 1, d: 1, h: 0.5 }
      break
    case 'raft':
      o = { type: 'pushable', id: nextId('raft-'), x: tx, y: ty, z, w: 2, d: 1, h: 0.5, fixed: true, floats: true }
      break
    case 'ghost': {
      const sunk = isHole(tx, ty) && z === 0
      o = { type: 'ghost', group: 'hidden-1', x: tx, y: ty, z: sunk ? -1 : z, w: b.w, d: b.d, h: sunk ? 1 : b.h }
      break
    }
    case 'stele':
      o = {
        type: 'stele',
        id: nextId('stele-'),
        x: tx,
        y: ty + 0.25,
        z,
        w: 1,
        d: 0.5,
        h: 0.9,
        readZ: z + 0.5,
        title: 'An inscription',
        text: 'ΚΕΙΜΕΝΟΝ',
        gloss: "Elias's translation goes here.",
      }
      break
    case 'evidence':
      o = {
        type: 'evidence',
        id: nextId('ev'),
        x: tx + 0.3,
        y: ty + 0.3,
        z,
        kind: 'Historical',
        title: 'A new fragment',
        text: 'What the fragment says goes here.',
      }
      break
    case 'wheel':
      o = {
        type: 'wheel',
        id: nextId('wheel-'),
        x: tx,
        y: ty + 0.1,
        z,
        w: 1,
        d: 0.8,
        h: 0.7,
        glyph: 'sword',
        action: { room: def.id, level: 1, rate: 0.3 },
      }
      break
    case 'plate':
      o = { type: 'plate', id: nextId('plate-'), x: tx, y: ty, z, w: 1, d: 1 }
      break
    case 'gate':
      o = { type: 'gate', id: nextId('gate-'), x: tx, y: ty, z, w: 1, d: 1, h: 2.2, plate: last('plate') }
      break
    case 'lever':
      o = { type: 'lever', id: nextId('lever-'), x: tx + 0.3, y: ty + 0.3, z, gate: last('gate') }
      break
    case 'rope':
      o = { type: 'rope', id: nextId('rope-'), x: tx + 0.3, y: ty, z, h: 2, ledge: 'n' }
      break
    case 'patrol':
      o = {
        type: 'patrol',
        id: nextId('patrol-'),
        x: tx + 0.2,
        y: ty + 0.2,
        speed: 1.5,
        path: [
          [tx + 0.2, ty + 0.2],
          [Math.min(def.w - 0.8, tx + 3.2), ty + 0.2],
        ],
      }
      break
    case 'hole':
      if (!h.floorOk) return
      setHole(h.fx, h.fy, !isHole(h.fx, h.fy))
      def.objects = def.objects.filter(
        (ob) => !((ob.type === 'fragile' || ob.type === 'trap') && ob.x === h.fx && ob.y === h.fy),
      )
      break
    case 'fragile':
    case 'trap':
      if (!h.floorOk) return
      def.objects = def.objects.filter(
        (ob) => !((ob.type === 'fragile' || ob.type === 'trap') && ob.x === h.fx && ob.y === h.fy),
      )
      setHole(h.fx, h.fy, false)
      o = { type: tool, x: h.fx, y: h.fy, z: -1, w: 1, d: 1, h: 1 }
      break
    case 'samir':
    case 'elias':
      def.start = def.start || {}
      def.start[tool] = [tx + 0.2, ty + 0.2, z]
      break
  }

  if (o) {
    def.objects.push(o)
    selected = def.objects.length - 1
  }
  changed()
}

function removeAt(i) {
  if (i < 0) return
  def.objects.splice(i, 1)
  if (selected === i) selected = -1
  else if (selected > i) selected--
  changed()
}

function changed() {
  persist()
  rebuild()
}

// ------------------------------------------------------------------ input

canvas.addEventListener('contextmenu', (e) => e.preventDefault())
canvas.addEventListener('mousemove', (e) => {
  const b = toBase(e)
  hover = pick(b.x, b.y)
})
canvas.addEventListener('mouseleave', () => {
  hover = null
})
canvas.addEventListener('mousedown', (e) => {
  canvas.focus()
  const b = toBase(e)
  const h = pick(b.x, b.y)
  if (e.button === 2) {
    if (h.obj >= 0) removeAt(h.obj)
    else if (h.floorOk && isHole(h.fx, h.fy)) {
      setHole(h.fx, h.fy, false)
      changed()
    }
    return
  }
  if (tool === 'select') {
    selected = h.obj
    syncPanel()
    return
  }
  place(h)
})

addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return
  if (e.key === 'Escape') {
    selected = -1
    syncPanel()
    return
  }
  const o = def.objects && def.objects[selected]
  if (!o) return
  const step = e.shiftKey ? 0.5 : 1
  const moves = {
    ArrowUp: [0, -step, 0],
    ArrowDown: [0, step, 0],
    ArrowLeft: [-step, 0, 0],
    ArrowRight: [step, 0, 0],
    KeyQ: [0, 0, e.shiftKey ? 0.1 : 0.5],
    KeyA: [0, 0, e.shiftKey ? -0.1 : -0.5],
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault()
    removeAt(selected)
    return
  }
  const m = moves[e.code]
  if (!m) return
  e.preventDefault()
  o.x = round((o.x || 0) + m[0])
  o.y = round((o.y || 0) + m[1])
  o.z = round((o.z || 0) + m[2])
  if (o.type === 'patrol' && o.path) o.path = o.path.map(([px, py]) => [round(px + m[0]), round(py + m[1])])
  changed()
})

// ------------------------------------------------------------------ panel

function buildTools() {
  const box = $('tools')
  box.innerHTML = ''
  for (const [id, label] of TOOLS) {
    const btn = document.createElement('button')
    btn.textContent = label
    btn.className = id === tool ? 'on' : ''
    btn.addEventListener('click', () => {
      tool = id
      buildTools()
    })
    box.appendChild(btn)
  }
}

function buildRoomSelect() {
  const sel = $('roomSelect')
  sel.innerHTML = ''
  for (const id of rooms.keys()) {
    const opt = document.createElement('option')
    opt.value = id
    opt.textContent = `${rooms.get(id).name || id} (${id})`
    sel.appendChild(opt)
  }
  sel.value = def.id
}

function syncPanel() {
  $('rId').value = def.id
  $('rName').value = def.name || ''
  $('rW').value = def.w
  $('rD').value = def.d
  $('rPalette').value = def.palette || 'nebo'
  $('rDark').checked = !!def.dark
  $('rWater').value = def.water || 0
  $('rMapX').value = (def.map || [0, 0])[0]
  $('rMapY').value = (def.map || [0, 0])[1]
  if (document.activeElement !== $('exitsJson')) $('exitsJson').value = JSON.stringify(def.exits || [], null, 1)
  if (document.activeElement !== $('selJson')) {
    const o = def.objects && def.objects[selected]
    $('selJson').value = o ? JSON.stringify(o, null, 2) : ''
  }
  if (document.activeElement !== $('roomJson')) $('roomJson').value = JSON.stringify(def, null, 2)
}

$('roomSelect').addEventListener('change', (e) => {
  def = rooms.get(e.target.value)
  selected = -1
  rebuild()
})

$('applyRoom').addEventListener('click', () => {
  const oldId = def.id
  const id = $('rId').value.trim() || oldId
  def.name = $('rName').value
  def.w = Math.max(2, Math.min(12, Math.round(+$('rW').value || def.w)))
  def.d = Math.max(2, Math.min(12, Math.round(+$('rD').value || def.d)))
  def.palette = $('rPalette').value
  def.dark = $('rDark').checked
  def.water = +$('rWater').value || 0
  def.map = [+$('rMapX').value || 0, +$('rMapY').value || 0]
  if (!def.water) delete def.water
  if (!def.dark) delete def.dark
  if (id !== oldId) {
    rooms.delete(oldId)
    def.id = id
  }
  persist()
  buildRoomSelect()
  rebuild()
})

$('newRoom').addEventListener('click', () => {
  let n = 1
  while (rooms.has(`room-${n}`)) n++
  def = { id: `room-${n}`, map: [0, 0], name: 'A new room', w: 8, d: 8, palette: 'nebo', exits: [], objects: [] }
  selected = -1
  persist()
  buildRoomSelect()
  rebuild()
})

$('applySel').addEventListener('click', () => {
  if (selected < 0) return
  try {
    def.objects[selected] = JSON.parse($('selJson').value)
    $('selJson').blur()
    changed()
  } catch (err) {
    alertBad(err)
  }
})
$('delSel').addEventListener('click', () => removeAt(selected))
$('dupSel').addEventListener('click', () => {
  const o = def.objects && def.objects[selected]
  if (!o) return
  const copy = clone(o)
  copy.x = round(copy.x + 1)
  if (copy.id) copy.id = nextId(`${copy.id.replace(/\d+$/, '')}`)
  if (copy.path) copy.path = copy.path.map(([px, py]) => [round(px + 1), py])
  def.objects.push(copy)
  selected = def.objects.length - 1
  changed()
})

$('applyExits').addEventListener('click', () => {
  try {
    def.exits = JSON.parse($('exitsJson').value)
    $('exitsJson').blur()
    changed()
  } catch (err) {
    alertBad(err)
  }
})

$('copyJson').addEventListener('click', () => {
  navigator.clipboard?.writeText(JSON.stringify(def, null, 2))
  setStatus('Room JSON copied.')
})
$('loadJson').addEventListener('click', () => {
  try {
    const d = JSON.parse($('roomJson').value)
    if (!d.id || !d.w || !d.d) throw new Error('A room needs an id, w and d.')
    d.objects = d.objects || []
    d.exits = d.exits || []
    def = d
    selected = -1
    $('roomJson').blur()
    persist()
    buildRoomSelect()
    rebuild()
  } catch (err) {
    alertBad(err)
  }
})
$('download').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(def, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${def.id}.json`
  a.click()
  URL.revokeObjectURL(a.href)
})
$('playtest').addEventListener('click', () => {
  try {
    localStorage.setItem(PLAYTEST, JSON.stringify(def))
  } catch {
    // ignore
  }
  window.open('./?playtest=1', 'ark-playtest')
})

let statusMsg = ''
let statusT = 0
function setStatus(text) {
  statusMsg = text
  statusT = 3
}
function alertBad(err) {
  setStatus(`That didn't parse: ${err.message}`)
}

// ------------------------------------------------------------------ drawing

function drawOverlay() {
  const p = makeProjector(preview)
  const diamond = (x, y, z) => [p(x, y, z), p(x + 1, y, z), p(x + 1, y + 1, z), p(x, y + 1, z)]
  const stroke = (pts, color, width = 1, dash = []) => {
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)
    for (const q of pts.slice(1)) ctx.lineTo(q.x, q.y)
    ctx.closePath()
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
    ctx.setLineDash([])
  }

  // Exits
  ctx.font = '10px Georgia, serif'
  ctx.fillStyle = '#9fc6d8'
  for (const e of def.exits || []) {
    const z = (e.z || 0) + 2.4
    const pt = {
      n: () => p(e.at + 0.5, 0, z),
      s: () => p(e.at + 0.5, def.d, z),
      w: () => p(0, e.at + 0.5, z),
      e: () => p(def.w, e.at + 0.5, z),
    }[e.side]
    if (!pt) continue
    const q = pt()
    ctx.textAlign = 'center'
    ctx.fillText(`→ ${e.to}${e.locked ? ' (locked)' : ''}`, q.x, q.y)
  }
  ctx.textAlign = 'left'

  // Patrol routes
  for (const o of def.objects || []) {
    if (o.type !== 'patrol' || !o.path) continue
    const pts = o.path.map(([x, y]) => p(x + 0.3, y + 0.3, 0.02))
    stroke(pts, 'rgba(230,120,90,0.9)', 1.5, [4, 3])
  }

  // Start positions
  for (const kind of ['samir', 'elias']) {
    const s = def.start && def.start[kind]
    if (!s) continue
    const k = KINDS[kind]
    const q = p(s[0] + k.w / 2, s[1] + k.d / 2, s[2] || 0)
    ctx.globalAlpha = 0.85
    drawCharacter(ctx, { kind }, q.x, q.y + 2, {})
    ctx.globalAlpha = 1
  }

  // Selection
  const sel = preview.objects[selected]
  if (sel) stroke(silhouette(p, sel), '#f2cf5a', 2)

  // Hover
  if (hover) {
    if (tool === 'select' || hover.obj >= 0) {
      const o = preview.objects[hover.obj]
      if (o && tool === 'select') stroke(silhouette(p, o), 'rgba(255,255,255,0.7)', 1, [3, 2])
    }
    if (tool !== 'select') {
      const floorTool = tool === 'hole' || tool === 'fragile' || tool === 'trap'
      if (floorTool && hover.floorOk) stroke(diamond(hover.fx, hover.fy, 0), '#f2cf5a', 1.5, [4, 3])
      else if (!floorTool && hover.ok) stroke(diamond(hover.tx, hover.ty, hover.z), '#f2cf5a', 1.5, [4, 3])
    }
  }

  // Status bar
  ctx.fillStyle = '#140d08'
  ctx.fillRect(0, VIEW_H - HUD_H, VIEW_W, HUD_H)
  ctx.fillStyle = '#e8c15a'
  ctx.fillRect(0, VIEW_H - HUD_H, VIEW_W, 1)
  ctx.font = 'italic 14px Georgia, serif'
  ctx.fillText(`${def.name || def.id}  ·  ${def.w} × ${def.d}  ·  ${def.palette || 'nebo'}`, 12, VIEW_H - HUD_H + 22)
  ctx.font = '11px Georgia, serif'
  ctx.fillStyle = '#c9b48f'
  const toolName = TOOLS.find(([id]) => id === tool)[1]
  const where = hover && hover.ok ? `tile ${hover.tx}, ${hover.ty} at height ${hover.z}` : 'outside the room'
  ctx.fillText(`Tool: ${toolName}  ·  ${where}  ·  objects: ${(def.objects || []).length}`, 12, VIEW_H - HUD_H + 40)
  ctx.fillStyle = statusT > 0 ? '#9fc6d8' : '#8f7a5c'
  ctx.fillText(
    statusT > 0
      ? statusMsg
      : 'Changes are kept in this browser. Copy the Room JSON into src/rooms.js to make them part of the game.',
    12,
    VIEW_H - HUD_H + 56,
  )
}

let lastT = performance.now()
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000)
  lastT = now
  fake.time += dt
  statusT = Math.max(0, statusT - dt)
  ctx.setTransform(fake.scale, 0, 0, fake.scale, 0, 0)
  ctx.fillStyle = '#0a0705'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  renderer.drawWorld(preview)
  drawOverlay()
  $('status').textContent =
    selected >= 0
      ? `Selected: ${def.objects[selected].type}${def.objects[selected].id ? ` (${def.objects[selected].id})` : ''}`
      : ''
  requestAnimationFrame(frame)
}

// ------------------------------------------------------------------ go

resize()
buildTools()
buildRoomSelect()
rebuild()
requestAnimationFrame(frame)
window.editor = {
  get def() {
    return def
  },
  set tool(t) {
    tool = t
    buildTools()
  },
  get tool() {
    return tool
  },
  pick,
  place,
  rooms,
  get selected() {
    return selected
  },
}
