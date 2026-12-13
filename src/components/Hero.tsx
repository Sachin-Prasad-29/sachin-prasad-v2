import { FaFileArrowDown, FaGithub, FaLinkedinIn } from 'react-icons/fa6'
import { GITHUB, LINKEDIN, RESUME_URL, ROTATING_WORDS, STATS } from '../pages/portfolioData'
import { spotlight } from '../lib/spotlight'
import CountUp from './CountUp'
import RotatingWord from './RotatingWord'
import SimHud from './SimHud'

export default function Hero() {
  return (
    <section className="hero" data-scene="architecture" data-scene-strength="1">
      <div className="container">
        <div className="hero-copy">
          <div className="hero-tag"><span className="prompt">$</span> ./sachin --status <span className="ok">running</span></div>
          <h1>
            Sachin Kumar <span className="gradient-text">Prasad</span>
          </h1>
          <p className="hero-role">Senior Full-Stack Developer · GenAI · Microservices</p>
          <p className="hero-statement">
            I build systems that are <RotatingWord words={ROTATING_WORDS} />
          </p>
          <p className="hero-subtitle">
            Backends, search and GenAI platforms designed to stay up under load and stay easy to change, from search
            across 156M+ records to RAG systems running in production.
          </p>
          <div className="hero-links">
            <a href={RESUME_URL} target="_blank" rel="noreferrer" className="btn-secondary">
              <FaFileArrowDown /> Resume
            </a>
            <div className="social-links">
              <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
              <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
            </div>
          </div>
          <SimHud />
        </div>

        <dl className="stats">
          {STATS.map((s) => (
            <div key={s.label} className="stat spot" onPointerMove={spotlight}>
              <dt>{s.label}</dt>
              <dd><CountUp value={s.value} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
