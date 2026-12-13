/**
 * Tiny external store that connects the canvas simulation (background) with the React UI
 * (hero HUD, scene caption). The canvas writes metrics at ~4Hz, React reads via useSyncExternalStore.
 */

export type Traffic = 0 | 1 | 2
export type SceneId = 'architecture' | 'git' | 'agents'

export interface SimSnapshot {
  traffic: Traffic
  scene: SceneId
  rps: number
  p99: number
  availability: number
  pods: number
  cacheHit: number
  history: number[]
  logs: { id: number; text: string; tone: 'info' | 'warn' | 'ok' | 'err' }[]
}

export const TRAFFIC_LABEL = ['1×', '10×', '100×'] as const
/** Multiplier from simulated packets/sec to the "requests/sec" number shown in the HUD. */
export const TRAFFIC_SCALE = [400, 1500, 5000] as const
export const TRAFFIC_RATE = [3.2, 9, 24] as const

let snapshot: SimSnapshot = {
  traffic: 0,
  scene: 'architecture',
  rps: 0,
  p99: 0,
  availability: 100,
  pods: 3,
  cacheHit: 0,
  history: [],
  logs: [],
}

let chaosNonce = 0
let logId = 0
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export const simStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot: () => snapshot,

  setTraffic(traffic: Traffic) {
    if (snapshot.traffic === traffic) return
    snapshot = { ...snapshot, traffic }
    simStore.log(`traffic → ${TRAFFIC_LABEL[traffic]} baseline`, 'info')
  },
  getTraffic: () => snapshot.traffic,

  requestChaos() {
    chaosNonce++
  },
  getChaosNonce: () => chaosNonce,

  setScene(scene: SceneId) {
    if (snapshot.scene === scene) return
    snapshot = { ...snapshot, scene }
    emit()
  },

  setMetrics(m: Pick<SimSnapshot, 'rps' | 'p99' | 'availability' | 'pods' | 'cacheHit'>) {
    const history = [...snapshot.history, m.rps].slice(-48)
    snapshot = { ...snapshot, ...m, history }
    emit()
  },

  log(text: string, tone: SimSnapshot['logs'][number]['tone'] = 'info') {
    const logs = [...snapshot.logs, { id: ++logId, text, tone }].slice(-4)
    snapshot = { ...snapshot, logs }
    emit()
  },
  clearLogs() {
    snapshot = { ...snapshot, logs: [] }
    emit()
  },
}
