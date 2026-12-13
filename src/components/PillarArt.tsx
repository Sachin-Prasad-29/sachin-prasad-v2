/** Small looping SVG illustrations for the three design principles. Pure CSS/SMIL, no JS. */

function ReliableArt() {
  return (
    <svg viewBox="0 0 240 120" className="pillar-art" aria-hidden="true">
      <path className="ecg" pathLength="100" d="M0 34 H58 L68 34 L76 12 L88 56 L98 22 L106 34 H240" />
      <path className="ecg-ghost" d="M0 34 H58 L68 34 L76 12 L88 56 L98 22 L106 34 H240" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${34 + i * 68} 70)`} className={`replica r${i}`}>
          <rect width="44" height="30" rx="6" />
          <path className="replica-bars" d="M10 11 V21 M18 11 V21 M26 11 V21 M34 11 V21" />
          <path className="replica-x" d="M14 8 L30 22 M30 8 L14 22" />
        </g>
      ))}
      <path className="failover" d="M90 66 C 110 52, 130 52, 150 66" />
    </svg>
  )
}

function ScalableArt() {
  return (
    <svg viewBox="0 0 240 120" className="pillar-art" aria-hidden="true">
      <polyline className="load-line ghost" points="6,52 40,50 70,44 100,34 130,28 160,18 190,12 234,6" />
      <polyline className="load-line" pathLength="100" points="6,52 40,50 70,44 100,34 130,28 160,18 190,12 234,6" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} className="pod" style={{ animationDelay: `${i * 0.45}s` }} x={22 + i * 34} y={72} width="24" height="22" rx="5" />
      ))}
      <text x="6" y="116" className="pillar-cap">pods</text>
    </svg>
  )
}

function MaintainableArt() {
  return (
    <svg viewBox="0 0 240 120" className="pillar-art" aria-hidden="true">
      <path className="g-main" d="M10 70 H230" />
      <path className="g-branch" pathLength="100" d="M50 70 C 70 70, 70 28, 96 28 H150 C 176 28, 176 70, 196 70" />
      <circle className="g-c c1" cx="50" cy="70" r="5" />
      <circle className="g-c c2" cx="96" cy="28" r="5" />
      <circle className="g-c c3" cx="123" cy="28" r="5" />
      <circle className="g-c c4" cx="150" cy="28" r="5" />
      <circle className="g-c merge" cx="196" cy="70" r="7" />
      <path className="g-check" pathLength="30" d="M188 94 l6 6 l12 -14" />
      <text x="58" y="18" className="pillar-cap">feat/…</text>
    </svg>
  )
}

export default function PillarArt({ id }: { id: 'reliable' | 'scalable' | 'maintainable' }) {
  if (id === 'reliable') return <ReliableArt />
  if (id === 'scalable') return <ScalableArt />
  return <MaintainableArt />
}
