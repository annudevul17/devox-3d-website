'use client'

import { type ReactNode, useEffect, useRef } from 'react'
import { srange } from '@/lib/experience/math'
import { getProgress } from '@/lib/experience/store'
import { gsap } from '@/lib/motion/gsap'
import { cn } from '@/lib/utils'

type ScrollCaptionProps = {
  track: string
  /** Track progress where the caption is fully visible. Use 0 / 1 to keep it visible before / after the track. */
  from: number
  to: number
  fade?: number
  shift?: number
  className?: string
  children: ReactNode
}

/** Fades content in and out against a scene track's progress, without React re-renders. */
export function ScrollCaption({ track, from, to, fade = 0.05, shift = 28, className, children }: ScrollCaptionProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tick = () => {
      const el = ref.current
      if (!el) return
      const p = getProgress(track, -1)
      const enter = from <= 0 ? (p < from - 1 ? 0 : 1) : srange(p, from - fade, from)
      const exit = to >= 1 ? 1 - srange(p, 1.02, 1.2) : 1 - srange(p, to, to + fade)
      const o = enter * exit
      const dir = enter < 1 ? 1 - enter : -(1 - exit)
      el.style.opacity = o.toFixed(3)
      el.style.transform = `translate3d(0, ${(dir * shift).toFixed(1)}px, 0)`
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
    }
    tick()
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [track, from, to, fade, shift])

  return (
    <div ref={ref} className={cn('pointer-events-auto will-change-transform', className)} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}
