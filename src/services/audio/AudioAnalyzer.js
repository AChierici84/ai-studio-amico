/**
 * AudioAnalyzer.js
 * Gestisce l'analisi dell'audio TTS e la sincronizzazione dei visemi
 */

import { FrequencyAnalyzer } from './FrequencyAnalyzer.js'
import { VisemeMapper } from './VisemeMapper.js'

export class AudioAnalyzer {
  constructor() {
    this.audioContext = null
    this.mediaElementAudioSource = null
    this.frequencyAnalyzer = new FrequencyAnalyzer()
    this.visemeMapper = new VisemeMapper()
    this.onVisemeChange = null
    this.isAnalyzing = false
  }

  /**
   * Inizializza l'audio context (lazy init al primo utilizzo)
   */
  _ensureAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }
    return this.audioContext
  }

  /**
   * Connette un elemento audio (<audio>) all'analyser
   * Usato per Web Speech Synthesis (synth audio source)
   */
  attachToSynthesis(utterance) {
    const audioContext = this._ensureAudioContext()

    // Creiamo una "simulation" di frequency analysis per la sintesi vocale
    // Poiché la Web Speech API non espone direttamente l'audio stream,
    // usiamo gli eventi onboundary + timing per stimare i visemi

    utterance.onboundary = (event) => {
      // event.charIndex, event.charLength ci dicono quale parte del testo è in riproduzione
      this._onBoundary(event)
    }

    return this
  }

  /**
   * Gestisce gli eventi di boundary della sintesi vocale
   * Stima il visema basato sul carattere corrente
   */
  _onBoundary(event) {
    if (!this.onVisemeChange) return

    const charIndex = event.charIndex
    const text = event.utterance.text

    if (charIndex < text.length) {
      const currentChar = text[charIndex].toLowerCase()
      // Stima il visema basato sulla frequenza tipica della lettera
      const estimatedFrequency = this._getFrequencyForChar(currentChar)
      const viseme = this.visemeMapper.getViseme(estimatedFrequency, 200)

      this.onVisemeChange(viseme)
    }
  }

  /**
   * Stima la frequenza dominante per un carattere
   * (Lookup table semplificata)
   */
  _getFrequencyForChar(char) {
    const charFrequencyMap = {
      // Vocali
      a: 45,
      e: 55,
      i: 65,
      o: 20,
      u: 30,

      // Consonanti labiali
      p: 72,
      b: 72,
      m: 72,

      // Consonanti fricative
      f: 80,
      v: 80,
      s: 90,
      z: 90,

      // Consonanti dentali
      t: 85,
      d: 85,
      n: 85,
      l: 98,
      r: 98,

      // Consonanti velari
      k: 94,
      g: 94,

      // Default
      ' ': 5 // spazi → silence
    }

    return charFrequencyMap[char] || 50
  }

  /**
   * Avvia l'analisi in tempo reale se possibile
   * (Fallback a boundary-based se il browser non supporta Web Audio API access)
   */
  start(onVisemeChange) {
    this.onVisemeChange = onVisemeChange
    this.isAnalyzing = true
    this.visemeMapper.reset()
  }

  /**
   * Ferma l'analisi
   */
  stop() {
    this.isAnalyzing = false
    this.frequencyAnalyzer.stop()
    this.visemeMapper.reset()
  }

  /**
   * Rilascia le risorse
   */
  dispose() {
    this.stop()
    this.frequencyAnalyzer.dispose()
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close()
    }
  }
}
