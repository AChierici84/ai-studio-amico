import React, { useState, useRef } from 'react'
import { useDictation } from '../hooks/useDictation'
import { speechService } from '../services/speech/SpeechService'
import Icon from './Icon'
import './InputArea.css'

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(String(reader.result || ''))
  reader.onerror = () => reject(new Error('Impossibile leggere il file selezionato'))
  reader.readAsDataURL(file)
})

function InputArea({ onSendMessage, isLoading, allowPhotoUpload = false }) {
  const [input, setInput] = useState('')
  const [selectedPhotos, setSelectedPhotos] = useState([])
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const send = (text, source) => {
    if ((!text && !selectedPhotos.length) || isLoading) return
    onSendMessage({ text, source, photos: selectedPhotos.map((item) => item.dataUrl) })
    setInput('')
    setSelectedPhotos([])
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const dictation = useDictation({
    onText: setInput,
    onDone: (text) => (text ? send(text, 'voice') : setInput(''))
  })
  const { isListening, error: micError } = dictation

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isListening) dictation.finish()
    else send(input.trim(), 'text')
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
    if (isListening) {
      dictation.finish()
      return
    }
    speechService.cancel() // altrimenti il microfono trascrive la voce del robot
    dictation.start(input)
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
          rows={1}
          aria-label="Scrivi ad Amico"
          disabled={isLoading}
          readOnly={isListening}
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
                aria-label="Aggiungi foto"
              >
                <Icon name="image" size={28} />
              </button>
              <button
                type="button"
                className="camera-button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isLoading}
                title="Scatta una foto"
                aria-label="Scatta una foto"
              >
                <Icon name="camera" size={28} />
              </button>
            </>
          )}

          {dictation.isSupported ? (
            <button
              type="button"
              onClick={handleMicClick}
              className={`mic-button ${isListening ? 'listening' : ''}`}
              disabled={isLoading}
              title={isListening ? 'Ho finito di parlare' : 'Clicca per usare il microfono'}
              aria-label={isListening ? 'Ho finito di parlare' : 'Parla al microfono'}
            >
              <Icon name="mic" size={28} />
            </button>
          ) : (
            <button
              type="button"
              className="mic-button mic-unsupported"
              disabled
              title="Riconoscimento vocale non supportato da questo browser. Usa Chrome su Android o Safari su iOS 17+."
              aria-label="Microfono non disponibile"
            >
              <Icon name="mic" size={28} />
            </button>
          )}

          <button
            type="submit"
            className="send-button"
            aria-label="Invia"
            disabled={isLoading || (!input.trim() && !selectedPhotos.length)}
          >
            <span className="send-label">{isLoading ? 'Attendi' : 'Invia'}</span>
            <Icon name="send" />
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
          <span role="status">Ti ascolto, fai con calma…</span>
          <button type="button" className="listening-done" onClick={() => dictation.finish()}>Ho finito</button>
          <button type="button" className="listening-cancel" onClick={() => dictation.finish(false)}>Annulla</button>
        </div>
      )}
    </div>
  )
}

export default InputArea
