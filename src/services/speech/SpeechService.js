/**
 * SpeechService.js
 * Servizio centralizzato di sintesi vocale con gestione del ciclo di vita.
 * Fornisce un'astrazione sopra BrowserSpeechAdapter e CloudTTSAdapter (M7).
 * 
 * Supporta:
 * - Browser Web Speech API (fallback)
 * - Google Cloud Text-to-Speech
 * - Azure Speech Services
 * - Switching dinamico tra provider
 */

import { BrowserSpeechAdapter } from './BrowserSpeechAdapter'
import { CloudTTSAdapter } from './CloudTTSAdapter' // M7 NEW
import { AudioAnalyzer } from '../audio/AudioAnalyzer'
import { EmotionExtractor } from '../emotion/EmotionExtractor'
import { animationController } from '../animation/AnimationController' // M8: Import per Bot3D

class SpeechService {
  constructor() {
    this.adapter = null
    this.cloudAdapter = null // M7 NEW
    this.isInitialized = false
    this.useCloud = false // M7: Usa cloud TTS? (default: browser fallback)
    this.preferredVoice = null
    this.onStateChange = null
    this.statusListeners = new Set() // Pannelli che mostrano stato e cache
    this.onVisemeChange = null
    this.onEmotionChange = null
    this.audioAnalyzer = new AudioAnalyzer()
    this.emotionExtractor = new EmotionExtractor()
    this.state = 'idle' // idle, speaking, paused, error

    // M8: Sottoscrivi AnimationController SUBITO nel constructor per garantire che il listener
    // sia sempre attivo, anche prima che Bot3D monti
    console.log('🎧 M8: SpeechService.constructor - Pre-subscribing to AnimationController')
    console.log('   Current listeners before subscribe:', animationController.listeners.size)
    
    this.animationUnsubscribe = animationController.subscribe((state) => {
      console.log('🎧 M8: SpeechService level listener received state update (isSpeaking:', state.isSpeaking, ')')
    })
    
    console.log('   Current listeners after subscribe:', animationController.listeners.size)
  }

  /**
   * Inizializza il servizio
   * 
   * @param {object} options
   *   - onStateChange: callback per cambio stato
   *   - onVisemeChange: callback per visemi
   *   - onEmotionChange: callback per emozioni
   *   - cloudConfig: config cloud TTS (M7) {provider, apiKey, region, voiceName}
   */
  initialize(options = {}) {
    const { 
      onStateChange = null, 
      onVisemeChange = null, 
      onEmotionChange = null,
      cloudConfig = null  // M7 NEW
    } = options

    // I callback si registrano anche se speak() ha già inizializzato il servizio
    // (il messaggio di benvenuto parte prima che il bot sia montato)
    if (onStateChange) this.onStateChange = onStateChange
    if (onVisemeChange) this.onVisemeChange = onVisemeChange
    if (onEmotionChange) this.onEmotionChange = onEmotionChange

    if (this.isInitialized) {
      if (onStateChange) onStateChange(this.state)
      return this.adapter
    }

    // Inizializza Browser adapter (sempre)
    this.adapter = new BrowserSpeechAdapter({
      onstart: (evt) => {
        this.browserSpeech.start = performance.now()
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

    // M7: Inizializza Cloud adapter se fornito
    if (cloudConfig && cloudConfig.apiKey) {
      this.cloudAdapter = new CloudTTSAdapter({
        ...cloudConfig,
        onstart: () => {
          console.log('🎤 M7: CloudTTSAdapter.onstart() called')
          this._setState('speaking')
          // M8: NUOVO - Notifica AnimationController direttamente per Bot3D
          try {
            console.log(`🎙️ Calling animationController.setSpeechState(true, false) - controller=${animationController ? 'OK' : 'NULL'}`)
            animationController.setSpeechState(true, false)
          } catch (error) {
            console.error('❌ Error calling animationController.setSpeechState:', error)
          }
          this.audioAnalyzer.start((viseme) => {
            if (this.onVisemeChange) {
              this.onVisemeChange(viseme)
            }
          })
        },
        onend: () => {
          console.log('🎤 M7: CloudTTSAdapter.onend() called')
          this._setState('idle')
          // M8: NUOVO - Notifica AnimationController direttamente per Bot3D
          try {
            console.log(`🎙️ Calling animationController.setSpeechState(false, false) - controller=${animationController ? 'OK' : 'NULL'}`)
            animationController.setSpeechState(false, false)
          } catch (error) {
            console.error('❌ Error calling animationController.setSpeechState:', error)
          }
          this.audioAnalyzer.stop()
        },
        onerror: (error) => {
          console.error('🎤 M7: CloudTTSAdapter.onerror():', error)
          this._handleError(error)
        },
        onboundary: (evt) => this._handleBoundary(evt),
        onpause: () => {
          console.log('🎤 M7: CloudTTSAdapter.onpause() called')
          this._setState('paused')
          try {
            animationController.setSpeechState(true, true)
          } catch (error) {
            console.error('❌ Error calling animationController.setSpeechState:', error)
          }
        },
        onresume: () => {
          console.log('🎤 M7: CloudTTSAdapter.onresume() called')
          this._setState('speaking')
          try {
            animationController.setSpeechState(true, false)
          } catch (error) {
            console.error('❌ Error calling animationController.setSpeechState:', error)
          }
        }
      })
      this.useCloud = true
      console.log(`✅ Cloud TTS initialized: ${cloudConfig.provider}`)
    }

    this.isInitialized = true
    return this.adapter
  }

  /**
   * Parla un testo con voice e rate preferiti + estrae emozione (M4: with confidence)
   * 
   * M7: Se cloud TTS è configurato, lo usa automaticamente
   * Fallback a Browser Speech API se cloud non disponibile
   */
  speak(text, options = {}) {
    if (!this.isInitialized) {
      this.initialize()
    }

    const cleanText = this._cleanTextForSpeech(text)
    if (!cleanText) return

    // Estrai emozione dal testo con confidence (M4 feature)
    const emotionData = options.emotion
      ? { emotion: options.emotion, confidence: 0.8 }
      : this.emotionExtractor.extractWithConfidence(cleanText)
    if (this.onEmotionChange) {
      this.onEmotionChange(emotionData)
    }

    const voice = options.voice || this.preferredVoice
    const rate = options.rate !== undefined ? options.rate : 1
    const pitch = options.pitch !== undefined ? options.pitch : 1
    const volume = options.volume !== undefined ? options.volume : 1
    const lang = options.lang || 'it-IT'

    // M7: Prova Cloud TTS prima
    if (this.useCloud && this.cloudAdapter) {
      // Voce, velocità e pitch arrivano dal .env: quelli qui sopra sono per la voce
      // del browser, che usa oggetti voce e scale diverse (pitch 1 = normale)
      this.cloudAdapter.speak(cleanText, { volume, lang }).catch((error) => {
        console.warn('Cloud TTS failed, falling back to Browser Speech:', error)
        this._fallbackToAdapter(cleanText, { voice, rate, pitch, volume, lang })
      })
    } else {
      // Fallback a Browser Speech API
      this._fallbackToAdapter(cleanText, { voice, rate, pitch, volume, lang })
    }
  }

  /**
   * Fallback a Browser Speech Adapter
   * @private
   */
  _fallbackToAdapter(text, options) {
    this.browserSpeech = { text, rate: options.rate || 1, start: null }
    this.adapter.speak(text, options)
  }

  /**
   * Testo in lettura e avanzamento, per il lip-sync del bot 3D
   * @returns {object|null} { text, elapsed, duration?, rate?, silent }
   */
  getLipSync() {
    if (this.state !== 'speaking') return null

    const playback = this.cloudAdapter?.playback
    if (playback) {
      return {
        text: playback.text,
        elapsed: (performance.now() - playback.start) / 1000,
        duration: playback.duration,
        silent: animationController.state.viseme === 'silence'
      }
    }

    if (this.browserSpeech?.start) {
      const { text, rate, start } = this.browserSpeech
      return { text, rate, elapsed: (performance.now() - start) / 1000, silent: false }
    }

    return null
  }

  /**
   * Pausa la sintesi vocale
   */
  pause() {
    if (this.useCloud && this.cloudAdapter) {
      this.cloudAdapter.pause()
    } else if (this.adapter) {
      this.adapter.pause()
    }
  }

  /**
   * Riprende la sintesi vocale
   */
  resume() {
    if (this.useCloud && this.cloudAdapter) {
      this.cloudAdapter.resume()
    } else if (this.adapter) {
      this.adapter.resume()
    }
  }

  /**
   * Cancella la sintesi vocale
   */
  cancel() {
    if (this.useCloud && this.cloudAdapter) {
      this.cloudAdapter.cancel()
    } else if (this.adapter) {
      this.adapter.cancel()
    }
    this.audioAnalyzer.stop()
    this._setState('idle')
  }

  /**
   * Ritorna true se il servizio sta parlando
   */
  isSpeaking() {
    if (this.useCloud && this.cloudAdapter) {
      return this.cloudAdapter.isSpeakingNow()
    }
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
   * M7: Configura provider Cloud TTS
   * 
   * @param {object} config - {provider, apiKey, region, voiceName}
   * @example
   *   speechService.configureCloud({
   *     provider: 'google',
   *     apiKey: 'YOUR_GOOGLE_API_KEY',
   *     voiceName: 'it-IT-Neural2-F'
   *   })
   */
  configureCloud(config) {
    if (!config.apiKey) {
      console.warn('Cloud TTS: API key required')
      this.useCloud = false
      return
    }

    // Crea CloudTTSAdapter con i callbacks di SpeechService
    const cloudConfig = {
      ...config,
      oncache: () => this._notifyStatus(),
      onstart: () => {
        console.log('🎤 M7: CloudTTSAdapter.onstart() called')
        this._setState('speaking')
        
        // M8: Notifica AnimationController per Bot3D
        try {
          console.log('🎙️ M8: Calling animationController.setSpeechState(true, false) - controller=', animationController)
          animationController.setSpeechState(true, false)
        } catch(e) {
          console.error('❌ M8: Error calling animationController.setSpeechState:', e)
        }
        
        this.audioAnalyzer.start((viseme) => {
          if (this.onVisemeChange) {
            this.onVisemeChange(viseme)
          }
        })
      },
      onend: () => {
        console.log('🎤 M7: CloudTTSAdapter.onend() called')
        this._setState('idle')
        
        // M8: Notifica AnimationController per Bot3D
        try {
          console.log('🎙️ M8: Calling animationController.setSpeechState(false, false)')
          animationController.setSpeechState(false, false)
        } catch(e) {
          console.error('❌ M8: Error calling animationController.setSpeechState:', e)
        }
        
        this.audioAnalyzer.stop()
      },
      onerror: (error) => {
        console.error('🎤 M7: CloudTTSAdapter.onerror():', error)
        this._handleError(error)
      },
      onboundary: (evt) => this._handleBoundary(evt),
      onpause: () => {
        console.log('🎤 M7: CloudTTSAdapter.onpause() called')
        this._setState('paused')
        
        // M8: Notifica AnimationController per Bot3D
        try {
          console.log('🎙️ M8: Calling animationController.setSpeechState(true, true)')
          animationController.setSpeechState(true, true)
        } catch(e) {
          console.error('❌ M8: Error calling animationController.setSpeechState:', e)
        }
      },
      onresume: () => {
        console.log('🎤 M7: CloudTTSAdapter.onresume() called')
        this._setState('speaking')
        
        // M8: Notifica AnimationController per Bot3D
        try {
          console.log('🎙️ M8: Calling animationController.setSpeechState(true, false)')
          animationController.setSpeechState(true, false)
        } catch(e) {
          console.error('❌ M8: Error calling animationController.setSpeechState:', e)
        }
      },
      // M8: Aggiungi callback per visemi (lip-sync)
      onVisemeChange: (visemeData) => {
        // Passa al controller di animazione
        const { viseme } = visemeData
        if (animationController && viseme) {
          animationController.setViseme(viseme)
        }
        // Notifica anche via callback
        if (this.onVisemeChange) {
          this.onVisemeChange(viseme)
        }
      }
    }

    if (!this.cloudAdapter) {
      this.cloudAdapter = new CloudTTSAdapter(cloudConfig)
    } else {
      this.cloudAdapter.configure(cloudConfig)
    }

    this.useCloud = true
    this._notifyStatus()
    console.log(`✅ Cloud TTS configured: ${config.provider}`)
  }

  /**
   * M7: Disabilita Cloud TTS (usa solo Browser Speech)
   */
  disableCloud() {
    this.useCloud = false
    console.log('Cloud TTS disabled, using Browser Speech API')
  }

  /**
   * M7: Ritorna statistiche Cloud TTS
   */
  getCloudStats() {
    if (!this.cloudAdapter) {
      return null
    }
    return this.cloudAdapter.getCacheStats()
  }

  /**
   * M7: Clearizza cache Cloud TTS
   */
  clearCloudCache() {
    if (this.cloudAdapter) {
      this.cloudAdapter.clearCache()
      this._notifyStatus()
      console.log('Cloud TTS cache cleared')
    }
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
      .replace(/\s*[→⇒]\s*/g, ', ') // frecce tra i passaggi
      .replace(/[*_~>#]/g, '') // emphasis and quote markers
      .replace(/\n{2,}/g, '. ') // paragraph pause
      .replace(/\n/g, ', ') // short pause on line break
      .replace(/\s+([,.;!?])/g, '$1') // no spaces before punctuation
      .replace(/([!?:;])[.,]+/g, '$1') // a capo dopo "!" o ":": niente doppia punteggiatura
      .replace(/\.[.,]*,[.,]*|(?<!\.)\.\.(?!\.)/g, '.') // lo stesso dopo un punto; i puntini restano
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * Aggiorna lo stato interno e notifica gli observer
   */
  _setState(newState) {
    if (this.state !== newState) {
      this.state = newState
      this._notifyStatus()
      if (this.onStateChange) {
        this.onStateChange(newState)
      }
    }
  }

  /**
   * Avvisa quando cambiano lo stato della voce o la cache
   * @returns {function} per annullare l'iscrizione
   */
  subscribeStatus(listener) {
    this.statusListeners.add(listener)
    return () => this.statusListeners.delete(listener)
  }

  _notifyStatus() {
    this.statusListeners.forEach((listener) => listener())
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
