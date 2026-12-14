'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { projects } from '@/lib/content/site'
import { clamp, damp, lerp, range, srange } from '@/lib/experience/math'
import { experience, getDist, getProgress } from '@/lib/experience/store'
import { createPanelTexture, createProjectTexture, getGlowTexture, PANEL_VARIANTS } from '@/lib/experience/textures'

/**
 * Act III — Gyre. Concentric rings of website panels counter-rotate into a
 * tunnel. The camera flies in, the panels unfurl into a circular gallery
 * around a lit floor with the focused project floating in front, then
 * everything folds back into the tunnel and fades out.
 */

const RINGS = 16
const PER_RING = 14
const RADIUS = 2.7
const SPACING = 1.05
const PANEL_W = ((Math.PI * 2 * RADIUS) / PER_RING) * 0.94
const PANEL_H = PANEL_W / 1.6
const CENTER = new THREE.Vector3(0, 0, -9)
const BG = new THREE.Color('#050506')

const GALLERY_LAYERS = [
  { count: 88, rows: 4, radius: 8.5, y0: -0.9, dy: 1.35, scale: 1.55 },
  { count: RINGS * PER_RING - 88, rows: 5, radius: 13, y0: -1.2, dy: 1.6, scale: 1.75 },
]

type Panel = { ring: number; slot: number; variant: number; local: number; layer: number; col: number; row: number; cols: number }

function buildPanels() {
  const panels: Panel[] = []
  const counts = new Array(PANEL_VARIANTS).fill(0)
  let galleryIndex = 0
  for (let ring = 0; ring < RINGS; ring++) {
    for (let slot = 0; slot < PER_RING; slot++) {
      const variant = (ring * 3 + slot * 5) % PANEL_VARIANTS
      const layer = galleryIndex < GALLERY_LAYERS[0].count ? 0 : 1
      const k = layer === 0 ? galleryIndex : galleryIndex - GALLERY_LAYERS[0].count
      const cfg = GALLERY_LAYERS[layer]
      const cols = Math.ceil(cfg.count / cfg.rows)
      panels.push({ ring, slot, variant, local: counts[variant]++, layer, col: k % cols, row: Math.floor(k / cols), cols })
      galleryIndex++
    }
  }
  return { panels, counts }
}

export default function GyreScene() {
  const { scene, camera } = useThree()
  const { panels, counts } = useMemo(() => buildPanels(), [])
  const geometry = useMemo(() => new THREE.PlaneGeometry(PANEL_W, PANEL_H), [])
  const materials = useMemo(
    () =>
      Array.from(
        { length: PANEL_VARIANTS },
        (_, v) =>
          new THREE.MeshBasicMaterial({ map: createPanelTexture(v), side: THREE.DoubleSide, transparent: true, toneMapped: false }),
      ),
    [],
  )
  const projectTextures = useMemo(() => projects.map((p, i) => createProjectTexture(p, i)), [])
  const glowMap = useMemo(() => getGlowTexture(), [])
  const fog = useMemo(() => new THREE.Fog('#050506', 8, 30), [])

  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])
  const root = useRef<THREE.Group>(null!)
  const featured = useRef<THREE.Mesh>(null!)
  const featuredMat = useRef<THREE.MeshBasicMaterial>(null!)
  const floorMat = useRef<THREE.MeshBasicMaterial>(null!)
  const floorGlowMat = useRef<THREE.MeshBasicMaterial>(null!)
  const coreGlowMat = useRef<THREE.SpriteMaterial>(null!)
  const state = useRef({ spin: 0, shown: 0, featuredOpacity: 0 })

  const tmp = useMemo(
    () => ({
      tp: new THREE.Vector3(),
      gp: new THREE.Vector3(),
      tq: new THREE.Quaternion(),
      gq: new THREE.Quaternion(),
      q: new THREE.Quaternion(),
      p: new THREE.Vector3(),
      s: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      basis: new THREE.Matrix4(),
      x: new THREE.Vector3(),
      y: new THREE.Vector3(),
      z: new THREE.Vector3(),
      camTarget: new THREE.Vector3(),
      look: new THREE.Vector3(),
      lookTarget: new THREE.Vector3(),
    }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      materials.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
      projectTextures.forEach((t) => t.dispose())
    },
    [geometry, materials, projectTextures],
  )

  useFrame((frame, dt) => {
    const dist = getDist('gyre')
    const introP = getProgress('gyre-intro', -1)
    const projP = getProgress('projects', -1)
    const outP = getProgress('gyre-outro', -1)
    const visible = dist < 1 && outP < 1
    root.current.visible = visible
    if (!visible) return

    const isActive = experience.active === 'gyre'
    if (isActive) {
      scene.background = BG
      scene.fog = fog
    }

    const fade = (1 - clamp(dist, 0, 1)) * (1 - srange(outP, 0.85, 1))
    const fly = srange(introP, 0.4, 1)
    const back = srange(outP, 0.05, 0.6)
    let morph: number
    if (outP > 0) morph = 1 - srange(outP, 0, 0.45)
    else if (projP > 0) morph = 1
    else morph = srange(introP, 0.62, 1)

    const motion = experience.reducedMotion ? 0.15 : 1
    const flyBoost = Math.sin(fly * Math.PI) + Math.sin(back * Math.PI)
    state.current.spin += dt * (0.12 + flyBoost * 1.1) * motion
    const drift = frame.clock.elapsedTime * 0.012 * motion

    const { tp, gp, tq, gq, q, p, s, m, basis, x, y, z } = tmp
    for (let v = 0; v < PANEL_VARIANTS; v++) materials[v].opacity = fade

    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i]
      const mesh = meshes.current[panel.variant]
      if (!mesh) continue

      const dir = panel.ring % 2 === 0 ? 1 : -1
      const theta = (panel.slot / PER_RING) * Math.PI * 2 + state.current.spin * dir + panel.ring * 0.21
      const ct = Math.cos(theta)
      const st = Math.sin(theta)
      tp.set(ct * RADIUS, st * RADIUS, -panel.ring * SPACING)
      x.set(-st, ct, 0)
      y.set(0, 0, -1)
      z.crossVectors(x, y)
      basis.makeBasis(x, y, z)
      tq.setFromRotationMatrix(basis)

      const cfg = GALLERY_LAYERS[panel.layer]
      const phi = ((panel.col + (panel.row % 2) * 0.5) / panel.cols) * Math.PI * 2 + drift * (panel.layer ? -1 : 1)
      const sp = Math.sin(phi)
      const cp = Math.cos(phi)
      gp.set(CENTER.x + sp * cfg.radius, CENTER.y + cfg.y0 + panel.row * cfg.dy, CENTER.z - cp * cfg.radius)
      x.set(cp, 0, sp)
      y.set(0, 1, 0)
      z.crossVectors(x, y)
      basis.makeBasis(x, y, z)
      gq.setFromRotationMatrix(basis)

      const stagger = (panel.ring / RINGS) * 0.45
      const e = srange(morph, stagger, stagger + 0.55)
      p.lerpVectors(tp, gp, e)
      q.slerpQuaternions(tq, gq, e)
      s.setScalar(lerp(1, cfg.scale, e))
      m.compose(p, q, s)
      mesh.setMatrixAt(panel.local, m)
    }
    for (const mesh of meshes.current) if (mesh) mesh.instanceMatrix.needsUpdate = true

    // Featured project frame, cross-faded when the DOM focus changes.
    const gallery = projP > 0 && outP <= 0 ? srange(projP, 0, 0.04) : 0
    const st = state.current
    const wanted = experience.projectFocus
    const targetOpacity = st.shown === wanted ? gallery * fade : 0
    st.featuredOpacity = damp(st.featuredOpacity, targetOpacity, 6, dt)
    if (st.shown !== wanted && st.featuredOpacity < 0.03) {
      st.shown = wanted
      featuredMat.current.map = projectTextures[wanted]
      featuredMat.current.needsUpdate = true
    }
    featuredMat.current.opacity = st.featuredOpacity
    featured.current.visible = st.featuredOpacity > 0.01
    featured.current.position.set(0.7, 1.15 + Math.sin(frame.clock.elapsedTime * 0.7) * 0.06 * motion, CENTER.z - 2.2)
    featured.current.rotation.y = -0.12 + experience.pointer.x * 0.05
    featured.current.scale.setScalar(lerp(0.92, 1, st.featuredOpacity))

    floorMat.current.opacity = morph * fade
    floorGlowMat.current.opacity = morph * fade * 0.85
    coreGlowMat.current.opacity = (1 - morph) * fade * 0.9

    if (!isActive) return
    const { camTarget, look, lookTarget } = tmp
    const galleryCam = { x: 0, y: 0.35, z: CENTER.z + 4 }
    if (outP > 0) {
      camTarget.set(0, lerp(galleryCam.y, 0, back), lerp(galleryCam.z, 7.5, back))
      lookTarget.set(0, lerp(0.7, 0, back), lerp(CENTER.z - 6, -20, back))
    } else if (projP > 0) {
      camTarget.set(Math.sin(range(projP, 0, 1) * Math.PI * 2) * 0.25, galleryCam.y, galleryCam.z)
      lookTarget.set(0.3, 0.7, CENTER.z - 6)
    } else {
      camTarget.set(0, lerp(0, galleryCam.y, fly), lerp(7.5, galleryCam.z, fly))
      lookTarget.set(0, lerp(0, 0.7, fly), lerp(-20, CENTER.z - 6, fly))
    }
    camTarget.x += experience.pointer.x * 0.3
    camTarget.y += experience.pointer.y * 0.15

    const cam = camera as THREE.PerspectiveCamera
    cam.position.x = damp(cam.position.x, camTarget.x, 4, dt)
    cam.position.y = damp(cam.position.y, camTarget.y, 4, dt)
    cam.position.z = damp(cam.position.z, camTarget.z, 4, dt)
    look.x = damp(look.x, lookTarget.x, 4, dt)
    look.y = damp(look.y, lookTarget.y, 4, dt)
    look.z = damp(look.z, lookTarget.z, 4, dt)

    const roll = (Math.sin(fly * Math.PI) - Math.sin(back * Math.PI)) * 0.5 * motion
    cam.up.set(Math.sin(roll), Math.cos(roll), 0)
    const fov = 40 + flyBoost * 20
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    cam.lookAt(look)
  })

  return (
    <group ref={root} visible={false}>
      {materials.map((material, v) => (
        <instancedMesh
          key={v}
          ref={(el) => {
            meshes.current[v] = el
          }}
          args={[geometry, material, counts[v]]}
          frustumCulled={false}
        />
      ))}

      <mesh ref={featured} visible={false}>
        <planeGeometry args={[3.4, 2.125]} />
        <meshBasicMaterial ref={featuredMat} map={projectTextures[0]} transparent opacity={0} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[CENTER.x, -1.85, CENTER.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[16, 64]} />
        <meshBasicMaterial ref={floorMat} color="#07080d" transparent opacity={0} />
      </mesh>
      <mesh position={[CENTER.x, -1.83, CENTER.z + 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 11]} />
        <meshBasicMaterial
          ref={floorGlowMat}
          map={glowMap}
          color="#3c62ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <sprite position={[0, 0, -RINGS * SPACING - 1]} scale={5}>
        <spriteMaterial
          ref={coreGlowMat}
          map={glowMap}
          color="#3c62ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </sprite>
    </group>
  )
}
