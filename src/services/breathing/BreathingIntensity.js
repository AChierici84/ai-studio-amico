/**
 * BreathingIntensity.js (M5)
 * Service per determinare l'intensità del respiro basata su emozione e confidence.
 *
 * Il respiro rispecchia lo stato emotivo:
 * - Emozioni eccitate (happy, angry) + alta certezza → respiro veloce
 * - Emozioni calme (sad, neutral) → respiro lento
 * - Bassa certezza → respiro calmo (incertezza)
 */

export class BreathingIntensity {
  /**
   * Calcola l'intensità del respiro basata su emozione e confidence
   * 
   * @param {string} emotion - Emozione (happy, sad, confused, angry, neutral)
   * @param {number} confidence - Confidence score (0-1)
   * @returns {string} Intensità (low, medium, high)
   */
  static getIntensity(emotion, confidence) {
    // Se confidence è molto bassa, respiro calmo (incertezza → calma)
    if (confidence < 0.4) {
      return 'low'; // calm breathing
    }

    // Switch based on emotion arousal level
    switch (emotion) {
      // Positive aroused emotions → energetic breathing
      case 'happy':
        return confidence > 0.7 ? 'high' : 'medium'; // excited = fast breathing

      // Negative aroused emotions → energetic breathing
      case 'angry':
        return 'high'; // anger = very fast, energetic breathing

      // Calm/negative emotions → slow breathing
      case 'sad':
        return 'low'; // sadness = shallow, slow breathing

      // Mixed/uncertain emotions → medium breathing
      case 'confused':
        return 'medium'; // confusion = uncertain breathing

      // Neutral/default → medium breathing
      case 'neutral':
      default:
        return confidence > 0.6 ? 'medium' : 'low'; // neutral = calm
    }
  }

  /**
   * Ritorna una descrizione dell'intensità di respiro
   */
  static describe(intensity) {
    switch (intensity) {
      case 'low':
        return 'Shallow, calm breathing (confidence or sadness)';
      case 'medium':
        return 'Normal breathing (neutral or confused)';
      case 'high':
        return 'Fast, energetic breathing (happy or angry)';
      default:
        return 'Unknown';
    }
  }

  /**
   * Ritorna le durate di animazione base per ogni intensità
   * Usate come riferimento dal Bot.css
   */
  static getBaseDurations() {
    return {
      low: 3.0,    // 3s (molto lento)
      medium: 2.5, // 2.5s (standard)
      high: 2.0    // 2s (veloce)
    };
  }

  /**
   * Ritorna le scale di movimento per ogni intensità
   * Usate dal Bot.css per modificare l'ampiezza del respiro
   */
  static getMovementScales() {
    return {
      low: 0.8,     // movimento ridotto (meno marcato)
      medium: 1.0,  // movimento standard
      high: 1.2     // movimento aumentato (più marcato)
    };
  }
}

// Singleton export
export const breathingIntensity = new BreathingIntensity();
