import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ACTS, type ActId, experience, setActive } from './store'

const registry = new Map<string, ScrollTrigger>()

export function registerTrack(id: string, trigger: ScrollTrigger) {
  registry.set(id, trigger)
}

export function unregisterTrack(id: string, trigger: ScrollTrigger) {
  if (registry.get(id) === trigger) registry.delete(id)
  delete experience.progress[id]
  delete experience.dist[id]
}

/** Called once per GSAP tick: converts ScrollTrigger ranges into raw scene progress. */
export function updateTracks() {
  const y = window.scrollY
  const vh = window.innerHeight || 1
  registry.forEach((st, id) => {
    const length = Math.max(1, st.end - st.start)
    experience.progress[id] = (y - st.start) / length
    experience.dist[id] = (st.start - y) / vh
  })

  let active: ActId = 'atom'
  for (const act of ACTS) {
    const d = experience.dist[act]
    if (d !== undefined && d < 1) active = act
  }
  setActive(active)
}
