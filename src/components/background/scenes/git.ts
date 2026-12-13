import { clamp, drawGlow, label, pick, rand, strokeCurve } from '../draw'
import type { ColorKey, Env, Scene } from '../types'

/**
 * A git graph that grows at the right edge and scrolls left: feature branches fork off,
 * collect commits (with CI checks), then merge back with a pulse. Tags land on main.
 */

const BRANCH_NAMES = [
  'feat/hybrid-search', 'fix/memory-leak', 'feat/redis-cache', 'perf/es-migration',
  'chore/parallel-ci', 'feat/rag-eval', 'hotfix/prod-503', 'refactor/vue3', 'feat/sql-agent',
  'feat/reranker', 'test/deepeval-suite', 'feat/llm-router',
]
const COLORS: ColorKey[] = ['cyan', 'violet', 'amber', 'cyan', 'violet']
const SLOT_COUNT = 5
const MAIN_SLOT = 2
const FORK_LEN = 90
const SPEED = 52

interface Commit {
  x: number
  born: number
  ci: 'pass' | 'fail'
  isMerge: boolean
  msg?: string
}

interface Branch {
  slot: number
  name: string
  color: ColorKey
  parent: Branch | null
  startX: number
  mergeX: number | null
  commits: Commit[]
  bornAt: number
  children: number
  mergedFlash: number
}

interface Tag {
  x: number
  name: string
}

export function createGitScene(): Scene {
  let t = 0
  let head = 0
  let h = 600
  let w = 1000
  let anchor = 900
  let unitX = 1
  const main: Branch = {
    slot: MAIN_SLOT, name: 'main', color: 'mint', parent: null, startX: -1e6, mergeX: null,
    commits: [], bornAt: 0, children: 0, mergedFlash: 0,
  }
  let branches: Branch[] = [main]
  let tags: Tag[] = []
  let commitIn = 0.5
  let branchIn = 1.5
  let tagIn = 9
  let nameSeq = Math.floor(Math.random() * BRANCH_NAMES.length)
  let pr = 100 + Math.floor(Math.random() * 40)
  let ver = 3
  let top = 0
  let laneGap = 60

  const slotY = (slot: number) => top + slot * laneGap
  const sx = (wx: number) => anchor - (head - wx)

  const active = () => branches.filter((b) => b.mergeX === null)
  const usedSlots = () => new Set(active().map((b) => b.slot))

  const addCommit = (b: Branch, isMerge = false, x = head, msg?: string) => {
    b.commits.push({ x, born: t, ci: Math.random() < 0.09 ? 'fail' : 'pass', isMerge, msg })
  }

  const tryBranch = () => {
    const feats = active().filter((b) => b !== main)
    if (feats.length >= 3) return
    const free = [1, 3, 0, 4].filter((s) => !usedSlots().has(s))
    if (!free.length) return
    const nestedParent = feats.filter((b) => t - b.bornAt > 2).length && Math.random() < 0.25 ? pick(feats) : main
    const slot = free[0]
    const name = BRANCH_NAMES[nameSeq++ % BRANCH_NAMES.length]
    const b: Branch = {
      slot, name, color: COLORS[slot], parent: nestedParent, startX: head, mergeX: null,
      commits: [], bornAt: t, children: 0, mergedFlash: 0,
    }
    nestedParent.children++
    branches.push(b)
    addCommit(b, false, head + FORK_LEN)
  }

  const tryMerge = () => {
    const ready = active().filter(
      (b) => b !== main && b.children === 0 && b.commits.length >= 3 && t - b.bornAt > 3.5 && b.commits.at(-1)?.ci === 'pass',
    )
    if (!ready.length) return
    const b = pick(ready)
    b.mergeX = head + FORK_LEN
    b.parent!.children--
    addCommit(b.parent!, true, b.mergeX, `Merge PR #${++pr}`)
    b.mergedFlash = -1 // armed: flashes when the head reaches it
  }

  const layout = (env: Env) => {
    w = env.w
    h = env.h
    anchor = env.compact ? w * 0.9 : w * 0.9
    top = h * 0.2
    laneGap = (h * 0.6) / (SLOT_COUNT - 1)
    unitX = clamp(w / 1200, 0.7, 1.2)
  }

  const step = (dt: number) => {
    t += dt
    head += dt * SPEED
    commitIn -= dt
    branchIn -= dt
    tagIn -= dt
    if (commitIn <= 0) {
      commitIn = rand(0.55, 1.15)
      const pool = active().filter((b) => b.mergeX === null && (b === main ? Math.random() < 0.45 : t - b.bornAt > 1.9))
      if (pool.length) addCommit(pick(pool))
    }
    if (branchIn <= 0) {
      branchIn = rand(2.2, 4.2)
      tryBranch()
    }
    if (tagIn <= 0) {
      tagIn = rand(11, 16)
      tags.push({ x: head, name: `v1.${ver++}.0` })
    }
    // merges
    if (Math.random() < dt * 0.55) tryMerge()
    // arm merge flash when head passes it
    for (const b of branches) {
      if (b.mergeX !== null && b.mergedFlash === -1 && head >= b.mergeX) b.mergedFlash = 1
      if (b.mergedFlash > 0) b.mergedFlash = Math.max(0, b.mergedFlash - dt * 0.35)
    }
    // cull things that scrolled off the left
    const limit = head - anchor - 200
    branches = branches.filter((b) => b === main || (b.mergeX ?? Infinity) > limit)
    main.commits = main.commits.filter((c) => c.x > limit)
    tags = tags.filter((tg) => tg.x > limit)
  }

  return {
    id: 'git',
    warm: 34,

    resize(env) {
      layout(env)
    },

    update(dt, env) {
      layout(env)
      step(dt)
    },

    draw(ctx, alpha, env) {
      const pal = env.palette
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // everything is clipped to the growing head, so branches visibly "draw" themselves
      ctx.beginPath()
      ctx.rect(0, 0, anchor + 1, h)
      ctx.clip()

      const u = Math.max(unitX, 0.8)
      const fadeLeft = (x: number) => clamp(x / (w * 0.22), 0, 1)

      // lane guides
      for (let s = 0; s < SLOT_COUNT; s++) {
        ctx.globalAlpha = alpha * 0.05
        ctx.strokeStyle = pal.muted
        ctx.setLineDash([2, 8])
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, slotY(s))
        ctx.lineTo(anchor, slotY(s))
        ctx.stroke()
      }
      ctx.setLineDash([])

      // fade the left edge using a gradient mask afterwards; draw with per-element alpha here
      const drawBranch = (b: Branch) => {
        const col = pal[b.color]
        const y = slotY(b.slot)
        const py = b.parent ? slotY(b.parent.slot) : y
        const x0 = b === main ? -50 : sx(b.startX)
        const forkEnd = b === main ? x0 : sx(b.startX + FORK_LEN)
        const endX = b.mergeX === null ? anchor : sx(b.mergeX - FORK_LEN)
        const mergeEnd = b.mergeX === null ? null : sx(b.mergeX)
        const mid = clamp((x0 + endX) / 2, 0, w)
        const a = alpha * (b === main ? 1 : Math.max(0.35, fadeLeft(mid)))

        ctx.strokeStyle = col
        ctx.lineWidth = (b === main ? 2.4 : 2) * u
        ctx.globalAlpha = a * (b === main ? 0.75 : 0.7)
        if (b !== main) {
          strokeCurve(ctx, x0, py, forkEnd, y) // fork
          ctx.beginPath()
          ctx.moveTo(forkEnd, y)
          ctx.lineTo(Math.max(forkEnd, endX), y)
          ctx.stroke()
          if (mergeEnd !== null) strokeCurve(ctx, endX, y, mergeEnd, py) // merge-back
        } else {
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(anchor, y)
          ctx.stroke()
        }

        // branch name at the fork
        if (b !== main) {
          label(ctx, b.name, forkEnd + 8, y - 13 * u, 9.5 * u, col, 0.75 * fadeLeft(forkEnd), 'left')
        }

        // commits
        for (const c of b.commits) {
          const x = sx(c.x)
          if (x < -20 || x > anchor + 1) continue
          const age = t - c.born
          const ca = a * clamp(fadeLeft(x) + 0.1, 0, 1)
          const r = (c.isMerge ? 6.5 : 4.2) * u
          ctx.globalAlpha = ca
          drawGlow(ctx, pal, col, x, y, r * 4, c.isMerge ? 0.5 : 0.28)
          ctx.fillStyle = pal.bg
          ctx.strokeStyle = col
          ctx.lineWidth = 2 * u
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          if (c.isMerge) {
            ctx.fillStyle = col
            ctx.beginPath()
            ctx.arc(x, y, r * 0.45, 0, Math.PI * 2)
            ctx.fill()
          }
          // CI status ring: pending → pass/fail
          if (age < 1.3) {
            ctx.strokeStyle = pal.amber
            ctx.globalAlpha = ca * 0.9
            ctx.setLineDash([2, 3])
            ctx.lineDashOffset = -t * 18
            ctx.beginPath()
            ctx.arc(x, y, r + 5 * u, 0, Math.PI * 2)
            ctx.stroke()
            ctx.setLineDash([])
          } else if (age < 3.2) {
            const k = (age - 1.3) / 1.9
            ctx.strokeStyle = c.ci === 'pass' ? pal.mint : pal.red
            ctx.globalAlpha = ca * (1 - k)
            ctx.lineWidth = 1.4
            ctx.beginPath()
            ctx.arc(x, y, r + 5 * u + k * 9, 0, Math.PI * 2)
            ctx.stroke()
            if (c.ci === 'fail') {
              ctx.beginPath()
              ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3)
              ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3)
              ctx.stroke()
            }
          }
          if (c.isMerge && c.msg) {
            label(ctx, c.msg, x, y + 17 * u, 9 * u, pal.ink, 0.55 * fadeLeft(x))
          }
        }

        // merge celebration
        if (b.mergeX !== null && b.mergedFlash > 0) {
          const k = 1 - b.mergedFlash
          const x = sx(b.mergeX)
          ctx.globalAlpha = alpha * (1 - k)
          ctx.strokeStyle = pal.mint
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(x, py, (8 + k * 38) * u, 0, Math.PI * 2)
          ctx.stroke()
          label(ctx, '✓ merged', x, py - 22 * u - k * 10, 10 * u, pal.mint, 1)
        }
      }
      for (const b of branches) if (b !== main) drawBranch(b)
      drawBranch(main)

      // tags
      for (const tg of tags) {
        const x = sx(tg.x)
        if (x < 0 || x > anchor) continue
        const y = slotY(MAIN_SLOT)
        const a = alpha * fadeLeft(x)
        ctx.globalAlpha = a * 0.8
        ctx.strokeStyle = pal.amber
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x, y - 30 * u)
        ctx.stroke()
        ctx.fillStyle = pal.amber
        ctx.beginPath()
        ctx.moveTo(x, y - 30 * u)
        ctx.lineTo(x + 40 * u, y - 25 * u)
        ctx.lineTo(x, y - 20 * u)
        ctx.closePath()
        ctx.fill()
        label(ctx, tg.name, x + 5 * u, y - 25 * u, 8 * u, pal.bg, 0.95, 'left')
      }

      // HEAD marker
      const hy = slotY(MAIN_SLOT)
      const pulse = 0.5 + 0.5 * Math.sin(t * 3)
      drawGlow(ctx, pal, pal.mint, anchor, hy, 34 * u, 0.55 + pulse * 0.3)
      ctx.globalAlpha = alpha
      ctx.fillStyle = pal.mint
      ctx.beginPath()
      ctx.arc(anchor, hy, 4.5 * u, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha * 0.18
      ctx.strokeStyle = pal.mint
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(anchor, top - 35)
      ctx.lineTo(anchor, top + laneGap * (SLOT_COUNT - 1) + 35)
      ctx.stroke()
      ctx.restore()

      ctx.save()
      ctx.globalAlpha = alpha
      label(ctx, 'HEAD → main', Math.min(anchor, w - 70), hy + 22 * u, 9.5 * u, pal.mint, 0.85, 'center')
      ctx.restore()
    },
  }
}
