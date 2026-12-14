'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { damp, keyframes, lerp, range, srange } from '@/lib/experience/math'
import { fbm3, ridged3 } from '@/lib/experience/noise'
import { experience, getProgress } from '@/lib/experience/store'
import { GlowSprite } from '../glow-sprite'

/**
 * Act I — Atom. Glossy black core with an ember glow, two orbital bands
 * (iridescent metal + glass) over a snowfield. Scroll tilts the orbit,
 * releases the core upward, then a diagonal black ramp sweeps the frame.
 */

const SNOW = new THREE.Color('#d6d6d5')
const INK = new THREE.Color('#080808')

function createTerrain(low: boolean) {
  const geometry = new THREE.PlaneGeometry(170, 90, low ? 140 : 240, low ? 70 : 130)
  geometry.rotateX(-Math.PI / 2)
  const pos = geometry.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const far = range(-z, -15, 45)
    const valley = 1 - Math.exp(-(x * x) / (2 * 20 * 20)) * 0.5
    const peaks = ridged3(x * 0.032, 0.5, z * 0.032 + 7, 5) * 20 * far * far * valley
    const hills = fbm3(x * 0.07, 2.1, z * 0.07, 4) * 3.2 * far
    const drifts = fbm3(x * 0.22, 4.7, z * 0.22, 3) * 0.7
    pos.setY(i, peaks + hills + drifts)
  }
  geometry.computeVertexNormals()
  return geometry
}

function createBand(radius: number, tube: number, stretch: number) {
  const geometry = new THREE.TorusGeometry(radius, tube, 48, 220)
  geometry.scale(1, 1, stretch)
  return geometry
}

const CAMERA_PATH = [
  { at: 0, v: [0, 0.35, 9] as [number, number, number] },
  { at: 0.45, v: [0.35, 0.15, 8.3] as [number, number, number] },
  { at: 1, v: [0, -0.35, 8.6] as [number, number, number] },
]

export default function AtomScene() {
  const low = experience.quality === 'low'
  const { scene, camera } = useThree()

  const terrain = useMemo(() => createTerrain(low), [low])
  const bandA = useMemo(() => createBand(2.05, 0.1, 2.6), [])
  const bandB = useMemo(() => createBand(2.5, 0.05, 5.2), [])
  const fog = useMemo(() => new THREE.Fog(SNOW.clone(), 18, 95), [])
  const bg = useMemo(() => new THREE.Color(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(0, 0.15, 0), [])

  const root = useRef<THREE.Group>(null!)
  const orb = useRef<THREE.Group>(null!)
  const ringA = useRef<THREE.Mesh>(null!)
  const ringB = useRef<THREE.Mesh>(null!)
  const ramp = useRef<THREE.Mesh>(null!)
  const parallax = useRef({ x: 0, y: 0 })

  useEffect(
    () => () => {
      terrain.dispose()
      bandA.dispose()
      bandB.dispose()
    },
    [terrain, bandA, bandB],
  )

  useFrame((state, dt) => {
    const orbitP = Math.max(0, getProgress('atom-orbit', 0))
    const rampP = range(getProgress('atom-ramp', -1), 0, 1)
    const visible = rampP < 1
    root.current.visible = visible

    if (experience.active === 'atom') {
      bg.copy(SNOW).lerp(INK, srange(rampP, 0.7, 0.98))
      fog.color.copy(bg)
      scene.background = bg
      scene.fog = fog
    }
    if (!visible) return

    const t = state.clock.elapsedTime * (experience.reducedMotion ? 0 : 1)
    const heroP = srange(orbitP, 0, 0.45)
    const introP = srange(orbitP, 0.4, 1)

    orb.current.position.set(
      lerp(0, -0.25, introP),
      lerp(0, 3.0, introP) + Math.sin(t * 0.8) * 0.06,
      lerp(0, -0.6, introP),
    )
    orb.current.rotation.y = t * 0.15

    ringA.current.position.set(lerp(0, -1.55, introP), lerp(0, -1.45, introP), lerp(0, 1.4, introP))
    ringA.current.rotation.set(
      lerp(0.15, 1.0, heroP) + introP * 0.2 + Math.sin(t * 0.35) * 0.07,
      lerp(0.6, -0.45, heroP) + t * 0.12,
      lerp(0.12, 0.55, heroP) + introP * 0.25,
    )

    const bScale = 1 - srange(orbitP, 0.45, 0.85)
    ringB.current.visible = bScale > 0.01
    ringB.current.scale.setScalar(Math.max(0.001, bScale))
    ringB.current.position.set(lerp(0, 1.8, 1 - bScale), lerp(0, 2.2, 1 - bScale), 0)
    ringB.current.rotation.set(
      lerp(Math.PI / 2 - 0.12, 0.25, heroP) + Math.cos(t * 0.3) * 0.06,
      -t * 0.1,
      lerp(0.05, -0.7, heroP),
    )

    // Diagonal ramp: its top edge sweeps from below the frame until it covers it.
    ramp.current.visible = rampP > 0.001
    ramp.current.position.y = lerp(-10, 4.6, srange(rampP, 0, 1)) - 10

    keyframes(orbitP, CAMERA_PATH, target)
    target.z -= srange(rampP, 0, 1) * 1.2
    const aspect = (camera as THREE.PerspectiveCamera).aspect
    if (aspect < 1) target.multiplyScalar(1 + (1 - aspect) * 1.1)
    parallax.current.x = damp(parallax.current.x, experience.pointer.x, 2.5, dt)
    parallax.current.y = damp(parallax.current.y, experience.pointer.y, 2.5, dt)
    target.x += parallax.current.x * 0.35
    target.y += parallax.current.y * 0.2

    if (experience.active === 'atom') {
      const cam = camera as THREE.PerspectiveCamera
      cam.position.x = damp(cam.position.x, target.x, 5, dt)
      cam.position.y = damp(cam.position.y, target.y, 5, dt)
      cam.position.z = damp(cam.position.z, target.z, 5, dt)
      cam.up.set(0, 1, 0)
      if (cam.fov !== 35) {
        cam.fov = 35
        cam.updateProjectionMatrix()
      }
      cam.lookAt(look)
    }
  })

  return (
    <group ref={root}>
      <hemisphereLight args={['#ffffff', '#a9a9a9', 1.3]} />
      <directionalLight position={[-6, 10, 7]} intensity={2.4} color="#fffaf4" />
      <directionalLight position={[5, 3, -6]} intensity={0.8} color="#dfe6ff" />

      <mesh geometry={terrain} position={[0, -3.4, -32]}>
        <meshStandardMaterial color="#f3f3f2" roughness={0.94} metalness={0} />
      </mesh>

      <group ref={orb}>
        <mesh>
          <sphereGeometry args={[1.15, 96, 96]} />
          <meshPhysicalMaterial
            color="#050505"
            roughness={0.16}
            metalness={0.35}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={1.3}
          />
        </mesh>
        <pointLight position={[0.3, -1.5, 1.1]} color="#ff4b26" intensity={14} distance={4} decay={2} />
        <GlowSprite color="#ff5a24" position={[0.32, -0.82, 0.92]} scale={0.75} opacity={0.95} />
        <GlowSprite color="#B51F2B" position={[0.32, -0.9, 0.85]} scale={1.6} opacity={0.45} />
      </group>

      <mesh ref={ringA} geometry={bandA}>
        <meshPhysicalMaterial
          color="#140b1a"
          metalness={1}
          roughness={0.18}
          iridescence={1}
          iridescenceIOR={1.8}
          iridescenceThicknessRange={[250, 900]}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>
      <mesh ref={ringB} geometry={bandB}>
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={1}
          thickness={0.6}
          roughness={0.05}
          ior={1.45}
          iridescence={0.8}
          iridescenceIOR={1.4}
          envMapIntensity={1.4}
        />
      </mesh>

      <group position={[0, 0, 3.2]} rotation={[0, 0, -0.42]}>
        <group rotation={[0.32, 0, 0]}>
          <mesh ref={ramp} position={[0, -14, -3]}>
            <boxGeometry args={[34, 20, 6]} />
            <meshStandardMaterial color="#0a0a0a" roughness={0.36} metalness={0.15} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
