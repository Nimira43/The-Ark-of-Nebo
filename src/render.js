import { VIEW_W, VIEW_H, HUD_H, ZS } from './config.js'
import { makeProjector } from './iso.js'
import { depthSort } from './sort.js'
import { isFloorLevel } from './entities.js'
import { PALETTES, MATERIALS } from './palette.js'
import { drawCharacter } from './sprites.js'
import { groundBelow } from './physics.js'
import { drawHud, drawMessage, drawTitle, drawHelp, drawNotebook } from './hud.js'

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

    if (g.mode === 'title') {
      drawTitle(ctx, g)
      return
    }

    const room = g.room(g.viewChar.room)
    this.drawWorld(room)
    drawHud(ctx, g)
    if (g.msg) drawMessage(ctx, g.msg)
    if (g.mode === 'help') drawHelp(ctx)
    if (g.mode === 'notebook') drawNotebook(ctx, g)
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

    this.drawWalls(room)
    this.drawFloor(room)

    const items = []
    for (const o of room.objects) {
      if (o.collected || o.broken) continue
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
      else if (it.type === 'evidence') this.drawEvidence(it)
      else this.drawBox(it, this.materialFor(it), it.type === 'ghost' ? Math.min(1, it.revealT / 0.8) : 1)
    }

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
      poly(ctx, arch, '#0b0705', pal.wallTop)
    }

    // Plaques carved into the walls
    for (const o of room.objects) {
      if (o.type !== 'plaque') continue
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
    const flat = room.objects.filter((o) => isFloorLevel(o) && !o.collected)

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
    if (elias.room === room.id && !elias.dead) {
      const s = p(elias.cx, elias.cy, elias.z + 1.1)
      const flicker = Math.sin(g.time * 9) * 2 + Math.sin(g.time * 23) * 1.2
      hole(s.x, s.y, 30, 105 + flicker)
    } else {
      for (const c of g.chars) {
        if (c.room !== room.id) continue
        const s = p(c.cx, c.cy, c.z + 0.9)
        hole(s.x, s.y, 4, 26)
      }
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

function shadeColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, Math.min(255, (n >> 16) + amt))
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (n & 255) + amt))
  return `rgb(${r},${g},${b})`
}
