import * as THREE from 'three'
import type { Project } from '@/lib/content/site'

const SANS = '"Helvetica Neue", Arial, sans-serif'
const SERIF = 'Georgia, "Times New Roman", serif'

function finish(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

let glow: THREE.Texture | null = null
/** Soft radial falloff used for additive glows (ember, streak, floor light). */
export function getGlowTexture() {
  if (glow) return glow
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  glow = finish(canvas)
  return glow
}

const PANEL_PALETTES = [
  { bg: '#B51F2B', fg: '#E7E2DF', ac: '#080808' },
  { bg: '#E7E2DF', fg: '#080808', ac: '#B51F2B' },
  { bg: '#171717', fg: '#E7E2DF', ac: '#B51F2B' },
  { bg: '#75151D', fg: '#E7E2DF', ac: '#E7E2DF' },
  { bg: '#101827', fg: '#d9e2ff', ac: '#5b7cff' },
  { bg: '#d6d1cc', fg: '#171717', ac: '#75151D' },
  { bg: '#080808', fg: '#E7E2DF', ac: '#B51F2B' },
  { bg: '#2b0c10', fg: '#f0d9d6', ac: '#e0524a' },
]
const PANEL_WORDS = ['Atlas', 'MERIDIAN', 'Halcyon', 'VESPER', 'Lumen', 'KINETIC', 'Noir', 'Orbit']

export const PANEL_VARIANTS = PANEL_PALETTES.length

function bars(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, count: number, color: string) {
  ctx.fillStyle = color
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = 0.32
    ctx.fillRect(x, y + i * 12, w * (i === count - 1 ? 0.6 : 1), 4)
  }
  ctx.globalAlpha = 1
}

/** Procedural "website screen" used as a gallery panel. Clearly labeled as a placeholder. */
export function createPanelTexture(variant: number) {
  const W = 512
  const H = 320
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const p = PANEL_PALETTES[variant % PANEL_PALETTES.length]
  const word = PANEL_WORDS[variant % PANEL_WORDS.length]

  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = p.fg
  ctx.font = `600 13px ${SANS}`
  ctx.fillText(word.toLowerCase(), 22, 30)
  ctx.globalAlpha = 0.5
  for (let i = 0; i < 4; i++) ctx.fillRect(W - 150 + i * 32, 24, 22, 3)
  ctx.globalAlpha = 1

  const layout = variant % 3
  if (layout === 0) {
    ctx.font = `italic 400 74px ${SERIF}`
    ctx.fillText(word, 22, 150)
    bars(ctx, 24, 182, 190, 4, p.fg)
    const gx = W - 220
    const grad = ctx.createLinearGradient(gx, 60, gx + 196, 290)
    grad.addColorStop(0, p.ac)
    grad.addColorStop(1, p.bg)
    ctx.fillStyle = grad
    ctx.fillRect(gx, 60, 196, 230)
  } else if (layout === 1) {
    ctx.textAlign = 'center'
    ctx.font = `800 82px ${SANS}`
    ctx.fillText(word.toUpperCase(), W / 2, 150)
    ctx.textAlign = 'left'
    ctx.fillStyle = p.ac
    for (let i = 0; i < 3; i++) ctx.fillRect(22 + i * 160, 200, 148, 96)
  } else {
    ctx.fillStyle = p.ac
    ctx.fillRect(0, 48, W * 0.45, H - 48)
    ctx.fillStyle = p.fg
    ctx.font = `400 54px ${SERIF}`
    ctx.fillText(word, W * 0.5, 130)
    bars(ctx, W * 0.5, 160, 200, 6, p.fg)
  }

  ctx.fillStyle = p.fg
  ctx.globalAlpha = 0.6
  ctx.font = `600 10px ${SANS}`
  ctx.fillText('PLACEHOLDER', 22, H - 16)
  ctx.globalAlpha = 1
  return finish(canvas)
}

/** Large featured frame for the focused placeholder project. */
export function createProjectTexture(project: Project, index: number) {
  const W = 1024
  const H = 640
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = project.bg
  ctx.fillRect(0, 0, W, H)
  const grad = ctx.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.45)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = project.fg
  ctx.globalAlpha = 0.25
  ctx.lineWidth = 2
  ctx.strokeRect(28, 28, W - 56, H - 56)
  ctx.globalAlpha = 1

  ctx.fillStyle = project.fg
  ctx.font = `600 20px ${SANS}`
  ctx.fillText(`0${index + 1} / ${project.discipline.toUpperCase()}`, 60, 80)
  ctx.font = `italic 400 168px ${SERIF}`
  ctx.fillText(project.title, 56, 380)
  ctx.font = `400 26px ${SANS}`
  ctx.globalAlpha = 0.75
  ctx.fillText('Placeholder frame — real case study pending', 60, 450)
  ctx.globalAlpha = 1

  ctx.fillStyle = project.fg
  ctx.fillRect(60, H - 110, 220, 2)
  ctx.font = `600 16px ${SANS}`
  ctx.fillText('DEVOX — SELECTED WORK', 60, H - 70)
  return finish(canvas)
}
