'use client'

import { MeshReflectorMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { clamp, damp, type Keyframe, keyframes, mulberry32, srange } from '@/lib/experience/math'
import { fbm3, ridged3 } from '@/lib/experience/noise'
import { experience, getDist, getProgress } from '@/lib/experience/store'
import { getGlowTexture } from '@/lib/experience/textures'
import { GlowSprite } from '../glow-sprite'

/**
 * Act II — The Drop. A dark faceted canyon with a floating sphere. The camera
 * sinks beneath the crags, a light streak passes, the sphere turns iridescent,
 * then hovers above a reflecting pool before sinking out of existence.
 */

const BLACK = new THREE.Color('#000000')

function createRock(seed: number, detail: number) {
  const geometry = new THREE.IcosahedronGeometry(1, detail)
  const pos = geometry.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize()
    const n = fbm3(v.x * 1.4 + seed, v.y * 1.4 + seed * 0.5, v.z * 1.4, 4)
    const r = ridged3(v.x * 2.6 + seed, v.y * 2.6, v.z * 2.6 - seed, 3)
    const d = 0.7 + n * 0.6 + r * 0.3
    pos.setXYZ(i, v.x * d, v.y * d, v.z * d)
  }
  geometry.computeVertexNormals()
  return geometry
}

type Rock = { geo: number; position: [number, number, number]; scale: [number, number, number]; rotation: [number, number, number] }

function layoutRocks(): Rock[] {
  const rand = mulberry32(11)
  const rocks: Rock[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const sx = 1.5 + rand() * 1.7
      const sy = 2.6 + rand() * 3.6
      rocks.push({
        geo: (i + (side > 0 ? 1 : 0)) % 3,
        position: [side * (1.9 + sx * 1.15 + rand() * 1.4), -2.4 + rand() * 2, 6 - i * 3.3 + rand() * 1.4],
        scale: [sx, sy, 1.4 + rand() * 1.6],
        rotation: [(rand() - 0.5) * 0.5, rand() * Math.PI * 2, side * (0.1 + rand() * 0.25)],
      })
    }
  }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1
    const s = 0.35 + rand() * 0.6
    rocks.push({
      geo: i % 3,
      position: [side * (1.5 + rand() * 3.5), -1.85, -9.5 - rand() * 6],
      scale: [s * 1.4, s * 0.6, s],
      rotation: [rand(), rand() * 6, rand() * 0.4],
    })
  }
  return rocks
}

const v3 = (x: number, y: number, z: number): [number, number, number] => [x, y, z]

const CAMERA: Keyframe[] = [
  { at: 0, v: v3(0, 2.4, 10) },
  { at: 0.12, v: v3(0, 2.0, 8.6) },
  { at: 0.3, v: v3(0, -0.4, 4) },
  { at: 0.55, v: v3(-0.5, -0.5, -1.4) },
  { at: 0.78, v: v3(0, -0.75, -4.8) },
  { at: 0.9, v: v3(0, -1.05, -5.6) },
]
const LOOK: Keyframe[] = [
  { at: 0, v: v3(0, 1.4, -2) },
  { at: 0.3, v: v3(0.2, 0.7, -7) },
  { at: 0.55, v: v3(0.4, -0.3, -9) },
  { at: 0.78, v: v3(0, -0.5, -12) },
  { at: 0.9, v: v3(0, -0.75, -12) },
]
const SPHERE: Keyframe[] = [
  { at: 0.12, v: v3(0, 1.45, -2) },
  { at: 0.3, v: v3(0.25, 0.75, -7.5) },
  { at: 0.55, v: v3(0.5, -0.35, -8.8) },
  { at: 0.78, v: v3(0, -0.45, -11.5) },
  { at: 0.95, v: v3(0, -0.5, -12) },
  { at: 1, v: v3(0, -3.4, -12) },
]
const SPHERE_SCALE: Keyframe[] = [
  { at: 0, v: v3(1.05, 0, 0) },
  { at: 0.3, v: v3(0.85, 0, 0) },
  { at: 0.55, v: v3(0.8, 0, 0) },
  { at: 0.78, v: v3(1.15, 0, 0) },
  { at: 0.95, v: v3(1.15, 0, 0) },
  { at: 1, v: v3(0, 0, 0) },
]

const sphereVertex = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const sphereFragment = /* glsl */ `
  uniform float uMix;
  uniform float uTime;
  uniform float uFade;
  varying vec3 vNormalW;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 v = normalize(vView);
    float facing = max(dot(n, v), 0.0);
    float fres = pow(1.0 - facing, 2.2);
    float top = smoothstep(0.25, 1.0, n.y);

    vec3 dark = vec3(0.01) + vec3(0.72, 0.75, 0.8) * pow(fres, 2.4) * 1.25 + vec3(0.3) * pow(top, 7.0) * 0.5;

    float w = n.x * 0.85 + n.y * 0.55 + sin(uTime * 0.6 + n.z * 3.0) * 0.25;
    vec3 rose = vec3(0.93, 0.34, 0.56);
    vec3 ice = vec3(0.6, 0.72, 1.0);
    vec3 lilac = vec3(0.72, 0.52, 0.98);
    vec3 irid = mix(rose, ice, smoothstep(-0.8, 0.8, w));
    irid = mix(irid, lilac, 0.3 + 0.25 * sin(w * 3.0 + uTime * 0.4));
    irid += vec3(1.0) * pow(fres, 3.0) * 0.55;
    irid += vec3(1.0) * pow(max(dot(n, normalize(vec3(-0.35, 0.7, 0.6))), 0.0), 22.0) * 0.8;

    gl_FragColor = vec4(mix(dark, irid, uMix) * uFade, 1.0);
  }
`

export default function DropScene() {
  const low = experience.quality === 'low'
  const { scene, camera } = useThree()

  const geometries = useMemo(() => [createRock(1.3, low ? 2 : 3), createRock(4.1, low ? 2 : 3), createRock(7.7, 2)], [low])
  const rocks = useMemo(() => layoutRocks(), [])
  const fog = useMemo(() => new THREE.Fog('#000000', 7, 34), [])
  const sphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sphereVertex,
        fragmentShader: sphereFragment,
        uniforms: { uMix: { value: 0 }, uTime: { value: 0 }, uFade: { value: 0 } },
      }),
    [],
  )

  const target = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const scaleV = useMemo(() => new THREE.Vector3(), [])

  const root = useRef<THREE.Group>(null!)
  const sphere = useRef<THREE.Mesh>(null!)
  const sphereLight = useRef<THREE.PointLight>(null!)
  const key = useRef<THREE.DirectionalLight>(null!)
  const rimA = useRef<THREE.DirectionalLight>(null!)
  const rimB = useRef<THREE.DirectionalLight>(null!)
  const ambient = useRef<THREE.AmbientLight>(null!)
  const streak = useRef<THREE.Group>(null!)
  const streakMat = useRef<THREE.MeshBasicMaterial>(null!)
  const water = useRef<THREE.Mesh>(null!)
  const streakGlow = useRef<THREE.MeshBasicMaterial>(null!)
  const sphereGlow = useRef<THREE.Sprite>(null!)
  const glowMap = useMemo(() => getGlowTexture(), [])

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose())
      sphereMaterial.dispose()
    },
    [geometries, sphereMaterial],
  )

  useFrame((state, dt) => {
    const p = getProgress('drop', -1)
    const dist = getDist('drop')
    const visible = dist < 1 && p < 1
    root.current.visible = visible
    if (!visible) return

    const isActive = experience.active === 'drop'
    if (isActive) {
      scene.background = BLACK
      scene.fog = fog
    }

    const fade = (1 - clamp(dist, 0, 1)) * (1 - srange(p, 0.965, 1))
    const irid = srange(p, 0.36, 0.56)

    key.current.intensity = 1.5 * fade
    rimA.current.intensity = 2.4 * fade
    rimB.current.intensity = 1.4 * fade
    ambient.current.intensity = 0.07 * fade

    keyframes(p, SPHERE, sphere.current.position)
    sphere.current.position.y += Math.sin(state.clock.elapsedTime * 0.9) * 0.05 * (experience.reducedMotion ? 0 : 1)
    keyframes(p, SPHERE_SCALE, scaleV)
    sphere.current.scale.setScalar(Math.max(0.0001, scaleV.x))
    sphere.current.visible = scaleV.x > 0.01
    sphereMaterial.uniforms.uMix.value = irid
    sphereMaterial.uniforms.uTime.value = state.clock.elapsedTime
    sphereMaterial.uniforms.uFade.value = fade

    sphereLight.current.position.copy(sphere.current.position)
    sphereLight.current.intensity = 9 * irid * fade * scaleV.x

    const streakIn = srange(p, 0.36, 0.44) * (1 - srange(p, 0.58, 0.66))
    streak.current.visible = streakIn > 0.01
    streak.current.position.set(1.4 + (p - 0.5) * 6, 0.9 - (p - 0.5) * 3, -6.2)
    streakMat.current.opacity = streakIn * fade
    streakGlow.current.opacity = streakIn * fade * 0.4

    sphereGlow.current.position.copy(sphere.current.position)
    sphereGlow.current.position.z -= 0.6
    sphereGlow.current.scale.setScalar(4.2 * scaleV.x)
    const glowMat = sphereGlow.current.material as THREE.SpriteMaterial
    glowMat.opacity = irid * fade * 0.35

    water.current.visible = p > 0.62

    if (isActive) {
      keyframes(p, CAMERA, target)
      keyframes(p, LOOK, look)
      target.x += experience.pointer.x * 0.25
      target.y += experience.pointer.y * 0.12
      const cam = camera as THREE.PerspectiveCamera
      cam.position.x = damp(cam.position.x, target.x, 4, dt)
      cam.position.y = damp(cam.position.y, target.y, 4, dt)
      cam.position.z = damp(cam.position.z, target.z, 4, dt)
      cam.up.set(0, 1, 0)
      if (cam.fov !== 38) {
        cam.fov = 38
        cam.updateProjectionMatrix()
      }
      cam.lookAt(look)
    }
  })

  return (
    <group ref={root} visible={false}>
      <ambientLight ref={ambient} intensity={0} />
      <directionalLight ref={key} position={[3, 9, 5]} color="#dfe6ee" intensity={0} />
      <directionalLight ref={rimA} position={[-3, 4, -16]} color="#ffffff" intensity={0} />
      <directionalLight ref={rimB} position={[5, 1, -14]} color="#c9d4ff" intensity={0} />
      <pointLight ref={sphereLight} color="#d05a9a" distance={8} decay={1.6} intensity={0} />

      {rocks.map((rock, i) => (
        <mesh key={i} geometry={geometries[rock.geo]} position={rock.position} scale={rock.scale} rotation={rock.rotation}>
          <meshStandardMaterial color="#4a4a4d" roughness={0.78} metalness={0.2} flatShading envMapIntensity={0.3} />
        </mesh>
      ))}

      <mesh ref={sphere} material={sphereMaterial}>
        <sphereGeometry args={[1, 96, 96]} />
      </mesh>

      <group ref={streak} rotation={[0, 0, 0.78]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.022, 4.6, 12]} />
          <meshBasicMaterial ref={streakMat} color="#e6dcff" transparent opacity={0} toneMapped={false} />
        </mesh>
        <mesh>
          <planeGeometry args={[0.7, 5.6]} />
          <meshBasicMaterial
            ref={streakGlow}
            map={glowMap}
            color="#a98bff"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <GlowSprite ref={sphereGlow} color="#d05a9a" scale={4} opacity={0} />

      <mesh ref={water} position={[0, -1.78, -14]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry args={[40, 30]} />
        <MeshReflectorMaterial
          resolution={low ? 256 : 512}
          mirror={0.8}
          blur={[200, 60]}
          mixBlur={0.6}
          mixStrength={2.2}
          depthScale={0.6}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#050506"
          metalness={0.6}
          roughness={0.45}
        />
      </mesh>
    </group>
  )
}
