import { useSyncExternalStore } from 'react'
import { simStore, type SceneId } from '../lib/simStore'

const CAPTIONS: Record<SceneId, string> = {
  architecture: 'request path · load balancer → services → data',
  git: 'delivery flow · branch → CI → merge → tag',
  agents: 'multi-agent orchestration · plan → act → review',
}

/** Bottom-left caption that explains whichever diagram is currently animating behind the page. */
export default function SceneCaption() {
  const scene = useSyncExternalStore(simStore.subscribe, () => simStore.getSnapshot().scene)
  return (
    <div className="scene-caption" aria-hidden="true">
      <span className="dot" />
      <span key={scene} className="scene-caption-text">{CAPTIONS[scene]}</span>
    </div>
  )
}
