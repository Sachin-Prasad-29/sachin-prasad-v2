import { useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'
import { prefersReducedMotion } from '../lib/spotlight'

const GLYPHS = '!<>-_/[]{}=+*^?#01'

/** Decodes text from noise when it scrolls into view, like a terminal resolving output. */
export default function ScrambleText({ text }: { text: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.9)
  const [out, setOut] = useState(text)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!seen || reduced) return
    const start = performance.now()
    const dur = 650 + text.length * 22
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / dur)
      const revealed = Math.floor(k * text.length)
      setOut(
        k >= 1
          ? text
          : text.split('').map((c, i) => (c === ' ' || i < revealed ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''),
      )
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, text, reduced])

  return (
    <span ref={ref} className={`scramble ${seen || reduced ? 'on' : ''}`} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  )
}
