import { clamp, drawGlow, hexagon, label, layoutRect, rand } from '../draw'
import type { ColorKey, Env, Palette, Scene } from '../types'

/**
 * Multi-agent system: an orchestrator plans, fans work out to specialist agents (RAG, SQL, web),
 * agents call their tools, a critic reviews the draft (sometimes asks for a revision), then the answer streams back.
 */

type Kind = 'user' | 'orch' | 'agent' | 'tool' | 'memory' | 'critic' | 'planner'

interface Node {
  id: string
  kind: Kind
  label: string
  glyph: 'user' | 'orch' | 'plan' | 'search' | 'sql' | 'web' | 'critic' | 'memory' | 'tool'
  fx: number
  fy: number
  x: number
  y: number
  busyUntil: number
  pulse: number
  seed: number
}

interface Step {
  at: number
  from: string
  to: string
  label: string
  color: ColorKey
}

interface Msg {
  from: Node
  to: Node
  age: number
  dur: number
  color: ColorKey
  label: string
  step: Step
}

const EDGES: [string, string][] = [
  ['user', 'orch'], ['orch', 'memory'], ['orch', 'planner'], ['orch', 'retriever'], ['orch', 'sql'],
  ['orch', 'web'], ['orch', 'critic'], ['retriever', 'qdrant'], ['sql', 'postgres'], ['web', 'search'],
  ['memory', 'planner'],
]

const TOOL_OF: Record<string, string> = { retriever: 'qdrant', sql: 'postgres', web: 'search' }
const CALL: Record<string, string> = { retriever: 'embed(q)', sql: 'SELECT …', web: 'search(q)' }
const RESULT: Record<string, string> = { retriever: 'top-k docs', sql: 'rows[12]', web: 'snippets' }

function buildRun(): { steps: Step[]; total: number } {
  const steps: Step[] = []
  const add = (at: number, from: string, to: string, lbl: string, color: ColorKey = 'cyan') =>
    steps.push({ at, from, to, label: lbl, color })

  add(0, 'user', 'orch', 'query', 'mint')
  add(0.9, 'orch', 'memory', 'recall()', 'violet')
  add(1.7, 'memory', 'orch', 'context', 'violet')
  add(1.0, 'orch', 'planner', 'plan')
  add(2.0, 'planner', 'orch', 'steps[3]')

  const pool = ['retriever', 'sql', 'web'].sort(() => Math.random() - 0.5)
  const workers = pool.slice(0, Math.random() < 0.5 ? 2 : 3)
  let end = 0
  workers.forEach((w, i) => {
    const s = 2.9 + i * 0.2
    add(s, 'orch', w, 'task')
    const toolAt = s + 1.1
    add(toolAt, w, TOOL_OF[w], CALL[w], 'amber')
    add(toolAt + 1.1, TOOL_OF[w], w, RESULT[w], 'amber')
    const r = toolAt + 2.1 + rand(0, 0.6)
    add(r, w, 'orch', 'result')
    end = Math.max(end, r + 0.9)
  })

  add(end + 0.2, 'orch', 'critic', 'draft')
  if (Math.random() < 0.3) {
    add(end + 1.2, 'critic', 'orch', 'revise ✗', 'red')
    add(end + 2.1, 'orch', 'critic', 'draft v2')
    add(end + 3.0, 'critic', 'orch', 'approved ✓', 'mint')
    end += 1.8
  } else {
    add(end + 1.2, 'critic', 'orch', 'approved ✓', 'mint')
  }
  for (let k = 0; k < 4; k++) add(end + 2.2 + k * 0.14, 'orch', 'user', k === 0 ? 'answer' : '', 'mint')
  steps.sort((a, b) => a.at - b.at)
  return { steps, total: end + 4.2 }
}

export function createAgentsScene(): Scene {
  let t = 0
  let unit = 1
  const nodes = new Map<string, Node>()
  const mk = (id: string, kind: Kind, lbl: string, glyph: Node['glyph'], fx: number, fy: number) =>
    nodes.set(id, { id, kind, label: lbl, glyph, fx, fy, x: 0, y: 0, busyUntil: 0, pulse: 0, seed: Math.random() * 10 })

  mk('user', 'user', 'user', 'user', 0, 0.5)
  mk('orch', 'orch', 'orchestrator', 'orch', 0.36, 0.5)
  mk('planner', 'planner', 'planner', 'plan', 0.36, 0.08)
  mk('memory', 'memory', 'memory', 'memory', 0.1, 0.14)
  mk('critic', 'critic', 'critic · guardrails', 'critic', 0.36, 0.92)
  mk('retriever', 'agent', 'rag agent', 'search', 0.7, 0.2)
  mk('sql', 'agent', 'sql agent', 'sql', 0.74, 0.5)
  mk('web', 'agent', 'web agent', 'web', 0.7, 0.8)
  mk('qdrant', 'tool', 'vector db', 'tool', 1, 0.1)
  mk('postgres', 'tool', 'postgres', 'tool', 1, 0.5)
  mk('search', 'tool', 'search api', 'tool', 1, 0.9)

  let run = buildRun()
  let clock = -1.2
  let fired = 0
  let msgs: Msg[] = []
  const edgeHeat = new Map<string, number>()
  const ekey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)

  const place = (env: Env) => {
    const R = layoutRect(env)
    unit = clamp(R.w / 640, 0.62, 1.2)
    for (const n of nodes.values()) {
      n.x = R.x + n.fx * R.w
      n.y = R.y + n.fy * R.h
    }
  }

  /** Slightly bent path so edges feel organic; same control point for both directions. */
  const control = (a: Node, b: Node): [number, number] => {
    const [p, q] = a.id < b.id ? [a, b] : [b, a]
    const dx = q.x - p.x
    const dy = q.y - p.y
    const len = Math.hypot(dx, dy) || 1
    const bend = len * 0.12
    return [(p.x + q.x) / 2 - (dy / len) * bend, (p.y + q.y) / 2 + (dx / len) * bend]
  }
  const along = (a: Node, b: Node, s: number): [number, number] => {
    const [cx, cy] = control(a, b)
    const u = 1 - s
    return [u * u * a.x + 2 * u * s * cx + s * s * b.x, u * u * a.y + 2 * u * s * cy + s * s * b.y]
  }

  const fire = (st: Step) => {
    const from = nodes.get(st.from)!
    const to = nodes.get(st.to)!
    if (from.kind === 'agent' && st.label === 'result') from.busyUntil = 0
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    msgs.push({ from, to, age: 0, dur: clamp(dist / (330 * unit), 0.45, 1.1), color: st.color, label: st.label, step: st })
    from.pulse = Math.max(from.pulse, 0.6)
  }

  const arrive = (m: Msg) => {
    const n = m.to
    n.pulse = 1
    const isTask = m.label === 'task'
    if (n.kind === 'agent' && isTask) n.busyUntil = t + 99
    else if (n.kind === 'planner' || n.kind === 'critic') n.busyUntil = t + 0.95
    else if (n.kind === 'orch') n.busyUntil = Math.max(n.busyUntil, t + 0.5)
    else if (n.kind === 'tool') n.busyUntil = t + 1.0
  }

  return {
    id: 'agents',
    warm: 7,

    resize(env) {
      place(env)
    },

    update(dt, env) {
      place(env)
      t += dt
      clock += dt
      while (fired < run.steps.length && clock >= run.steps[fired].at) fire(run.steps[fired++])
      if (clock > run.total) {
        run = buildRun()
        clock = -rand(0.6, 1.4)
        fired = 0
      }
      for (const m of msgs) {
        m.age += dt
        edgeHeat.set(ekey(m.from.id, m.to.id), 1)
        if (m.age >= m.dur && m.age - dt < m.dur) arrive(m)
      }
      msgs = msgs.filter((m) => m.age < m.dur + 0.35)
      for (const n of nodes.values()) {
        n.pulse = Math.max(0, n.pulse - dt * 2.4)
        if (env.mouse.active && Math.hypot(env.mouse.x - n.x, env.mouse.y - n.y) < 46 * unit) n.pulse = Math.max(n.pulse, 0.65)
      }
      for (const [k, v] of edgeHeat) {
        const nv = v - dt * 1.8
        if (nv <= 0) edgeHeat.delete(k)
        else edgeHeat.set(k, nv)
      }
    },

    draw(ctx, alpha, env) {
      const pal = env.palette
      const R = layoutRect(env)
      const u = unit
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.lineCap = 'round'

      label(ctx, 'ORCHESTRATED · MULTI-AGENT', R.x + R.w * 0.5, R.y - 28 * u, 9 * Math.max(u, 0.9), pal.muted, 0.7)

      // edges
      for (const [a, b] of EDGES) {
        const na = nodes.get(a)!
        const nb = nodes.get(b)!
        const heat = edgeHeat.get(ekey(a, b)) ?? 0
        const [cx, cy] = control(na, nb)
        ctx.strokeStyle = heat > 0 ? pal.cyan : pal.muted
        ctx.globalAlpha = alpha * (0.15 + heat * 0.45)
        ctx.lineWidth = (1 + heat) * Math.max(u, 0.8)
        const toolEdge = nb.kind === 'tool'
        if (toolEdge) ctx.setLineDash([3, 5])
        ctx.beginPath()
        ctx.moveTo(na.x, na.y)
        ctx.quadraticCurveTo(cx, cy, nb.x, nb.y)
        ctx.stroke()
        ctx.setLineDash([])
      }

      // context-window ring around the orchestrator
      const orch = nodes.get('orch')!
      const prog = clamp(clock / run.total, 0, 1)
      ctx.lineWidth = 3 * u
      ctx.globalAlpha = alpha * 0.12
      ctx.strokeStyle = pal.violet
      ctx.beginPath()
      ctx.arc(orch.x, orch.y, 36 * u, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = alpha * 0.8
      ctx.beginPath()
      ctx.arc(orch.x, orch.y, 36 * u, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2)
      ctx.stroke()

      for (const n of nodes.values()) drawNode(ctx, n, pal, alpha, u, t)

      // messages
      for (const m of msgs) {
        const s = clamp(m.age / m.dur, 0, 1)
        const fade = m.age > m.dur ? 1 - (m.age - m.dur) / 0.35 : 1
        const col = pal[m.color]
        const [x, y] = along(m.from, m.to, s)
        ctx.strokeStyle = col
        ctx.lineWidth = 2 * Math.max(u, 0.8)
        for (let k = 1; k <= 4; k++) {
          const [x0, y0] = along(m.from, m.to, Math.max(0, s - k * 0.04))
          const [x1, y1] = along(m.from, m.to, Math.max(0, s - (k - 1) * 0.04))
          ctx.globalAlpha = alpha * fade * (0.55 - k * 0.11)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
        ctx.globalAlpha = alpha * fade
        drawGlow(ctx, pal, col, x, y, 14 * u, 0.9 * fade)
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.arc(x, y, 2.8 * Math.max(u, 0.85), 0, Math.PI * 2)
        ctx.fill()
        if (m.label && s > 0.08 && s < 0.95) {
          label(ctx, m.label, x, y - 13 * u, 9 * Math.max(u, 0.92), col, 0.95 * fade)
        }
      }
      ctx.restore()
    },
  }
}

function drawNode(ctx: CanvasRenderingContext2D, n: Node, pal: Palette, alpha: number, u: number, t: number) {
  const busy = n.busyUntil > t
  const float = Math.sin(t * 0.9 + n.seed) * 2.2 * u
  const x = n.x
  const y = n.y + float
  const col = n.kind === 'tool' ? pal.amber : n.kind === 'critic' ? pal.mint : n.kind === 'memory' ? pal.violet : n.kind === 'user' ? pal.mint : pal.cyan
  const r = (n.kind === 'orch' ? 22 : n.kind === 'tool' ? 12 : 16) * u

  ctx.save()
  ctx.globalAlpha = alpha
  drawGlow(ctx, pal, col, x, y, r * (2.4 + n.pulse * 0.9), 0.2 + n.pulse * 0.5 + (busy ? 0.25 : 0))
  ctx.lineWidth = 1.6 * Math.max(u, 0.85)
  ctx.strokeStyle = col
  ctx.fillStyle = pal.bg

  if (n.kind === 'orch') hexagon(ctx, x, y, r, Math.PI / 6)
  else if (n.kind === 'tool') {
    ctx.beginPath()
    ctx.roundRect(x - r, y - r * 0.8, r * 2, r * 1.6, 4 * u)
    ctx.setLineDash([3, 3])
  } else if (n.kind === 'memory') {
    ctx.beginPath()
    ctx.roundRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, 5 * u)
  } else {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.stroke()
  ctx.setLineDash([])

  // glyphs
  ctx.lineWidth = 1.4 * Math.max(u, 0.85)
  const g = r * 0.5
  switch (n.glyph) {
    case 'user':
      ctx.beginPath(); ctx.arc(x, y - g * 0.45, g * 0.42, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.arc(x, y + g * 1.1, g * 0.85, Math.PI, 0); ctx.stroke()
      break
    case 'orch':
      ctx.beginPath()
      for (let i = 0; i < 3; i++) {
        const a = t * 0.6 + (i * Math.PI * 2) / 3
        const px = x + Math.cos(a) * g * 1.1
        const py = y + Math.sin(a) * g * 1.1
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.stroke()
      break
    case 'plan':
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x - g * 0.4, y + i * g * 0.7); ctx.lineTo(x + g * 1.1, y + i * g * 0.7); ctx.stroke()
        ctx.beginPath(); ctx.arc(x - g * 0.95, y + i * g * 0.7, 0.9 * u, 0, Math.PI * 2); ctx.stroke()
      }
      break
    case 'search':
      ctx.beginPath(); ctx.arc(x - g * 0.15, y - g * 0.15, g * 0.75, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x + g * 0.4, y + g * 0.4); ctx.lineTo(x + g * 1, y + g * 1); ctx.stroke()
      break
    case 'sql':
      ctx.beginPath(); ctx.rect(x - g, y - g * 0.8, g * 2, g * 1.6); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x - g, y); ctx.lineTo(x + g, y); ctx.moveTo(x, y - g * 0.8); ctx.lineTo(x, y + g * 0.8); ctx.stroke()
      break
    case 'web':
      ctx.beginPath(); ctx.arc(x, y, g, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.ellipse(x, y, g * 0.45, g, 0, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x - g, y); ctx.lineTo(x + g, y); ctx.stroke()
      break
    case 'critic':
      ctx.beginPath(); ctx.moveTo(x - g * 0.8, y + g * 0.05); ctx.lineTo(x - g * 0.15, y + g * 0.7); ctx.lineTo(x + g * 0.9, y - g * 0.65); ctx.stroke()
      break
    case 'memory':
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - g, y + i * g * 0.6); ctx.lineTo(x + g, y + i * g * 0.6); ctx.stroke() }
      break
    case 'tool':
      break
  }

  // busy spinner
  if (busy) {
    ctx.strokeStyle = pal.cyan
    ctx.lineWidth = 2 * Math.max(u, 0.85)
    ctx.globalAlpha = alpha * 0.9
    ctx.beginPath()
    const a0 = t * 4 + n.seed
    ctx.arc(x, y, r + 6 * u, a0, a0 + 1.7)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, r + 6 * u, a0 + Math.PI, a0 + Math.PI + 0.8)
    ctx.stroke()
  }
  ctx.restore()

  ctx.save()
  ctx.globalAlpha = alpha
  label(ctx, n.label, x, y + r + 13 * u, 9.5 * Math.max(u, 0.92), pal.ink, busy ? 0.95 : 0.62)
  ctx.restore()
}
