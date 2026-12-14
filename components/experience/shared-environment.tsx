'use client'

import { Environment, Lightformer } from '@react-three/drei'

/** One procedural studio environment shared by every scene, so no HDR files are fetched. */
export function SharedEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
      <Lightformer intensity={1.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[4, 8, 1]} />
      <Lightformer intensity={1.1} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[4, 8, 1]} />
      <Lightformer intensity={0.8} position={[0, 1, 8]} rotation-y={Math.PI} scale={[10, 3, 1]} />
      <Lightformer intensity={3} color="#ff5a36" position={[0, -5, 2]} rotation-x={-Math.PI / 2} scale={[6, 1.5, 1]} />
      <Lightformer form="ring" intensity={2} color="#9fb4ff" position={[-4, 3, -6]} scale={2.5} />
    </Environment>
  )
}
