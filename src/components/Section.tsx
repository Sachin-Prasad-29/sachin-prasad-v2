import type { ReactNode } from 'react'
import type { SceneId } from '../lib/simStore'
import ScrambleText from './ScrambleText'

interface Props {
  id: string
  tag: string
  title: string
  scene: SceneId
  strength?: number
  children: ReactNode
}

export default function Section({ id, tag, title, scene, strength = 0.5, children }: Props) {
  return (
    <section id={id} data-scene={scene} data-scene-strength={strength}>
      <div className="container">
        <div className="section-header reveal">
          <div className="section-tag">// {tag}</div>
          <h2 className="section-title"><ScrambleText text={title} /></h2>
        </div>
        {children}
      </div>
    </section>
  )
}
