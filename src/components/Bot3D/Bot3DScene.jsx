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

import React, { Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
import { Bot3DModel } from './Bot3DModel'
import { useBotAnimation3D } from '../../hooks/useBotAnimation3D'
import { useBotAnimation3DState } from '../../hooks/useBotAnimation3DState' // M8: NEW
import { animationController } from '../../services/animation/AnimationController' // M8: Import directly

function SceneContent() {
  const meshRef = useRef(null)
  const [meshReady, setMeshReady] = React.useState(false)  // M8: Track when mesh is ready
  
  // Sottoscrivi AnimationController per ricevere aggiornamenti stato
  const animationState = useBotAnimation3DState()

  // Integra hook per animazioni 3D
  const morphController = useBotAnimation3D(meshRef.current, animationState)

  // Esponi l'API per testing nel browser console
  useEffect(() => {
    // Log che il componente è montato
    console.log('✅ M8: SceneContent component mounted')
    console.log('   meshRef:', meshRef)
    console.log('   meshReady:', meshReady)
    console.log('   morphController:', morphController)
    console.log('   animationState:', animationState)
    
    const sceneAPI = {
      meshRef,
      morphController,
      animationState,
      meshReady,
      triggerExpression: (expr, duration = 300) => {
        console.log(`🎭 Triggering expression: ${expr}`)
        animationController.setExpression(expr)
      },
      triggerGesture: (gesture, duration = 300) => {
        console.log(`👋 Triggering gesture: ${gesture}`)
        animationController.setGesture(gesture)
      },
      triggerState: (state) => {
        console.log(`🤖 Triggering state: ${state}`)
        animationController.setState(state)
      },
      getState: () => animationState
    }
    
    window.__bot3d_scene = sceneAPI
    console.log('🔧 M8: Scene API exposed at window.__bot3d_scene')
    console.log('   Usage: window.__bot3d_scene.triggerExpression("happy")')
    console.log('   Current state:', animationState)

    return () => {
      console.log('🧹 M8: SceneContent component unmounted')
      delete window.__bot3d_scene
    }
  }, [animationState, morphController, meshReady])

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

      {/* Camera - lowered to show more bottom space */}
      <PerspectiveCamera makeDefault position={[0, 0.5, 3]} fov={50} />

      {/* Bot Model */}
      <Bot3DModel meshRef={meshRef} onMeshReady={() => setMeshReady(true)} />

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
        camera={{ position: [0, 0.5, 3], fov: 50 }}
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
