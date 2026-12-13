# Sachin Prasad - Portfolio (v2)

Personal portfolio site built with React, TypeScript and Vite. It is organised into pages and reusable components.

## Getting started
```bash
npm install
npm run dev
```

Other scripts:
- `npm run build` - type-check and build for production
- `npm run lint` - run ESLint

## How the page is put together
- `src/components/background/` is a single full-viewport canvas that renders three "system design" scenes and cross-fades
  between them as you scroll (sections opt in with `data-scene` / `data-scene-strength`):
  - `architecture`: requests flow client → load balancer → autoscaled services → cache / replicated DB / queue, with retries,
    autoscaling and DB failover. The hero HUD (`SimHud`) controls traffic and injects failures.
  - `git`: feature branches fork, run CI, merge into `main` and get tagged.
  - `agents`: an orchestrator plans, fans out to RAG / SQL / web agents, a critic reviews, and the answer streams back.
- `src/lib/simStore.ts` connects the canvas simulation to React (metrics, logs, controls).
- Styles live in `src/styles/` (`theme.css` tokens + background layers, `layout.css`, `components.css`, `art.css`).
- `prefers-reduced-motion` renders a static frame instead of animating.
