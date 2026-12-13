import { TRAFFIC_RATE, TRAFFIC_SCALE, simStore } from '../../../lib/simStore'
import { clamp, curvePoint, drawGlow, hexagon, label, layoutRect, lerp, pick, rand, strokeCurve } from '../draw'
import type { ColorKey, Env, Palette, Scene } from '../types'

/**
 * Request path simulation:
 *   clients → load balancer → stateless services (autoscaled) → cache / replicated DB / queue → worker
 * Requests are retried when a node dies, the autoscaler adds and removes pods, and the DB fails over.
 */

type Kind = 'client' | 'lb' | 'pod' | 'cache' | 'db' | 'queue' | 'worker'
type NodeState = 'up' | 'down' | 'starting'
type Route = 'cache' | 'read' | 'write' | 'event'

interface N {
  id: string
  kind: Kind
  label: string
  fx: number
  fy: number
  x: number
  y: number
  state: NodeState
  until: number
  inflight: number
  cap: number
  heat: number
  pulse: number
  grow: number
  draining: boolean
  primary: boolean
  seed: number
}

interface P {
  path: N[]
  i: number
  s: number
  back: boolean
  wait: number
  route: Route
  pod: N | null
  podDone: boolean
  born: number
  color: ColorKey
  retries: number
  lbWaits: number
  ox: number
  oy: number
  dead: boolean
  failed: boolean
  fade: number
  kind: 'req' | 'repl' | 'async'
}

interface Fx {
  x: number
  y: number
  age: number
  life: number
  color: ColorKey
  kind: 'ring' | 'cross' | 'text'
  text?: string
}

const MAX_PODS = 6
const MIN_PODS = 2
const POD_CAP = 8

export function createArchitectureScene(): Scene {
  let unit = 1
  let t = 0
  let silent = false
  const nodes = new Map<string, N>()
  let pods: N[] = []
  let podSeq = 0
  let packets: P[] = []
  let fx: Fx[] = []
  const edgeHeat = new Map<string, number>()

  let spawnAcc = 0
  let lastScale = 0
  let scaleTick = 0
  let metricsTick = 0
  let nextAutoChaos = 14
  let chaosSeen = simStore.getChaosNonce()
  let failoverAt = -1
  const done: { t: number; lat: number }[] = []
  const errs: number[] = []
  let cacheHits = 0
  let cacheTotal = 0

  const log = (text: string, tone: 'info' | 'warn' | 'ok' | 'err' = 'info') => {
    if (!silent) simStore.log(text, tone)
  }

  const mk = (id: string, kind: Kind, lbl: string, fx_: number, fy: number, cap = 99): N => ({
    id, kind, label: lbl, fx: fx_, fy, x: 0, y: 0, state: 'up', until: 0, inflight: 0, cap,
    heat: 0, pulse: 0, grow: 1, draining: false, primary: false, seed: Math.random() * 10,
  })

  const addPod = (instant = false) => {
    const n = mk(`svc-${++podSeq}`, 'pod', `svc-${podSeq}`, 0.5, 0.5, POD_CAP)
    n.grow = instant ? 1 : 0
    n.state = instant ? 'up' : 'starting'
    n.until = t + 1.3
    // new pods appear in the middle of the column, then slide into place
    n.x = nodes.get('lb')?.x ?? 0
    n.y = nodes.get('lb')?.y ?? 0
    pods.push(n)
    return n
  }

  const reset = () => {
    nodes.clear()
    pods = []
    packets = []
    fx = []
    podSeq = 0
    for (const n of [
      mk('client', 'client', 'clients', 0, 0.5),
      mk('lb', 'lb', 'load balancer', 0.235, 0.5),
      mk('cache', 'cache', 'redis', 0.8, 0.1),
      mk('queue', 'queue', 'queue', 0.8, 0.355),
      mk('worker', 'worker', 'worker', 1, 0.355),
      mk('db1', 'db', 'pg-primary', 0.8, 0.64),
      mk('db2', 'db', 'pg-replica', 0.8, 0.9),
    ]) nodes.set(n.id, n)
    nodes.get('db1')!.primary = true
    for (let i = 0; i < 3; i++) addPod(true)
  }

  const N_ = (id: string) => nodes.get(id)!
  const primary = () => (N_('db1').primary ? N_('db1') : N_('db2'))
  const replica = () => (N_('db1').primary ? N_('db2') : N_('db1'))
  const isUp = (n: N) => n.state === 'up'

  const place = (env: Env, snap: boolean) => {
    const R = layoutRect(env)
    unit = clamp(R.w / 640, 0.62, 1.2)
    for (const n of nodes.values()) {
      if (n.kind === 'pod') continue
      const tx = R.x + n.fx * R.w
      const ty = R.y + n.fy * R.h
      if (snap) { n.x = tx; n.y = ty } else { n.x = lerp(n.x, tx, 0.2); n.y = lerp(n.y, ty, 0.2) }
    }
    const count = pods.length
    pods.forEach((p, idx) => {
      const tx = R.x + 0.5 * R.w
      const ty = R.y + (0.07 + (0.86 * (idx + 0.5)) / count) * R.h
      if (snap) { p.x = tx; p.y = ty } else { p.x = lerp(p.x, tx, 0.12); p.y = lerp(p.y, ty, 0.12) }
    })
  }

  /* ---------- effects ---------- */
  const ring = (x: number, y: number, color: ColorKey, life = 0.9) => fx.push({ x, y, age: 0, life, color, kind: 'ring' })
  const cross = (x: number, y: number) => fx.push({ x, y, age: 0, life: 0.7, color: 'red', kind: 'cross' })
  const text = (x: number, y: number, s: string, color: ColorKey) => fx.push({ x, y, age: 0, life: 1.2, color, kind: 'text', text: s })

  /* ---------- packets ---------- */
  const heatKey = (a: N, b: N) => (a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`)

  const packetPos = (p: P): [number, number] => {
    const from = p.path[p.i]
    const to = p.path[p.i + (p.back ? -1 : 1)] ?? from
    const [x, y] = curvePoint(from.x, from.y, to.x, to.y, p.s)
    return [x + p.ox, y + p.oy]
  }

  const spawnRequest = () => {
    const r = Math.random()
    const route: Route = r < 0.42 ? 'cache' : r < 0.68 ? 'read' : r < 0.85 ? 'write' : 'event'
    packets.push({
      path: [N_('client'), N_('lb')], i: 0, s: 0, back: false, wait: 0, route, pod: null, podDone: false,
      born: t, color: 'mint', retries: 0, lbWaits: 0, ox: 0, oy: 0, dead: false, failed: false, fade: 1, kind: 'req',
    })
  }

  const spawnSide = (from: N, to: N, color: ColorKey, kind: 'repl' | 'async') => {
    packets.push({
      path: [from, to], i: 0, s: 0, back: false, wait: 0, route: 'event', pod: null, podDone: true,
      born: t, color, retries: 0, lbWaits: 0, ox: 0, oy: 0, dead: false, failed: false, fade: 1, kind,
    })
  }

  const fail = (p: P, why: string) => {
    if (p.dead) return
    const [x, y] = packetPos(p)
    p.dead = true
    p.failed = true
    if (p.pod && !p.podDone) p.pod.inflight = Math.max(0, p.pod.inflight - 1)
    cross(x, y)
    text(x, y - 14 * unit, why, 'red')
    errs.push(t)
  }

  const dispatch = (p: P) => {
    const live = pods.filter((n) => isUp(n) && !n.draining)
    const ok = live.filter((n) => n.inflight < n.cap)
    if (!ok.length) {
      // every pod is full: queue at the load balancer for a moment before giving up
      if (live.length && p.lbWaits < 12) {
        p.lbWaits++
        p.wait = 0.12
        return
      }
      return fail(p, '503')
    }
    const min = Math.min(...ok.map((n) => n.inflight))
    const pod = pick(ok.filter((n) => n.inflight === min))
    pod.inflight++
    p.pod = pod
    p.podDone = false
    p.path.push(pod)
  }

  const resolveTarget = (p: P) => {
    let target: N | null = null
    const cache = N_('cache')
    const pri = primary()
    const rep = replica()
    switch (p.route) {
      case 'cache':
        cacheTotal++
        if (isUp(cache)) { target = cache; cacheHits++ } else target = isUp(rep) ? rep : isUp(pri) ? pri : null
        break
      case 'read':
        target = isUp(rep) ? rep : isUp(pri) ? pri : null
        break
      case 'write':
        target = isUp(pri) ? pri : null
        break
      case 'event':
        target = N_('queue')
        break
    }
    if (!target) return fail(p, 'db down')
    p.path.push(target)
  }

  const redispatch = (p: P) => {
    if (p.retries >= 2) return fail(p, 'timeout')
    const [x, y] = packetPos(p)
    p.retries++
    p.color = 'amber'
    const lb = N_('lb')
    p.path = [N_('client'), lb]
    p.i = 1
    p.s = 0
    p.back = false
    p.wait = 0
    p.pod = null
    dispatch(p)
    if (p.dead) return
    const [nx, ny] = packetPos(p)
    p.ox = x - nx
    p.oy = y - ny
    text(x, y - 14 * unit, 'retry', 'amber')
  }

  const arrive = (p: P, n: N) => {
    n.pulse = 1
    if (p.back) {
      if (p.i === 0 && p.kind === 'req') {
        done.push({ t, lat: (t - p.born) * 55 })
        p.dead = true
      }
      return
    }
    switch (n.kind) {
      case 'lb': p.wait = 0.05; break
      case 'pod': p.wait = (0.3 + Math.random() * 0.3) * (1 + Math.max(0, n.inflight / n.cap - 0.5) * 1.5); break
      case 'cache': p.wait = 0.05; break
      case 'db':
        p.wait = 0.22
        if (p.route === 'write') {
          const other = n === N_('db1') ? N_('db2') : N_('db1')
          if (isUp(other) && p.kind === 'req') spawnSide(n, other, 'violet', 'repl')
        }
        break
      case 'queue':
        p.wait = 0.05
        if (p.kind === 'req') spawnSide(n, N_('worker'), 'violet', 'async')
        break
      case 'worker':
        p.dead = true
        break
    }
    if (p.kind !== 'req' && n.kind !== 'worker') p.dead = true // replication packets end at the replica
  }

  const afterWait = (p: P) => {
    const n = p.path[p.i]
    if (n.kind === 'lb') return dispatch(p)
    if (n.kind === 'pod') {
      n.inflight = Math.max(0, n.inflight - 1)
      p.podDone = true
      if (!isUp(n)) return redispatch(p)
      return resolveTarget(p)
    }
    p.back = true // reached the data plane: respond
  }

  const updatePacket = (p: P, dt: number) => {
    if (p.dead) {
      p.fade -= dt * 4
      return
    }
    p.ox *= Math.exp(-dt * 7)
    p.oy *= Math.exp(-dt * 7)
    if (p.wait > 0) {
      p.wait -= dt
      if (p.wait <= 0) afterWait(p)
      return
    }
    const from = p.path[p.i]
    const nextIdx = p.i + (p.back ? -1 : 1)
    const to = p.path[nextIdx]
    if (!to) return
    const dist = Math.hypot(to.x - from.x, to.y - from.y) || 1
    const speed = (p.kind === 'req' ? 330 : 240) * unit * (p.back ? 1.15 : 1)
    p.s += (dt * speed) / dist
    const key = heatKey(from, to)
    edgeHeat.set(key, 1)
    if (p.s >= 1) {
      p.s = 0
      p.i = nextIdx
      arrive(p, p.path[p.i])
    }
  }

  /* ---------- chaos ---------- */
  const killPod = (pod: N, why: string) => {
    pod.state = 'down'
    pod.until = t + 5
    ring(pod.x, pod.y, 'red', 1.2)
    log(`${why}: ${pod.label} crashed`, 'err')
    log(`lb: ${pod.label} failed health check, removed from rotation`, 'warn')
    for (const p of packets) if (p.pod === pod && !p.podDone && !p.back && !p.dead) redispatch(p)
    pod.inflight = 0
  }

  const chaos = () => {
    const livePods = pods.filter((n) => isUp(n) && !n.draining)
    const r = Math.random()
    if (r < 0.55 && livePods.length > 1) {
      killPod(pick(livePods), 'chaos')
    } else if (r < 0.78 && isUp(N_('cache'))) {
      const c = N_('cache')
      c.state = 'down'
      c.until = t + 4.5
      ring(c.x, c.y, 'red', 1.2)
      log('chaos: redis down, reads fall back to postgres', 'err')
    } else if (isUp(primary())) {
      const pri = primary()
      pri.state = 'down'
      pri.until = t + 6
      ring(pri.x, pri.y, 'red', 1.2)
      failoverAt = t + 1.1
      log('chaos: pg-primary unreachable', 'err')
    } else if (livePods.length > 1) {
      killPod(pick(livePods), 'chaos')
    }
  }

  const recover = () => {
    for (const n of [...nodes.values(), ...pods]) {
      if (n.state === 'down' && t >= n.until) {
        n.state = 'starting'
        n.until = t + 1.2
        log(`${n.kind === 'pod' ? 'k8s' : 'orchestrator'}: restarting ${n.label}`, 'info')
      } else if (n.state === 'starting' && t >= n.until) {
        n.state = 'up'
        ring(n.x, n.y, 'mint')
        log(`${n.label} healthy, back in rotation`, 'ok')
      }
    }
    for (const n of pods) {
      if (n.state === 'starting' && n.grow < 1) n.grow = Math.min(1, n.grow + 0.03)
    }
    if (failoverAt > 0 && t >= failoverAt) {
      failoverAt = -1
      const old = primary()
      const next = replica()
      if (isUp(next)) {
        old.primary = false
        next.primary = true
        old.label = 'pg-replica'
        next.label = 'pg-primary'
        ring(next.x, next.y, 'cyan', 1.3)
        log(`failover: ${next.id === 'db1' ? 'node-a' : 'node-b'} promoted to primary`, 'ok')
      }
    }
  }

  const autoscale = () => {
    const live = pods.filter((n) => isUp(n) && !n.draining)
    if (!live.length) return
    const util = live.reduce((s, n) => s + n.inflight / n.cap, 0) / live.length
    const starting = pods.some((n) => n.state === 'starting' && n.grow < 1)
    const active = pods.filter((n) => !n.draining).length
    if (util > 0.55 && active < MAX_PODS && (!starting || util > 0.85) && t - lastScale > 1) {
      lastScale = t
      const p = addPod()
      log(`autoscaler: load ${Math.round(util * 100)}%, scaling out → ${active + 1} pods`, 'info')
      ring(p.x, p.y, 'cyan')
    } else if (util < 0.2 && active > MIN_PODS && t - lastScale > 7) {
      lastScale = t
      const victim = [...live].reverse().find((n) => n.inflight === 0)
      if (victim) {
        victim.draining = true
        log(`autoscaler: idle, scaling in → ${active - 1} pods`, 'info')
      }
    }
    // drained pods shrink away
    pods = pods.filter((n) => {
      if (!n.draining) return true
      if (n.inflight > 0) return true
      n.grow -= 0.08
      return n.grow > 0
    })
  }

  const publishMetrics = () => {
    const cutoff = t - 3
    while (done.length && done[0].t < cutoff - 5) done.shift()
    while (errs.length && errs[0] < cutoff - 5) errs.shift()
    const okRecent = done.filter((d) => d.t > cutoff).length
    const errRecent = errs.filter((e) => e > cutoff).length
    const lat = done.slice(-120).map((d) => d.lat).sort((a, b) => a - b)
    const p99 = lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.99))] : 0
    const total = okRecent + errRecent
    const avail = total < 6 ? 100 : (okRecent / total) * 100
    const level = simStore.getTraffic()
    simStore.setMetrics({
      rps: Math.round(((okRecent + errRecent) / 3) * TRAFFIC_SCALE[level]),
      p99: Math.round(p99),
      availability: Math.round(avail * 100) / 100,
      pods: pods.filter((n) => isUp(n) && !n.draining).length,
      cacheHit: cacheTotal ? Math.round((cacheHits / cacheTotal) * 100) : 0,
    })
  }

  /* ---------- scene API ---------- */
  reset()

  return {
    id: 'architecture',
    warm: 5,

    resize(env) {
      place(env, true)
    },

    update(dt, env) {
      t += dt
      silent = dt >= 0.099 // pre-warm steps stay quiet
      place(env, false)

      // traffic
      if (packets.length < 150) {
        spawnAcc += TRAFFIC_RATE[simStore.getTraffic()] * dt * (env.compact ? 0.7 : 1)
        while (spawnAcc >= 1) { spawnAcc -= 1; spawnRequest() }
      }

      // user clicked "inject failure"
      const nonce = simStore.getChaosNonce()
      if (nonce !== chaosSeen) { chaosSeen = nonce; chaos() }
      if (!silent && t > nextAutoChaos) { nextAutoChaos = t + rand(26, 40); chaos() }

      for (const p of packets) updatePacket(p, dt)
      packets = packets.filter((p) => p.fade > 0)

      recover()
      scaleTick += dt
      if (scaleTick > 0.6) { scaleTick = 0; autoscale() }

      for (const n of [...nodes.values(), ...pods]) {
        n.pulse = Math.max(0, n.pulse - dt * 3)
        if (env.mouse.active && Math.hypot(env.mouse.x - n.x, env.mouse.y - n.y) < 46 * unit) n.pulse = Math.max(n.pulse, 0.7)
      }
      for (const n of pods) n.heat = lerp(n.heat, n.inflight / n.cap, 0.15)
      // DB heat follows how many packets are waiting there
      for (const id of ['lb', 'db1', 'db2', 'cache', 'queue']) {
        const n = N_(id)
        const load = packets.filter((p) => !p.dead && p.path[p.i] === n && p.wait > 0).length
        n.heat = lerp(n.heat, clamp(load / (id === 'lb' ? 9 : 5), 0, 1), 0.1)
      }

      for (const [k, v] of edgeHeat) {
        const nv = v - dt * 2.2
        if (nv <= 0) edgeHeat.delete(k)
        else edgeHeat.set(k, nv)
      }
      for (const f of fx) f.age += dt
      fx = fx.filter((f) => f.age < f.life)

      metricsTick += dt
      if (metricsTick > 0.25) { metricsTick = 0; publishMetrics() }
    },

    draw(ctx, alpha, env) {
      const pal = env.palette
      const R = layoutRect(env)
      const u = unit
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      /* column headers + guide lines */
      const headers: [number, string][] = [[0, 'EDGE'], [0.5, 'COMPUTE · AUTOSCALED'], [0.8, 'DATA PLANE']]
      for (const [fxv, txt] of headers) {
        const x = R.x + fxv * R.w
        label(ctx, txt, x, R.y - 28 * u, 9 * Math.max(u, 0.9), pal.muted, 0.7)
        ctx.strokeStyle = pal.muted
        ctx.globalAlpha = alpha * 0.1
        ctx.setLineDash([2, 7])
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, R.y - 18 * u)
        ctx.lineTo(x, R.y + R.h + 22 * u)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.globalAlpha = alpha
      }

      /* edges */
      const edge = (a: N, b: N, base = 0.16, mul = 1) => {
        const heat = edgeHeat.get(heatKey(a, b)) ?? 0
        ctx.strokeStyle = heat > 0 ? pal.mint : pal.muted
        ctx.globalAlpha = alpha * mul * (base + heat * 0.35)
        ctx.lineWidth = (1 + heat * 0.8) * Math.max(u, 0.8)
        strokeCurve(ctx, a.x, a.y, b.x, b.y)
      }
      edge(N_('client'), N_('lb'), 0.2)
      for (const p of pods) {
        const m = clamp(p.grow, 0, 1) * (isUp(p) ? 1 : 0.4)
        edge(N_('lb'), p, 0.16, m)
        for (const id of ['cache', 'queue', 'db1', 'db2']) edge(p, N_(id), 0.1, m)
      }
      edge(N_('queue'), N_('worker'), 0.2)
      ctx.setLineDash([3, 5])
      ctx.lineDashOffset = -t * 14
      edge(N_('db1'), N_('db2'), 0.35)
      ctx.setLineDash([])
      ctx.lineDashOffset = 0

      /* nodes */
      for (const n of nodes.values()) drawNode(ctx, n, pal, alpha, u, t)
      for (const n of pods) drawNode(ctx, n, pal, alpha * clamp(n.grow, 0, 1), u, t)

      /* packets */
      for (const p of packets) {
        const col = pal[p.failed ? 'red' : p.color]
        const a = alpha * clamp(p.fade, 0, 1)
        if (a <= 0.01) continue
        const [x, y] = packetPos(p)
        const from = p.path[p.i]
        const to = p.path[p.i + (p.back ? -1 : 1)] ?? from
        // tail
        ctx.strokeStyle = p.back ? pal.cyan : col
        ctx.lineWidth = (p.kind === 'req' ? 1.8 : 1.3) * Math.max(u, 0.8)
        for (let k = 1; k <= 3; k++) {
          const s0 = Math.max(0, p.s - k * 0.045)
          const s1 = Math.max(0, p.s - (k - 1) * 0.045)
          const [x0, y0] = curvePoint(from.x, from.y, to.x, to.y, s0)
          const [x1, y1] = curvePoint(from.x, from.y, to.x, to.y, s1)
          ctx.globalAlpha = a * (0.5 - k * 0.14)
          ctx.beginPath()
          ctx.moveTo(x0 + p.ox, y0 + p.oy)
          ctx.lineTo(x1 + p.ox, y1 + p.oy)
          ctx.stroke()
        }
        ctx.globalAlpha = a
        drawGlow(ctx, pal, p.back ? pal.cyan : col, x, y, 11 * u, 0.9)
        ctx.fillStyle = p.back ? pal.cyan : col
        ctx.beginPath()
        ctx.arc(x, y, (p.kind === 'req' ? 2.6 : 2) * Math.max(u, 0.85) * (p.back ? 0.85 : 1), 0, Math.PI * 2)
        ctx.fill()
      }

      /* effects */
      for (const f of fx) {
        const k = f.age / f.life
        const col = pal[f.color]
        ctx.globalAlpha = alpha * (1 - k)
        if (f.kind === 'ring') {
          ctx.strokeStyle = col
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(f.x, f.y, (14 + k * 46) * u, 0, Math.PI * 2)
          ctx.stroke()
        } else if (f.kind === 'cross') {
          ctx.strokeStyle = col
          ctx.lineWidth = 2
          const r = (4 + k * 6) * u
          ctx.beginPath()
          ctx.moveTo(f.x - r, f.y - r); ctx.lineTo(f.x + r, f.y + r)
          ctx.moveTo(f.x + r, f.y - r); ctx.lineTo(f.x - r, f.y + r)
          ctx.stroke()
        } else {
          label(ctx, f.text ?? '', f.x, f.y - k * 12, 10 * Math.max(u, 0.9), col, 1)
        }
      }
      ctx.restore()
    },
  }
}

/* ---------- node rendering ---------- */

function heatColor(n: N, pal: Palette) {
  if (n.state === 'down') return pal.red
  if (n.state === 'starting') return pal.amber
  if (n.heat > 0.9) return pal.red
  if (n.heat > 0.62) return pal.amber
  return pal.mint
}

function drawNode(ctx: CanvasRenderingContext2D, n: N, pal: Palette, alpha: number, u: number, t: number) {
  const col = heatColor(n, pal)
  const s = clamp(n.grow, 0, 1)
  const x = n.x
  const y = n.y
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(0.55 + 0.45 * s, 0.55 + 0.45 * s)
  ctx.translate(-x, -y)

  drawGlow(ctx, pal, col, x, y, (32 + n.pulse * 26) * u, 0.22 + n.pulse * 0.45 + n.heat * 0.25)

  ctx.lineWidth = 1.5 * Math.max(u, 0.85)
  ctx.strokeStyle = col
  ctx.fillStyle = pal.bg
  const dashed = n.state !== 'up'
  if (dashed) ctx.setLineDash([4, 3])
  let labelOffset = 26 * u

  switch (n.kind) {
    case 'client': {
      for (let i = 0; i < 6; i++) {
        const a = n.seed + t * 0.5 + i * 1.05
        const r = (9 + (i % 3) * 5) * u
        ctx.fillStyle = pal.mint
        ctx.globalAlpha = alpha * 0.85
        ctx.beginPath()
        ctx.arc(x + Math.cos(a) * r, y + Math.sin(a * 1.3) * r, 2.4 * u, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = alpha * 0.5
      ctx.beginPath()
      ctx.arc(x, y, 19 * u, 0, Math.PI * 2)
      ctx.stroke()
      labelOffset = 32 * u
      break
    }
    case 'lb': {
      hexagon(ctx, x, y, 18 * u, Math.PI / 6)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([3, 5])
      ctx.lineDashOffset = -t * 20
      ctx.globalAlpha = alpha * 0.5
      ctx.beginPath()
      ctx.arc(x, y, 25 * u, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = alpha
      // balancing arrows
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.moveTo(x - 8 * u, y); ctx.lineTo(x + 8 * u, y)
      ctx.moveTo(x + 3 * u, y - 5 * u); ctx.lineTo(x + 8 * u, y); ctx.lineTo(x + 3 * u, y + 5 * u)
      ctx.stroke()
      labelOffset = 36 * u
      break
    }
    case 'pod': {
      const w = 34 * u
      const h = 26 * u
      ctx.beginPath()
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 5 * u)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])
      // inflight meter
      const bars = 5
      const filled = Math.round(n.heat * bars)
      for (let i = 0; i < bars; i++) {
        ctx.fillStyle = i < filled ? col : pal.muted
        ctx.globalAlpha = alpha * (i < filled ? 0.95 : 0.25)
        ctx.fillRect(x - w / 2 + 5 * u + i * (w - 8 * u) / bars, y - 3 * u, 4 * u, 8 * u)
      }
      ctx.globalAlpha = alpha
      if (n.state === 'down') {
        ctx.strokeStyle = pal.red
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x - 7 * u, y - 7 * u); ctx.lineTo(x + 7 * u, y + 7 * u)
        ctx.moveTo(x + 7 * u, y - 7 * u); ctx.lineTo(x - 7 * u, y + 7 * u)
        ctx.stroke()
      }
      if (n.state === 'starting') {
        ctx.setLineDash([3, 4])
        ctx.lineDashOffset = -t * 30
        ctx.strokeStyle = pal.amber
        ctx.beginPath()
        ctx.roundRect(x - w / 2 - 5 * u, y - h / 2 - 5 * u, w + 10 * u, h + 10 * u, 8 * u)
        ctx.stroke()
      }
      labelOffset = 24 * u
      break
    }
    case 'cache': {
      const w = 34 * u
      const h = 24 * u
      ctx.beginPath()
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 5 * u)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = col
      ctx.beginPath() // bolt
      ctx.moveTo(x + 2 * u, y - 8 * u); ctx.lineTo(x - 6 * u, y + 2 * u); ctx.lineTo(x - 1 * u, y + 2 * u)
      ctx.lineTo(x - 3 * u, y + 8 * u); ctx.lineTo(x + 6 * u, y - 2 * u); ctx.lineTo(x + 1 * u, y - 2 * u)
      ctx.closePath()
      ctx.fill()
      labelOffset = 24 * u
      break
    }
    case 'db': {
      const w = 32 * u
      const h = 30 * u
      const ry = 5 * u
      ctx.beginPath()
      ctx.moveTo(x - w / 2, y - h / 2 + ry)
      ctx.lineTo(x - w / 2, y + h / 2 - ry)
      ctx.ellipse(x, y + h / 2 - ry, w / 2, ry, 0, Math.PI, 0, true)
      ctx.lineTo(x + w / 2, y - h / 2 + ry)
      ctx.ellipse(x, y - h / 2 + ry, w / 2, ry, 0, 0, Math.PI, true)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.ellipse(x, y - h / 2 + ry, w / 2, ry, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = n.primary ? pal.mint : 'transparent'
      ctx.strokeStyle = pal.mint
      ctx.beginPath()
      ctx.arc(x, y + 3 * u, 3 * u, 0, Math.PI * 2)
      if (n.primary) ctx.fill()
      else ctx.stroke()
      labelOffset = 28 * u
      break
    }
    case 'queue': {
      const w = 34 * u
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = pal.bg
        ctx.beginPath()
        ctx.roundRect(x - w / 2, y - 12 * u + i * 9 * u, w, 7 * u, 2 * u)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = pal.violet
        ctx.globalAlpha = alpha * 0.9
        const slide = ((t * 0.7 + i * 0.33) % 1) * (w - 8 * u)
        ctx.fillRect(x - w / 2 + 2 * u + slide, y - 10 * u + i * 9 * u, 4 * u, 3 * u)
        ctx.globalAlpha = alpha
      }
      labelOffset = 26 * u
      break
    }
    case 'worker': {
      ctx.strokeStyle = pal.violet
      ctx.beginPath()
      ctx.arc(x, y, 8 * u, 0, Math.PI * 2)
      ctx.fillStyle = pal.bg
      ctx.fill()
      ctx.stroke()
      for (let i = 0; i < 6; i++) {
        const a = t * 0.8 + (i * Math.PI) / 3
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(a) * 8 * u, y + Math.sin(a) * 8 * u)
        ctx.lineTo(x + Math.cos(a) * 12 * u, y + Math.sin(a) * 12 * u)
        ctx.stroke()
      }
      labelOffset = 22 * u
      break
    }
  }
  ctx.setLineDash([])
  ctx.restore()

  ctx.save()
  label(ctx, n.label, x, y + labelOffset, 9.5 * Math.max(u, 0.92), n.state === 'down' ? pal.red : pal.ink, (n.state === 'up' ? 0.62 : 0.95) * s)
  ctx.restore()
}
