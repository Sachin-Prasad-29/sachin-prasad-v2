import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../lib/spotlight'

/** Typewriter that cycles through words: "reliable", "scalable", ... */
export default function RotatingWord({ words }: { words: readonly string[] }) {
  const reduced = prefersReducedMotion()
  const [s, setS] = useState({ i: 0, n: reduced ? words[0].length : 0, dir: 1 })

  useEffect(() => {
    if (reduced) return
    const word = words[s.i]
    let delay: number
    let next: typeof s
    if (s.dir === 1) {
      if (s.n < word.length) { delay = 75; next = { ...s, n: s.n + 1 } }
      else { delay = 1700; next = { ...s, dir: -1 } }
    } else if (s.n > 0) { delay = 32; next = { ...s, n: s.n - 1 } }
    else { delay = 260; next = { i: (s.i + 1) % words.length, n: 0, dir: 1 } }
    const id = setTimeout(() => setS(next), delay)
    return () => clearTimeout(id)
  }, [s, words, reduced])

  return (
    <span className="rotating-word" aria-label={words[s.i]}>
      <span aria-hidden="true">{words[s.i].slice(0, s.n)}</span>
      <span className="caret" aria-hidden="true" />
    </span>
  )
}
