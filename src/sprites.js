// Characters are drawn from simple shapes, facing right, feet at (0, 0).
// The caller mirrors the canvas for left-facing poses.

function rect(ctx, x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(x, y, w, h)
}

function circle(ctx, x, y, r, c) {
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function ellipse(ctx, x, y, rx, ry, c) {
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function legs(o) {
  if (o.air) return [3, 1]
  if (!o.moving) return [0, 0]
  const s = Math.sin(o.walkT * 13)
  return [Math.max(0, s) * 2.5, Math.max(0, -s) * 2.5]
}

function drawElias(ctx, o) {
  const [l1, l2] = legs(o)
  const arm = o.moving ? Math.sin(o.walkT * 13) * 2 : 0
  const back = o.back

  // Legs and shoes
  rect(ctx, -4, -12 - l1, 3, 11, '#c2b18c')
  rect(ctx, 1, -12 - l2, 3, 11, '#b5a582')
  rect(ctx, -5, -2 - l1, 4, 2, '#3b2a1c')
  rect(ctx, 1, -2 - l2, 5, 2, '#3b2a1c')

  // Far arm, linen jacket, waistcoat
  rect(ctx, -8, -25 - arm, 3, 11, '#d2c4a4')
  rect(ctx, -6, -26, 12, 15, '#ebe1c8')
  if (!back) {
    rect(ctx, 0, -25, 4, 11, '#8a6a3a')
    rect(ctx, 0, -21, 4, 1, '#d8b64e')
  }
  rect(ctx, 5, -25 + arm, 3, 11, '#dfd2b3')
  rect(ctx, 5, -14 + arm, 3, 2, '#d9a77c')

  // Head
  circle(ctx, 0, -30, 4.6, '#d9a77c')
  if (back) {
    rect(ctx, -4.5, -31, 9, 4, '#a4a09a')
  } else {
    rect(ctx, -4.5, -31, 3, 4, '#a4a09a')
    ctx.strokeStyle = '#2d2d2d'
    ctx.lineWidth = 0.8
    ctx.beginPath()
    ctx.arc(2.6, -30.6, 1.4, 0, Math.PI * 2)
    ctx.stroke()
    rect(ctx, 1, -27.6, 4, 1.1, '#c9c5bd')
  }

  // Wide-brimmed hat, which pops up when he jumps
  const hp = o.hatPop || 0
  ellipse(ctx, 0, -33.5 - hp, 9, 2.3, '#5a4630')
  rect(ctx, -5, -40 - hp, 10, 6.5, '#6b5538')
  rect(ctx, -5, -35.5 - hp, 10, 1.6, '#2e2218')
}

function drawSamir(ctx, o) {
  const [l1, l2] = legs(o)
  const arm = o.moving ? Math.sin(o.walkT * 13) * 2.4 : 0
  const back = o.back

  // Legs and boots
  rect(ctx, -4.5, -14 - l1, 3.5, 13, '#4f4234')
  rect(ctx, 1, -14 - l2, 3.5, 13, '#463a2e')
  rect(ctx, -5, -5 - l1, 4.5, 5, '#2a1f16')
  rect(ctx, 0.5, -5 - l2, 5, 5, '#2a1f16')

  // Rope coil on the back shoulder, far arm, coat, belt
  ctx.strokeStyle = '#c8a46a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(-5.5, -24, 4, 0, Math.PI * 2)
  ctx.stroke()
  rect(ctx, -9, -29 - arm, 3.5, 12, '#694d32')
  rect(ctx, -7, -30, 14, 17, '#7d5d3c')
  rect(ctx, -7, -17, 14, 2, '#3a2a1a')
  if (!back) {
    ctx.strokeStyle = '#4e351e'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(-6, -29)
    ctx.lineTo(6, -17)
    ctx.stroke()
  }
  rect(ctx, 5.5, -29 + arm, 3.5, 12, '#735538')
  rect(ctx, 5.5, -17 + arm, 3.5, 2.5, '#a8744f')

  // Head and headscarf
  circle(ctx, 0, -35, 5, '#a8744f')
  rect(ctx, -5.5, -41, 10.5, 5, '#ece4d2')
  rect(ctx, -6, -38, back ? 11 : 4.5, back ? 8 : 9, '#e2d9c4')
  rect(ctx, -5.6, -40, 10.8, 1.7, '#3d3d3d')
  if (!back) {
    rect(ctx, 2.2, -36.2, 1.2, 1.2, '#24160c')
    rect(ctx, 1, -32.8, 4, 1.3, '#24160c')
  }
}

export function drawCharacter(ctx, c, sx, sy, o = {}) {
  const s = o.scale ?? 1
  ctx.save()
  ctx.translate(Math.round(sx), Math.round(sy))
  ctx.scale(o.left ? -s : s, s)
  if (c.kind === 'elias') drawElias(ctx, o)
  else drawSamir(ctx, o)
  ctx.restore()
}

// One of Rook's hired workmen: flat cap, waistcoat, shirtsleeves, a pick over the shoulder.
function drawWorkman(ctx, o) {
  const [l1, l2] = legs(o)
  const arm = o.moving ? Math.sin(o.walkT * 13) * 2.2 : 0
  rect(ctx, -4.5, -14 - l1, 3.5, 13, '#3c3a44')
  rect(ctx, 1, -14 - l2, 3.5, 13, '#35333c')
  rect(ctx, -5, -3 - l1, 4.5, 3, '#1e1a16')
  rect(ctx, 0.5, -3 - l2, 5, 3, '#1e1a16')
  // Pick handle and head, behind the body
  ctx.strokeStyle = '#7a5a36'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(-8, -18)
  ctx.lineTo(4, -40)
  ctx.stroke()
  ctx.strokeStyle = '#8a8f96'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-1, -42)
  ctx.lineTo(9, -37)
  ctx.stroke()
  rect(ctx, -9, -29 - arm, 3.5, 12, '#d8d0c0')
  rect(ctx, -7, -30, 14, 17, '#d8d0c0')
  rect(ctx, -7, -30, 14, 12, '#4a3b33')
  if (!o.back) rect(ctx, -1, -29, 2, 10, '#d8d0c0')
  rect(ctx, 5.5, -29 + arm, 3.5, 12, '#cfc6b4')
  rect(ctx, 5.5, -17 + arm, 3.5, 2.5, '#c9946a')
  circle(ctx, 0, -35, 5, '#c9946a')
  if (!o.back) {
    rect(ctx, 2.2, -36.2, 1.2, 1.2, '#24160c')
    rect(ctx, 0.5, -32.6, 4.5, 1.4, '#6a4a2a')
  }
  // Flat cap
  rect(ctx, -5.5, -41, 11, 4, '#55504a')
  rect(ctx, o.back ? -7.5 : 1, -38, 6.5, 1.6, '#45403a')
}

export function drawPatrol(ctx, o, sx, sy) {
  ctx.save()
  ctx.translate(Math.round(sx), Math.round(sy))
  ctx.scale(o.faceLeft ? -1 : 1, 1)
  drawWorkman(ctx, { moving: o.wait <= 0, walkT: o.walkT, back: o.faceBack })
  ctx.restore()
}
