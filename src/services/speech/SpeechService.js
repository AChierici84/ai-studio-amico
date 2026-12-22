/**
 * SpeechService.js
 * Servizio centralizzato di sintesi vocale con gestione del ciclo di vita.
 * Fornisce un'astrazione sopra BrowserSpeechAdapter.
 */

import { BrowserSpeechAdapter } from './BrowserSpeechAdapter'
import { AudioAnalyzer } from '../audio/AudioAnalyzer'
import { EmotionExtractor } from '../emotion/EmotionExtractor'

class SpeechService {
  constructor() {
    this.adapter = null
    this.isInitialized = false
    this.preferredVoice = null
    this.onStateChange = null
    this.onVisemeChange = null
    this.onEmotionChange = null
    this.audioAnalyzer = new AudioAnalyzer()
    this.emotionExtractor = new EmotionExtractor()
    this.state = 'idle' // idle, speaking, paused, error
  }

  /**
   * Inizializza il servizio
   */
  initialize(options = {}) {
    if (this.isInitialized) return this.adapter

    const { onStateChange = null, onVisemeChange = null, onEmotionChange = null } = options

    this.onStateChange = onStateChange
    this.onVisemeChange = onVisemeChange
    this.onEmotionChange = onEmotionChange

    this.adapter = new BrowserSpeechAdapter({
      onstart: (evt) => {
        this._setState('speaking')
        this.audioAnalyzer.start((viseme) => {
          if (this.onVisemeChange) {
            this.onVisemeChange(viseme)
          }
        })
      },
      onend: () => {
        this._setState('idle')
        this.audioAnalyzer.stop()
      },
      onerror: (error) => this._handleError(error),
      onboundary: (evt) => this._handleBoundary(evt),
      onpause: () => this._setState('paused'),
      onresume: () => this._setState('speaking')
    })

    this.isInitialized = true
    return this.adapter
  }

  /**
   * Parla un testo con voice e rate preferiti + estrae emozione (M4: with confidence)
   */
  speak(text, options = {}) {
    if (!this.isInitialized) {
      this.initialize()
    }

    const cleanText = this._cleanTextForSpeech(text)
    if (!cleanText) return

    // Estrai emozione dal testo con confidence (M4 feature)
    const emotionData = this.emotionExtractor.extractWithConfidence(cleanText)
    if (this.onEmotionChange) {
      this.onEmotionChange(emotionData)
    }

    const voice = options.voice || this.preferredVoice
    const rate = options.rate !== undefined ? options.rate : 1
    const pitch = options.pitch !== undefined ? options.pitch : 1
    const volume = options.volume !== undefined ? options.volume : 1
    const lang = options.lang || 'it-IT'

    this.adapter.speak(cleanText, {
      voice,
      rate,
      pitch,
      volume,
      lang
    })
  }

  /**
   * Pausa la sintesi vocale
   */
  pause() {
    if (this.adapter) {
      this.adapter.pause()
    }
  }

  /**
   * Riprende la sintesi vocale
   */
  resume() {
    if (this.adapter) {
      this.adapter.resume()
    }
  }

  /**
   * Cancella la sintesi vocale
   */
  cancel() {
    if (this.adapter) {
      this.adapter.cancel()
      this.audioAnalyzer.stop()
      this._setState('idle')
    }
  }

  /**
   * Ritorna true se il servizio sta parlando
   */
  isSpeaking() {
    return this.adapter ? this.adapter.isSpeakingNow() : false
  }

  /**
   * Ritorna lo stato attuale
   */
  getState() {
    return this.state
  }

  /**
   * Imposta la voce preferita
   */
  setPreferredVoice(voice) {
    this.preferredVoice = voice
  }

  /**
   * Ritorna la voce maschile giovane italiana preferita
   */
  getPreferredItalianVoice() {
    if (!this.adapter) {
      this.initialize()
    }

    const voices = this.adapter.getVoices()
    const italianVoices = voices.filter((voice) =>
      voice.lang?.toLowerCase().startsWith('it')
    )

    if (!italianVoices.length) return null

    const scoreVoice = (voice) => {
      const name = voice.name.toLowerCase()
      let score = 0

      const isMale =
        name.includes('male') ||
        name.includes('maschio') ||
        name.includes('man') ||
        name.includes('diego') ||
        name.includes('cosimo') ||
        name.includes('giuseppe')

      const isYoung =
        name.includes('young') ||
        name.includes('teen') ||
        name.includes('boy') ||
        name.includes('junior')

      const isFemale =
        name.includes('female') ||
        name.includes('femmina') ||
        name.includes('woman') ||
        name.includes('girl') ||
        name.includes('lucia') ||
        name.includes('elsa') ||
        name.includes('isabella')

      if (voice.lang === 'it-IT') score += 8
      if (!voice.localService) score += 4
      if (
        name.includes('natural') ||
        name.includes('neural') ||
        name.includes('online')
      )
        score += 10
      if (
        name.includes('enhanced') ||
        name.includes('premium') ||
        name.includes('hq')
      )
        score += 4
      if (name.includes('google')) score += 5
      if (name.includes('microsoft')) score += 5
      if (isMale) score += 16
      if (isYoung) score += 7
      if (isMale && isYoung) score += 6
      if (isFemale) score -= 18
      if (
        name.includes('espeak') ||
        name.includes('compact') ||
        name.includes('legacy') ||
        name.includes('sapi')
      )
        score -= 10
      if (voice.default) score += 1

      return score
    }

    const rankedVoices = [...italianVoices].sort(
      (left, right) => scoreVoice(right) - scoreVoice(left)
    )

    return rankedVoices[0] || italianVoices[0]
  }

  /**
   * Pulisce il testo Markdown prima della lettura vocale
   */
  _cleanTextForSpeech(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' ') // code block
      .replace(/`([^`]+)`/g, '$1') // inline code
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // markdown image
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // markdown link
      .replace(/^\s{0,3}#{1,6}\s+/gm, '') // headings
      .replace(/^\s*[-*+]\s+/gm, '') // unordered list markers
      .replace(/^\s*\d+\.\s+/gm, '') // ordered list markers
      .replace(/[|]/g, ' ') // table separators
      .replace(/[*_~>#]/g, '') // emphasis and quote markers
      .replace(/\n{2,}/g, '. ') // paragraph pause
      .replace(/\n/g, ', ') // short pause on line break
      .replace(/\s+([,.;!?])/g, '$1') // no spaces before punctuation
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * Aggiorna lo stato interno e notifica gli observer
   */
  _setState(newState) {
    if (this.state !== newState) {
      this.state = newState
      if (this.onStateChange) {
        this.onStateChange(newState)
      }
    }
  }

  /**
   * Gestisce gli errori di sintesi vocale
   */
  _handleError(error) {
    console.error('Errore SpeechService:', error)
    this._setState('error')
    // Ritorna a idle dopo un breve delay
    setTimeout(() => {
      if (this.state === 'error') {
        this._setState('idle')
      }
    }, 1000)
  }

  /**
   * Gestisce gli event di boundary (utile per visemi in futuro)
   */
  _handleBoundary(evt) {
    // Questo verrà usato in Fase 4 per la sincronizzazione labiale
  }
}

// Singleton
export const speechService = new SpeechService()
