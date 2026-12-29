/**
 * M7: Google Cloud Text-to-Speech Service
 * Backend service per sintetizzare audio usando Google Cloud TTS con Service Account
 * 
 * Features:
 * - Autenticazione con Service Account (file JSON, o secret GOOGLE_TTS_CREDENTIALS)
 * - Supporto per lingue e voci multiple
 * - Ritorno di audio in formato base64
 * - Cache opzionale per performances
 */

import { TextToSpeechClient } from '@google-cloud/text-to-speech'
import path from 'path'
import { fileURLToPath } from 'url'

// Percorso al file delle credenziali del Service Account
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CREDENTIALS_PATH = path.join(__dirname, 'config', 'google-tts-key.json')

// Inizializza il client Google Cloud TTS
let client = null
let isInitialized = false
let initError = null

async function initializeClient() {
  if (isInitialized) {
    return { success: !initError, error: initError }
  }

  try {
    // Online la chiave arriva da un secret con il contenuto del file JSON, in locale dal file
    const secret = process.env.GOOGLE_TTS_CREDENTIALS
    client = new TextToSpeechClient(secret
      ? { credentials: JSON.parse(secret) }
      : { keyFilename: CREDENTIALS_PATH })
    isInitialized = true
    console.log('✅ M7: Google Cloud TTS client initialized')
    return { success: true }
  } catch (error) {
    // L'errore di JSON.parse riporta un pezzo della chiave: non deve finire nei log
    if (error instanceof SyntaxError) error = new Error('GOOGLE_TTS_CREDENTIALS non contiene un JSON valido')
    initError = error
    console.error('❌ M7: Failed to initialize Google Cloud TTS client:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Sintetizza testo in audio usando Google Cloud TTS
 * @param {string} text - Testo da sintetizzare
 * @param {Object} options - Opzioni di configurazione
 * @returns {Promise<{audio: string, format: string}>} Audio in base64
 */
async function synthesizeText(text, options = {}) {
  const {
    languageCode = 'it-IT',
    voiceName = 'it-IT-Neural2-F', // Voce italiana maschile
    speakingRate = 1.0,
    pitch = 0.0,
    audioEncoding = 'MP3' // MP3, LINEAR16, OGG_OPUS
  } = options

  // Inizializza il client se necessario
  if (!isInitialized) {
    const initResult = await initializeClient()
    if (!initResult.success) {
      throw new Error(`Google Cloud TTS not initialized: ${initResult.error}`)
    }
  }

  if (!client) {
    throw new Error('Google Cloud TTS client not available')
  }

  try {
    // Prepara la richiesta
    const request = {
      input: { text },
      voice: {
        languageCode,
        name: voiceName
      },
      audioConfig: {
        audioEncoding,
        speakingRate,
        pitch
      }
    }

    console.log(`🎤 M7: Synthesizing text with ${voiceName}...`)
    console.log(`   Text length: ${text.length} chars`)
    console.log(`   Language: ${languageCode}, Rate: ${speakingRate}, Pitch: ${pitch}`)

    // Sintetizza il testo
    const [response] = await client.synthesizeSpeech(request)

    if (!response.audioContent) {
      throw new Error('No audio content in response')
    }

    // Converte il buffer in base64
    const audioBase64 = response.audioContent.toString('base64')

    console.log(`✅ M7: Synthesis complete - ${audioBase64.length} bytes`)

    return {
      audio: `data:audio/mpeg;base64,${audioBase64}`,
      format: 'base64',
      audioEncoding
    }
  } catch (error) {
    console.error('❌ M7: Synthesis error:', error.message)
    throw error
  }
}

/**
 * Verifica se il servizio è disponibile
 */
async function isAvailable() {
  const result = await initializeClient()
  return result.success
}

export {
  initializeClient,
  synthesizeText,
  isAvailable
}
