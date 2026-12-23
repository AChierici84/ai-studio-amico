/**
 * M8: useBotAnimation3D.js
 * Hook per gestire le animazioni del bot 3D
 * Sincronizza state dell'AnimationController con morph targets 3D
 */

import { useEffect, useRef } from 'react'
import { MorphTargetController } from '../services/3d/MorphTargetController'

export function useBotAnimation3D(mesh, animationState) {
  const morphControllerRef = useRef(null)

  // Inizializza il controller quando il mesh è disponibile
  useEffect(() => {
    if (!mesh) {
      console.log('⚠️ M8: useBotAnimation3D - mesh not ready yet')
      return
    }

    console.log('✅ M8: useBotAnimation3D - mesh ready, initializing MorphTargetController')
    morphControllerRef.current = new MorphTargetController(mesh)
    console.log('✅ MorphTargetController initialized')

    return () => {
      morphControllerRef.current?.dispose()
      morphControllerRef.current = null
    }
  }, [mesh])

  // Sincronizza l'animazione con gli state changes
  useEffect(() => {
    if (!morphControllerRef.current) {
      console.log('⚠️ M8: morphController not ready yet, skipping animation update')
      return
    }

    if (!animationState) return

    console.log(`👁️ M8: Processing animation state:`, animationState, '- morphController ready:', !!morphControllerRef.current)
    console.log(`   viseme available: ${animationState.viseme}`)

    const { state, expression, gesture, emotion, visemes } = animationState

    // Aggiorna l'espressione
    if (expression) {
      console.log(`  → Setting expression: ${expression}`)
      morphControllerRef.current.setExpression(expression, 100, 300)
    }

    // Aggiorna il gesto corporeo
    if (gesture) {
      console.log(`  → Setting gesture: ${gesture}`)
      morphControllerRef.current.setGesture(gesture, 100, 300)
    }

    // Aggiorna l'emozione (mappa alle espressioni)
    if (emotion) {
      console.log(`  → Setting emotion: ${emotion}`)
      const emotionMap = {
        happy: 'happy',
        sad: 'sad',
        confused: 'confused',
        thinking: 'thinking',
        angry: 'angry',
        surprised: 'surprised',
        neutral: 'neutral'
      }
      const expr = emotionMap[emotion] || 'neutral'
      morphControllerRef.current.setExpression(expr, 100, 300)
    }

    // Aggiorna i visemi (lip-sync)
    if (visemes && visemes.length > 0) {
      console.log(`  → Setting ${visemes.length} visemes`)
      visemes.forEach(({ viseme, intensity }) => {
        morphControllerRef.current.setViseme(viseme, intensity)
      })
    }

    // M8: Aggiorna singolo visema dalla voce (CloudTTS lip-sync)
    if (animationState.viseme && animationState.viseme !== 'silence') {
      console.log(`  → Setting viseme from state: ${animationState.viseme}`)
      morphControllerRef.current.setViseme(animationState.viseme, 100)
    }

    // State-specific animation logic
    console.log(`  → State: ${state}`)
    switch (state) {
      case 'idle':
        // Breathing and blinking already handled by AnimationController
        morphControllerRef.current.setExpression('neutral', 100, 500)
        break

      case 'thinking':
        morphControllerRef.current.setExpression('thinking', 100, 300)
        morphControllerRef.current.setGesture('thinking', 50, 300)
        break

      case 'listening':
        morphControllerRef.current.setExpression('neutral', 100, 200)
        break

      case 'speaking':
        console.log(`    → Bot is SPEAKING!`)
        // Lip-sync handled via visemes parameter
        break

      case 'happy':
        morphControllerRef.current.setExpression('happy', 100, 300)
        morphControllerRef.current.setGesture('excited', 50, 300)
        break

      case 'confused':
        morphControllerRef.current.setExpression('confused', 100, 300)
        morphControllerRef.current.setGesture('shrugging', 30, 300)
        break

      default:
        morphControllerRef.current.reset(300)
    }
  }, [animationState])

  // Espone il controller nel window per testing
  useEffect(() => {
    if (morphControllerRef.current) {
      window.__bot3d_morphController = morphControllerRef.current
      console.log('🔧 MorphTargetController exposed at window.__bot3d_morphController')
    }

    return () => {
      delete window.__bot3d_morphController
    }
  }, [])

  return morphControllerRef.current
}
