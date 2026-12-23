/**
 * M8: Bot3DScene.jsx
 * Scene setup per Three.js Canvas
 * 
 * Features:
 * - Lighting setup
 * - Camera configuration
 * - Performance optimization
 * - Animation controller integration
 */

import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
import { Bot3DModel } from './Bot3DModel'

function SceneContent() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.7} />
      <directionalLight
        position={[-2, 4, 5]}
        intensity={1.9}
      />
      <pointLight position={[-5, 3, -5]} intensity={0.3} />

      {/* Camera - lowered to show more bottom space */}
      <PerspectiveCamera makeDefault position={[0, 0.5, 3]} fov={50} />

      {/* Bot Model */}
      <Suspense fallback={null}>
        <Bot3DModel />
      </Suspense>

      {/* Development: Orbit Controls (disable in production) */}
      {import.meta.env.DEV && (
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          enableRotate={true}
        />
      )}
    </>
  )
}

export function Bot3DScene() {
  return (
    <div className="bot-3d-container">
      <Canvas
        flat /* niente tone mapping: colori fedeli al modello */
        camera={{ position: [0, 0.5, 3], fov: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
        dpr={Math.min(window.devicePixelRatio, 2)}
      >
        <SceneContent />
      </Canvas>
    </div>
  )
}
