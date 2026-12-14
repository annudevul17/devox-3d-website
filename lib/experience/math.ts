import type { Vector3 } from 'three'

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** Linear 0..1 position of p inside [a, b]. */
export const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
/** Smoothstepped 0..1 position of p inside [a, b]. */
export const srange = (p: number, a: number, b: number) => smooth(range(p, a, b))

export type Vec3 = [number, number, number]
export type Keyframe = { at: number; v: Vec3 }

/** Smoothly interpolates a Vector3 along scroll keyframes (sorted by `at`). */
export function keyframes(p: number, frames: Keyframe[], out: Vector3) {
  if (p <= frames[0].at) return out.set(...frames[0].v)
  const last = frames[frames.length - 1]
  if (p >= last.at) return out.set(...last.v)
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i]
    const b = frames[i + 1]
    if (p >= a.at && p <= b.at) {
      const t = smooth((p - a.at) / (b.at - a.at))
      return out.set(lerp(a.v[0], b.v[0], t), lerp(a.v[1], b.v[1], t), lerp(a.v[2], b.v[2], t))
    }
  }
  return out
}

/** Frame-rate independent damping toward a target. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt))

export function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
