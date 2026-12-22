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
import { BreathingIntensity } from '../services/breathing/BreathingIntensity'
import { MouthIntensityScaler } from '../services/mouth/MouthIntensityScaler' // M5 Phase 2
import { MicroExpressionScaler } from '../services/microexpressions/MicroExpressionScaler' // M5 Phase 3
import { GestureController } from '../services/gestures/GestureController' // M6 NEW

export function useBotAnimation() {
  const [state, setState] = useState(() => animationController.getState())
  const [breathingIntensity, setBreathingIntensity] = useState('medium') // M5
  const [mouthIntensity, setMouthIntensity] = useState({ intensity: 'medium', opacity: 0.86, scale: 1.0 }) // M5 Phase 2
  const [microExpressions, setMicroExpressions] = useState({ description: 'neutral' }) // M5 Phase 3
  const [gestures, setGestures] = useState({ description: 'Neutral' }) // M6 NEW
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
        
        // M5 Phase 2: Scale mouth intensity based on emotion confidence
        const currentState = animationController.getState()
        const mouthIntensityData = MouthIntensityScaler.getIntensity(currentState.emotionConfidence)
        setMouthIntensity(mouthIntensityData)
      },
      onEmotionChange: (emotionData) => {
        // M4: emotionData is now {emotion, confidence, score, details}
        // If confidence is auto-calculated from sentiment
        const emotion = emotionData.emotion || emotionData;
        const confidence = emotionData.confidence !== undefined ? emotionData.confidence : 0.5;
        const intensity = confidence > 0.7 ? 'high' : confidence > 0.4 ? 'medium' : 'low';
        
        animationController.setEmotion(emotion, gestureMapper, confidence, intensity);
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
      
      // M5: Ricalcola breathing intensity quando cambiano emotion o confidence
      const newBreathingIntensity = BreathingIntensity.getIntensity(
        newState.emotion,
        newState.emotionConfidence
      )
      setBreathingIntensity(newBreathingIntensity)
      
      // M5 Phase 2: Ricalcola mouth intensity basato su confidence
      const newMouthIntensity = MouthIntensityScaler.getIntensity(newState.emotionConfidence)
      setMouthIntensity(newMouthIntensity)
      
      // M5 Phase 3: Calcola micro-espressioni basate su emozione e confidenza
      const newMicroExpressions = MicroExpressionScaler.getMicroExpressions(
        newState.emotion,
        newState.emotionConfidence
      )
      setMicroExpressions(newMicroExpressions)
      
      // M6: Calcola gesti basati su emozione e confidenza (NEW)
      const newGestures = GestureController.getGestures(
        newState.emotion,
        newState.emotionConfidence
      )
      setGestures(newGestures)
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
    emotionIntensity: state.emotionIntensity,
    emotionConfidence: state.emotionConfidence,
    breathingIntensity: breathingIntensity,  // M5
    mouthIntensity: mouthIntensity,  // M5 Phase 2
    microExpressions: microExpressions,  // M5 Phase 3
    gestures: gestures,  // M6 NEW

    // Helper methods
    setAction: (action) => animationController.setAction(action),
    setExpression: (expression) =>
      animationController.setExpression(expression),
    setGesture: (gesture) => animationController.setGesture(gesture),
    setBodyX: (percentX) => animationController.setBodyX(percentX),
    setViseme: (viseme) => animationController.setViseme(viseme),
    setEmotion: (emotion, confidence = 0.5, intensity = 'auto') => 
      animationController.setEmotion(emotion, gestureMapper, confidence, intensity),
    speak: (text, options) => speechService.speak(text, options),
    cancel: () => speechService.cancel(),
    pause: () => speechService.pause(),
    resume: () => speechService.resume(),
    scheduleTransition: (fromAction, toAction, delayMs) =>
      animationController.scheduleTransition(fromAction, toAction, delayMs)
  }
}
