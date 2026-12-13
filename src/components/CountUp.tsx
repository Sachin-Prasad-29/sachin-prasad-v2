import { useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'
import { prefersReducedMotion } from '../lib/spotlight'

/** Animates the number inside strings like "156M+", "70%" or "5+" when scrolled into view. */
export default function CountUp({ value }: { value: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.6)
  const [n, setN] = useState(0)
  const m = value.match(/^([^\d]*)([\d.]+)(.*)$/)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const match = value.match(/^([^\d]*)([\d.]+)(.*)$/)
    if (!seen || !match || reduced) return
    const target = parseFloat(match[2])
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1500)
      setN(target * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value, reduced])

  if (!m || reduced) return <span>{value}</span>
  const decimals = m[2].includes('.') ? m[2].split('.')[1].length : 0
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{m[1]}{n.toFixed(decimals)}{m[3]}</span>
    </span>
  )
}
