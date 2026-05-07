import React, { useState, useRef, useEffect } from 'react'
import './InputArea.css'
import sendIcon from '../assets/send-icon.svg'

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result || ''))
  reader.onerror = () => reject(new Error('Impossibile leggere il file selezionato'))
  reader.readAsDataURL(file)
})

function InputArea({ onSendMessage, isLoading, allowPhotoUpload = false }) {
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [selectedPhotos, setSelectedPhotos] = useState([])
  const [micError, setMicError] = useState('')
  const recognitionRef = useRef(null)
  const listeningTimeoutRef = useRef(null)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  // Keep onSendMessage in a ref so we never need to recreate the recognition object
  const onSendMessageRef = useRef(onSendMessage)
  useEffect(() => { onSendMessageRef.current = onSendMessage }, [onSendMessage])

  const isSpeechSupported = typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)

  // Inizializza Web Speech API — only once on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = 'it-IT'
    recognition.continuous = false
    recognition.interimResults = true
    recognitionRef.current = recognition

    recognition.onstart = () => {
      setIsListening(true)
      setMicError('')
      if (listeningTimeoutRef.current) clearTimeout(listeningTimeoutRef.current)
      listeningTimeoutRef.current = setTimeout(() => recognition.stop(), 30000)
    }

    recognition.onend = () => {
      setIsListening(false)
      if (listeningTimeoutRef.current) clearTimeout(listeningTimeoutRef.current)
    }

    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setInput(transcript)

      if (event.results[event.results.length - 1].isFinal) {
        setTimeout(() => {
          if (transcript.trim()) {
            onSendMessageRef.current(transcript)
            setInput('')
          }
        }, 500)
      }
    }

    recognition.onerror = (event) => {
      console.error('Errore Speech Recognition:', event.error)
      setIsListening(false)
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError('Permesso microfono negato. Abilitalo nelle impostazioni del browser.')
      } else if (event.error === 'no-speech') {
        setMicError('Nessun suono rilevato. Riprova.')
      } else if (event.error === 'network') {
        setMicError('Errore di rete durante il riconoscimento vocale.')
      } else {
        setMicError('Errore microfono: ' + event.error)
      }
      // Clear error after 4 seconds
      setTimeout(() => setMicError(''), 4000)
    }

    return () => {
      recognition.abort()
      recognitionRef.current = null
    }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const text = input.trim()
    const hasPhotos = selectedPhotos.length > 0

    if ((text || hasPhotos) && !isLoading) {
      onSendMessage({
        text,
        photos: selectedPhotos.map((item) => item.dataUrl)
      })
      setInput('')
      setSelectedPhotos([])

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      if (cameraInputRef.current) {
        cameraInputRef.current.value = ''
      }
    }
  }

  const handlePhotoSelect = async (event) => {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/'))
    if (!files.length) return

    try {
      const nextPhotos = await Promise.all(files.slice(0, 4).map(async (file) => ({
        name: file.name,
        dataUrl: await fileToDataUrl(file)
      })))

      setSelectedPhotos((prev) => {
        const known = new Set(prev.map((item) => item.dataUrl))
        const merged = [...prev]

        nextPhotos.forEach((item) => {
          if (!known.has(item.dataUrl)) {
            known.add(item.dataUrl)
            merged.push(item)
          }
        })

        return merged.slice(-6)
      })
    } catch (error) {
      console.error('Errore selezione foto:', error)
    }
  }

  const removePhoto = (dataUrl) => {
    setSelectedPhotos((prev) => prev.filter((item) => item.dataUrl !== dataUrl))
  }

  const handleMicClick = () => {
    if (recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop()
      } else {
        recognitionRef.current.start()
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="input-area">
      <form onSubmit={handleSubmit} className="input-form">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Scrivi qui o usa il microfono"
          className="text-input"
          rows={3}
          disabled={isLoading}
        />

        <div className="input-actions">
          {allowPhotoUpload && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="photo-input"
                onChange={handlePhotoSelect}
                disabled={isLoading}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="photo-input"
                onChange={handlePhotoSelect}
                disabled={isLoading}
              />
              <button
                type="button"
                className="photo-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                title="Aggiungi foto di pagine o appunti"
              >
                🖼️
              </button>
              <button
                type="button"
                className="camera-button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isLoading}
                title="Scatta una foto"
              >
                📸
              </button>
            </>
          )}

          {isSpeechSupported ? (
            <button
              type="button"
              onClick={handleMicClick}
              className={`mic-button ${isListening ? 'listening' : ''}`}
              disabled={isLoading}
              title={isListening ? 'In ascolto... Clicca per fermare' : 'Clicca per usare il microfono'}
            >
              <span className="mic-icon">🎤</span>
            </button>
          ) : (
            <button
              type="button"
              className="mic-button mic-unsupported"
              disabled
              title="Riconoscimento vocale non supportato da questo browser. Usa Chrome su Android o Safari su iOS 17+."
            >
              <span className="mic-icon">🎤</span>
            </button>
          )}

          <button
            type="submit"
            className="send-button"
            disabled={isLoading || (!input.trim() && !selectedPhotos.length)}
          >
            {isLoading ? '⏳' : <img src={sendIcon} alt="Invia" className="send-icon-img" />}
          </button>
        </div>
      </form>

      {allowPhotoUpload && selectedPhotos.length > 0 && (
        <div className="photo-preview-wrap">
          {selectedPhotos.map((photo, idx) => (
            <div className="photo-preview" key={`${photo.dataUrl.slice(0, 24)}-${idx}`}>
              <img src={photo.dataUrl} alt={photo.name || `Foto ${idx + 1}`} />
              <button
                type="button"
                className="photo-remove"
                onClick={() => removePhoto(photo.dataUrl)}
                aria-label={`Rimuovi foto ${idx + 1}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {micError && (
        <div className="mic-error">⚠️ {micError}</div>
      )}

      {isListening && (
        <div className="listening-indicator">
          <div className="pulse"></div>
          <span>In ascolto...</span>
        </div>
      )}
    </div>
  )
}

export default InputArea
