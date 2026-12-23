/**
 * Bot3DModel.jsx
 * Carica il GLB e lo anima. Il caricamento è gestito dal Suspense in Bot3DScene.
 */

import React, { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { animationController } from '../../services/animation/AnimationController'
import { useBotAnimation3D } from '../../hooks/useBotAnimation3D'

const MODEL_URL = '/models/bot-3d.glb'

export function Bot3DModel() {
  const { scene } = useGLTF(MODEL_URL)
  const morphs = useBotAnimation3D(scene)

  // API per le prove dalla console: window.__bot3d_scene.triggerGesture('waving')
  useEffect(() => {
    window.__bot3d_scene = {
      root: () => scene,
      triggerExpression: (name) => animationController.setExpression(name),
      triggerGesture: (name) => animationController.setGesture(name),
      triggerState: (name) => animationController.setAction(name),
      getState: () => animationController.getState(),
      getWeights: () => morphs.getState()
    }
    return () => {
      delete window.__bot3d_scene
    }
  }, [scene, morphs])

  return <primitive object={scene} position={[0, -0.5, 0]} scale={0.75} />
}

useGLTF.preload(MODEL_URL)
