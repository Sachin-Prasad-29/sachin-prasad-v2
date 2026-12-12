import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  FaArrowUpRightFromSquare, FaBars, FaEnvelope, FaFileArrowDown, FaGithub,
  FaLinkedinIn, FaMoon, FaPhone, FaSun, FaXmark,
} from 'react-icons/fa6'
import ParticleBackground from '../components/ParticleBackground'
import {
  EDUCATION, EMAIL, EXPERIENCE, GITHUB, HIGHLIGHTS, LINKEDIN, NAV, PHONE,
  PROJECTS, RESUME_URL, SKILLS, STATS,
} from './portfolioData'

const THEME_KEY = 'sachin-portfolio-theme'
const EMAILJS_SRC = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js'

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light'
  } catch {
    return false
  }
}

function loadEmailJs(): Promise<any> {
  const w = window as any
  if (w.emailjs) return Promise.resolve(w.emailjs)

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = EMAILJS_SRC
    script.onload = () => {
      w.emailjs.init('jO3YXlVaSKW0V3MAc')
      resolve(w.emailjs)
    }
    script.onerror = () => {
      script.remove() // lets the next attempt retry
      reject(new Error('Failed to load EmailJS'))
    }
    document.head.appendChild(script)
  })
}

function Section({ id, tag, title, children }: { id: string; tag: string; title: string; children: ReactNode }) {
  return (
    <section id={id}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">// {tag}</div>
          <h2 className="section-title">{title}</h2>
        </div>
        {children}
      </div>
    </section>
  )
}

function ContactModal({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useEffect(() => {
    if (status !== 'sent') return
    const timer = setTimeout(onClose, 2000)
    return () => clearTimeout(timer)
  }, [status, onClose])

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setStatus('sending')
    try {
      const emailjs = await loadEmailJs()
      await emailjs.send('service_kpxk7ih', 'template_wov0i27', {
        from_name: data.get('name'),
        from_email: data.get('email'),
        message: data.get('message'),
      })
      setStatus('sent')
    } catch (error) {
      console.error(error)
      setStatus('failed')
    }
  }

  const label = { idle: 'Send Message', sending: 'Sending…', sent: '✓ Message Sent!', failed: '✗ Failed. Try again?' }[status]

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <button className="close-modal" onClick={onClose} aria-label="Close">&times;</button>
        <h2 id="contact-title">Get in touch</h2>
        <p>Have a project in mind, or just want to say hi? Send me a message.</p>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" autoComplete="name" autoFocus required />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" required />
          </div>
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" required />
          </div>
          <button
            type="submit"
            className={`btn-primary btn-block ${status === 'failed' ? 'btn-error' : ''}`}
            disabled={status === 'sending' || status === 'sent'}
          >
            {label}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function PortfolioPage() {
  const [isLight, setIsLight] = useState(readTheme)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  // stable reference, so the modal's effects don't restart on every render
  const [closeModal] = useState(() => () => setModalOpen(false))

  useEffect(() => {
    document.body.classList.toggle('light-theme', isLight)
    try {
      localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark')
    } catch {
      /* storage blocked: theme just won't persist */
    }
  }, [isLight])

  // fade cards in as they scroll into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }),
      { threshold: 0.1 },
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <ParticleBackground />
      <div className="bg-grid" />

      <header>
        <nav className="container">
          <a href="#top" className="logo">SK</a>
          <div className="nav-right">
            <ul id="nav-menu" className={`nav-links ${menuOpen ? 'open' : ''}`}>
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>
                </li>
              ))}
            </ul>
            <button className="theme-toggle" onClick={() => setIsLight((v) => !v)} aria-label="Toggle theme">
              {isLight ? <FaMoon /> : <FaSun />}
            </button>
            <button
              className="theme-toggle menu-toggle"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="nav-menu"
            >
              {menuOpen ? <FaXmark /> : <FaBars />}
            </button>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <div className="hero-tag">👋 Hello, I'm</div>
            <h1>Sachin Kumar <span className="gradient-text">Prasad</span></h1>
            <p className="hero-role">Senior Full-Stack Developer · GenAI · Microservices</p>
            <p className="hero-subtitle">
              I build scalable, highly available products, from search across 156M+ records to RAG systems running in production.
            </p>
            <div className="hero-links">
              {/* <a href="#contact" className="btn-primary">Get in Touch</a> */}
              <a href={RESUME_URL} target="_blank" rel="noreferrer" className="btn-secondary">
                <FaFileArrowDown /> Resume
              </a>
              <div className="social-links">
                <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
                <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
              </div>
            </div>
            <dl className="stats">
              {STATS.map((s) => (
                <div key={s.label} className="stat">
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Section id="experience" tag="MY JOURNEY" title="Work Experience">
          <div className="experience-grid">
            {EXPERIENCE.map((job) => (
              <article key={job.company} className="experience-card reveal">
                <div className="experience-header">
                  <div>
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

        <Section id="work" tag="IMPACT" title="Engineering Highlights">
          <div className="skills-grid">
            {HIGHLIGHTS.map(({ icon: Icon, title, text, tags }) => (
              <article key={title} className="project-card highlight-card reveal">
                <div className="project-icon"><Icon /></div>
                <h3 className="project-title">{title}</h3>
                <p className="project-description">{text}</p>
                <div className="project-tech">
                  {tags.map((t) => <span key={t} className="tech-tag">{t}</span>)}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="projects" tag="WHAT I'VE BUILT" title="Personal Projects">
          <div className="projects-grid">
            {PROJECTS.map((p) => (
              <article key={p.title} className={`project-card reveal ${p.featured ? 'featured' : ''}`}>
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
              </article>
            ))}
          </div>
        </Section>

        <Section id="skills" tag="MY TOOLKIT" title="Tech Stack">
          <div className="skills-grid">
            {SKILLS.map((group) => (
              <div key={group.title} className="skill-category reveal">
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

        <Section id="education" tag="ACADEMICS" title="Education">
          <div className="education-grid">
            {EDUCATION.map((e) => (
              <div key={e.year} className="education-card reveal">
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

        <Section id="contact" tag="LET'S CONNECT" title="Get In Touch">
          <div className="contact-content">
            <p>I'm open to new opportunities and collaborations. Have a project in mind, or just want to say hi? Reach out.</p>
            <div className="contact-actions">
             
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
          <p>© {new Date().getFullYear()} Sachin Kumar Prasad. Built with passion and code.</p>
        </div>
      </footer>
    </>
  )
}
