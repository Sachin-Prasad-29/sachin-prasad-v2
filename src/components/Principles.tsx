import { PILLARS } from '../pages/portfolioData'
import { spotlight } from '../lib/spotlight'
import PillarArt from './PillarArt'
import Section from './Section'

export default function Principles() {
  return (
    <Section id="approach" tag="HOW I DESIGN SYSTEMS" title="Reliable. Scalable. Maintainable." scene="architecture" strength={0.45}>
      <p className="section-lead reveal">
        Features are the easy part. I care about what happens at 3&nbsp;a.m., at ten times the traffic, and when the next
        engineer opens the code for the first time.
      </p>
      <div className="pillars">
        {PILLARS.map((p, i) => (
          <article key={p.id} className={`pillar spot reveal pillar-${p.id}`} onPointerMove={spotlight} style={{ transitionDelay: `${i * 90}ms` }}>
            <PillarArt id={p.id} />
            <div className="pillar-index">0{i + 1}</div>
            <h3>{p.title}</h3>
            <p className="pillar-tagline">{p.tagline}</p>
            <ul>
              {p.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  )
}
