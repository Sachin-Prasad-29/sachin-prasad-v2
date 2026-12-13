import { useSyncExternalStore } from 'react'
import { LuActivity, LuZap } from 'react-icons/lu'
import { TRAFFIC_LABEL, simStore, type Traffic } from '../lib/simStore'

const fmtRps = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `${n}`)

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return <svg className="spark" viewBox="0 0 120 30" aria-hidden="true" />
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 120},${28 - (v / max) * 24}`).join(' ')
  return (
    <svg className="spark" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={`0,30 ${pts} 120,30`} className="spark-fill" />
      <polyline points={pts} className="spark-line" />
    </svg>
  )
}

/** Live readout of the architecture simulation running in the background, with controls to stress it. */
export default function SimHud() {
  const s = useSyncExternalStore(simStore.subscribe, simStore.getSnapshot)
  const healthy = s.availability >= 99
  return (
    <div className="hud" role="group" aria-label="Live system simulation controls">
      <div className="hud-top">
        <span className="hud-title"><span className={`dot ${healthy ? '' : 'bad'}`} /> LIVE SYSTEM SIMULATION</span>
        <span className="hud-note">background · simulated</span>
      </div>

      <div className="hud-controls">
        <div className="seg" role="radiogroup" aria-label="Traffic level">
          {TRAFFIC_LABEL.map((label, i) => (
            <button
              key={label}
              role="radio"
              aria-checked={s.traffic === i}
              className={s.traffic === i ? 'on' : ''}
              onClick={() => simStore.setTraffic(i as Traffic)}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="chaos-btn" onClick={() => simStore.requestChaos()}>
          <LuZap /> Inject failure
        </button>
      </div>

      <dl className="hud-metrics">
        <div><dt>req/s</dt><dd>{fmtRps(s.rps)}</dd></div>
        <div><dt>p99</dt><dd>{s.p99}<small>ms</small></dd></div>
        <div className={healthy ? '' : 'bad'}><dt>availability</dt><dd>{s.availability.toFixed(2)}<small>%</small></dd></div>
        <div><dt>pods</dt><dd>{s.pods}</dd></div>
      </dl>

      <div className="hud-spark"><LuActivity aria-hidden="true" /><Sparkline data={s.history} /></div>

      <ul className="hud-log" aria-live="off">
        {s.logs.map((l) => (
          <li key={l.id} className={l.tone}><span aria-hidden="true">$</span> {l.text}</li>
        ))}
      </ul>
    </div>
  )
}
