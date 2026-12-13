import { useState } from 'react'
import { FaArrowUpRightFromSquare, FaEnvelope, FaFileArrowDown, FaGithub, FaPhone } from 'react-icons/fa6'
import AgentMiniDiagram from '../components/AgentMiniDiagram'
import ContactModal from '../components/ContactModal'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Principles from '../components/Principles'
import SceneCaption from '../components/SceneCaption'
import Section from '../components/Section'
import SystemBackground from '../components/background/SystemBackground'
import TechMarquee from '../components/TechMarquee'
import { useReveal } from '../hooks/useReveal'
import { useTheme } from '../hooks/useTheme'
import { spotlight } from '../lib/spotlight'
import {
  EDUCATION, EMAIL, EXPERIENCE, GITHUB, HIGHLIGHTS, PHONE,
  PROJECTS, RESUME_URL, SKILLS,
} from './portfolioData'

// decorative "git refs" for the experience timeline: newest commit is HEAD, the rest are merged history
const COMMIT_REFS = [
  ['HEAD → main', 'a3f9c1e'],
  ['merged', '7be42d0'],
  ['merged', '1c08ff9'],
] as const

export default function PortfolioPage() {
  const { isLight, toggle } = useTheme()
  const [modalOpen, setModalOpen] = useState(false)
  // stable reference, so the modal's effects don't restart on every render
  const [closeModal] = useState(() => () => setModalOpen(false))

  useReveal()

  return (
    <>
      <SystemBackground />
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-vignette" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />
      <div className="bg-scan" aria-hidden="true" />

      <Header isLight={isLight} onToggleTheme={toggle} />

      <main id="top">
        <Hero />
        <TechMarquee />

        <Principles />

        <Section id="experience" tag="MY JOURNEY" title="Work Experience" scene="git" strength={0.6}>
          <div className="timeline">
            {EXPERIENCE.map((job, i) => (
              <article key={job.company} className="experience-card spot reveal" onPointerMove={spotlight}>
                <span className={`commit-dot ${i === 0 ? 'head' : ''}`} aria-hidden="true" />
                <div className="experience-header">
                  <div>
                    <div className="commit-ref" aria-hidden="true">
                      <code>{COMMIT_REFS[i % COMMIT_REFS.length][1]}</code>
                      <span className={i === 0 ? 'head' : ''}>{COMMIT_REFS[i % COMMIT_REFS.length][0]}</span>
                    </div>
                    <h3 className="experience-title">{job.title}</h3>
                    <div className="experience-company">{job.company}</div>
                  </div>
                  <div className="experience-date">{job.date}</div>
                </div>
                <ul>
                  {job.points.map(([lead, text]) => (
                    <li key={text}>{lead && <strong>{lead}: </strong>}{text}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section id="work" tag="IMPACT" title="Engineering Highlights" scene="architecture" strength={0.4}>
          <div className="skills-grid">
            {HIGHLIGHTS.map(({ icon: Icon, title, text, tags, metric }) => (
              <article key={title} className="project-card highlight-card spot reveal" onPointerMove={spotlight}>
                <div className="highlight-top">
                  <div className="project-icon"><Icon /></div>
                  <div className="metric">
                    <strong>{metric[0]}</strong>
                    <span>{metric[1]}</span>
                  </div>
                </div>
                <h3 className="project-title">{title}</h3>
                <p className="project-description">{text}</p>
                <div className="project-tech">
                  {tags.map((t) => <span key={t} className="tech-tag">{t}</span>)}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="projects" tag="WHAT I'VE BUILT" title="Personal Projects" scene="agents" strength={0.7}>
          <div className="projects-grid">
            {PROJECTS.map((p) => (
              <article key={p.title} className={`project-card spot reveal ${p.featured ? 'featured' : ''}`} onPointerMove={spotlight}>
                <div className="project-body">
                  <div className="project-header">
                    <div className="project-icon">{p.icon}</div>
                    <div className="project-links">
                      {p.demo && (
                        <a href={p.demo} target="_blank" rel="noreferrer" aria-label={`${p.title} live demo`}>
                          <FaArrowUpRightFromSquare />
                        </a>
                      )}
                      <a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`}><FaGithub /></a>
                    </div>
                  </div>
                  <h3 className="project-title">{p.title}</h3>
                  <p className="project-description">{p.description}</p>
                  <div className="project-tech">
                    {p.tech.map((t) => <span key={t} className="tech-tag">{t}</span>)}
                  </div>
                </div>
                {p.featured && <AgentMiniDiagram />}
              </article>
            ))}
          </div>
        </Section>

        <Section id="skills" tag="MY TOOLKIT" title="Tech Stack" scene="architecture" strength={0.35}>
          <div className="skills-grid">
            {SKILLS.map((group) => (
              <div key={group.title} className="skill-category spot reveal" onPointerMove={spotlight}>
                <h3>{group.title}</h3>
                <ul className="skill-list">
                  {group.items.map(([name, Icon, color]) => (
                    <li key={name} className="skill-item">
                      <Icon aria-hidden="true" style={{ color }} />
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="education" tag="ACADEMICS" title="Education" scene="git" strength={0.4}>
          <div className="education-grid">
            {EDUCATION.map((e) => (
              <div key={e.year} className="education-card spot reveal" onPointerMove={spotlight}>
                <div className="education-year">{e.year}</div>
                <div className="education-content">
                  <h3>{e.degree}</h3>
                  <a href={e.url} target="_blank" rel="noreferrer" className="education-org">{e.org}</a>
                  <div className="education-period">{e.period}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="contact" tag="LET'S CONNECT" title="Get In Touch" scene="architecture" strength={0.6}>
          <div className="contact-content reveal">
            <p>I'm open to new opportunities and collaborations. Have a system that needs to scale, or just want to say hi? Reach out.</p>
            <div className="contact-actions">
              {/* <button className="btn-primary" onClick={() => setModalOpen(true)}>Get in Touch</button> */}
              <a href={RESUME_URL} target="_blank" rel="noreferrer" className="btn-secondary">
                <FaFileArrowDown /> Download Resume
              </a>
            </div>
            <div className="contact-info">
              <a href={`tel:${PHONE.replace(/-/g, '')}`} className="contact-item"><FaPhone /> {PHONE}</a>
              <a href={`mailto:${EMAIL}`} className="contact-item"><FaEnvelope /> {EMAIL}</a>
            </div>
          </div>
        </Section>
      </main>

      {modalOpen && <ContactModal onClose={closeModal} />}

      <footer>
        <div className="container">
          <p className="status-line"><span className="dot" /> all systems operational</p>
          <p>© {new Date().getFullYear()} Sachin Kumar Prasad. Built with passion and code.</p>
          <p className="footer-links"><a href={GITHUB} target="_blank" rel="noreferrer">github</a></p>
        </div>
      </footer>

      <SceneCaption />
    </>
  )
}
