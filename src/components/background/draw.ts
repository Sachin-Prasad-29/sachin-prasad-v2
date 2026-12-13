import type { Env, Palette } from './types'

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const rand = (min: number, max: number) => min + Math.random() * (max - min)
export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

export function readPalette(): Palette {
  const cs = getComputedStyle(document.body)
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
  return {
    isLight: document.body.classList.contains('light-theme'),
    bg: v('--bg-dark', '#05070d'),
    ink: v('--text-primary', '#e4e8f0'),
    muted: v('--text-muted', '#8892b0'),
    mint: v('--c-mint', '#00ff9d'),
    cyan: v('--c-cyan', '#22d3ee'),
    violet: v('--c-violet', '#a78bfa'),
    amber: v('--c-amber', '#fbbf24'),
    red: v('--c-red', '#fb5a6b'),
  }
}

/** The usable drawing rectangle: right-hand side on desktop (hero text lives on the left), full width on mobile. */
export function layoutRect(env: Env) {
  if (env.compact) {
    return { x: env.w * 0.06, y: env.h * 0.2, w: env.w * 0.88, h: env.h * 0.62 }
  }
  return { x: env.w * 0.5, y: env.h * 0.17, w: env.w * 0.47, h: env.h * 0.68 }
}

/* ---------- glow sprites: pre-rendered radial gradients, so glows cost one drawImage ---------- */

const sprites = new Map<string, HTMLCanvasElement>()

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function sprite(color: string): HTMLCanvasElement {
  let s = sprites.get(color)
  if (s) return s
  s = document.createElement('canvas')
  s.width = s.height = 64
  const g = s.getContext('2d')!
  const [r, gr, b] = hexToRgb(color)
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, `rgba(${r},${gr},${b},1)`)
  grad.addColorStop(0.35, `rgba(${r},${gr},${b},0.35)`)
  grad.addColorStop(1, `rgba(${r},${gr},${b},0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  sprites.set(color, s)
  return s
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  pal: Palette,
  color: string,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  if (alpha <= 0.003) return
  const prevA = ctx.globalAlpha
  const prevOp = ctx.globalCompositeOperation
  ctx.globalCompositeOperation = pal.isLight ? 'source-over' : 'lighter'
  ctx.globalAlpha = prevA * Math.min(1, alpha) * (pal.isLight ? 0.7 : 1)
  ctx.drawImage(sprite(color), x - r, y - r, r * 2, r * 2)
  ctx.globalAlpha = prevA
  ctx.globalCompositeOperation = prevOp
}

/* ---------- curves ---------- */

/** Horizontal-handle cubic bezier between two points (the classic "subway map" S-curve). */
export function curvePoint(ax: number, ay: number, bx: number, by: number, t: number): [number, number] {
  const mx = (bx - ax) * 0.5
  const c1x = ax + mx
  const c2x = bx - mx
  const u = 1 - t
  const x = u * u * u * ax + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * bx
  const y = u * u * u * ay + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * by
  return [x, y]
}

export function strokeCurve(ctx: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number) {
  const mx = (bx - ax) * 0.5
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.bezierCurveTo(ax + mx, ay, bx - mx, by, bx, by)
  ctx.stroke()
}

export function hexagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = rot + (Math.PI / 3) * i
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  align: CanvasTextAlign = 'center',
) {
  const prev = ctx.globalAlpha
  ctx.globalAlpha = prev * alpha
  ctx.font = `600 ${size}px "Space Mono", ui-monospace, monospace`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  ctx.globalAlpha = prev
}
