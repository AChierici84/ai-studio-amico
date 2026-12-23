/**
 * useBotAnimation3D.js
 * Collega AnimationController al modello 3D.
 *
 * Lo stato viene letto a ogni frame direttamente dal controller, senza passare
 * dallo stato React: niente re-render e niente aggiornamenti persi.
 */

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { animationController } from '../services/animation/AnimationController'
import { speechService } from '../services/speech/SpeechService'
import { MorphTargetController } from '../services/3d/MorphTargetController'
import { getTargetWeights } from '../services/3d/botPose'

export function useBotAnimation3D(scene) {
  const morphs = useMemo(() => new MorphTargetController(scene), [scene])
  const arm = useMemo(() => scene.getObjectByName('Braccio_R'), [scene])
  const time = useRef({ now: 0, speechStart: null, speechCount: 0, nextBlink: 2 })

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const t = time.current
    t.now += rawDelta

    const { state } = animationController
    if (!state.isSpeaking) t.speechStart = null
    else if (t.speechStart === null) {
      t.speechStart = t.now
      t.speechCount += 1
    }

    const targets = getTargetWeights(state, {
      elapsed: t.speechStart === null ? 0 : t.now - t.speechStart,
      isGreeting: t.speechCount === 1, // il primo messaggio è il benvenuto
      lipSync: speechService.getLipSync()
    })

    // Respiro a riposo, oscillazione del braccio nel saluto, "vieni qui"
    if (targets.gesture_idle) targets.gesture_idle = 0.5 + 0.5 * Math.sin(t.now * 2)
    if (targets.gesture_beckoning) targets.gesture_beckoning = 0.9 + 0.1 * Math.sin(t.now * 7)
    if (arm) {
      const swing = targets.gesture_waving ? 0.16 * Math.sin(t.now * 9) : 0
      arm.rotation.z += (swing - arm.rotation.z) * (1 - Math.exp(-15 * delta))
    }

    // Battito di ciglia ogni 2-5 secondi (non se le palpebre sono già abbassate)
    if (t.now > t.nextBlink + 0.16) t.nextBlink = t.now + 2 + Math.random() * 3
    else if (t.now > t.nextBlink && !targets.expr_tired) targets.blink = 1

    morphs.update(targets, delta)
  })

  return morphs
}
