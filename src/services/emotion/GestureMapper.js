/**
 * GestureMapper.js
 * Mappa emozione → gesto + espressione facciale
 *
 * Emozioni: happy, sad, confused, angry, neutral
 * Gesti: waving, pointing, idle, confused, angry_shake
 */

export class GestureMapper {
  constructor() {
    // Mappa emozione → configurazione (gesture + expression + bodyLanguage)
    this.emotionMap = {
      happy: {
        gesture: 'waving',
        expression: 'happy',
        bodyLanguage: 'bounce', // Rimbalzello allegro
        armHeight: 'up', // Braccia su
        intensity: 'high'
      },

      sad: {
        gesture: 'idle',
        expression: 'sad',
        bodyLanguage: 'droop', // Spalle giù
        armHeight: 'down', // Braccia giù
        intensity: 'low'
      },

      confused: {
        gesture: 'confused',
        expression: 'confused',
        bodyLanguage: 'tilt', // Testa inclinata
        armHeight: 'shoulder', // Braccia in spalla (?)
        intensity: 'medium'
      },

      angry: {
        gesture: 'angry_shake',
        expression: 'angry',
        bodyLanguage: 'shake', // Tremolio di rabbia
        armHeight: 'clenched', // Pugni chiusi
        intensity: 'high'
      },

      neutral: {
        gesture: 'idle',
        expression: 'neutral',
        bodyLanguage: 'still',
        armHeight: 'down',
        intensity: 'low'
      }
    }
  }

  /**
   * Ritorna la configurazione per un'emozione
   */
  getGestureConfig(emotion) {
    return this.emotionMap[emotion] || this.emotionMap.neutral
  }

  /**
   * Ritorna solo il gesto per un'emozione
   */
  getGesture(emotion) {
    const config = this.getGestureConfig(emotion)
    return config.gesture
  }

  /**
   * Ritorna solo l'espressione per un'emozione
   */
  getExpression(emotion) {
    const config = this.getGestureConfig(emotion)
    return config.expression
  }

  /**
   * Ritorna il linguaggio del corpo per un'emozione
   */
  getBodyLanguage(emotion) {
    const config = this.getGestureConfig(emotion)
    return config.bodyLanguage
  }

  /**
   * Ritorna l'intensità per un'emozione (low, medium, high)
   * Utile per controllare la velocità/ampiezza dell'animazione
   */
  getIntensity(emotion) {
    const config = this.getGestureConfig(emotion)
    return config.intensity
  }

  /**
   * Ritorna l'altezza delle braccia
   */
  getArmHeight(emotion) {
    const config = this.getGestureConfig(emotion)
    return config.armHeight
  }

  /**
   * Customizza la configurazione per un'emozione
   */
  setCustomConfig(emotion, config) {
    if (this.emotionMap[emotion]) {
      this.emotionMap[emotion] = { ...this.emotionMap[emotion], ...config }
    }
  }
}
