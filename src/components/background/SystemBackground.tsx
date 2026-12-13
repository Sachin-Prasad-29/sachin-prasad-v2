import { useEffect, useRef } from 'react'
import { simStore, type SceneId } from '../../lib/simStore'
import { drawGlow, readPalette } from './draw'
import { createAgentsScene } from './scenes/agents'
import { createArchitectureScene } from './scenes/architecture'
import { createGitScene } from './scenes/git'
import type { Env, Scene } from './types'

/**
 * Full-viewport canvas that renders one "system design" scene per page section
 * (see the `data-scene` attribute on sections) and cross-fades between them while scrolling.
 */
export default function SystemBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const env: Env = {
      w: window.innerWidth,
      h: window.innerHeight,
      palette: readPalette(),
      mouse: { x: -999, y: -999, active: false },
      compact: window.innerWidth < 900,
    }
    const scenes: Scene[] = [createArchitectureScene(), createGitScene(), createAgentsScene()]
    const weights: Record<SceneId, number> = { architecture: 0, git: 0, agents: 0 }
    let target: SceneId = 'architecture'
    let strength = 1
    let dpr = 1
    let raf = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      env.w = window.innerWidth
      env.h = window.innerHeight
      env.compact = env.w < 900
      canvas.width = Math.round(env.w * dpr)
      canvas.height = Math.round(env.h * dpr)
      canvas.style.width = `${env.w}px`
      canvas.style.height = `${env.h}px`
      scenes.forEach((s) => s.resize(env))
    }

    const pickTarget = () => {
      const line = env.h * 0.4
      let found: HTMLElement | null = null
      document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= line && r.bottom > line) found = el
      })
      const el = found as HTMLElement | null
      if (!el) return
      target = (el.dataset.scene as SceneId) ?? target
      strength = parseFloat(el.dataset.sceneStrength ?? '0.5') * (env.compact ? 0.4 : 1)
      simStore.setScene(target)
    }

    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, env.w, env.h)
      for (const s of scenes) {
        const wgt = weights[s.id]
        if (wgt > 0.01) s.draw(ctx, wgt, env)
      }
      if (env.mouse.active && !reduced) {
        ctx.globalAlpha = 1
        drawGlow(ctx, env.palette, env.palette.mint, env.mouse.x, env.mouse.y, 150, env.palette.isLight ? 0.1 : 0.13)
      }
    }

    const syncTheme = () => {
      const light = document.body.classList.contains('light-theme')
      if (light !== env.palette.isLight) {
        env.palette = readPalette()
        return true
      }
      return false
    }

    resize()
    // pre-simulate so the first paint already looks alive
    for (const s of scenes) for (let i = 0; i < s.warm / 0.1; i++) s.update(0.1, env)
    simStore.clearLogs()
    simStore.log('cluster ready · 3 pods behind the load balancer', 'ok')
    pickTarget()

    if (reduced) {
      // static render: no animation loop, just repaint when something changes
      for (const s of scenes) weights[s.id] = s.id === target ? strength : 0
      render()
      const repaint = () => {
        pickTarget()
        syncTheme()
        for (const s of scenes) weights[s.id] = s.id === target ? strength : 0
        render()
      }
      const onResize = () => { resize(); repaint() }
      window.addEventListener('scroll', repaint, { passive: true })
      window.addEventListener('resize', onResize)
      const mo = new MutationObserver(repaint)
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] })
      return () => {
        window.removeEventListener('scroll', repaint)
        window.removeEventListener('resize', onResize)
        mo.disconnect()
      }
    }

    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) { last = now; return }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      syncTheme()
      const k = Math.min(1, dt * 3)
      for (const s of scenes) {
        weights[s.id] += ((s.id === target ? strength : 0) - weights[s.id]) * k
        if (weights[s.id] > 0.01) s.update(dt, env)
      }
      render()
    }
    raf = requestAnimationFrame(frame)

    let scrollQueued = false
    const onScroll = () => {
      if (scrollQueued) return
      scrollQueued = true
      requestAnimationFrame(() => { scrollQueued = false; pickTarget() })
    }
    const onMove = (e: PointerEvent) => {
      env.mouse.x = e.clientX
      env.mouse.y = e.clientY
      env.mouse.active = e.pointerType === 'mouse'
    }
    const onLeave = () => { env.mouse.active = false }
    const onResize = () => { resize(); pickTarget() }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="system-bg" aria-hidden="true" />
}
