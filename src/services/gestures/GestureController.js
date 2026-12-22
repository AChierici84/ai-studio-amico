/**
 * GestureController.js
 * M6: Enhanced Gesture System
 * 
 * Coordina i gesti del corpo in base a:
 * - Emozione (happy, sad, confused, angry, etc.)
 * - Confidenza del bot (0-1 scale)
 * - Tipo di risposta (agreement, disagreement, uncertainty, emphasis)
 * 
 * Mappa emozione + confidenza → gesti coordinati:
 * - Movimento braccia (intensità, durata, direzione)
 * - Movimento testa (nods, shakes, tilts)
 * - Posa generale (open, closed, defensive, emphatic)
 * 
 * Pattern: Confidence > 0.7 = pronunciato, 0.4-0.7 = moderato, < 0.4 = minimo/assente
 */

export class GestureController {
  /**
   * Mappa emozione + confidenza → Gesture Data
   * 
   * @param {string} emotion - 'happy', 'sad', 'confused', 'angry', 'neutral', 'surprised'
   * @param {number} confidence - 0 to 1 (from SentimentAnalyzer)
   * @returns {object} - { armGesture, armScale, headNods, headTilt, bodyOpen, description }
   * 
   * armGesture: 'wave', 'point', 'embrace', 'shrug', 'shake', 'clap', 'none'
   * armScale: 0.5-1.5 (confidence-based multiplier for animation amplitude)
   * headNods: 0, 1, 2, 3+ (number of agreement nods)
   * headTilt: -15 to 15 degrees (thinking/confusion tilt)
   * bodyOpen: 0-1 (posture openness: 0=closed/defensive, 1=open/welcoming)
   */
  static getGestures(emotion, confidence = 0.5) {
    // Safety check
    if (typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
      confidence = 0.5
    }

    // Calculate intensity multiplier based on confidence
    const confidenceMultiplier = this._getConfidenceMultiplier(confidence)

    switch (emotion) {
      case 'happy':
        return {
          armGesture: confidence > 0.7 ? 'embrace' : 'wave',
          armScale: 1.0 * confidenceMultiplier,
          headNods: confidence > 0.75 ? 2 : confidence > 0.5 ? 1 : 0,
          headTilt: 0,
          bodyOpen: 0.9,
          handClap: confidence > 0.8,
          description: `Happy ${this._confidenceLabel(confidence)}`
        }

      case 'sad':
        return {
          armGesture: 'none',
          armScale: 0.5 * confidenceMultiplier,
          headNods: 0,
          headTilt: confidence > 0.6 ? 10 : 5, // Inclinazione triste
          bodyOpen: 0.3, // Postura chiusa
          handClap: false,
          description: `Sad ${this._confidenceLabel(confidence)}`
        }

      case 'confused':
        return {
          armGesture: confidence > 0.6 ? 'shrug' : 'none',
          armScale: 0.7 * confidenceMultiplier,
          headNods: 0,
          headTilt: confidence > 0.5 ? -12 : -8, // Testa inclinata verso il lato
          bodyOpen: 0.4, // Leggermente chiusa per insicurezza
          handClap: false,
          description: `Confused ${this._confidenceLabel(confidence)}`
        }

      case 'angry':
        return {
          armGesture: confidence > 0.75 ? 'shake' : 'point',
          armScale: 1.2 * confidenceMultiplier,
          headNods: confidence > 0.7 ? 2 : 1, // Movimenti decisi
          headTilt: 0, // Sguardo diretto
          bodyOpen: 0.2, // Postura minacciosa
          handClap: false,
          description: `Angry ${this._confidenceLabel(confidence)}`
        }

      case 'surprised':
        return {
          armGesture: confidence > 0.65 ? 'wave' : 'none',
          armScale: 1.1 * confidenceMultiplier,
          headNods: 1, // Un nod di sorpresa
          headTilt: confidence > 0.6 ? -8 : 0,
          bodyOpen: 0.8,
          handClap: false,
          description: `Surprised ${this._confidenceLabel(confidence)}`
        }

      case 'neutral':
      default:
        return {
          armGesture: 'none',
          armScale: 1.0,
          headNods: 0,
          headTilt: 0,
          bodyOpen: 0.6,
          handClap: false,
          description: 'Neutral'
        }
    }
  }

  /**
   * Confidence multiplier per scalare l'ampiezza del gesto
   * Low confidence (< 0.4) → 0.5x (minimi movimenti)
   * Medium confidence (0.4-0.7) → 0.8x (moderati)
   * High confidence (> 0.7) → 1.2x (pronunciati)
   * 
   * @private
   */
  static _getConfidenceMultiplier(confidence) {
    if (confidence < 0.4) {
      return 0.5
    } else if (confidence < 0.7) {
      return 0.8
    } else {
      return 1.2
    }
  }

  /**
   * Etichetta testuale della confidenza
   * @private
   */
  static _confidenceLabel(confidence) {
    if (confidence > 0.75) return 'High Confidence'
    if (confidence > 0.5) return 'Medium Confidence'
    if (confidence > 0.25) return 'Low Confidence'
    return 'Very Low Confidence'
  }

  /**
   * Genera CSS classes per i gesti
   * Usato in Bot.jsx/BotBody.jsx per applicare animazioni
   * 
   * @param {object} gestures - output di getGestures()
   * @returns {string} - CSS class string (es: "gesture-wave gesture-arm-scale-1.2 head-nod-2")
   */
  static getClasses(gestures) {
    if (!gestures) return ''

    const classes = []

    // Arm gesture class
    if (gestures.armGesture && gestures.armGesture !== 'none') {
      classes.push(`gesture-${gestures.armGesture}`)
      classes.push(`arm-scale-${Math.round(gestures.armScale * 10) / 10}`)
    }

    // Head nod class
    if (gestures.headNods > 0) {
      classes.push(`head-nod-${gestures.headNods}`)
    }

    // Head tilt class (se significativo)
    if (Math.abs(gestures.headTilt) > 3) {
      classes.push(`head-tilt-${gestures.headTilt > 0 ? 'right' : 'left'}`)
    }

    // Body posture class
    const bodyOpenClass =
      gestures.bodyOpen > 0.7
        ? 'body-open'
        : gestures.bodyOpen < 0.4
          ? 'body-closed'
          : 'body-neutral'
    classes.push(bodyOpenClass)

    // Hand clap class (se presente)
    if (gestures.handClap) {
      classes.push('hand-clap')
    }

    return classes.join(' ')
  }

  /**
   * Genera inline styles per animazioni gesture
   * Usato per applicare transform, durata, ecc.
   * 
   * @param {object} gestures
   * @returns {object} - React style object
   */
  static getStyles(gestures) {
    if (!gestures) return {}

    const styles = {}

    // Arm scale (modifica l'ampiezza delle braccia)
    if (gestures.armScale !== 1.0) {
      styles.setProperty = `--arm-scale: ${gestures.armScale}`
    }

    // Head tilt (modifica la rotazione della testa)
    if (gestures.headTilt !== 0) {
      styles.setProperty = `--head-tilt: ${gestures.headTilt}deg`
    }

    // Body openness (modifica la larghezza/apertura)
    styles.setProperty = `--body-open: ${gestures.bodyOpen}`

    return styles
  }

  /**
   * Durate delle animazioni (in ms) per ogni tipo di gesto
   * @returns {object} - { waveArm, nod, tilt, etc }
   */
  static getDurations() {
    return {
      waveArm: 600, // Braccio che saluta
      pointArm: 400, // Braccio che punta
      embraceArm: 800, // Braccia aperte
      shrug: 500, // Alzare spalle
      shake: 400, // Scuotimento
      nod: 300, // Annuire (singolo)
      multiNod: 600, // Annuire (multiplo)
      tilt: 400, // Inclinare testa
      clap: 400, // Battere mani
      postureSwitchIn: 500, // Transizione postura
      postureSwitchOut: 300
    }
  }

  /**
   * Mappa gesti a intensità di animazione
   * Usato per scalare durate e ampiezza
   * 
   * @param {object} gestures
   * @returns {number} - intensità 0.5 (minima) a 1.5 (massima)
   */
  static getIntensityMultiplier(gestures) {
    if (!gestures) return 1.0

    const baseMultiplier = gestures.armScale
    const hasMultipleGestures = (gestures.headNods > 0 ? 1 : 0) + (gestures.headTilt !== 0 ? 1 : 0) + (gestures.armGesture !== 'none' ? 1 : 0)

    // Se sono attivi più gesti contemporaneamente, aumenta il multiplier
    return Math.min(baseMultiplier * (1 + hasMultipleGestures * 0.1), 1.5)
  }

  /**
   * Genera animazione CSS personalizzata per gesti coordinati
   * 
   * @param {object} gestures
   * @returns {string} - CSS animation string (es: "gesture-wave 600ms ease-in-out")
   */
  static getAnimationString(gestures) {
    if (!gestures || gestures.armGesture === 'none') return ''

    const durationMs = this.getDurations()[gestures.armGesture] || 500
    const easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)' // Elastico per naturalezza

    return `gesture-${gestures.armGesture} ${durationMs}ms ${easing} infinite`
  }
}
