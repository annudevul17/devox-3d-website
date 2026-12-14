'use client'

import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { getGlowTexture } from '@/lib/experience/textures'

type GlowSpriteProps = ThreeElements['sprite'] & { color: string; opacity?: number }

export function GlowSprite({ color, opacity = 1, ...props }: GlowSpriteProps) {
  const map = useMemo(() => getGlowTexture(), [])
  return (
    <sprite {...props}>
      <spriteMaterial
        map={map}
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  )
}
