import { VIEW_W, VIEW_H, HUD_H, HW, HH, ZS } from './config.js'

// World axes: x runs down-right on screen, y runs down-left, z is up.
// The two back walls sit on the x = 0 and y = 0 planes.
export function makeProjector(room) {
  const ox = VIEW_W / 2 - ((room.w - room.d) / 2) * HW
  const oy = (VIEW_H - HUD_H) / 2 + 22 - ((room.w + room.d) / 2) * HH
  return (x, y, z) => ({ x: ox + (x - y) * HW, y: oy + (x + y) * HH - z * ZS })
}

export function screenBounds(p, b) {
  // The extreme screen points of an iso box come from four of its corners.
  const left = p(b.x, b.y + b.d, b.z).x
  const right = p(b.x + b.w, b.y, b.z).x
  const top = p(b.x, b.y, b.z + b.h).y
  const bottom = p(b.x + b.w, b.y + b.d, b.z).y
  return { left, right, top, bottom }
}
