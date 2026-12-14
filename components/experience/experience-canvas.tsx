'use client'

import { Canvas } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ACTS, type ActId, experience, getDist } from '@/lib/experience/store'
import { gsap } from '@/lib/motion/gsap'
import { SharedEnvironment } from './shared-environment'

const AtomScene = lazy(() => import('./scenes/atom-scene'))
const DropScene = lazy(() => import('./scenes/drop-scene'))
const GyreScene = lazy(() => import('./scenes/gyre-scene'))

/** Viewports ahead of an act at which its scene code is fetched and mounted. */
const MOUNT_AHEAD = 2.5

type Mounted = Record<ActId, boolean>

export default function ExperienceCanvas() {
  const [mounted, setMounted] = useState<Mounted>({ atom: true, drop: false, gyre: false })
  const current = useRef(mounted)

  useEffect(() => {
    const check = () => {
      let changed = false
      const next = { ...current.current }
      for (const act of ACTS) {
        if (!next[act] && getDist(act) < MOUNT_AHEAD) {
          next[act] = true
          changed = true
        }
      }
      if (changed) {
        current.current = next
        setMounted(next)
      }
    }
    gsap.ticker.add(check)
    return () => gsap.ticker.remove(check)
  }, [])

  const low = experience.quality === 'low'

  return (
    <Canvas
      className="!fixed inset-0"
      dpr={low ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 35, near: 0.1, far: 220, position: [0, 0.35, 9] }}
      style={{ pointerEvents: 'none' }}
    >
      <SharedEnvironment />
      <Suspense fallback={null}>{mounted.atom && <AtomScene />}</Suspense>
      <Suspense fallback={null}>{mounted.drop && <DropScene />}</Suspense>
      <Suspense fallback={null}>{mounted.gyre && <GyreScene />}</Suspense>
    </Canvas>
  )
}
