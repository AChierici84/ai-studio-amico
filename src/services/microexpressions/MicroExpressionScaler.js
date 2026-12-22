/**
 * MicroExpressionScaler.js (M5 Phase 3)
 * Service per generare micro-espressioni basate su emozione e confidenza.
 *
 * Le micro-espressioni aggiungono sottili dettagli emotivi:
 * - Sparkle/shine negli occhi (felicità + alta confidenza)
 * - Sopracciglia sollevate (sorpresa + alta confidenza)
 * - Triple-blink rapido (confusione + bassa confidenza)
 * - Eye glow (rabbia + alta confidenza)
 * - Brightness aumento (felicità)
 */

export class MicroExpressionScaler {
  /**
   * Determina quali micro-espressioni attivare basato su emozione e confidenza
   * 
   * @param {string} emotion - Current emotion (happy, sad, angry, confused, etc.)
   * @param {number} confidence - Confidence score (0-1)
   * @returns {object} Configuration for micro-expressions
   */
  static getMicroExpressions(emotion, confidence) {
    const expressions = {
      sparkle: false,
      eyeGlow: false,
      raisedBrows: false,
      tripleBlink: false,
      brightnessBurst: false,
      description: 'neutral'
    }

    // Happy + High confidence → Eye sparkle + brightness burst
    if (emotion === 'happy' && confidence > 0.7) {
      expressions.sparkle = true
      expressions.brightnessBurst = true
      expressions.description = 'joyful_confident'
      return expressions
    }

    // Happy + Medium confidence → Subtle sparkle
    if (emotion === 'happy' && confidence > 0.4) {
      expressions.sparkle = true
      expressions.description = 'happy_subtle'
      return expressions
    }

    // Surprised + High confidence → Raised brows + eye glow
    if (emotion === 'surprised' && confidence > 0.7) {
      expressions.raisedBrows = true
      expressions.eyeGlow = true
      expressions.description = 'surprised_confident'
      return expressions
    }

    // Surprised + Medium confidence → Raised brows only
    if (emotion === 'surprised' && confidence > 0.4) {
      expressions.raisedBrows = true
      expressions.description = 'surprised_subtle'
      return expressions
    }

    // Confused + Low confidence → Triple-blink
    if (emotion === 'confused' && confidence < 0.4) {
      expressions.tripleBlink = true
      expressions.description = 'confused_uncertain'
      return expressions
    }

    // Confused + Medium confidence → Subtle raised brows (thinking)
    if (emotion === 'confused' && confidence <= 0.7) {
      expressions.raisedBrows = true
      expressions.description = 'confused_thinking'
      return expressions
    }

    // Angry + High confidence → Eye glow + intensity
    if (emotion === 'angry' && confidence > 0.7) {
      expressions.eyeGlow = true
      expressions.description = 'angry_intense'
      return expressions
    }

    // Listening/Neutral → Keep neutral
    expressions.description = 'neutral'
    return expressions
  }

  /**
   * Ritorna le durate delle micro-espressioni in millisecondi
   */
  static getDurations() {
    return {
      sparkle: 400,         // 400ms eye sparkle animation
      eyeGlow: 600,         // 600ms glow fade-in/out
      tripleBlink: 150,     // 150ms per blink × 3
      raisedBrows: 300,     // 300ms eyebrow raise
      brightnessBurst: 500  // 500ms brightness pulse
    }
  }

  /**
   * Ritorna CSS class names basate sulle micro-espressioni attive
   * @param {object} microExpressions - Result from getMicroExpressions()
   * @returns {string} Space-separated CSS classes
   */
  static getClasses(microExpressions) {
    const classes = []

    if (microExpressions.sparkle) classes.push('micro-sparkle')
    if (microExpressions.eyeGlow) classes.push('micro-eye-glow')
    if (microExpressions.raisedBrows) classes.push('micro-raised-brows')
    if (microExpressions.tripleBlink) classes.push('micro-triple-blink')
    if (microExpressions.brightnessBurst) classes.push('micro-brightness-burst')

    return classes.length > 0 ? classes.join(' ') : ''
  }

  /**
   * Ritorna CSS filter string per applicare effetti visivi
   * @param {object} microExpressions - Result from getMicroExpressions()
   * @returns {string} CSS filter string
   */
  static getFilterString(microExpressions) {
    const filters = []

    if (microExpressions.eyeGlow) {
      filters.push('drop-shadow(0 0 8px rgba(231, 76, 60, 0.6))') // Red glow for angry
    }

    if (microExpressions.sparkle) {
      filters.push('drop-shadow(0 0 6px rgba(241, 196, 15, 0.7))') // Golden sparkle
    }

    return filters.length > 0 ? filters.join(' ') : 'none'
  }

  /**
   * Ritorna intensità dell'effetto basata sulla confidenza
   */
  static getIntensityMultiplier(confidence) {
    if (confidence > 0.8) return 1.0   // Full intensity
    if (confidence > 0.6) return 0.85  // 85% intensity
    if (confidence > 0.4) return 0.7   // 70% intensity
    return 0.5                         // 50% intensity (low confidence effects are subtle)
  }
}

export const microExpressionScaler = new MicroExpressionScaler()
