/**
 * AnimationController.js
 * Sistema centralizzato di gestione dello stato di animazione del bot.
 *
 * Coordina:
 * - Stato di azione (idle, thinking, speaking, etc.)
 * - Stato della voce (synced con SpeechService)
 * - Espressione facciale
 * - Gestualità
 * - Posizione del corpo
 * - Emozione (M4: added)
 * - Emotion Intensity (M4: added)
 */

export class AnimationController {
  constructor() {
    this.state = {
      action: 'idle', // idle, thinking, speaking, happy, confused, listening
      expression: 'neutral', // neutral, thinking, happy, confused, listening, surprised, sad, angry
      gesture: 'none', // none, idle, thinking, talking, waving, pointing, confused, angry_shake
      bodyX: 10, // percentuale left position
      isSpeaking: false,
      isPaused: false,
      viseme: 'silence', // silence, pp, ff, tt, ss, kk, ll, rr, aa, ee, ii, oo, uu
      emotion: 'neutral', // happy, sad, confused, angry, neutral (M3)
      emotionIntensity: 'medium', // low, medium, high (M4)
      emotionConfidence: 0 // 0 to 1 (M4)
    }

    this.listeners = new Set()
    this.animationTimeouts = []
  }

  /**
   * Subscribe a cambiamenti di stato
   */
  subscribe(callback) {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  /**
   * Notifica tutti i listener dello stato
   */
  _notifyListeners() {
    // Copia: con lo stesso oggetto React non vedrebbe il cambiamento
    const snapshot = this.getState()
    this.listeners.forEach((callback) => {
      callback(snapshot)
    })
  }

  /**
   * Imposta lo stato di azione del bot
   */
  setAction(action) {
    if (this.state.action === action) return

    this.state.action = action

    // Mappa azione a expression e gesture automaticamente
    this._syncExpressionAndGesture(action)
    this._notifyListeners()
  }

  /**
   * Imposta lo stato di voce (reading from SpeechService)
   */
  setSpeechState(isSpeaking, isPaused = false) {
    const changed =
      this.state.isSpeaking !== isSpeaking || this.state.isPaused !== isPaused

    console.log(`🎙️ AnimationController.setSpeechState(${isSpeaking}, ${isPaused}) - changed: ${changed}`)
    console.log(`   Current state: isSpeaking=${this.state.isSpeaking}, listeners=${this.listeners.size}`)

    const wasSpeaking = this.state.isSpeaking
    this.state.isSpeaking = isSpeaking
    this.state.isPaused = isPaused

    // Auto-update action basato su speech state
    if (isSpeaking && this.state.action !== 'speaking') {
      this.state.action = 'speaking'
      this._syncExpressionAndGesture('speaking')
    } else if (
      !isSpeaking &&
      (this.state.action === 'speaking' || (wasSpeaking && this.state.action !== 'thinking'))
    ) {
      this.state.action = 'idle'
      this._syncExpressionAndGesture('idle')
    }

    if (changed) {
      console.log(`📢 AnimationController: Notifying ${this.listeners.size} listeners`)
      this._notifyListeners()
    }
  }

  /**
   * Imposta la posizione X del corpo (% da 0 a 100)
   */
  setBodyX(percentX) {
    const clamped = Math.max(5, Math.min(95, percentX))
    if (this.state.bodyX !== clamped) {
      this.state.bodyX = clamped
      this._notifyListeners()
    }
  }

  /**
   * Imposta l'espressione facciale
   */
  setExpression(expression) {
    if (this.state.expression !== expression) {
      this.state.expression = expression
      this._notifyListeners()
    }
  }

  /**
   * Imposta il tipo di gestualità
   */
  setGesture(gesture) {
    if (this.state.gesture !== gesture) {
      this.state.gesture = gesture
      this._notifyListeners()
    }
  }

  /**
   * Imposta il visema per la sincronizzazione labiale
   */
  setViseme(viseme) {
    if (this.state.viseme !== viseme) {
      this.state.viseme = viseme
      this._notifyListeners()
    }
  }

  /**
   * Imposta l'emozione e auto-sincronizza gesture + expression
   * M4: Added confidence and intensity parameters
   */
  setEmotion(emotion, gestureMapper = null, confidence = 0.5, intensity = 'medium') {
    if (this.state.emotion === emotion && this.state.emotionConfidence === confidence) return

    this.state.emotion = emotion
    this.state.emotionConfidence = confidence
    
    // Auto-calculate intensity from confidence (M4 feature)
    if (intensity === 'auto') {
      this.state.emotionIntensity = confidence > 0.7 ? 'high' :
                                    confidence > 0.4 ? 'medium' : 'low';
    } else {
      this.state.emotionIntensity = intensity;
    }

    // Se abbiamo un GestureMapper, aggiorna automaticamente gesture + expression
    if (gestureMapper) {
      this.setGesture(gestureMapper.getGesture(emotion))
      this.setExpression(gestureMapper.getExpression(emotion))
    }

    this._notifyListeners()
  }

  /**
   * Ritorna lo stato corrente
   */
  getState() {
    return { ...this.state }
  }

  /**
   * Sincronizza automaticamente expression e gesture basato su action
   */
  _syncExpressionAndGesture(action) {
    switch (action) {
      case 'thinking':
        this.setExpression('thinking')
        this.setGesture('thinking')
        break
      case 'speaking':
        this.setExpression('happy')
        this.setGesture('talking')
        break
      case 'confused':
        this.setExpression('confused')
        this.setGesture('confused')
        break
      case 'happy':
        this.setExpression('happy')
        this.setGesture('waving')
        break
      case 'listening':
        this.setExpression('listening')
        this.setGesture('idle')
        break
      default: // idle
        this.setExpression('neutral')
        this.setGesture('idle')
    }
  }

  /**
   * Programma una transizione di stato con timeout
   * Utile per ritornare a idle dopo un'azione temporanea
   */
  scheduleTransition(fromAction, toAction, delayMs) {
    if (this.state.action !== fromAction) return

    const timeout = setTimeout(() => {
      if (this.state.action === fromAction) {
        this.setAction(toAction)
      }
    }, delayMs)

    this.animationTimeouts.push(timeout)
  }

  /**
   * Cancella tutti i timeout programmati
   */
  clearScheduledTransitions() {
    this.animationTimeouts.forEach((timeout) => clearTimeout(timeout))
    this.animationTimeouts = []
  }

  /**
   * Reset dello stato al default (idle)
   */
  reset() {
    this.clearScheduledTransitions()
    this.state = {
      action: 'idle',
      expression: 'neutral',
      gesture: 'none',
      bodyX: 10,
      isSpeaking: false,
      isPaused: false,
      viseme: 'silence',
      emotion: 'neutral',
      emotionIntensity: 'medium',
      emotionConfidence: 0
    }
    this._notifyListeners()
  }

  /**
   * Cleanup completo
   */
  dispose() {
    this.clearScheduledTransitions()
    this.listeners.clear()
  }
}

// Singleton globale
export const animationController = new AnimationController()
