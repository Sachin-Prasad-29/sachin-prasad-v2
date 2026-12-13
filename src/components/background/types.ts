import type { SceneId } from '../../lib/simStore'

export interface Palette {
  isLight: boolean
  bg: string
  ink: string
  muted: string
  mint: string
  cyan: string
  violet: string
  amber: string
  red: string
}

export type ColorKey = 'mint' | 'cyan' | 'violet' | 'amber' | 'red'

export interface Env {
  w: number
  h: number
  palette: Palette
  mouse: { x: number; y: number; active: boolean }
  /** narrow screens: fewer / smaller things */
  compact: boolean
}

export interface Scene {
  id: SceneId
  /** seconds to pre-simulate so the first frame is never empty */
  warm: number
  resize(env: Env): void
  update(dt: number, env: Env): void
  draw(ctx: CanvasRenderingContext2D, alpha: number, env: Env): void
}
