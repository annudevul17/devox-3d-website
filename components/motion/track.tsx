'use client'

import { type ComponentPropsWithoutRef, useEffect, useRef } from 'react'
import { registerTrack, unregisterTrack } from '@/lib/experience/tracks'
import { ScrollTrigger } from '@/lib/motion/gsap'

type TrackProps = ComponentPropsWithoutRef<'div'> & { trackId: string }

/** Registers its element as a named scroll range that WebGL scenes can read. */
export function Track({ trackId, children, ...rest }: TrackProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const trigger = ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom' })
    registerTrack(trackId, trigger)
    return () => {
      unregisterTrack(trackId, trigger)
      trigger.kill()
    }
  }, [trackId])

  return (
    <div ref={ref} data-track={trackId} {...rest}>
      {children}
    </div>
  )
}
