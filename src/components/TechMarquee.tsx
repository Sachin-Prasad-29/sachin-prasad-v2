import { SKILLS } from '../pages/portfolioData'

const seen = new Set<string>()
const ITEMS = SKILLS.flatMap((g) => g.items).filter(([name]) => (seen.has(name) ? false : (seen.add(name), true)))

/** Endlessly scrolling strip of the tools I work with. Pauses on hover. */
export default function TechMarquee() {
  const row = (aria: boolean) => (
    <ul className="marquee-row" aria-hidden={aria || undefined}>
      {ITEMS.map(([name, Icon, color]) => (
        <li key={name}>
          <Icon style={{ color }} aria-hidden="true" /> {name}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee" aria-label="Technologies I work with">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
