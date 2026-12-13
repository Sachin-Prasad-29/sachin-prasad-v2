const AGENTS = [
  { y: 26, name: 'rag', tool: 'qdrant' },
  { y: 75, name: 'sql', tool: 'postgres' },
  { y: 124, name: 'web', tool: 'search' },
]

/** Animated miniature of DocMind's tool-calling agent: orchestrator fans out to agents, agents call tools. */
export default function AgentMiniDiagram() {
  return (
    <svg viewBox="0 0 380 150" className="agent-mini" role="img" aria-label="Animated diagram: an orchestrator delegating to RAG, SQL and web agents, each calling its own tool">
      {/* edges */}
      <path className="am-edge" d="M26 75 H100" />
      {AGENTS.map((a) => (
        <g key={a.name}>
          <path className="am-edge" d={`M100 75 C 140 75, 150 ${a.y}, 200 ${a.y}`} />
          <path className="am-edge dashed" d={`M232 ${a.y} H318`} />
        </g>
      ))}

      {/* travelling messages */}
      <circle r="3" className="am-dot mint">
        <animateMotion dur="2.4s" repeatCount="indefinite" path="M26 75 H100" />
      </circle>
      {AGENTS.map((a, i) => (
        <g key={a.name}>
          <circle r="3" className="am-dot cyan">
            <animateMotion dur="2.4s" begin={`${0.5 + i * 0.18}s`} repeatCount="indefinite" path={`M100 75 C 140 75, 150 ${a.y}, 200 ${a.y}`} />
          </circle>
          <circle r="3" className="am-dot amber">
            <animateMotion dur="2.4s" begin={`${1.3 + i * 0.18}s`} repeatCount="indefinite" path={`M232 ${a.y} H318`} />
          </circle>
          <circle r="3" className="am-dot amber">
            <animateMotion dur="2.4s" begin={`${1.9 + i * 0.18}s`} repeatCount="indefinite" path={`M318 ${a.y} H232`} />
          </circle>
        </g>
      ))}

      {/* nodes */}
      <circle cx="14" cy="75" r="10" className="am-node user" />
      <text x="14" y="98" className="am-label">user</text>
      <polygon className="am-node orch" points="116,75 108,61 92,61 84,75 92,89 108,89" />
      <text x="100" y="108" className="am-label">orchestrator</text>
      {AGENTS.map((a) => (
        <g key={a.name}>
          <circle cx="216" cy={a.y} r="16" className="am-node agent" />
          <text x="216" y={a.y + 3} className="am-label in">{a.name}</text>
          <rect x="318" y={a.y - 11} width="52" height="22" rx="5" className="am-node tool" />
          <text x="344" y={a.y + 3} className="am-label in">{a.tool}</text>
        </g>
      ))}
    </svg>
  )
}
