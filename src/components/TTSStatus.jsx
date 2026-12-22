/**
 * TTSStatus.jsx
 * M7: Componente per visualizzare lo stato della configurazione TTS
 * 
 * Mostra:
 * - Provider TTS attivo (Google Cloud o Browser Speech)
 * - Statistiche cache audio
 * - Stato di connessione
 * 
 * Usage: <TTSStatus />
 */

import React, { useState, useEffect } from 'react'
import { speechService } from '../services/speech/SpeechService'
import './TTSStatus.css'

export default function TTSStatus() {
  const [ttsStatus, setTtsStatus] = useState({
    provider: 'browser',
    isCloudEnabled: false,
    cacheStats: null,
    speechState: 'idle'
  })

  useEffect(() => {
    // Aggiorna lo stato iniziale
    const isCloudEnabled = speechService.useCloud
    const provider = isCloudEnabled ? 'google' : 'browser'
    const cacheStats = speechService.getCloudStats()

    setTtsStatus({
      provider,
      isCloudEnabled,
      cacheStats,
      speechState: speechService.getState()
    })

    // Subscribe a cambiamenti di stato della sintesi vocale
    const originalOnStateChange = speechService.onStateChange
    speechService.onStateChange = (newState) => {
      setTtsStatus((prev) => ({
        ...prev,
        speechState: newState
      }))
      if (originalOnStateChange) {
        originalOnStateChange(newState)
      }
    }

    return () => {
      speechService.onStateChange = originalOnStateChange
    }
  }, [])

  const getProviderLabel = () => {
    if (ttsStatus.isCloudEnabled) {
      return '☁️ Google Cloud TTS'
    }
    return '🔊 Browser Speech API'
  }

  const getStateColor = () => {
    switch (ttsStatus.speechState) {
      case 'speaking':
        return '#4CAF50'
      case 'paused':
        return '#FF9800'
      case 'error':
        return '#f44336'
      default:
        return '#9E9E9E'
    }
  }

  return (
    <div className="tts-status">
      <div className="tts-status-header">
        <span className="tts-provider">{getProviderLabel()}</span>
        <span
          className="tts-state"
          style={{ backgroundColor: getStateColor() }}
        >
          {ttsStatus.speechState}
        </span>
      </div>

      {ttsStatus.isCloudEnabled && ttsStatus.cacheStats && (
        <div className="tts-cache-info">
          <small>
            Cache: {ttsStatus.cacheStats.size}/{ttsStatus.cacheStats.maxSize}
            ({ttsStatus.cacheStats.utilization})
          </small>
        </div>
      )}
    </div>
  )
}
