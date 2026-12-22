/**
 * src/components/Bot/Bot.jsx
 * Bot refactorizzato per usare AnimationController e SpeechService.
 *
 * Il bot si muove ancora sul bordo inferiore della lavagna
 * e le animazioni sono sincronizzate con il ciclo di vita TTS reale.
 * Visemi animati in tempo reale durante la sintesi vocale.
 * Emozioni + gesti sincronizzati con il contenuto del messaggio.
 */

import React, { useEffect, useRef } from 'react'
import { useBotAnimation } from '../../hooks/useBotAnimation'
import { BotFace } from './BotFace'
import { BotBreathing } from './BotBreathing'
import '../Bot.css'

function Bot({ action = 'idle' }) {
  const {
    state,
    setAction,
    setBodyX,
    scheduleTransition,
    isSpeaking,
    viseme,
    emotion,
    emotionIntensity,
    emotionConfidence,
    breathingIntensity,  // M5
    mouthIntensity,  // M5 Phase 2
    microExpressions,  // M5 Phase 3
    gestures  // M6 NEW
  } = useBotAnimation()

  const movementLoopRef = useRef(null)

  // Sincronizza action prop con AnimationController
  useEffect(() => {
    if (action && action !== state.action) {
      setAction(action)
    }
  }, [action])

  // Movimento orizzontale del corpo
  useEffect(() => {
    // Non muovere il robot mentre parla
    if (isSpeaking) {
      return
    }

    const run = () => {
      // Pausa tra uno spostamento e il successivo
      const pauseMs = 1200 + Math.random() * 2200

      movementLoopRef.current = setTimeout(() => {
        // Nuova posizione sul bordo inferiore della lavagna
        setBodyX(Math.random() * 80 + 5) // da 5% a 85%

        // Tempo di percorrenza prima della prossima pausa
        movementLoopRef.current = setTimeout(run, 1700)
      }, pauseMs)
    }

    run()

    return () => {
      if (movementLoopRef.current) {
        clearTimeout(movementLoopRef.current)
      }
    }
  }, [isSpeaking, setBodyX])

  return (
    <div className="bot-container" aria-hidden="true">
      <div
        className={`bot ${state.gesture} ${state.expression} emotion-${emotion} intensity-${emotionIntensity}`}
        style={{
          left: `${state.bodyX}%`,
          transition: 'left 1.8s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        <img src="/bot.png" alt="Amico Bot" className="bot-body" />

        {/* Braccio sinistro */}
        <img src="/bot.png" alt="" className={`bot-arm-left ${state.gesture}`} />

        {/* Braccio destro */}
        <img src="/bot.png" alt="" className={`bot-arm-right ${state.gesture}`} />

        {/* M6: Contenitore gesti per animazioni braccia e testa */}
        <div className={`bot-gestures ${gestures.armGesture ? `gesture-${gestures.armGesture}` : ''} ${gestures.headNods > 0 ? `head-nod-${gestures.headNods}` : ''} ${Math.abs(gestures.headTilt) > 3 ? `head-tilt-${gestures.headTilt > 0 ? 'right' : 'left'}` : ''} ${gestures.bodyOpen > 0.7 ? 'body-open' : gestures.bodyOpen < 0.4 ? 'body-closed' : 'body-neutral'} ${gestures.handClap ? 'hand-clap' : ''}`} />

        {/* Volto animato con visemi */}
        <div className="bot-face-container">
          <BotFace viseme={viseme} expression={state.expression} gesture={state.gesture} mouthIntensity={mouthIntensity} microExpressions={microExpressions} />
        </div>

        {/* Respiro naturale in idle con intensità basata su emozione (M5) */}
        {!isSpeaking && <BotBreathing isActive={true} intensity={breathingIntensity} />}

        {/* Bolle parlanti */}
        {state.action === 'speaking' && (
          <>
            <div className="bubble bubble-1"></div>
            <div className="bubble bubble-2"></div>
            <div className="bubble bubble-3"></div>
          </>
        )}

        {/* Indicatore pensiero */}
        {state.action === 'thinking' && (
          <div className="think-dots">
            <span></span><span></span><span></span>
          </div>
        )}
      </div>
    </div>
  )
}

export default Bot
