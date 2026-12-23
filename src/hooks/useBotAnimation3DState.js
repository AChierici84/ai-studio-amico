/**
 * M8: useBotAnimation3DState.js
 * Hook React per sincronizzare Bot3D con AnimationController
 * 
 * Sottoscrive gli aggiornamenti dello stato da AnimationController
 * e li passa a useBotAnimation3D per le animazioni morph target
 */

import { useState, useEffect, useRef } from 'react'
import { animationController } from '../services/animation/AnimationController'

// M8: Wrapper globale che rimane iscritto per tutta la vita dell'app
let globalSubscriber = null

export function useBotAnimation3DState() {
  const initialState = animationController.getState()
  console.log('✅ M8: useBotAnimation3DState initialized with initial state:', initialState)
  
  const [animationState, setAnimationState] = useState(initialState)
  const subscriptionRef = useRef(null)

  useEffect(() => {
    console.log('✅ M8: useBotAnimation3DState useEffect running')
    console.log('   Current animationController state:', animationController.getState())
    
    // M8: Se il subscriber globale non esiste ancora, crealo subito
    if (!globalSubscriber) {
      console.log('🌍 M8: Creating global AnimationController subscriber')
      globalSubscriber = animationController.subscribe((newState) => {
        console.log(`🎬 M8: Animation state updated via global subscribe:`, {
          state: newState.state || newState.action,
          isSpeaking: newState.isSpeaking,
          expression: newState.expression,
          gesture: newState.gesture
        })
        // Update all subscribed components (we only have one, but keep the pattern)
        setAnimationState(newState)
      })
    }
    
    subscriptionRef.current = globalSubscriber
    console.log('✅ M8: Subscribed to AnimationController (global subscriber)')

    return () => {
      console.log('🧹 M8: useBotAnimation3DState cleanup')
      // Non unsubscrivere il global subscriber, rimane attivo
    }
  }, [])

  return animationState
}

