import { useEffect, useRef, useState } from 'react'
import { FaBars, FaMoon, FaSun, FaXmark } from 'react-icons/fa6'
import { NAV } from '../pages/portfolioData'

interface Props {
  isLight: boolean
  onToggleTheme: () => void
}

export default function Header({ isLight, onToggleTheme }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState('')

  // scroll progress → CSS variable (the glowing "deploy pipeline" line under the header)
  useEffect(() => {
    let queued = false
    const update = () => {
      queued = false
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      headerRef.current?.style.setProperty('--progress', String(p))
    }
    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // highlight the nav item for the section in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    NAV.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <header ref={headerRef}>
      <nav className="container">
        <a href="#top" className="logo" aria-label="Sachin Kumar Prasad, home">
          SK<span className="logo-caret" aria-hidden="true" />
        </a>
        <div className="nav-right">
          <ul id="nav-menu" className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{label}</a>
              </li>
            ))}
          </ul>
          <button className="theme-toggle" onClick={onToggleTheme} aria-label="Toggle theme">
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
      <div className="pipeline" aria-hidden="true"><span /></div>
    </header>
  )
}
