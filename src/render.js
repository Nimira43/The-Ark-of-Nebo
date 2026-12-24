import { VIEW_W, VIEW_H, HUD_H, ZS } from './config.js'
import { makeProjector } from './iso.js'
import { depthSort } from './sort.js'
import { isFloorLevel } from './entities.js'
import { PALETTES, MATERIALS } from './palette.js'
import { drawCharacter, drawPatrol } from './sprites.js'
import { groundBelow } from './physics.js'
import {
  drawHud,
  drawMessage,
  drawTitle,
  drawHelp,
  drawNotebook,
  drawMap,
  drawEnding,
  drawCard,
  drawPuzzle,
  drawOptions,
  drawCredits,
} from './hud.js'

function poly(ctx, pts, fill, stroke) {
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

function line(ctx, a, b, c, w = 1) {
  ctx.strokeStyle = c
  ctx.lineWidth = w
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(b.x, b.y)
  ctx.stroke()
}

export class Renderer {
  constructor(game) {
    this.game = game
    this.ctx = game.ctx
    this.dark = document.createElement('canvas')
  }

  draw() {
    const g = this.game
    const ctx = this.ctx
    ctx.setTransform(g.scale, 0, 0, g.scale, 0, 0)
    ctx.fillStyle = '#0a0705'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)

    if (g.mode === 'title' || (g.mode === 'options' && g.opt.back === 'title')) {
      drawTitle(ctx, g)
      if (g.mode === 'options') drawOptions(ctx, g)
      return
    }
    if (g.mode === 'credits') {
      drawCredits(ctx, g)
      return
    }
    if (g.mode === 'ending') {
      drawEnding(ctx, g)
      return
    }
    if (g.mode === 'card') {
      drawCard(ctx, g)
      return
    }

    const room = g.room(g.viewChar.room)
    this.drawWorld(room)
    drawHud(ctx, g)
    if (g.msg) drawMessage(ctx, g.msg)
    if (g.mode === 'help') drawHelp(ctx)
    if (g.mode === 'options') drawOptions(ctx, g)
    if (g.mode === 'notebook') drawNotebook(ctx, g)
    if (g.mode === 'map') drawMap(ctx, g)
    if (g.mode === 'puzzle') drawPuzzle(ctx, g)
  }

  drawWorld(room) {
    const g = this.game
    const ctx = this.ctx
    const pal = PALETTES[room.palette]
    const p = makeProjector(room)
    this.p = p
    this.pal = pal

    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, VIEW_W, VIEW_H - HUD_H)
    ctx.clip()
    ctx.fillStyle = pal.bg
    ctx.fillRect(0, 0, VIEW_W, VIEW_H - HUD_H)
    if (g.shake > 0) ctx.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3)

    this.drawWalls(room)
    this.drawFloor(room)
    const L = room.water
    if (L > 0.001) this.drawWaterSurface(room, L)

    const items = []
    for (const o of room.objects) {
      if (o.collected || o.broken || o.absent) continue
      if (o.type === 'plaque' || o.type === 'fragile' || o.type === 'trap') continue
      if (o.type === 'ghost' && !o.revealed) continue
      if (isFloorLevel(o)) continue
      items.push(o)
    }
    for (const d of room.decor) items.push(d)
    const chars = g.chars.filter((c) => c.room === room.id)
    for (const c of chars) items.push(c)

    for (const it of depthSort(items, p)) {
      if (it.isChar) this.drawChar(it)
      else if (it.type === 'patrol') this.drawPatrolMan(it)
      else if (it.type === 'evidence') this.drawEvidence(it)
      else if (it.type === 'item') this.drawItem(it.item, it.x + it.w / 2, it.y + it.d / 2, it.z + 0.2, true)
      else if (it.type === 'hatch') this.drawHatch(it)
      else if (it.type === 'tower') this.drawTower(it)
      else if (it.type === 'dial') this.drawDial(it)
      else if (it.type === 'panel') this.drawPanel(it)
      else if (it.type === 'socket') this.drawSocket(it)
      else if (it.type === 'rope') this.drawRope(it)
      else if (it.type === 'gate') this.drawGate(it)
      else if (it.type === 'lever') this.drawLever(it)
      else if (it.type === 'plate') this.drawPlate(it)
      else {
        this.drawBox(it, this.materialFor(it), it.type === 'ghost' ? Math.min(1, it.revealT / 0.8) : 1)
        if (it.type === 'wheel') this.drawWheel(it)
      }
      if (L > it.z + 0.01 && it.type !== 'evidence') this.drawSubmerged(it, L)
    }

    if (L > 0.001) this.drawWaterFront(room, L)
    this.drawParticles(room)
    if (room.dark) this.drawDarkness(room)
    if (g.spectrum) {
      ctx.globalCompositeOperation = 'color'
      ctx.fillStyle = pal.ink
      ctx.fillRect(0, 0, VIEW_W, VIEW_H - HUD_H)
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.restore()
  }

  materialFor(o) {
    if (o.type === 'ghost') return MATERIALS.ghost
    if (o.type === 'stele') return MATERIALS.stele
    if (o.type === 'pushable') return MATERIALS.crate
    if (o.type === 'wheel') return MATERIALS[this.pal.stone]
    const name = o.material === 'stone' ? this.pal.stone : o.material
    return MATERIALS[name] || MATERIALS.stone
  }

  drawWalls(room) {
    const { ctx, p, pal } = this
    const H = room.wallH

    for (let i = 0; i < room.w; i++) {
      const shade = i % 2 ? pal.wallN : shadeColor(pal.wallN, -6)
      poly(ctx, [p(i, 0, 0), p(i + 1, 0, 0), p(i + 1, 0, H), p(i, 0, H)], shade)
      for (let z = 0.5; z < H; z += 0.5) line(ctx, p(i, 0, z), p(i + 1, 0, z), pal.wallLine)
      for (let z = 0; z < H; z += 0.5) {
        const k = Math.round(z * 2) % 2 ? 0.5 : 0
        line(ctx, p(i + k, 0, z), p(i + k, 0, Math.min(H, z + 0.5)), pal.wallLine)
      }
      poly(ctx, [p(i, 0, H), p(i + 1, 0, H), p(i + 1, -0.35, H), p(i, -0.35, H)], pal.wallTop)
    }
    for (let i = 0; i < room.d; i++) {
      const shade = i % 2 ? pal.wallW : shadeColor(pal.wallW, -6)
      poly(ctx, [p(0, i, 0), p(0, i + 1, 0), p(0, i + 1, H), p(0, i, H)], shade)
      for (let z = 0.5; z < H; z += 0.5) line(ctx, p(0, i, z), p(0, i + 1, z), pal.wallLine)
      for (let z = 0; z < H; z += 0.5) {
        const k = Math.round(z * 2) % 2 ? 0.5 : 0
        line(ctx, p(0, i + k, z), p(0, i + k, Math.min(H, z + 0.5)), pal.wallLine)
      }
      poly(ctx, [p(0, i, H), p(0, i + 1, H), p(-0.35, i + 1, H), p(-0.35, i, H)], pal.wallTop)
    }
    poly(ctx, [p(0, 0, H), p(-0.35, 0, H), p(-0.35, -0.35, H), p(0, -0.35, H)], pal.wallTop)

    // Doorways in the back walls
    for (const e of room.exits) {
      if (e.side !== 'n' && e.side !== 'w') continue
      const z = e.z || 0
      const pt = (u, zz) => (e.side === 'n' ? p(e.at + u, 0, zz) : p(0, e.at + u, zz))
      const arch = [pt(0.08, z), pt(0.92, z), pt(0.92, z + 1.6)]
      for (let a = 0; a <= 8; a++) {
        const t = (a / 8) * Math.PI
        arch.push(pt(0.5 + Math.cos(t) * 0.42, z + 1.6 + Math.sin(t) * 0.45))
      }
      arch.push(pt(0.08, z + 1.6))
      poly(ctx, arch, e.locked ? pal.wallLine : '#0b0705', pal.wallTop)
      if (e.locked && e.key) {
        // A locked door: a brass plate and keyhole.
        const c = pt(0.5, z + 0.95)
        const q = pt(0.5, z + 1.25)
        ctx.fillStyle = '#c9a24a'
        ctx.beginPath()
        ctx.ellipse(q.x, q.y, 5, 6.5, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#1a120c'
        ctx.beginPath()
        ctx.arc(q.x, q.y - 1.5, 1.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillRect(q.x - 0.8, q.y - 1, 1.6, 4)
        line(ctx, c, pt(0.5, z + 0.6), '#5e4128', 1)
      }
      if (e.locked && e.needs) {
        // A sealed door shows how many fragments of evidence it asks for, as carved swords and a number.
        const c = pt(0.5, z + 1.1)
        ctx.fillStyle = '#e8c15a'
        ctx.font = 'bold 11px Georgia, serif'
        ctx.textAlign = 'center'
        ctx.fillText(String(e.needs), c.x, c.y)
        ctx.textAlign = 'left'
        line(ctx, pt(0.5, z + 1.35), pt(0.5, z + 1.85), '#e8c15a', 1.5)
        line(ctx, pt(0.38, z + 1.7), pt(0.62, z + 1.7), '#e8c15a', 1.5)
      }
    }

    // Plaques carved into the walls
    for (const o of room.objects) {
      if (o.type !== 'plaque' || o.absent) continue
      const pt = (u, zz) => (o.wall === 'w' ? p(0.01, o.y + u, zz) : p(o.x + u, 0.01, zz))
      const span = o.wall === 'w' ? o.d : o.w
      poly(ctx, [pt(0, o.z), pt(span, o.z), pt(span, o.z + o.h), pt(0, o.z + o.h)], '#d6bd92', '#5e4a30')
      const ink = o.read ? '#f2cf5a' : '#6b5436'
      for (let k = 0; k < 2; k++) {
        const zz = o.z + o.h * (0.35 + k * 0.32)
        for (let u = 0.12; u < span - 0.12; u += 0.16) line(ctx, pt(u, zz), pt(u + 0.09, zz), ink, 1.4)
      }
      // The guardians' sword
      line(ctx, pt(span + 0.15, o.z + 0.05), pt(span + 0.15, o.z + o.h), '#d9b44a', 2)
      line(ctx, pt(span + 0.05, o.z + o.h * 0.7), pt(span + 0.25, o.z + o.h * 0.7), '#d9b44a', 2)
    }
  }

  drawFloor(room) {
    const { ctx, p, pal } = this
    const flat = room.objects.filter((o) => isFloorLevel(o) && !o.collected && !o.absent)

    for (let s = 0; s <= room.w + room.d - 2; s++) {
      for (let x = 0; x < room.w; x++) {
        const y = s - x
        if (y < 0 || y >= room.d) continue
        const diamond = [p(x, y, 0), p(x + 1, y, 0), p(x + 1, y + 1, 0), p(x, y + 1, 0)]

        if (room.isHole(x, y)) this.drawPit(room, x, y, diamond)
        else poly(ctx, diamond, (x + y) % 2 ? pal.floorA : pal.floorB, pal.floorLine)

        for (const o of flat) {
          if (Math.floor(o.x) !== x || Math.floor(o.y) !== y) continue
          if (o.type === 'trap' && !o.broken) {
            // Indistinguishable from the real floor: that's the point.
            const shake = o.timer >= 0 ? Math.sin(this.game.time * 80) * 0.6 : 0
            ctx.save()
            ctx.translate(shake, 0)
            poly(ctx, diamond, (x + y) % 2 ? pal.floorA : pal.floorB, pal.floorLine)
            ctx.restore()
          } else if (o.type === 'fragile' && !o.broken) {
            const shake = o.timer >= 0 ? Math.sin(this.game.time * 80) * 0.8 : 0
            ctx.save()
            ctx.translate(shake, 0)
            poly(ctx, diamond, pal.fragile, pal.floorLine)
            const c = (u, v) => p(x + u, y + v, 0)
            line(ctx, c(0.2, 0.3), c(0.5, 0.45), pal.crack)
            line(ctx, c(0.5, 0.45), c(0.55, 0.8), pal.crack)
            line(ctx, c(0.5, 0.45), c(0.85, 0.35), pal.crack)
            ctx.restore()
          } else if (o.type === 'ghost' && o.revealed) {
            this.drawBox(o, MATERIALS.ghost, Math.min(1, o.revealT / 0.8))
          } else if (o.type === 'pushable') {
            this.drawBox(o, MATERIALS.crate, 1)
          }
        }
      }
    }
  }

  drawPit(room, x, y, diamond) {
    const { ctx, p, pal } = this
    ctx.save()
    poly(ctx, diamond, pal.pit)
    ctx.clip()
    if (!room.isOpen(x, y - 1)) poly(ctx, [p(x, y, 0), p(x + 1, y, 0), p(x + 1, y, -1.2), p(x, y, -1.2)], pal.pitWallN)
    if (!room.isOpen(x - 1, y)) poly(ctx, [p(x, y, 0), p(x, y + 1, 0), p(x, y + 1, -1.2), p(x, y, -1.2)], pal.pitWallW)
    if (room.palette === 'basin') {
      const t = this.game.time
      ctx.globalAlpha = 0.35
      const c = (u, v) => p(x + u, y + v, -0.6)
      line(ctx, c(0.2, 0.5 + Math.sin(t * 2 + x) * 0.1), c(0.6, 0.5 + Math.sin(t * 2 + x + 1) * 0.1), '#7fd4d8')
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  drawBox(b, m, alpha = 1) {
    const { ctx, p } = this
    const x2 = b.x + b.w
    const y2 = b.y + b.d
    const z2 = b.z + b.h
    ctx.globalAlpha = alpha
    const top = [p(b.x, b.y, z2), p(x2, b.y, z2), p(x2, y2, z2), p(b.x, y2, z2)]
    const left = [p(b.x, y2, b.z), p(x2, y2, b.z), p(x2, y2, z2), p(b.x, y2, z2)]
    const right = [p(x2, b.y, b.z), p(x2, y2, b.z), p(x2, y2, z2), p(x2, b.y, z2)]
    poly(ctx, left, m.left, m.edge)
    poly(ctx, right, m.right, m.edge)
    poly(ctx, top, m.top, m.edge)

    if (m.lines && b.h >= 0.9) {
      for (let z = b.z + 0.5; z < z2 - 0.05; z += 0.5) {
        line(ctx, p(b.x, y2, z), p(x2, y2, z), m.edge)
        line(ctx, p(x2, b.y, z), p(x2, y2, z), m.edge)
      }
    }
    if (m.planks) {
      for (let k = 1; k < 3; k++) {
        const u = k / 3
        line(ctx, p(b.x + b.w * u, y2, b.z), p(b.x + b.w * u, y2, z2), m.edge)
        line(ctx, p(x2, b.y + b.d * u, b.z), p(x2, b.y + b.d * u, z2), m.edge)
      }
    }
    if (b.type === 'stele') {
      const ink = b.read ? '#f2cf5a' : '#5e4a30'
      for (let k = 0; k < 3; k++) {
        const z = b.z + b.h * (0.3 + k * 0.2)
        for (let u = 0.15; u < b.w - 0.15; u += 0.17) line(ctx, p(b.x + u, y2, z), p(b.x + u + 0.1, y2, z), ink, 1.3)
      }
    }
    if (b.type === 'ghost' && b.revealT < 1.6) {
      ctx.globalAlpha = Math.max(0, 1 - b.revealT / 1.6) * 0.8
      poly(ctx, top, '#fff6d0')
      poly(ctx, left, '#fff6d0')
      poly(ctx, right, '#fff6d0')
    }
    ctx.globalAlpha = 1
  }

  drawWaterSurface(room, L) {
    const { ctx, p } = this
    const t = this.game.time
    poly(ctx, [p(0, 0, L), p(room.w, 0, L), p(room.w, room.d, L), p(0, room.d, L)], 'rgba(58,142,166,0.42)')
    ctx.globalAlpha = 0.45
    for (let i = 0; i < 18; i++) {
      const u = (i * 0.37 + t * 0.15) % 1
      const v = ((i * 0.61) % 1) * 0.9 + 0.05
      const x = u * room.w
      const y = v * room.d
      line(ctx, p(x, y, L), p(x + 0.35, y, L), '#bfeaf0')
    }
    ctx.globalAlpha = 1
    line(ctx, p(room.w, 0, L), p(room.w, room.d, L), 'rgba(190,234,240,0.6)')
    line(ctx, p(0, room.d, L), p(room.w, room.d, L), 'rgba(190,234,240,0.6)')
  }

  // The two front faces of the body of water, so the room reads as filled rather than floored.
  drawWaterFront(room, L) {
    const { ctx, p } = this
    const fill = 'rgba(40,120,145,0.32)'
    poly(ctx, [p(room.w, 0, 0), p(room.w, room.d, 0), p(room.w, room.d, L), p(room.w, 0, L)], fill)
    poly(ctx, [p(0, room.d, 0), p(room.w, room.d, 0), p(room.w, room.d, L), p(0, room.d, L)], fill)
  }

  // Tint whatever part of an object is under the water line.
  drawSubmerged(b, L) {
    const { ctx, p } = this
    const tint = 'rgba(38,118,140,0.45)'
    if (b.isChar || b.type === 'patrol') {
      const cx = b.x + b.w / 2
      const cy = b.y + b.d / 2
      const w = p(cx, cy, Math.min(L, b.z + b.h))
      const f = p(cx, cy, b.z)
      ctx.fillStyle = tint
      ctx.fillRect(w.x - 10, w.y, 20, f.y - w.y + 3)
      ctx.strokeStyle = 'rgba(200,240,248,0.7)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(w.x, w.y, 10, 3.5, 0, 0, Math.PI * 2)
      ctx.stroke()
      return
    }
    const x2 = b.x + b.w
    const y2 = b.y + b.d
    const top = Math.min(b.z + b.h, L)
    poly(ctx, [p(b.x, y2, b.z), p(x2, y2, b.z), p(x2, y2, top), p(b.x, y2, top)], tint)
    poly(ctx, [p(x2, b.y, b.z), p(x2, y2, b.z), p(x2, y2, top), p(x2, b.y, top)], tint)
    if (b.z + b.h <= L) poly(ctx, [p(b.x, b.y, top), p(x2, b.y, top), p(x2, y2, top), p(b.x, y2, top)], tint)
    else {
      line(ctx, p(b.x, y2, L), p(x2, y2, L), 'rgba(200,240,248,0.7)')
      line(ctx, p(x2, b.y, L), p(x2, y2, L), 'rgba(200,240,248,0.7)')
    }
  }

  drawWheel(w) {
    const { ctx, p } = this
    // The glyph carved on the base: a sword, or a fish.
    const y2 = w.y + w.d
    const g = (u, zz) => p(w.x + u, y2, w.z + zz)
    if (w.glyph === 'sword') {
      line(ctx, g(0.5, 0.1), g(0.5, 0.6), '#e2bd4c', 2)
      line(ctx, g(0.36, 0.42), g(0.64, 0.42), '#e2bd4c', 2)
    } else {
      const c = g(0.45, 0.35)
      ctx.strokeStyle = '#7fd0d8'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(c.x, c.y, 5, 2.5, 0, 0, Math.PI * 2)
      ctx.stroke()
      line(ctx, g(0.62, 0.35), g(0.75, 0.45), '#7fd0d8', 1.5)
      line(ctx, g(0.62, 0.35), g(0.75, 0.25), '#7fd0d8', 1.5)
    }
    // The wheel itself, upright on the base
    const c = p(w.x + w.w / 2, w.y + w.d / 2, w.z + w.h + 0.42)
    ctx.strokeStyle = w.turned ? '#6b5a44' : '#4a3a2a'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(c.x, c.y, 9, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 1.5
    for (let k = 0; k < 4; k++) {
      const a = w.angle + (k * Math.PI) / 4
      ctx.beginPath()
      ctx.moveTo(c.x - Math.cos(a) * 9, c.y - Math.sin(a) * 9)
      ctx.lineTo(c.x + Math.cos(a) * 9, c.y + Math.sin(a) * 9)
      ctx.stroke()
    }
    ctx.fillStyle = '#2e2218'
    ctx.fillRect(c.x - 1.5, c.y - 1.5, 3, 3)
  }

  drawRope(r) {
    const { ctx, p } = this
    const cx = r.x + r.w / 2
    const cy = r.y + r.d / 2
    const topZ = r.z + r.h
    // The anchor ring
    const ring = p(cx, cy, topZ + 0.05)
    ctx.strokeStyle = '#3a3835'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(ring.x, ring.y, 4, 2.5, 0, 0, Math.PI * 2)
    ctx.stroke()
    if (!r.tied) {
      // A coil waiting on the ledge
      ctx.strokeStyle = '#c8a46a'
      ctx.lineWidth = 2
      for (let k = 0; k < 3; k++) {
        ctx.beginPath()
        ctx.ellipse(ring.x + 7, ring.y - 2 - k * 1.5, 5, 2.5, 0, 0, Math.PI * 2)
        ctx.stroke()
      }
      return
    }
    const a = p(cx, cy, topZ)
    const b = p(cx, cy, r.z)
    const sway = Math.sin(this.game.time * 1.7) * 1.2
    ctx.strokeStyle = '#c8a46a'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.quadraticCurveTo(a.x + sway, (a.y + b.y) / 2, b.x + sway * 0.5, b.y)
    ctx.stroke()
    ctx.fillStyle = '#a8844a'
    for (let k = 1; k < 6; k++) {
      const t = k / 6
      ctx.fillRect(a.x + sway * t - 2, a.y + (b.y - a.y) * t - 1, 4, 2)
    }
  }

  drawGate(g) {
    const { ctx, p } = this
    const b = { ...g, z: g.z + g.lift }
    this.drawBox(b, MATERIALS.iron, 1)
    // Iron bars on the two visible faces
    const x2 = b.x + b.w
    const y2 = b.y + b.d
    for (let u = 0.15; u < Math.max(b.w, b.d) - 0.05; u += 0.22) {
      if (u < b.w) line(ctx, p(b.x + u, y2, b.z), p(b.x + u, y2, b.z + b.h), '#8a857c', 1.5)
      if (u < b.d) line(ctx, p(x2, b.y + u, b.z), p(x2, b.y + u, b.z + b.h), '#7a756c', 1.5)
    }
  }

  drawLever(l) {
    const { ctx, p } = this
    this.drawBox({ ...l, h: 0.3 }, MATERIALS.iron, 1)
    const base = p(l.x + l.w / 2, l.y + l.d / 2, l.z + 0.3)
    const tip = l.pulled
      ? p(l.x + l.w / 2 + 0.35, l.y + l.d / 2, l.z + 0.45)
      : p(l.x + l.w / 2 - 0.25, l.y + l.d / 2, l.z + 0.95)
    line(ctx, base, tip, '#7a5a36', 3)
    ctx.fillStyle = '#b33a26'
    ctx.beginPath()
    ctx.arc(tip.x, tip.y, 3, 0, Math.PI * 2)
    ctx.fill()
  }

  drawPlate(pl) {
    const { ctx, p } = this
    const b = pl.pressed ? { ...pl, h: 0.02 } : pl
    this.drawBox(b, MATERIALS.plate, 1)
    const c = p(pl.x + pl.w / 2, pl.y + pl.d / 2, b.z + b.h)
    ctx.strokeStyle = pl.pressed ? '#f2cf5a' : '#6b5436'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(c.x, c.y, 7, 3.5, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  drawPatrolMan(o) {
    const { ctx, p } = this
    const s = p(o.x + o.w / 2, o.y + o.d / 2, o.z)
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.beginPath()
    ctx.ellipse(s.x, s.y, 9, 4.5, 0, 0, Math.PI * 2)
    ctx.fill()
    drawPatrol(ctx, o, s.x, s.y + 2)
  }

  drawChar(c) {
    const g = this.game
    const { ctx, p } = this
    if (c.dead && Math.floor(g.time * 16) % 2) return

    const gz = groundBelow(g, c)
    if (gz > -1) {
      const s = p(c.cx, c.cy, gz)
      ctx.fillStyle = 'rgba(0,0,0,0.28)'
      ctx.beginPath()
      ctx.ellipse(s.x, s.y, 9, 4.5, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    const s = p(c.cx, c.cy, c.z)
    drawCharacter(ctx, c, s.x, s.y + 2, {
      left: c.faceLeft,
      back: c.faceBack,
      moving: c.moving,
      walkT: c.walkT,
      air: !c.onGround && !c.riding,
      hatPop: c.hatPop,
    })

    const head = s.y - c.h * ZS - 4
    if (c.surveyT > 0) {
      const f = 1 - c.surveyT / 1.2
      ctx.fillStyle = 'rgba(20,13,8,0.8)'
      ctx.fillRect(s.x - 14, head - 14, 28, 5)
      ctx.fillStyle = '#e8c15a'
      ctx.fillRect(s.x - 13, head - 13, 26 * f, 3)
    }
    if (c.breath !== undefined && c.breath < 2) {
      for (let k = 0; k < 4; k++) {
        if (c.breath < (k + 1) * 0.5 - 0.5) continue
        ctx.strokeStyle = '#d8f4fa'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(s.x - 9 + k * 6, head - 10, 2.2, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    const active = g.combined ? c.kind === 'samir' || c.kind === 'elias' : c === g.activeChar
    if (active && !(g.combined && c.kind === 'samir')) {
      const bob = Math.sin(g.time * 5) * 1.5
      const top = s.y - c.h * ZS - 12 + bob
      ctx.fillStyle = '#f2cf5a'
      ctx.beginPath()
      ctx.moveTo(s.x, top + 5)
      ctx.lineTo(s.x - 4, top)
      ctx.lineTo(s.x + 4, top)
      ctx.closePath()
      ctx.fill()
    }
  }

  drawEvidence(o) {
    const g = this.game
    const { ctx, p } = this
    const bob = Math.sin(g.time * 3 + o.x) * 0.06
    const s = p(o.x + o.w / 2, o.y + o.d / 2, o.z + 0.25 + bob)
    const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 14)
    glow.addColorStop(0, 'rgba(255,220,120,0.55)')
    glow.addColorStop(1, 'rgba(255,220,120,0)')
    ctx.fillStyle = glow
    ctx.fillRect(s.x - 14, s.y - 14, 28, 28)
    ctx.fillStyle = '#efe2bf'
    ctx.fillRect(s.x - 5, s.y - 4, 10, 8)
    ctx.strokeStyle = '#8a6a3a'
    ctx.lineWidth = 1
    ctx.strokeRect(s.x - 5, s.y - 4, 10, 8)
    ctx.fillStyle = '#8a6a3a'
    for (let k = 0; k < 3; k++) ctx.fillRect(s.x - 3, s.y - 2 + k * 2, 6, 0.8)
  }

  // A watchtower's survey cairn: a stone pillar with a brass theodolite on a tripod.
  drawTower(o) {
    const { ctx, p } = this
    this.drawBox(o, MATERIALS[this.pal.stone] || MATERIALS.stone, 1)
    const top = o.z + o.h
    const c = { x: o.x + o.w / 2, y: o.y + o.d / 2 }
    for (const [dx, dy] of [
      [-0.25, 0.15],
      [0.25, 0.15],
      [0, -0.25],
    ]) {
      line(ctx, p(c.x + dx, c.y + dy, top), p(c.x, c.y, top + 0.55), '#5a3a20', 1.5)
    }
    const h = p(c.x, c.y, top + 0.6)
    ctx.fillStyle = o.used ? '#8a7a5a' : '#e8c15a'
    ctx.fillRect(h.x - 5, h.y - 3, 10, 5)
    ctx.fillStyle = '#3a2a18'
    ctx.fillRect(h.x + 4, h.y - 2, 4, 2)
  }

  // A compass rose in the floor; its arrow shows which way the mosaic is turned.
  drawDial(o) {
    const { ctx, p } = this
    const g = this.game
    this.drawBox(o, MATERIALS.iron, 1)
    const top = o.z + o.h
    const cx = o.x + o.w / 2
    const cy = o.y + o.d / 2
    const c = p(cx, cy, top)
    ctx.strokeStyle = '#e8c15a'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(c.x, c.y, o.w * 18, o.w * 9, 0, 0, Math.PI * 2)
    ctx.stroke()
    // The four directions in world space: north is -y, east +x.
    const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]
    const [dx, dy] = dirs[o.state % 4]
    const r = o.w * 0.42
    const tip = p(cx + dx * r, cy + dy * r, top)
    const tail = p(cx - dx * r * 0.6, cy - dy * r * 0.6, top)
    line(ctx, tail, tip, o.solved ? '#ffe07a' : '#e8c15a', 3)
    ctx.fillStyle = o.solved ? `rgba(255,224,122,${0.5 + Math.sin(g.time * 3) * 0.3})` : '#c9302c'
    ctx.beginPath()
    ctx.arc(tip.x, tip.y, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // A damaged mosaic panel, flush with the floor: scrambled until Elias restores it.
  drawPanel(o) {
    const { ctx, p } = this
    const art = o.art
    const rows = art.length
    const cols = art[0].length
    const top = o.z + o.h
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const wrong = !o.solved && o.wrong.includes(`${x},${y}`)
        const col = wrong ? SCRAMBLE[(x * 7 + y * 3) % SCRAMBLE.length] : TESSERA[art[y][x]] || '#d8c8a0'
        const x0 = o.x + (x / cols) * o.w
        const x1 = o.x + ((x + 1) / cols) * o.w
        const y0 = o.y + (y / rows) * o.d
        const y1 = o.y + ((y + 1) / rows) * o.d
        poly(ctx, [p(x0, y0, top), p(x1, y0, top), p(x1, y1, top), p(x0, y1, top)], col)
      }
    }
    ctx.strokeStyle = '#5a4428'
    ctx.lineWidth = 1
    const c = [p(o.x, o.y, top), p(o.x + o.w, o.y, top), p(o.x + o.w, o.y + o.d, top), p(o.x, o.y + o.d, top)]
    ctx.beginPath()
    c.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)))
    ctx.closePath()
    ctx.stroke()
  }

  // The gap in the mosaic where the Nebo piece was lifted.
  drawSocket(o) {
    const { ctx, p } = this
    const g = this.game
    const top = o.z + o.h
    const cs = [p(o.x, o.y, top), p(o.x + o.w, o.y, top), p(o.x + o.w, o.y + o.d, top), p(o.x, o.y + o.d, top)]
    if (!o.filled) {
      poly(ctx, cs, '#2a2018', '#5a4428')
      const c = p(o.x + o.w / 2, o.y + o.d / 2, top)
      ctx.fillStyle = `rgba(232,193,90,${0.25 + Math.sin(g.time * 3) * 0.15})`
      ctx.beginPath()
      ctx.ellipse(c.x, c.y, 10, 5, 0, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        const col = ['#3f8f9e', '#d8c8a0', '#c9a24a', '#7a8a4a', '#b05a3a'][(x + y * 2) % 5]
        const x0 = o.x + (x / 3) * o.w
        const x1 = o.x + ((x + 1) / 3) * o.w
        const y0 = o.y + (y / 3) * o.d
        const y1 = o.y + ((y + 1) / 3) * o.d
        poly(ctx, [p(x0, y0, top), p(x1, y0, top), p(x1, y1, top), p(x0, y1, top)], col)
      }
    }
  }

  // Small things that can be carried: keys, a lamp, a rubbing.
  drawItem(item, x, y, z, glow) {
    const g = this.game
    const { ctx, p } = this
    const bob = glow ? Math.sin(g.time * 3 + x) * 0.05 : 0
    const s = p(x, y, z + bob)
    if (glow) {
      const gl = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 12)
      gl.addColorStop(0, 'rgba(170,220,255,0.45)')
      gl.addColorStop(1, 'rgba(170,220,255,0)')
      ctx.fillStyle = gl
      ctx.fillRect(s.x - 12, s.y - 12, 24, 24)
    }
    drawItemIcon(ctx, item, s.x, s.y)
  }

  // A book lift (a wooden cabinet in the wall), an iron grille, or a well head.
  drawHatch(h) {
    const { ctx, p } = this
    const g = this.game
    const x2 = h.x + h.w
    const y2 = h.y + h.d
    const top = h.z + h.h
    if (h.style === 'messenger') {
      // Yusuf, the boy who runs notes between the two men: sitting on a rock, waiting.
      const c = p(h.x + h.w / 2, h.y + h.d / 2, h.z)
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.beginPath()
      ctx.ellipse(c.x, c.y, 9, 4, 0, 0, Math.PI * 2)
      ctx.fill()
      const bob = Math.sin(g.time * 2.2 + h.x) * 0.6
      ctx.fillStyle = '#e8dcc0'
      ctx.fillRect(c.x - 5, c.y - 18 + bob, 10, 14)
      ctx.fillStyle = '#7a4a2a'
      ctx.fillRect(c.x - 5, c.y - 7 + bob, 10, 3)
      ctx.fillStyle = '#b07a4e'
      ctx.beginPath()
      ctx.arc(c.x, c.y - 22 + bob, 4.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#c9b48f'
      ctx.fillRect(c.x - 4.5, c.y - 27 + bob, 9, 3)
      ctx.fillStyle = '#5a3a22'
      ctx.fillRect(c.x - 4, c.y - 4, 3, 4)
      ctx.fillRect(c.x + 1, c.y - 4, 3, 4)
      if (h.tray) {
        ctx.globalAlpha = 0.5 + Math.sin(g.time * 4) * 0.3
        this.drawItem(h.tray, h.x + h.w / 2, h.y + h.d / 2, h.z + 1.4, true)
        ctx.globalAlpha = 1
      }
      return
    }
    const mat = {
      lift: MATERIALS.crate,
      basket: MATERIALS.crate,
      grille: MATERIALS.iron,
      well: MATERIALS[this.pal.stone] || MATERIALS.stone,
    }[h.style]
    this.drawBox(h, mat || MATERIALS.stone, 1)
    if (h.style === 'basket') {
      // The monks' basket, on a rope that runs up the cliff out of sight.
      const c = p(h.x + h.w / 2, h.y + h.d / 2, top)
      ctx.fillStyle = '#2a1a0e'
      ctx.beginPath()
      ctx.ellipse(c.x, c.y, 11, 5.5, 0, 0, Math.PI * 2)
      ctx.fill()
      for (const dx of [-0.35, 0.35]) {
        const a = p(h.x + h.w / 2 + dx, h.y + h.d / 2, top)
        line(ctx, a, p(h.x + h.w / 2, h.y + h.d / 2, top + 0.9), '#c8a46a', 1)
      }
      line(ctx, p(h.x + h.w / 2, h.y + h.d / 2, top + 0.9), p(h.x + h.w / 2, h.y + h.d / 2, top + 9), '#c8a46a', 1.2)
    }
    if (h.style === 'grille') {
      for (let u = 0.15; u < 1; u += 0.17) {
        line(ctx, p(h.x + u * h.w, h.y + 0.08, top), p(h.x + u * h.w, y2 - 0.08, top), '#1c1a18', 1.5)
        line(ctx, p(h.x + 0.08, h.y + u * h.d, top), p(x2 - 0.08, h.y + u * h.d, top), '#1c1a18', 1.5)
      }
    } else if (h.style === 'well') {
      const c = p(h.x + h.w / 2, h.y + h.d / 2, top)
      ctx.fillStyle = '#0b0806'
      ctx.beginPath()
      ctx.ellipse(c.x, c.y, 12, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      // The winch and its posts
      line(ctx, p(h.x + 0.1, h.y + h.d / 2, top), p(h.x + 0.1, h.y + h.d / 2, top + 1.1), '#6f4b26', 2.5)
      line(ctx, p(x2 - 0.1, h.y + h.d / 2, top), p(x2 - 0.1, h.y + h.d / 2, top + 1.1), '#6f4b26', 2.5)
      line(ctx, p(h.x + 0.1, h.y + h.d / 2, top + 1.0), p(x2 - 0.1, h.y + h.d / 2, top + 1.0), '#8a5f30', 3)
      const b = p(h.x + h.w / 2, h.y + h.d / 2, top + 0.45)
      line(ctx, p(h.x + h.w / 2, h.y + h.d / 2, top + 1.0), b, '#c8a46a', 1)
      ctx.fillStyle = '#6f4b26'
      ctx.fillRect(b.x - 3, b.y - 2, 6, 5)
    } else {
      // The lift's hatch door on the front face, with its bell-pull.
      const fy = y2
      poly(
        ctx,
        [
          p(h.x + 0.2, fy, h.z + 0.25),
          p(x2 - 0.2, fy, h.z + 0.25),
          p(x2 - 0.2, fy, top - 0.15),
          p(h.x + 0.2, fy, top - 0.15),
        ],
        h.tray ? '#2a1a0e' : '#4a3018',
        '#2e1d0d',
      )
      line(ctx, p(x2 - 0.1, h.y + 0.1, top), p(x2 - 0.1, h.y + 0.1, top + 0.6), '#c8a46a', 1)
    }
    if (h.tray) {
      const pulse = 0.5 + Math.sin(g.time * 4) * 0.3
      ctx.globalAlpha = pulse
      this.drawItem(h.tray, h.x + h.w / 2, h.y + h.d / 2, top + 0.25, true)
      ctx.globalAlpha = 1
    }
  }

  drawParticles(room) {
    const { ctx, p } = this
    for (const q of this.game.particles) {
      if (q.room !== room.id) continue
      const s = p(q.x, q.y, q.z)
      ctx.globalAlpha = Math.max(0, q.life / q.max) * (q.alpha ?? 1)
      ctx.fillStyle = q.color
      ctx.fillRect(s.x - q.size / 2, s.y - q.size / 2, q.size, q.size)
    }
    ctx.globalAlpha = 1
  }

  drawDarkness(room) {
    const g = this.game
    const { ctx, p } = this
    const dc = this.dark
    if (dc.width !== g.canvas.width || dc.height !== g.canvas.height) {
      dc.width = g.canvas.width
      dc.height = g.canvas.height
    }
    const d = dc.getContext('2d')
    d.setTransform(1, 0, 0, 1, 0, 0)
    d.clearRect(0, 0, dc.width, dc.height)
    d.setTransform(g.scale, 0, 0, g.scale, 0, 0)
    d.fillStyle = 'rgba(2,4,10,0.97)'
    d.fillRect(0, 0, VIEW_W, VIEW_H - HUD_H)
    d.globalCompositeOperation = 'destination-out'

    const hole = (sx, sy, r0, r1) => {
      const gr = d.createRadialGradient(sx, sy, r0, sx, sy, r1)
      gr.addColorStop(0, 'rgba(0,0,0,1)')
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      d.fillStyle = gr
      d.fillRect(sx - r1, sy - r1, r1 * 2, r1 * 2)
    }

    const elias = g.elias
    const flicker = Math.sin(g.time * 9) * 2 + Math.sin(g.time * 23) * 1.2
    if (elias.room === room.id && !elias.dead) {
      const s = p(elias.cx, elias.cy, elias.z + 1.1)
      hole(s.x, s.y, 30, 105 + flicker)
    }
    for (const c of g.chars) {
      if (c.room !== room.id || c === elias) continue
      const s = p(c.cx, c.cy, c.z + 0.9)
      // Samir's own lamp, once Elias has sent him one; otherwise only what's right under his nose.
      if (c.lamp) hole(s.x, s.y, 20, 82 + flicker * 0.7)
      else if (!(elias.room === room.id && !elias.dead)) hole(s.x, s.y, 4, 26)
    }
    d.globalCompositeOperation = 'source-over'
    ctx.drawImage(dc, 0, 0, VIEW_W, VIEW_H)

    if (elias.room === room.id && !elias.dead) {
      const s = p(elias.cx, elias.cy, elias.z + 1.1)
      const warm = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 90)
      warm.addColorStop(0, 'rgba(255,190,90,0.18)')
      warm.addColorStop(1, 'rgba(255,190,90,0)')
      ctx.fillStyle = warm
      ctx.fillRect(s.x - 90, s.y - 90, 180, 180)
    }
  }
}

// Mosaic colours for the lion panel and the tile puzzle.
export const TESSERA = {
  '.': '#e2d4b0',
  L: '#c98a3a',
  d: '#6a3e1e',
  e: '#1a120c',
  g: '#6f8a4a',
}
export const SCRAMBLE = ['#3f6fae', '#b03a3a', '#3a9a6a', '#9a4ab0', '#e0e0e0', '#2a2a2a']

export function drawItemIcon(ctx, item, x, y) {
  ctx.lineWidth = 1
  if (item.kind === 'piece') {
    // A piece of mosaic, lifted from its bed.
    const cols = ['#3f8f9e', '#d8c8a0', '#c9a24a', '#7a8a4a']
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = cols[(i + j * 2) % 4]
        ctx.fillRect(x - 6 + i * 4, y - 6 + j * 4, 3.5, 3.5)
      }
    return
  }
  if (item.kind === 'key') {
    ctx.strokeStyle = '#e8c15a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x - 3, y, 3, 0, Math.PI * 2)
    ctx.moveTo(x, y)
    ctx.lineTo(x + 7, y)
    ctx.moveTo(x + 5, y)
    ctx.lineTo(x + 5, y + 3)
    ctx.moveTo(x + 7, y)
    ctx.lineTo(x + 7, y + 3)
    ctx.stroke()
  } else if (item.kind === 'lamp') {
    ctx.fillStyle = '#ffcf6a'
    ctx.beginPath()
    ctx.arc(x, y - 2, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#8a5f30'
    ctx.fillRect(x - 4, y + 1, 8, 3)
    ctx.strokeStyle = '#3a2a18'
    ctx.strokeRect(x - 4, y - 6, 8, 7)
  } else {
    // A sheet of paper: a rubbing (charcoal), or anything else written.
    ctx.fillStyle = '#efe6d0'
    ctx.fillRect(x - 5, y - 6, 10, 12)
    ctx.strokeStyle = '#7a6a52'
    ctx.strokeRect(x - 5, y - 6, 10, 12)
    ctx.fillStyle = item.kind === 'rubbing' ? '#2a2420' : '#6b5436'
    for (let k = 0; k < 4; k++) ctx.fillRect(x - 3, y - 4 + k * 2.6, 6, 1.2)
  }
}

function shadeColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, Math.min(255, (n >> 16) + amt))
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (n & 255) + amt))
  return `rgb(${r},${g},${b})`
}
