/**
 * M8: Bot3DModel.jsx
 * Componente che carica e gestisce il modello 3D (GLB)
 * 
 * Features:
 * - Carica GLB via useGLTF (Drei)
 * - Espone morph target API
 * - Animate su state changes
 * - Fallback al placeholder se GLB non trovato
 */

import React, { useEffect, useRef, useState, Suspense } from 'react'
import { useGLTF } from '@react-three/drei'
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

// Componente che carica il GLB
function GLBBot({ meshRef, onLoad }) {
  console.log('🔄 GLBBot: Loading GLB...')
  
  const gltf = useGLTF('models/bot-3d.glb')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (gltf && gltf.scene) {
      console.log('✅ GLB Model loaded!')
      console.log('   Scene:', gltf.scene)
      
      // Estrai i morph targets
      let morphTargets = []
      gltf.scene.traverse((node) => {
        if (node.morphTargetInfluences) {
          const targets = Object.keys(node.morphTargetDictionary || {})
          if (targets.length > 0) {
            console.log(`   Node: ${node.name}, Morph Targets:`, targets)
            morphTargets = morphTargets.concat(targets)
          }
        }
      })
      
      console.log('   Total Morph Targets:', morphTargets.length, morphTargets)
      
      meshRef.current = gltf.scene
      setLoaded(true)
      onLoad?.()  // Notifica il parent che il modello è caricato
    }
  }, [gltf, meshRef, onLoad])

  if (loaded) {
    console.log('📦 Rendering GLB model')
    return <primitive object={gltf.scene} position={[0, -0.5, 0]} scale={0.75} />
  }

  console.log('⏳ GLB still loading...')
  return null
}

export function Bot3DModel({ meshRef, onMeshReady }) {
  const [modelLoaded, setModelLoaded] = useState(false)

  useEffect(() => {
    console.log('🎨 M8: Bot3DModel component mounted')
    console.log('   modelLoaded:', modelLoaded)
    
    return () => {
      console.log('🧹 M8: Bot3DModel component unmounted')
    }
  }, [modelLoaded])

  return (
    <group>
      <Suspense fallback={<PlaceholderBot meshRef={meshRef} />}>
        <GLBBot 
          meshRef={meshRef}
          onLoad={() => {
            console.log('✨ M8: GLB loaded successfully, hiding placeholder')
            setModelLoaded(true)
            onMeshReady?.()  // M8: Notify parent that mesh is ready
          }}
        />
      </Suspense>
      
      {/* Mostra placeholder solo se GLB non ha caricato */}
      {!modelLoaded && (
        <PlaceholderBot meshRef={meshRef} />
      )}
    </group>
  )
}
