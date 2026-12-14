'use client'

import Lenis from 'lenis'
import { useEffect } from 'react'
import { experience } from '@/lib/experience/store'
import { updateTracks } from '@/lib/experience/tracks'
import { gsap, ScrollTrigger } from '@/lib/motion/gsap'

let lenisInstance: Lenis | null = null

export function scrollToTarget(target: string | number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration: 1.8 })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target })
  } else {
    document.querySelector(target)?.scrollIntoView()
  }
}

/** Drives Lenis from the GSAP ticker so ScrollTrigger, Lenis and the WebGL scenes share one clock. */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    experience.reducedMotion = reduced

    if (!reduced) {
      lenisInstance = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 })
      lenisInstance.on('scroll', ScrollTrigger.update)
    }

    const tick = (time: number) => {
      lenisInstance?.raf(time * 1000)
      updateTracks()
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onPointer = (e: PointerEvent) => {
      experience.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      experience.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onPointer)
      lenisInstance?.destroy()
      lenisInstance = null
    }
  }, [])

  return null
}
