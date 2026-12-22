/**
 * BotFace.jsx
 * Volto del bot con occhi, bocca, e espressioni facciali.
 * Sincronizzazione labiale con visemi in tempo reale.
 * Micro-espressioni basate su emozione e confidenza (M5 Phase 3).
 */

import { MicroExpressionScaler } from '../../services/microexpressions/MicroExpressionScaler'

export function BotFace({ viseme, expression, gesture, mouthIntensity, microExpressions }) {
  // Render della bocca basato sul viseme
  const renderMouth = () => {
    const mouthShapes = {
      silence: 'M12,15 Q12,13 14,13 Q16,13 16,15 Z', // bocca chiusa
      pp: 'M11,15 Q11,14 14,14 Q17,14 17,15 Z', // labbra chiuse /p/
      ff: 'M11,15 L12,16 L16,16 L17,15', // labbro inf sotto sup /f/
      tt: 'M11,16 Q14,17 17,16', // lingua su /t/
      ss: 'M11,15 Q14,16 17,15', // lingua stretta /s/
      kk: 'M11,14 Q14,15 17,14', // lingua dietro /k/
      ll: 'M11,15.5 Q14,17 17,15.5', // lingua su /l/
      rr: 'M11,16 Q14,17.5 17,16', // lingua arrotolata /r/
      aa: 'M11,13 Q14,18 17,13', // bocca aperta /a/
      ee: 'M11,14 Q14,17 17,14', // bocca semiaperta /e/
      ii: 'M12,15 Q14,16 16,15', // bocca stretta /i/
      oo: 'M12,12 Q14,17 16,12', // bocca rotonda /o/
      uu: 'M12.5,13 Q14,16.5 15.5,13' // bocca rotonda piccola /u/
    }

    const mouthPath = mouthShapes[viseme] || mouthShapes.silence

    // M5 Phase 2: Apply mouth intensity scaling
    const mouthStyle = {
      opacity: mouthIntensity?.opacity || 0.86,
      transform: `scale(${mouthIntensity?.scale || 1.0})`
    }

    return (
      <svg 
        width="40" 
        height="40" 
        viewBox="0 0 28 28" 
        className={`mouth mouth-intensity-${mouthIntensity?.intensity || 'medium'}`}
        style={mouthStyle}
      >
        <path d={mouthPath} stroke="#2c3e50" strokeWidth="1.5" fill="none" />
      </svg>
    )
  }

  // Render degli occhi basato su expression
  const renderEyes = () => {
    const eyeStates = {
      neutral: { left: 10, right: 18, top: 8 },
      thinking: { left: 10, right: 18, top: 6, rotation: 45 },
      happy: { left: 9, right: 17, top: 8, closed: false },
      confused: { left: 10, right: 18, top: 7, raised: 'left' },
      listening: { left: 10, right: 18, top: 7, focus: true },
      surprised: { left: 10, right: 18, top: 6, wide: true }
    }

    const state = eyeStates[expression] || eyeStates.neutral

    return (
      <div className="eyes" style={{ transform: state.rotation ? `rotate(${state.rotation}deg)` : 'none' }}>
        <svg width="28" height="28" viewBox="0 0 28 28" className="face-svg">
          {/* Occhio sinistro */}
          <circle cx={state.left} cy={state.top} r="2" fill="#2c3e50" />

          {/* Occhio destro */}
          <circle cx={state.right} cy={state.top} r="2" fill="#2c3e50" />

          {/* Sopracciglia */}
          {state.raised === 'left' && (
            <>
              <line x1="8" y1="6" x2="12" y2="5" stroke="#2c3e50" strokeWidth="1" />
              <line x1="16" y1="7" x2="20" y2="7" stroke="#2c3e50" strokeWidth="1" />
            </>
          )}

          {state.raised === 'right' && (
            <>
              <line x1="8" y1="7" x2="12" y2="7" stroke="#2c3e50" strokeWidth="1" />
              <line x1="16" y1="6" x2="20" y2="5" stroke="#2c3e50" strokeWidth="1" />
            </>
          )}

          {state.focus && (
            <>
              <circle cx={state.left} cy={state.top} r="3" fill="none" stroke="#3498db" strokeWidth="0.5" />
              <circle cx={state.right} cy={state.top} r="3" fill="none" stroke="#3498db" strokeWidth="0.5" />
            </>
          )}

          {state.wide && (
            <>
              <circle cx={state.left} cy={state.top} r="2.5" fill="#2c3e50" />
              <circle cx={state.right} cy={state.top} r="2.5" fill="#2c3e50" />
            </>
          )}
        </svg>
      </div>
    )
  }

  // M5 Phase 3: Render micro-espressioni
  const renderMicroExpressions = () => {
    const classes = MicroExpressionScaler.getClasses(microExpressions || {})
    const filterString = MicroExpressionScaler.getFilterString(microExpressions || {})
    
    if (!classes) return null
    
    return (
      <div 
        className={`micro-expressions ${classes}`}
        style={{ filter: filterString }}
      >
        {/* Layer overlay per effetti visivi (sparkle, glow, etc.) */}
        <div className="micro-layer" />
      </div>
    )
  }

  return (
    <div className="bot-face">
      {renderEyes()}
      {renderMouth()}
      {renderMicroExpressions()}
    </div>
  )
}
