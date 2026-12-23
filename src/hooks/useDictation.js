/**
 * useDictation.js
 * Dettatura pensata per i bambini: le pause non chiudono il microfono.
 *
 * Il browser spezza il parlato in più parti (e a volte si ferma da solo):
 * qui vengono unite, e si conclude solo dopo un silenzio lungo o con "Ho finito".
 */

import { useCallback, useEffect, useRef, useState } from 'react'

const SILENCE_MS = 7000 // silenzio dopo aver parlato: la risposta è finita
const FIRST_WORD_MS = 20000 // tempo per iniziare a parlare
const MAX_MS = 180000

const ERRORS = {
  'not-allowed': 'Permesso microfono negato. Abilitalo nelle impostazioni del browser.',
  'service-not-allowed': 'Permesso microfono negato. Abilitalo nelle impostazioni del browser.',
  'audio-capture': 'Microfono non trovato.',
  network: 'Errore di rete durante il riconoscimento vocale.'
}

const join = (...parts) => parts.map((part) => part.trim()).filter(Boolean).join(' ')

export function useDictation({ onText, onDone }) {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState('')
  const session = useRef(null)
  const callbacks = useRef({})
  callbacks.current = { onText, onDone }

  const SpeechRecognition =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

  // send=false: annulla senza inviare
  const finish = useCallback((send = true) => {
    const current = session.current
    if (!current) return
    session.current = null
    clearTimeout(current.silenceTimer)
    clearTimeout(current.maxTimer)
    current.recognition.onend = null
    current.recognition.onresult = null
    current.recognition.onerror = null
    current.recognition.abort()
    setIsListening(false)
    callbacks.current.onDone(send ? join(current.saved, current.live) : '')
  }, [])

  const start = useCallback((initialText = '') => {
    if (!SpeechRecognition || session.current) return
    setError('')

    const recognition = new SpeechRecognition()
    recognition.lang = 'it-IT'
    recognition.interimResults = true
    // Su Android l'ascolto continuo ripete le parole: lì si riparte a ogni pausa
    recognition.continuous = !/android/i.test(navigator.userAgent)

    const current = { recognition, saved: initialText, live: '' }
    session.current = current

    const waitSilence = (ms) => {
      clearTimeout(current.silenceTimer)
      current.silenceTimer = setTimeout(() => finish(), ms)
    }

    recognition.onresult = (event) => {
      current.live = join(...Array.from(event.results, (result) => result[0].transcript))
      callbacks.current.onText(join(current.saved, current.live))
      waitSilence(SILENCE_MS)
    }

    recognition.onerror = (event) => {
      // Il silenzio non è un errore: ci pensa il timer
      if (event.error === 'no-speech' || event.error === 'aborted') return
      console.error('Errore riconoscimento vocale:', event.error)
      setError(ERRORS[event.error] || `Errore microfono: ${event.error}`)
      finish(false)
    }

    // Il browser ha chiuso l'ascolto a una pausa: si conserva il testo e si riprende
    recognition.onend = () => {
      if (session.current !== current) return
      current.saved = join(current.saved, current.live)
      current.live = ''
      try {
        recognition.start()
      } catch {
        finish()
      }
    }

    try {
      recognition.start()
    } catch {
      session.current = null
      setError('Non riesco ad avviare il microfono. Riprova.')
      return
    }
    setIsListening(true)
    waitSilence(FIRST_WORD_MS)
    current.maxTimer = setTimeout(() => finish(), MAX_MS)
  }, [SpeechRecognition, finish])

  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => setError(''), 4000)
    return () => clearTimeout(timer)
  }, [error])

  // Uscendo dalla schermata il microfono si spegne
  useEffect(() => () => {
    const current = session.current
    session.current = null
    if (!current) return
    clearTimeout(current.silenceTimer)
    clearTimeout(current.maxTimer)
    current.recognition.onend = null
    current.recognition.abort()
  }, [])

  return { isSupported: Boolean(SpeechRecognition), isListening, error, start, finish }
}
