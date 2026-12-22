/**
 * useBotAnimation.js
 * Hook React per sincronizzare Bot con AnimationController, SpeechService e EmotionExtractor.
 *
 * Usage:
 *   const { state, action, updateAction } = useBotAnimation()
 *   <div className={`bot ${action}`}>...</div>
 */

import { useState, useEffect } from 'react'
import { animationController } from '../services/animation/AnimationController'
import { speechService } from '../services/speech/SpeechService'
import { GestureMapper } from '../services/emotion/GestureMapper'

export function useBotAnimation() {
  const [state, setState] = useState(() => animationController.getState())
  const gestureMapper = new GestureMapper()

  useEffect(() => {
    // Inizializza SpeechService con callback per visemi + emozioni
    speechService.initialize({
      onStateChange: (speechState) => {
        const isSpeaking = speechState === 'speaking'
        const isPaused = speechState === 'paused'
        animationController.setSpeechState(isSpeaking, isPaused)
      },
      onVisemeChange: (viseme) => {
        animationController.setViseme(viseme)
      },
      onEmotionChange: (emotion) => {
        animationController.setEmotion(emotion, gestureMapper)
      }
    })

    // Setup preferredVoice
    const preferredVoice = speechService.getPreferredItalianVoice()
    if (preferredVoice) {
      speechService.setPreferredVoice(preferredVoice)
    }

    // Subscribe a cambiamenti dell'AnimationController
    const unsubscribe = animationController.subscribe((newState) => {
      setState(newState)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  return {
    state,
    action: state.action,
    expression: state.expression,
    gesture: state.gesture,
    bodyX: state.bodyX,
    isSpeaking: state.isSpeaking,
    isPaused: state.isPaused,
    viseme: state.viseme,
    emotion: state.emotion,

    // Helper methods
    setAction: (action) => animationController.setAction(action),
    setExpression: (expression) =>
      animationController.setExpression(expression),
    setGesture: (gesture) => animationController.setGesture(gesture),
    setBodyX: (percentX) => animationController.setBodyX(percentX),
    setViseme: (viseme) => animationController.setViseme(viseme),
    setEmotion: (emotion) => animationController.setEmotion(emotion, gestureMapper),
    speak: (text, options) => speechService.speak(text, options),
    cancel: () => speechService.cancel(),
    pause: () => speechService.pause(),
    resume: () => speechService.resume(),
    scheduleTransition: (fromAction, toAction, delayMs) =>
      animationController.scheduleTransition(fromAction, toAction, delayMs)
  }
}
