/**
 * BrowserSpeechAdapter.js
 * Adapter per Web Speech Synthesis API
 * Fornisce un'interfaccia coerente per la sintesi vocale.
 */

export class BrowserSpeechAdapter {
  constructor(options = {}) {
    this.onstart = options.onstart || (() => {})
    this.onend = options.onend || (() => {})
    this.onerror = options.onerror || (() => {})
    this.onboundary = options.onboundary || (() => {})
    this.onpause = options.onpause || (() => {})
    this.onresume = options.onresume || (() => {})

    this.isSupported = !!window.speechSynthesis
    this.activeUtterances = []
    this.isPaused = false
    this.isSpeaking = false
  }

  /**
   * Parla un testo (può essere chunked in più utterance)
   */
  speak(text, options = {}) {
    if (!this.isSupported) {
      this.onerror(new Error('Web Speech Synthesis non supportato'))
      return
    }

    const {
      voice = null,
      rate = 1,
      pitch = 1,
      volume = 1,
      lang = 'it-IT'
    } = options

    // Cancella qualsiasi sintesi precedente
    this.cancel()

    // Separa in chunks se necessario
    const chunks = this._splitIntoChunks(text)
    this.activeUtterances = []

    let isFirstChunk = true

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk)
      utterance.lang = lang
      utterance.rate = rate
      utterance.pitch = pitch
      utterance.volume = volume

      if (voice) {
        utterance.voice = voice
      }

      // Handler per il primo utterance
      if (isFirstChunk) {
        utterance.onstart = () => {
          this.isSpeaking = true
          this.onstart()
        }
        isFirstChunk = false
      }

      // Handler per l'ultimo utterance
      if (index === chunks.length - 1) {
        utterance.onend = () => {
          this.isSpeaking = false
          this.activeUtterances = []
          this.onend()
        }
      }

      utterance.onerror = (evt) => {
        this.isSpeaking = false
        this.activeUtterances = []
        this.onerror(evt)
      }

      utterance.onboundary = (evt) => {
        this.onboundary(evt)
      }

      utterance.onpause = () => {
        this.isPaused = true
        this.onpause()
      }

      utterance.onresume = () => {
        this.isPaused = false
        this.onresume()
      }

      this.activeUtterances.push(utterance)
      window.speechSynthesis.speak(utterance)
    })
  }

  /**
   * Pausa la sintesi vocale
   */
  pause() {
    if (this.isSupported && !this.isPaused) {
      window.speechSynthesis.pause()
      this.isPaused = true
    }
  }

  /**
   * Riprende la sintesi vocale
   */
  resume() {
    if (this.isSupported && this.isPaused) {
      window.speechSynthesis.resume()
      this.isPaused = false
    }
  }

  /**
   * Cancella la sintesi vocale in corso
   */
  cancel() {
    if (this.isSupported) {
      window.speechSynthesis.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.activeUtterances = []
    }
  }

  /**
   * Divide il testo in chunks per evitare limiti di lunghezza
   */
  _splitIntoChunks(text, maxLength = 340) {
    const trimmed = String(text || '').trim()
    if (!trimmed) return []

    // Divide per frasi
    const sentences = trimmed
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .filter(Boolean)

    const chunks = []
    let currentChunk = ''

    sentences.forEach((sentence) => {
      const nextChunk = currentChunk ? `${currentChunk} ${sentence}` : sentence
      if (nextChunk.length > maxLength && currentChunk) {
        chunks.push(currentChunk)
        currentChunk = sentence
      } else {
        currentChunk = nextChunk
      }
    })

    if (currentChunk) {
      chunks.push(currentChunk)
    }

    return chunks
  }

  /**
   * Ritorna le voci disponibili nel sistema
   */
  getVoices() {
    if (!this.isSupported) return []
    return window.speechSynthesis.getVoices()
  }

  /**
   * Ritorna true se la sintesi vocale è in corso
   */
  isSpeakingNow() {
    return this.isSpeaking
  }

  /**
   * Ritorna true se la sintesi vocale è in pausa
   */
  isPausedNow() {
    return this.isPaused
  }
}
