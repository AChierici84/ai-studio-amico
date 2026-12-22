/**
 * MouthIntensityScaler.js (M5 Phase 2)
 * Service per scalare l'intensità della bocca (visema) basata su emotion confidence.
 *
 * La bocca rispecchia la certezza emotiva:
 * - Alta certezza (>0.7) → bocca pronunciata e chiara (opacity: 1.0, scale: 1.2)
 * - Media certezza (0.4-0.7) → bocca standard (opacity: 0.86, scale: 1.0)
 * - Bassa certezza (<0.4) → bocca muta e sottile (opacity: 0.6, scale: 0.9)
 */

export class MouthIntensityScaler {
  /**
   * Calcola i parametri di scaling della bocca basati su confidence
   * 
   * @param {number} confidence - Confidence score (0-1)
   * @returns {object} { opacity, scale } per applicare al visema
   */
  static getIntensity(confidence) {
    if (confidence > 0.7) {
      // Alta certezza: bocca molto pronunciata
      return {
        intensity: 'high',
        opacity: 1.0,
        scale: 1.2,
        description: 'Pronounced mouth (high confidence)'
      }
    } else if (confidence > 0.4) {
      // Media certezza: bocca standard
      return {
        intensity: 'medium',
        opacity: 0.86,
        scale: 1.0,
        description: 'Standard mouth (medium confidence)'
      }
    } else {
      // Bassa certezza: bocca muta
      return {
        intensity: 'low',
        opacity: 0.6,
        scale: 0.9,
        description: 'Muted mouth (low confidence)'
      }
    }
  }

  /**
   * Applica scaling a un viseme object
   * 
   * @param {string} viseme - Current viseme (pp, ff, aa, etc.)
   * @param {number} confidence - Confidence score (0-1)
   * @returns {object} Viseme con intensity scaling
   */
  static applyIntensity(viseme, confidence) {
    const intensity = this.getIntensity(confidence)
    
    return {
      viseme,
      ...intensity,
      // CSS class per applicare al mouth element
      className: `viseme-${viseme} mouth-intensity-${intensity.intensity}`
    }
  }

  /**
   * Ritorna le durate di animazione base per ogni intensità di bocca
   * Usate dal Bot.css
   */
  static getBaseDurations() {
    return {
      low: 0.4,     // 400ms (più lento, movimento muto)
      medium: 0.3,  // 300ms (standard)
      high: 0.25    // 250ms (più veloce, movimento pronunciato)
    }
  }

  /**
   * Ritorna le scale di movimento per ogni intensità
   * Usate dal Bot.css per modificare l'ampiezza del movimento della bocca
   */
  static getMovementScales() {
    return {
      low: 0.75,    // 75% dello movimento base (sottile)
      medium: 1.0,  // 100% dello movimento base (standard)
      high: 1.25    // 125% dello movimento base (pronunciato)
    }
  }
}

// Singleton export
export const mouthIntensityScaler = new MouthIntensityScaler()
