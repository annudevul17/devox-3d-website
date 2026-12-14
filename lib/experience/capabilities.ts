export type Capabilities = {
  webgl: boolean
  reducedMotion: boolean
  lowPower: boolean
}

export function detectCapabilities(): Capabilities {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let webgl = false
  try {
    const canvas = document.createElement('canvas')
    webgl = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    webgl = false
  }
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 4
  const lowPower = cores <= 4 || memory <= 4 || window.innerWidth < 768
  return { webgl, reducedMotion, lowPower }
}
