import { screenBounds } from './iso.js'
import { EPS } from './config.js'

// Decide which of two non-intersecting boxes must be drawn first.
// Returns 1 if a goes before b, -1 if b goes before a.
function order(a, b) {
  if (a.x + a.w <= b.x + EPS) return 1
  if (b.x + b.w <= a.x + EPS) return -1
  if (a.y + a.d <= b.y + EPS) return 1
  if (b.y + b.d <= a.y + EPS) return -1
  if (a.z + a.h <= b.z + EPS) return 1
  if (b.z + b.h <= a.z + EPS) return -1
  return a.x + a.y + a.z <= b.x + b.y + b.z ? 1 : -1
}

// Topological depth sort: only boxes whose screen rectangles overlap are compared,
// then a depth-first walk draws everything after the things behind it.
export function depthSort(items, p) {
  const n = items.length
  const rects = items.map((it) => screenBounds(p, it))
  const before = items.map(() => [])

  for (let i = 0; i < n; i++) {
    const a = rects[i]
    for (let j = i + 1; j < n; j++) {
      const b = rects[j]
      if (a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top) continue
      if (order(items[i], items[j]) === 1) before[j].push(i)
      else before[i].push(j)
    }
  }

  const keyed = items.map((it, i) => ({ i, k: it.x + it.y + it.z })).sort((a, b) => a.k - b.k)
  const state = new Uint8Array(n)
  const out = []

  const visit = (i) => {
    if (state[i]) return // done, or a cycle: leave it where it falls
    state[i] = 1
    for (const j of before[i]) visit(j)
    state[i] = 2
    out.push(items[i])
  }

  for (const { i } of keyed) visit(i)
  return out
}
