/**
 * M8: Bot3DModel.jsx
 * Componente che carica e gestisce il modello 3D (GLB)
 * 
 * Features:
 * - Carica GLB via useGLTF (Drei)
 * - Espone morph target API
 * - Animate su state changes
 * - Placeholder fino a che non abbiamo il modello GLB reale
 */

import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

function PlaceholderBot({ meshRef }) {
  useEffect(() => {
    if (!meshRef.current) return
    meshRef.current.position.set(0, 0, 0)
  }, [meshRef])

  return (
    <group ref={meshRef}>
      {/* Head */}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#f9d5a4" />
      </mesh>

      {/* Body */}
      <mesh position={[0, 0.2, 0]}>
        <capsuleGeometry args={[0.2, 0.6, 8, 8]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>

      {/* Left Eye */}
      <mesh position={[-0.1, 0.95, 0.25]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Right Eye */}
      <mesh position={[0.1, 0.95, 0.25]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Left Pupil */}
      <mesh position={[-0.1, 0.95, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Right Pupil */}
      <mesh position={[0.1, 0.95, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Left Arm */}
      <mesh position={[-0.25, 0.4, 0]}>
        <capsuleGeometry args={[0.08, 0.5, 8, 8]} />
        <meshStandardMaterial color="#f9d5a4" />
      </mesh>

      {/* Right Arm */}
      <mesh position={[0.25, 0.4, 0]}>
        <capsuleGeometry args={[0.08, 0.5, 8, 8]} />
        <meshStandardMaterial color="#f9d5a4" />
      </mesh>
    </group>
  )
}

export function Bot3DModel({ meshRef }) {
  useEffect(() => {
    console.log('✅ M8: Bot3D Placeholder loaded')
    console.log('   Ready to load GLB from Blender')

    return () => {}
  }, [])

  return (
    <group>
      <PlaceholderBot meshRef={meshRef} />
    </group>
  )
}
