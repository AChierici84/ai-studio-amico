/**
 * CloudTTSAdapter.js
 * M7: Cloud TTS Integration
 * 
 * Adapter per servizi cloud TTS (Google Cloud, Azure, etc.)
 * Supporta streaming audio e voice quality superiore
 * 
 * Features:
 * - Streaming audio (latenza bassa)
 * - Voice selection cloud-based
 * - SSML support per control avanzato
 * - Fallback a Browser Speech API se cloud non disponibile
 * - Cache di audio per performance
 */

export class CloudTTSAdapter {
  constructor(options = {}) {
    // Provider configuration
    this.provider = options.provider || 'google' // 'google' o 'azure'
    this.apiKey = options.apiKey || null
    this.region = options.region || 'us-central1' // For Azure: eastus, westus, etc.
    this.voiceName = options.voiceName || 'it-IT-Neural2-F' // Voce maschile

    // Callbacks
    this.onstart = options.onstart || (() => {})
    this.onend = options.onend || (() => {})
    this.onerror = options.onerror || (() => {})
    this.onboundary = options.onboundary || (() => {})
    this.onpause = options.onpause || (() => {})
    this.onresume = options.onresume || (() => {})
    this.oncache = options.oncache || (() => {}) // Un audio è stato salvato in cache
    this.onVisemeChange = options.onVisemeChange || (() => {})  // M8: Callback per visemi

    // State
    this.isSupported = !!window.AudioContext
    this.activeAudio = null
    this.requestId = 0 // Scarta le risposte arrivate dopo un nuovo speak() o cancel()
    this.playback = null // { text, start, duration } dell'audio in riproduzione
    this.currentText = ''
    this.audioContext = null
    this.isPlaying = false
    this.isPaused = false
    this.audioCache = new Map() // Cache for TTS audio
    this.visemeAnalysisId = null  // M8: ID per animation frame di viseme analysis

    // Quality settings
    this.audioEncoding = options.audioEncoding || 'MP3' // MP3, LINEAR16, OGG_OPUS
    this.sampleRateHz = options.sampleRateHz || 24000 // 8000-48000
    this.speakingRate = options.speakingRate || 1.0 // 0.25-4.0
    this.pitch = options.pitch ?? 0 // -20.0 to 20.0
  }

  /**
   * Parla un testo usando il servizio cloud TTS
   * 
   * @param {string} text - Testo da leggere
   * @param {object} options - Opzioni di sintesi
   *   - voice: nome della voce cloud
   *   - rate: velocità di lettura (0.25-4.0)
   *   - pitch: intonazione (0.0-20.0)
   *   - volume: volume (0.0-1.0)
   *   - lang: codice lingua (es: 'it-IT')
   *   - useSSML: usa SSML markup (default: false)
   */
  async speak(text, options = {}) {
    if (!this.isSupported) {
      this.onerror(new Error('Cloud TTS non supportato: AudioContext non disponibile'))
      return
    }

    if (!this.apiKey) {
      this.onerror(new Error('Cloud TTS: API key non configurato'))
      return
    }

    // Cancella audio precedente
    this.cancel()
    const requestId = this.requestId

    try {
      this.currentText = text

      // Prepara i parametri
      const voiceName = options.voice || this.voiceName
      const speakingRate = options.rate !== undefined ? options.rate : this.speakingRate
      const pitch = options.pitch !== undefined ? options.pitch : this.pitch
      const volume = options.volume !== undefined ? options.volume : 1.0
      const lang = options.lang || 'it-IT'
      const useSSML = options.useSSML || false

      // Prova cache prima - cache contiene AudioBuffer decodificato
      const cacheKey = this._generateCacheKey(text, voiceName, speakingRate, pitch)
      if (this.audioCache.has(cacheKey)) {
        console.log('💾 CloudTTS: Audio found in cache, playing...')
        const cachedAudioBuffer = this.audioCache.get(cacheKey)
        this.isPlaying = true
        console.log('📢 CloudTTS: Calling onstart() from cache')
        this.onstart()
        await this._playDecodedAudioBuffer(cachedAudioBuffer)
        return
      }

      // Notifica inizio
      this.isPlaying = true
      console.log('📢 CloudTTS: Calling onstart() for new synthesis')
      this.onstart()

      // Ottieni audio dal servizio cloud (torna Uint8Array)
      let audioBytes
      if (this.provider === 'google') {
        audioBytes = await this._synthesizeGoogle(text, {
          voiceName,
          speakingRate,
          pitch,
          volume,
          lang,
          useSSML
        })
      } else if (this.provider === 'azure') {
        audioBytes = await this._synthesizeAzure(text, {
          voiceName,
          speakingRate,
          pitch,
          volume,
          lang
        })
      } else {
        throw new Error(`Provider non supportato: ${this.provider}`)
      }

      if (requestId !== this.requestId) return

      if (!audioBytes) {
        throw new Error('Nessun audio ricevuto dal servizio cloud')
      }

      // Decodifica e riproduci audio
      await this._playAudioBuffer(audioBytes, cacheKey)
    } catch (error) {
      if (requestId !== this.requestId) return
      console.error('Cloud TTS Error:', error)
      this.isPlaying = false
      this.onerror(error)
      throw error // SpeechService passa alla voce del browser
    }
  }

  /**
   * Sintetizza testo usando Google Cloud Text-to-Speech API (via backend)
   * @private
   */
  async _synthesizeGoogle(text, options) {
    const { voiceName, speakingRate, pitch, volume, lang, useSSML } = options

    // Usa il nostro backend endpoint invece di chiamare Google direttamente
    // Questo usa il Service Account per l'autenticazione (più sicuro)
    const requestBody = {
      text,
      languageCode: lang,
      voiceName,
      speakingRate,
      pitch
    }

    console.log('📡 M7: Calling backend /api/synthesize-tts...')

    const response = await fetch('/api/synthesize-tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`Backend TTS Error: ${response.status} - ${errorData.error || response.statusText}`)
    }

    const data = await response.json()

    if (!data.audio) {
      throw new Error('No audio data in TTS response')
    }

    // Decodifica base64
    // data.audio è nel formato: "data:audio/mpeg;base64,XXX..."
    const base64Part = data.audio.split(',')[1]
    if (!base64Part) {
      throw new Error('Invalid audio data format')
    }

    const binaryString = atob(base64Part)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    console.log(`✅ M7: Audio received - ${bytes.length} bytes`)

    return bytes
  }

  /**
   * Sintetizza testo usando Azure Speech Services
   * @private
   */
  async _synthesizeAzure(text, options) {
    const { voiceName, speakingRate, pitch, volume, lang } = options

    // Costruisci SSML per Azure
    const ssml = `
      <speak version='1.0' xml:lang='${lang}'>
        <voice name='${voiceName}'>
          <prosody pitch='${pitch}%' rate='${speakingRate}' volume='${Math.round(volume * 100)}'>
            ${this._escapeForSSML(text)}
          </prosody>
        </voice>
      </speak>
    `.trim()

    const response = await fetch(
      `https://${this.region}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': this.apiKey,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-16khz-32kbitrate-mono-mp3'
        },
        body: ssml
      }
    )

    if (!response.ok) {
      throw new Error(`Azure Speech API Error: ${response.status} ${response.statusText}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    return new Uint8Array(arrayBuffer)
  }

  /**
   * Riproduci un buffer audio tramite Web Audio API (MP3 bytes da decodificare)
   * Decodifica una sola volta e cacia l'AudioBuffer per riusi successivi
   * @private
   */
  async _playAudioBuffer(audioBytes, cacheKey) {
    const requestId = this.requestId
    return new Promise((resolve, reject) => {
      try {
        if (!this.audioContext) {
          this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
        }

        console.log('🔊 CloudTTS: Decoding audio buffer...')

        // Decodifica MP3 bytes
        this.audioContext.decodeAudioData(
          audioBytes.buffer || audioBytes,
          (audioBuffer) => {
            console.log('✅ CloudTTS: Audio decoded successfully')
            
            // Cache l'AudioBuffer decodificato (non i bytes!)
            if (cacheKey) {
              this.audioCache.set(cacheKey, audioBuffer)
              // Limita cache a 50 items
              if (this.audioCache.size > 50) {
                const firstKey = this.audioCache.keys().next().value
                this.audioCache.delete(firstKey)
              }
              this.oncache()
            }

            if (requestId !== this.requestId) return resolve()

            // Ora riproduci
            this._playDecodedAudioBuffer(audioBuffer)
              .then(resolve)
              .catch(reject)
          },
          (error) => {
            console.error('❌ CloudTTS: Audio decode error:', error)
            reject(error)
          }
        )
      } catch (error) {
        console.error('❌ CloudTTS: Playback error:', error)
        reject(error)
      }
    })
  }

  /**
   * Riproduci un AudioBuffer già decodificato
   * @private
   */
  async _playDecodedAudioBuffer(audioBuffer) {
    return new Promise((resolve, reject) => {
      try {
        if (!this.audioContext) {
          this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
        }

        // Riprendi l'AudioContext se sospeso (browser moderni richiedono interazione utente)
        if (this.audioContext.state === 'suspended') {
          console.log('⏸️ CloudTTS: AudioContext suspended, resuming...')
          this.audioContext.resume().catch(err => console.warn('Could not resume AudioContext:', err))
        }

        console.log(`🔊 CloudTTS: AudioContext state: ${this.audioContext.state}`)

        const source = this.audioContext.createBufferSource()
        source.buffer = audioBuffer

        // M8: Crea un AnalyserNode per lip-sync dei visemi
        const analyser = this.audioContext.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0.8
        
        // Connessione: source → analyser → destination (speaker)
        source.connect(analyser)
        analyser.connect(this.audioContext.destination)

        // M8: Avvia analisi in tempo reale per visemi
        this._startVisemeAnalysis(analyser)

        // Handler per fine riproduzione
        source.onended = () => {
          console.log('⏹️ CloudTTS: Audio ended, calling onend()')
          this.isPlaying = false
          this.activeAudio = null
          this.playback = null
          this._stopVisemeAnalysis()  // M8: Ferma l'analisi
          this.onend()
          resolve()
        }

        // Avvia riproduzione
        this.activeAudio = source
        source.start(0)
        this.playback = {
          text: this.currentText,
          start: performance.now(),
          duration: audioBuffer.duration
        }
        console.log('▶️ CloudTTS: Playback started')
      } catch (error) {
        console.error('❌ CloudTTS: Playback error:', error)
        reject(error)
      }
    })
  }

  /**
   * M8: Avvia analisi in tempo reale dell'audio per lip-sync
   * @private
   */
  _startVisemeAnalysis(analyser) {
    if (this.visemeAnalysisId) {
      cancelAnimationFrame(this.visemeAnalysisId)
    }

    const analyzeFrame = () => {
      if (!this.isPlaying) return

      const dataArray = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(dataArray)

      // Trova la frequenza dominante (bin con il valore più alto)
      let maxValue = 0
      let maxBin = 0
      for (let i = 0; i < dataArray.length; i++) {
        if (dataArray[i] > maxValue) {
          maxValue = dataArray[i]
          maxBin = i
        }
      }

      // Converte bin index a frequenza Hz
      const nyquist = this.audioContext.sampleRate / 2
      const dominantFrequency = (maxBin / analyser.frequencyBinCount) * nyquist

      // M8: Mappa frequenza a visema usando VisemeMapper
      // Per ora usiamo una semplice mappatura frequency → viseme
      const viseme = this._mapFrequencyToViseme(dominantFrequency, maxValue)

      // Triggerizza il visema via callback (SpeechService)
      if (this.onVisemeChange) {
        this.onVisemeChange({ viseme, intensity: Math.min(maxValue / 255 * 100, 100) })
      }

      this.visemeAnalysisId = requestAnimationFrame(analyzeFrame)
    }

    analyzeFrame()
  }

  /**
   * M8: Ferma l'analisi dei visemi
   * @private
   */
  _stopVisemeAnalysis() {
    if (this.visemeAnalysisId) {
      cancelAnimationFrame(this.visemeAnalysisId)
      this.visemeAnalysisId = null
    }
  }

  /**
   * M8: Mappa la frequenza dominante a un visema
   * @private
   */
  _mapFrequencyToViseme(frequency, amplitude) {
    // Se amplitude è bassa, ritorna silenzio
    if (amplitude < 30) {
      return 'silence'  // Bocca chiusa nelle pause
    }

    // Mappa frequenza a visemi (semplificata)
    if (frequency < 500) return 'O'   // Basse frequenze
    if (frequency < 1000) return 'U'  // Medie-basse
    if (frequency < 1500) return 'A'  // Medie
    if (frequency < 2500) return 'E'  // Medie-alte
    if (frequency < 3500) return 'I'  // Alte
    return 'PP'  // Molto alte (fricative)
  }

  /**
   * Pausa la riproduzione
   */
  pause() {
    if (this.activeAudio && this.audioContext && this.isPlaying) {
      // Web Audio API non ha pause() nativo, dobiamo fermare e ricordare la posizione
      this.isPaused = true
      // Nota: questo è un fallback semplificato. Per vero pause serve tracking complesso
      this.onpause()
    }
  }

  /**
   * Riprende la riproduzione
   */
  resume() {
    if (this.isPaused && this.activeAudio) {
      this.isPaused = false
      this.onresume()
    }
  }

  /**
   * Cancella la riproduzione
   */
  cancel() {
    this.requestId += 1
    if (this.activeAudio) {
      try {
        // Altrimenti l'onended del vecchio audio spegnerebbe quello nuovo
        this.activeAudio.onended = null
        this.activeAudio.stop()
      } catch (e) {
        // Già stoppato
      }
      this.activeAudio = null
    }
    this.playback = null
    this.isPlaying = false
    this.isPaused = false
  }

  /**
   * Ritorna true se sta riproducendo
   */
  isSpeakingNow() {
    return this.isPlaying || this.isPaused
  }

  /**
   * Genera chiave per cache
   * @private
   */
  _generateCacheKey(text, voiceName, speakingRate, pitch) {
    // Testo intero: due messaggi possono iniziare allo stesso modo
    return `${voiceName}_${speakingRate}_${pitch}_${text}`
  }

  /**
   * Escapa testo per SSML
   * @private
   */
  _escapeForSSML(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
  }

  /**
   * Ritorna lista di voci disponibili (per Google Cloud)
   * Nota: Questo richiede un'ulteriore API call
   */
  async getVoices() {
    if (this.provider !== 'google' || !this.apiKey) {
      return []
    }

    try {
      const response = await fetch(
        `https://texttospeech.googleapis.com/v1/voices?languageCode=it-IT&key=${this.apiKey}`
      )

      if (!response.ok) {
        throw new Error(`Google Voices API Error: ${response.status}`)
      }

      const data = await response.json()
      return data.voices || []
    } catch (error) {
      console.error('Error fetching voices:', error)
      return []
    }
  }

  /**
   * Configura il servizio con nuovi parametri
   */
  configure(options = {}) {
    if (options.provider) this.provider = options.provider
    if (options.apiKey) this.apiKey = options.apiKey
    if (options.region) this.region = options.region
    if (options.voiceName) this.voiceName = options.voiceName
    if (options.audioEncoding) this.audioEncoding = options.audioEncoding
    if (options.sampleRateHz) this.sampleRateHz = options.sampleRateHz
    if (options.speakingRate) this.speakingRate = options.speakingRate
    if (options.pitch !== undefined) this.pitch = options.pitch
  }

  /**
   * Ritorna stato corrente
   */
  getState() {
    if (this.isPlaying) return 'speaking'
    if (this.isPaused) return 'paused'
    return 'idle'
  }

  /**
   * Ritorna dimensioni cache
   */
  getCacheStats() {
    return {
      size: this.audioCache.size,
      maxSize: 50,
      utilization: `${Math.round((this.audioCache.size / 50) * 100)}%`
    }
  }

  /**
   * Clearizza cache
   */
  clearCache() {
    this.audioCache.clear()
  }
}
