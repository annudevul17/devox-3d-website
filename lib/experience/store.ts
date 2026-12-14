export type ActId = 'atom' | 'drop' | 'gyre'
export type Quality = 'high' | 'low'

export const ACTS: ActId[] = ['atom', 'drop', 'gyre']

/**
 * Mutable, render-free state shared between the DOM scroll layer and the
 * WebGL scenes. Scenes read it inside useFrame so scrolling never triggers
 * React re-renders.
 */
export const experience = {
  /** Raw progress per track: 0 when its top meets the viewport top, 1 when its bottom meets the viewport bottom. Can exceed 0..1. */
  progress: {} as Record<string, number>,
  /** Distance of a track's top from the viewport top, in viewport heights. */
  dist: {} as Record<string, number>,
  active: 'atom' as ActId,
  pointer: { x: 0, y: 0 },
  projectFocus: 0,
  reducedMotion: false,
  quality: 'high' as Quality,
}

export function getProgress(id: string, fallback = -1) {
  return experience.progress[id] ?? fallback
}

export function getDist(id: string, fallback = 99) {
  return experience.dist[id] ?? fallback
}

type Listener = (active: ActId) => void
const listeners = new Set<Listener>()

export function setActive(next: ActId) {
  if (next === experience.active) return
  experience.active = next
  listeners.forEach((listener) => listener(next))
}

export function subscribeActive(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
