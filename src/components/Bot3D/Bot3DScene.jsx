/**
 * M8: Bot3DScene.jsx
 * Scene setup per Three.js Canvas
 * 
 * Features:
 * - Lighting setup
 * - Camera configuration
 * - Placeholder model (until GLB is ready)
 * - Performance optimization
 * - Animation controller integration
 */

import React, { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
import { Bot3DModel } from './Bot3DModel'
import { useBotAnimation3D } from '../../hooks/useBotAnimation3D'

function SceneContent() {
  const meshRef = useRef(null)
  const [animationState, setAnimationState] = useState({
    state: 'idle',
    expression: 'neutral',
    gesture: 'idle'
  })

  // Integra hook per animazioni 3D
  const morphController = useBotAnimation3D(meshRef.current, animationState)

  // Esponi l'API per testing nel browser console
  useEffect(() => {
    window.__bot3d_scene = {
      meshRef,
      setAnimationState,
      morphController,
      triggerExpression: (expr, duration = 300) => {
        setAnimationState((prev) => ({
          ...prev,
          expression: expr
        }))
      },
      triggerGesture: (gesture, duration = 300) => {
        setAnimationState((prev) => ({
          ...prev,
          gesture
        }))
      },
      triggerState: (state) => {
        setAnimationState((prev) => ({
          ...prev,
          state
        }))
      }
    }

    console.log('🔧 M8: Scene API exposed at window.__bot3d_scene')
    console.log('   Usage: window.__bot3d_scene.triggerExpression("happy")')

    return () => {
      delete window.__bot3d_scene
    }
  }, [morphController])

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        castShadow
      />
      <pointLight position={[-5, 3, -5]} intensity={0.3} />

      {/* Camera */}
      <PerspectiveCamera makeDefault position={[0, 1, 3]} fov={50} />

      {/* Bot Model */}
      <Bot3DModel meshRef={meshRef} />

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
        camera={{ position: [0, 1, 3], fov: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
        dpr={Math.min(window.devicePixelRatio, 2)}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
