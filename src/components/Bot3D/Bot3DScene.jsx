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
import { PerspectiveCamera } from '@react-three/drei'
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

      {/* Il robot (1,7 unità) occupa i 3/4 dell'altezza del riquadro: è ciò che lo
          rende alto 3/4 della lavagna. Se cambi un valore, ricontrolla App.css */}
      <PerspectiveCamera makeDefault position={[0, 1.09, 5.33]} fov={24} />

      {/* Bot Model */}
      <Suspense fallback={null}>
        <Bot3DModel />
      </Suspense>
    </>
  )
}

export function Bot3DScene() {
  return (
    <div className="bot-3d-container">
      <Canvas
        flat /* niente tone mapping: colori fedeli al modello */
        style={{ pointerEvents: 'none' }} /* clic e rotella vanno alla lavagna sotto */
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
