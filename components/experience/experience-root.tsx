'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { detectCapabilities } from '@/lib/experience/capabilities'
import { experience, getProgress } from '@/lib/experience/store'
import { gsap } from '@/lib/motion/gsap'

const ExperienceCanvas = dynamic(() => import('./experience-canvas'), { ssr: false })

/**
 * Fixed layer behind the page. Renders the WebGL experience when supported;
 * otherwise a plain backdrop keeps text legible (light during the Atom act, dark after).
 */
export function ExperienceRoot() {
  const [webgl, setWebgl] = useState(false)
  const backdrop = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const caps = detectCapabilities()
    experience.quality = caps.lowPower ? 'low' : 'high'
    experience.reducedMotion = caps.reducedMotion
    setWebgl(caps.webgl)

    const tick = () => {
      if (!backdrop.current) return
      const light = experience.active === 'atom' && getProgress('atom-ramp', -1) < 0.5
      backdrop.current.dataset.tone = light ? 'light' : 'dark'
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div ref={backdrop} data-tone="light" className="experience-backdrop absolute inset-0" />
      {webgl && <ExperienceCanvas />}
    </div>
  )
}
