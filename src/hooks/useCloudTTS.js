/**
 * useCloudTTS.js
 * M7: Hook per configurare Google Cloud TTS da variabili di ambiente
 * 
 * Legge le variabili REACT_APP_GOOGLE_TTS_* dal .env
 * e configura automaticamente il servizio TTS quando il componente monta.
 * 
 * Features:
 * - Configurazione da environment variables
 * - Fallback automatico a Browser Speech API se API key non fornito
 * - Logging dello stato di configurazione
 * - Caching audio per performance
 */

import { useEffect } from 'react'
import { speechService } from '../services/speech/SpeechService'

export function useCloudTTS() {
  useEffect(() => {
    // Leggi configurazioni da .env (Vite usa il prefisso VITE_)
    const googleApiKey = import.meta.env.VITE_GOOGLE_TTS_KEY
    const googleVoice = import.meta.env.VITE_GOOGLE_TTS_VOICE || 'it-IT-Neural2-F'
    const googleRate = parseFloat(import.meta.env.VITE_GOOGLE_TTS_RATE || '1.0')
    const googlePitch = parseFloat(import.meta.env.VITE_GOOGLE_TTS_PITCH || '0.0')
    const googleSampleRate = parseInt(import.meta.env.VITE_GOOGLE_TTS_SAMPLE_RATE || '24000', 10)

    // Se API key è fornita, configura Google Cloud TTS
    if (googleApiKey && googleApiKey.trim()) {
      try {
        speechService.configureCloud({
          provider: 'google',
          apiKey: googleApiKey,
          voiceName: googleVoice,
          speakingRate: googleRate,
          pitch: googlePitch,
          sampleRateHz: googleSampleRate
        })

        console.log('✅ M7: Google Cloud TTS configurato')
        console.log(`   Voice: ${googleVoice}`)
        console.log(`   Rate: ${googleRate}`)
        console.log(`   Pitch: ${googlePitch}`)
        console.log(`   Sample Rate: ${googleSampleRate} Hz`)
      } catch (error) {
        console.error('❌ M7: Errore configurazione Google Cloud TTS:', error)
        console.log('   Fallback a Browser Speech API')
        speechService.disableCloud()
      }
    } else {
      // Nessuna API key: usa Browser Speech API
      console.log('ℹ️  M7: Google Cloud TTS non configurato')
      console.log('   Usando Browser Speech API (fallback)')
      console.log('   Per abilitare Google TTS, imposta VITE_GOOGLE_TTS_KEY nel .env')
      speechService.disableCloud()
    }

    // Cleanup (optional)
    return () => {
      // Non è necessario fare nulla al unmount
    }
  }, []) // Esegui solo al mount
}
