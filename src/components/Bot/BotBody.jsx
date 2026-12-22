/**
 * BotBody.jsx
 * Corpo del bot con braccia animate basate su gesture + emozione
 */

export function BotBody({ gesture, emotion, armHeight = 'down' }) {
  // Mappa emozione → colore corpo (subtle)
  const getBodyColor = () => {
    switch (emotion) {
      case 'happy':
        return 'brightness(1.1) saturate(1.2)' // Più luminoso e vivace
      case 'sad':
        return 'brightness(0.85) saturate(0.8)' // Più scuro e desaturato
      case 'confused':
        return 'brightness(0.95) hue-rotate(10deg)' // Leggermente alterato
      case 'angry':
        return 'brightness(1.05) saturate(1.3) hue-rotate(-10deg)' // Più caldo
      default:
        return 'brightness(1) saturate(1)' // Neutrale
    }
  }

  return (
    <div className={`bot-body-container emotion-${emotion}`}>
      {/* Corpo principale */}
      <div className="bot-body-main" style={{ filter: getBodyColor() }}>
        {/* Il corpo vero viene renderizzato via CSS/immagine */}
        {/* Questo container muta il colore basato su emozione */}
      </div>

      {/* Braccio sinistro */}
      <div
        className={`bot-arm bot-arm-left gesture-${gesture} emotion-${emotion}`}
        style={{
          transform: `translateY(${
            armHeight === 'up' ? '-20px' : armHeight === 'shoulder' ? '-10px' : '0'
          })`
        }}
      />

      {/* Braccio destro */}
      <div
        className={`bot-arm bot-arm-right gesture-${gesture} emotion-${emotion}`}
        style={{
          transform: `translateY(${
            armHeight === 'up' ? '-20px' : armHeight === 'shoulder' ? '-10px' : '0'
          })`
        }}
      />

      {/* Effetto energico per angry/happy */}
      {emotion === 'angry' && <div className="bot-aura bot-aura-angry" />}
      {emotion === 'happy' && <div className="bot-aura bot-aura-happy" />}
    </div>
  )
}
