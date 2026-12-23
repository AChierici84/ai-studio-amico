import React, { useEffect, useRef, useState } from 'react'
import Bot from './components/Bot/Bot'
import { Bot3D } from './components/Bot3D/Bot3D' // M8: 3D bot component
import { useBotRenderer } from './hooks/useBotRenderer' // M8: Renderer selection
import ActivityList from './components/ActivityList'
import Onboarding from './components/Onboarding'
import StudioHeader from './components/StudioHeader'
import Whiteboard from './components/Whiteboard'
import InputArea from './components/InputArea'
import TTSStatus from './components/TTSStatus' // M7: TTS status display
import { speechService } from './services/speech/SpeechService'
import { useCloudTTS } from './hooks/useCloudTTS' // M7: Cloud TTS configuration
import { LEARNING_AREAS, formatClass } from './data/school'
import { addRecentSubject, clearStudent, loadStudent, saveStudent } from './services/storage/studentStorage'
import './App.css'

function App() {
  // M7: Configura Google Cloud TTS dal .env
  useCloudTTS()

  // M8: Seleziona renderer (2D o 3D)
  const { is3D, is3D: debugIs3D, isSupported } = useBotRenderer()
  
  useEffect(() => {
    console.log('🤖 M8: App render - is3D:', debugIs3D, 'isSupported:', isSupported)
  }, [debugIs3D, isSupported])

  // Studente ricordato su questo dispositivo: si riparte dal "Bentornato"
  const [savedStudent] = useState(loadStudent)
  const [onboardingStep, setOnboardingStep] = useState(savedStudent ? 'welcome' : 'name') // welcome | name | class | subject
  const [recentSubjects, setRecentSubjects] = useState(savedStudent?.recentSubjects || [])
  const [isChoosing, setIsChoosing] = useState(false) // primo messaggio con le attività sulla lavagna
  const [lessonSubjects, setLessonSubjects] = useState([]) // materie viste, per il report
  const [isStudioReady, setIsStudioReady] = useState(false)
  const [interactionPhase, setInteractionPhase] = useState('chat') // chat | askTopic | photoUpload | quiz | finished
  const [selectedArea, setSelectedArea] = useState('study')

  const [botMessage, setBotMessage] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [botAction, setBotAction] = useState('idle') // idle, thinking, speaking, happy, confused
  const [profile, setProfile] = useState({
    studentName: savedStudent?.studentName || '',
    classLevel: savedStudent?.classLevel || '',
    subject: savedStudent?.subject || '',
    topic: ''
  })
  const [conversationHistory, setConversationHistory] = useState([])
  const [quizQuestions, setQuizQuestions] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [partialAnswer, setPartialAnswer] = useState('') // risposta a voce da completare
  const [boardImages, setBoardImages] = useState([])
  const [isVisualLoading, setIsVisualLoading] = useState(false)
  const [lessonEntries, setLessonEntries] = useState([])
  const [lessonImages, setLessonImages] = useState([])
  const [studySourceImages, setStudySourceImages] = useState([])
  const [isPrinting, setIsPrinting] = useState(false)
  const timeoutRef = useRef(null)
  const latestVisualRequestRef = useRef(0)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      speechService.cancel()
    }
  }, [])

  // Ricorda lo studente mentre studia
  useEffect(() => {
    if (isStudioReady) saveStudent(profile, recentSubjects)
  }, [isStudioReady, profile, recentSubjects])

  const getAreaLabel = (areaId = selectedArea) => {
    const area = LEARNING_AREAS.find((item) => item.id === areaId)
    return area ? area.label : 'Percorso'
  }

  // Avviso nella barra quando la sezione aspetta qualcosa o il quiz è in corso
  const getStatusLabel = () => {
    if (interactionPhase === 'askTopic') return 'Scegli l\'argomento'
    if (interactionPhase === 'photoUpload') return 'Carica le pagine'
    if (interactionPhase === 'quiz') return `Domanda ${questionIndex + 1} di 5`
    if (interactionPhase === 'finished') return 'Quiz completato'
    return ''
  }

  const normalizeImageUrls = (images) => {
    if (!Array.isArray(images)) return []

    return images
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
  }

  const normalizePhotoPayload = (photos) => {
    if (!Array.isArray(photos)) return []

    return photos
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.startsWith('data:image/'))
      .slice(0, 6)
  }

  const mergePhotoSources = (currentPhotos = [], incomingPhotos = []) => {
    const known = new Set(currentPhotos)
    const merged = [...currentPhotos]

    incomingPhotos.forEach((item) => {
      if (!known.has(item)) {
        known.add(item)
        merged.push(item)
      }
    })

    return merged.slice(-6)
  }

  const addLessonEntry = (speaker, message) => {
    const text = String(message || '').trim()
    if (!text) return

    setLessonEntries((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        speaker,
        text,
        createdAt: new Date().toISOString()
      }
    ])
  }

  const addLessonImages = (images, source = '') => {
    const cleanImages = normalizeImageUrls(images)
    if (!cleanImages.length) return

    setLessonImages((prev) => {
      const known = new Set(prev.map((item) => item.url))
      const additions = []

      cleanImages.forEach((url) => {
        if (!known.has(url)) {
          known.add(url)
          additions.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            url,
            source,
            createdAt: new Date().toISOString()
          })
        }
      })

      return additions.length ? [...prev, ...additions] : prev
    })
  }

  const escapeHtml = (value) => {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  const formatPrintDate = (isoString) => {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const buildAndPrintPdf = (summaryText, nowLabel) => {
    const summaryHtml = summaryText
      ? `<section class="summary-section">
          <h2>Riassunto della lezione</h2>
          <div class="summary-box">${escapeHtml(summaryText).replace(/\n/g, '<br />')}</div>
        </section>`
      : ''

    const imagesHtml = lessonImages.length
      ? `<section>
          <h2>Immagini generate</h2>
          <div class="images">${lessonImages.map((image, idx) => `
            <figure class="image-item">
              <img src="${escapeHtml(image.url)}" alt="Immagine didattica ${idx + 1}" />
              <figcaption>Immagine ${idx + 1}${image.source ? ` · ${escapeHtml(image.source)}` : ''}</figcaption>
            </figure>`).join('')}
          </div>
        </section>`
      : ''

    const entriesHtml = lessonEntries.length
      ? `<section>
          <h2>Trascrizione lezione</h2>
          <div class="entries">${lessonEntries.map((entry) => {
            const speakerClass = entry.speaker === 'Amico' ? 'entry entry-bot' : 'entry entry-user'
            return `<article class="${speakerClass}">
              <header><strong>${escapeHtml(entry.speaker)}</strong><span>${escapeHtml(formatPrintDate(entry.createdAt))}</span></header>
              <p>${escapeHtml(entry.text).replace(/\n/g, '<br />')}</p>
            </article>`
          }).join('')}</div>
        </section>`
      : ''

    const title = `Lezione - ${lessonSubjects.join(', ') || 'Materia'} - ${profile.studentName || 'Studente'}`
    const html = `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { --ink:#1e1e1e; --muted:#6f6f6f; --line:#d8d8d8; --bot:#eef6ff; --user:#f7f7f7; }
    * { box-sizing:border-box; }
    body { margin:0; color:var(--ink); font-family:"Segoe UI",Arial,sans-serif; background:#f5f5f5; }
    .page { max-width:980px; margin:0 auto; padding:24px; background:#fff; }
    h1 { margin:0 0 6px; font-size:28px; }
    .meta { color:var(--muted); margin-bottom:18px; font-size:13px; line-height:1.6; }
    h2 { margin:22px 0 8px; font-size:19px; border-bottom:2px solid var(--line); padding-bottom:5px; }
    .summary-section { margin-bottom:4px; }
    .summary-box { background:#f0f7ff; border:1px solid #b3d4f5; border-radius:10px; padding:14px 16px; font-size:15px; line-height:1.65; }
    .entries { display:grid; gap:8px; }
    .entry { border:1px solid var(--line); border-radius:9px; padding:9px 12px; }
    .entry-bot { background:var(--bot); } .entry-user { background:var(--user); }
    .entry header { display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin-bottom:5px; }
    .entry p { margin:0; line-height:1.5; }
    .images { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:12px; }
    .image-item { margin:0; border:1px solid var(--line); border-radius:10px; padding:8px; break-inside:avoid; }
    .image-item img { width:100%; height:auto; border-radius:6px; display:block; object-fit:contain; max-height:480px; }
    .image-item figcaption { margin-top:6px; color:var(--muted); font-size:12px; }
    @media print { body { background:#fff; } .page { max-width:none; padding:10mm; } }
  </style>
</head>
<body>
  <main class="page">
    <h1>Report lezione</h1>
    <div class="meta">
      <div><strong>Studente:</strong> ${escapeHtml(profile.studentName || '---')}</div>
      <div><strong>Classe:</strong> ${escapeHtml(formatClass(profile.classLevel) || '---')}</div>
      <div><strong>Materia:</strong> ${escapeHtml(lessonSubjects.join(', ') || '---')}</div>
      <div><strong>Area:</strong> ${escapeHtml(getAreaLabel())}</div>
      <div><strong>Data stampa:</strong> ${escapeHtml(nowLabel)}</div>
    </div>
    ${summaryHtml}
    ${imagesHtml}
    ${entriesHtml}
  </main>
</body>
</html>`

    const frame = document.createElement('iframe')
    frame.setAttribute('aria-hidden', 'true')
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'

    const cleanup = () => { if (frame.parentNode) frame.parentNode.removeChild(frame) }

    frame.onload = () => {
      const fw = frame.contentWindow
      if (!fw) { cleanup(); window.alert('Impossibile avviare la stampa del PDF.'); return }
      try { fw.focus(); fw.print() } finally { window.setTimeout(cleanup, 1200) }
    }

    frame.srcdoc = html
    document.body.appendChild(frame)
  }

  const handlePrintLessonPdf = async () => {
    if (!lessonEntries.length && !lessonImages.length) {
      window.alert('Non ci sono ancora contenuti da stampare.')
      return
    }

    setIsPrinting(true)
    const nowLabel = formatPrintDate(new Date().toISOString())

    let summaryText = ''
    try {
      const data = await postJson('/api/summarize-lesson', {
        entries: lessonEntries,
        classLevel: profile.classLevel,
        subject: lessonSubjects.join(', '),
        area: selectedArea,
        studentName: profile.studentName
      })
      summaryText = data.summary || ''
    } catch (error) {
      console.error('Errore generazione riassunto lezione:', error)
    } finally {
      setIsPrinting(false)
    }

    buildAndPrintPdf(summaryText, nowLabel)
  }

  const setSpeakingMessage = (message, action = 'speaking', options = {}) => {
    addLessonEntry('Amico', message)
    addLessonImages(options.images, 'Risposta AI')
    setBotMessage(message)
    setBoardImages(Array.isArray(options.images) ? options.images : [])
    setBotAction(action)

    // Usa SpeechService per la sintesi vocale
    // Il bot state viene sincronizzato automaticamente via AnimationController
    speechService.speak(message, {
      rate: 1,
      pitch: 1,
      volume: 1,
      emotion: options.emotion
    })
  }

  const requestVisualsAsync = async ({ message, reply, visualPlan }) => {
    if (!(selectedArea === 'study' || selectedArea === 'review')) return

    const requestId = Date.now()
    latestVisualRequestRef.current = requestId
    setIsVisualLoading(true)

    try {
      const data = await postJson('/api/generate-visuals', {
        area: selectedArea,
        classLevel: profile.classLevel,
        subject: profile.subject,
        message,
        reply,
        imagePrompt: visualPlan?.imagePrompt,
        visualType: visualPlan?.visualType,
        visualQuery: visualPlan?.visualQuery,
        needsSchema: visualPlan?.needsSchema,
        schemaType: visualPlan?.schemaType,
        schemaTitle: visualPlan?.schemaTitle,
        schemaPoints: visualPlan?.schemaPoints
      })

      if (latestVisualRequestRef.current !== requestId) return

      const nextImages = Array.isArray(data.imagePreviews) ? data.imagePreviews.slice(0, 4) : []
      if (nextImages.length) {
        addLessonImages(nextImages, 'Visuale generata')
        setBoardImages(nextImages)
      } else {
        setBoardImages([])
      }
    } catch (error) {
      console.error('Errore generazione visual asincrona:', error)
    } finally {
      if (latestVisualRequestRef.current === requestId) {
        setIsVisualLoading(false)
      }
    }
  }

  const postJson = async (url, payload) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Errore richiesta API')
    }
    return data
  }

  const extractValue = async (type, inputText) => {
    const data = await postJson('/api/extract', { type, text: inputText })
    return (data.value || inputText).trim()
  }

  const inferSubjectFromTopic = async (topic, currentSubject = '') => {
    const prompt = currentSubject
      ? `Materia attuale: ${currentSubject}. Nuovo argomento: ${topic}. Qual e la materia scolastica piu adatta a questo argomento?`
      : topic

    const inferredSubject = await extractValue('subject', prompt)
    return inferredSubject || currentSubject
  }

  const resetQuizState = () => {
    setQuizQuestions([])
    setQuestionIndex(0)
    setAnswers([])
    setPartialAnswer('')
  }

  const buildWelcomeForArea = (areaId, userProfile) => {
    const name = userProfile.studentName || 'campione'
    const subject = userProfile.subject || 'la materia scelta'

    if (areaId === 'photo-quiz') {
      return `Perfetto ${name}! Carica le pagine del libro o del quaderno con il pulsante delle foto, poi scrivi "inizia".`
    }

    if (areaId === 'quiz') {
      return `Pronto per il quiz, ${name}? Dimmi l'argomento di ${subject} e iniziamo con 5 domande.`
    }

    if (areaId === 'review') {
      return `Ottimo ${name}, ripassiamo ${subject}! Scrivimi cosa vuoi ripassare e ti aiuto con spiegazioni chiare.`
    }

    return `Bene ${name}, studiamo ${subject} insieme! Fammi una domanda o scrivi un argomento da approfondire.`
  }

  // La trascrizione per il PDF resta: si azzera solo cambiando studente
  const startArea = (areaId, userProfile, message) => {
    setSelectedArea(areaId)
    setConversationHistory([])
    setBoardImages([])
    setStudySourceImages([])
    resetQuizState()
    latestVisualRequestRef.current = 0
    setIsVisualLoading(false)

    if (areaId === 'quiz') {
      setInteractionPhase('askTopic')
    } else if (areaId === 'photo-quiz') {
      setInteractionPhase('photoUpload')
    } else {
      setInteractionPhase('chat')
    }

    setSpeakingMessage(message || buildWelcomeForArea(areaId, userProfile), 'happy', { emotion: 'happy' })
  }

  // Entra nello studio: il primo messaggio propone le attività,
  // ma si può anche scrivere subito (vale come "Studiamo insieme")
  const startStudio = (subject) => {
    const userProfile = { ...profile, subject, topic: '' }
    setProfile(userProfile)
    setRecentSubjects((prev) => addRecentSubject(prev, subject))
    setLessonSubjects((prev) => (prev.includes(subject) ? prev : [...prev, subject]))
    setIsStudioReady(true)
    setIsChoosing(true)
    startArea(
      'study',
      userProfile,
      `## Ciao ${userProfile.studentName}! Cosa facciamo con ${subject}?\n\nScegli un'attività, oppure scrivimi subito la tua domanda.`
    )
  }

  const startQuiz = async (classLevel, subject, topic) => {
    const quizData = await postJson('/api/generate-quiz', { classLevel, subject, topic })
    const questions = Array.isArray(quizData.questions) ? quizData.questions.slice(0, 5) : []
    if (questions.length < 5) {
      throw new Error('Non sono riuscito a generare 5 domande. Riprova.')
    }

    setQuizQuestions(questions)
    setQuestionIndex(0)
    setAnswers([])
    setInteractionPhase('quiz')
    setSpeakingMessage(`Perfetto, iniziamo!\n\nDomanda 1 di 5:\n${questions[0]}`)
  }

  const startPhotoQuizFromImages = async ({ classLevel, subject, topicHint, images }) => {
    const quizData = await postJson('/api/generate-photo-quiz', {
      classLevel,
      subject,
      topicHint,
      images
    })

    const questions = Array.isArray(quizData.questions) ? quizData.questions.slice(0, 5) : []
    if (questions.length < 5) {
      throw new Error('Non sono riuscito a creare 5 domande dalle immagini. Riprova con foto piu nitide.')
    }

    const nextTopic = (quizData.detectedTopic || topicHint || profile.topic || '').trim()
    if (nextTopic) {
      setProfile((prev) => ({ ...prev, topic: nextTopic }))
    }

    setQuizQuestions(questions)
    setQuestionIndex(0)
    setAnswers([])
    setInteractionPhase('quiz')
    setSpeakingMessage(`Perfetto, iniziamo con le tue pagine!\n\nDomanda 1 di 5:\n${questions[0]}`)
  }

  /**
   * Risposta a voce: toglie esitazioni e divagazioni e dice se si capisce.
   * Se il controllo non riesce si tiene la risposta così com'è: il quiz va avanti.
   */
  const checkSpokenAnswer = async (question, answer) => {
    try {
      const data = await postJson('/api/check-answer', {
        question,
        answer,
        classLevel: profile.classLevel,
        subject: profile.subject
      })
      return {
        isClear: data.isClear !== false || !data.followUp,
        answer: String(data.answer || '').trim(),
        followUp: String(data.followUp || '').trim()
      }
    } catch (error) {
      console.error('Errore controllo risposta a voce:', error)
      return { isClear: true, answer, followUp: '' }
    }
  }

  const evaluateQuiz = async (qa, classLevel, subject, topic) => {
    const result = await postJson('/api/evaluate-quiz', {
      classLevel,
      subject,
      topic,
      qa
    })

    const mapScoreToGrade = (score) => {
      const numeric = Number(score)
      if (!Number.isFinite(numeric)) return 'Sufficiente'
      if (numeric <= 4) return 'Insufficiente'
      if (numeric <= 6) return 'Sufficiente'
      if (numeric < 8) return 'Discreto'
      if (numeric < 9) return 'Buono'
      if (numeric < 10) return 'Distinto'
      return 'Ottimo'
    }

    const finalGrade = result.grade || mapScoreToGrade(result.score)

    const lines = []
    lines.push(`Hai completato il quiz su "${topic}".`)
    lines.push(`Voto finale: ${finalGrade}`)
    if (typeof result.evaluatedCount === 'number' && typeof result.skippedCount === 'number') {
      lines.push(`Domande valutate: ${result.evaluatedCount} · Non valutate: ${result.skippedCount}`)
    }
    lines.push('')

    result.results.forEach((item, idx) => {
      const status = item.isSkipped ? 'Non valutata' : (item.isCorrect ? 'Corretta' : 'Da migliorare')
      lines.push(`Domanda ${idx + 1}: ${status}`)
      lines.push(`- ${item.feedback}`)
      lines.push('')
    })

    if (result.summary) {
      lines.push(`Sintesi: ${result.summary}`)
      lines.push('')
    }

    if (result.resourceSummary) {
      lines.push(`Approfondimento: ${result.resourceSummary}`)
      lines.push('')
    }

    lines.push('Vuoi altre domande sullo stesso argomento o vuoi cambiare argomento?')

    setInteractionPhase('finished')
    setSpeakingMessage(lines.join('\n'), 'speaking', { images: result.imagePreviews || [] })
  }

  const evaluatePhotoQuiz = async (qa, classLevel, subject, topic, images) => {
    const result = await postJson('/api/evaluate-photo-quiz', {
      classLevel,
      subject,
      topic,
      qa,
      images
    })

    const lines = []
    lines.push(`Hai completato l'interrogazione da foto su "${topic || 'argomento dalle tue pagine'}".`)
    lines.push(`Voto finale: ${result.grade || 'Sufficiente'}`)
    if (typeof result.evaluatedCount === 'number' && typeof result.skippedCount === 'number') {
      lines.push(`Domande valutate: ${result.evaluatedCount} · Non valutate: ${result.skippedCount}`)
    }
    lines.push('')

    ;(Array.isArray(result.results) ? result.results : []).forEach((item, idx) => {
      const status = item.isSkipped ? 'Non valutata' : (item.isCorrect ? 'Corretta' : 'Da migliorare')
      lines.push(`Domanda ${idx + 1}: ${status}`)
      lines.push(`- ${item.feedback}`)
      lines.push('')
    })

    if (result.summary) {
      lines.push(`Sintesi: ${result.summary}`)
      lines.push('')
    }

    lines.push('Vuoi una nuova interrogazione sulle stesse pagine o vuoi caricare nuove foto?')
    setInteractionPhase('finished')
    setSpeakingMessage(lines.join('\n'), 'speaking')
  }

  const handleNameSubmit = (studentName) => {
    // Un altro studente: il report precedente non è suo
    if (studentName !== profile.studentName) {
      setLessonEntries([])
      setLessonImages([])
      setLessonSubjects([])
      setRecentSubjects([])
    }
    setProfile((prev) => ({ ...prev, studentName }))
    setOnboardingStep('class')
  }

  const handleClassSelect = (classLevel) => {
    setProfile((prev) => ({ ...prev, classLevel }))
    setOnboardingStep('subject')
  }

  // Solo per una materia scritta a mano serve l'AI, per ripulire il testo
  const handleOtherSubject = async (typedSubject) => {
    let subject = typedSubject
    try {
      subject = (await extractValue('subject', typedSubject)) || typedSubject
    } catch (error) {
      console.error('Errore riconoscimento materia:', error)
    }
    startStudio(subject)
  }

  const handleForgetStudent = () => {
    clearStudent()
    setProfile({ studentName: '', classLevel: '', subject: '', topic: '' })
    setRecentSubjects([])
    setOnboardingStep('name')
  }

  const handleSwitchArea = (areaId) => {
    const updatedProfile = { ...profile, topic: '' }
    setProfile(updatedProfile)
    setIsChoosing(false)
    startArea(areaId, updatedProfile)
  }

  // Dal profilo: la lezione resta in memoria e si può riprendere
  const openOnboarding = (step) => {
    speechService.cancel()
    setOnboardingStep(step)
    setIsStudioReady(false)
  }

  const sendMessage = async (payload) => {
    const userInput = typeof payload === 'string' ? payload : String(payload?.text || '')
    const incomingPhotos = normalizePhotoPayload(payload?.photos)
    const textInput = userInput.trim()
    const isVoice = payload?.source === 'voice'
    const isQuizAnswer = interactionPhase === 'quiz'

    if (!textInput && !incomingPhotos.length) return

    const effectivePhotos = mergePhotoSources(studySourceImages, incomingPhotos)
    if (incomingPhotos.length) {
      setStudySourceImages(effectivePhotos)
      addLessonEntry('Studente', `[Ha caricato ${incomingPhotos.length} foto di studio]`)
    }

    // Nel quiz si annota la risposta già ripulita
    if (textInput && !isQuizAnswer) {
      addLessonEntry('Studente', textInput)
    }

    setIsChoosing(false)
    setIsThinking(true)
    setBotAction('thinking')
    setBotMessage('Sto pensando...')

    try {
      if (interactionPhase === 'askTopic') {
        const topic = await extractValue('topic', textInput)
        const subject = await inferSubjectFromTopic(topic, profile.subject)
        const updatedProfile = { ...profile, subject, topic }
        setProfile(updatedProfile)
        await startQuiz(updatedProfile.classLevel, updatedProfile.subject, topic)
      } else if (interactionPhase === 'photoUpload') {
        if (!effectivePhotos.length) {
          setSpeakingMessage('Per iniziare devo vedere almeno una foto. Premi il pulsante delle foto e carica una pagina ben leggibile.', 'confused')
        } else {
          const topicHint = textInput || profile.topic || ''
          await startPhotoQuizFromImages({
            classLevel: profile.classLevel,
            subject: profile.subject,
            topicHint,
            images: effectivePhotos
          })
        }
      } else if (interactionPhase === 'quiz') {
        if (!textInput) {
          setSpeakingMessage('Scrivi una risposta testuale alla domanda, poi invia.')
          setIsThinking(false)
          return
        }

        const currentQuestion = quizQuestions[questionIndex]
        let answer = [partialAnswer, textInput].filter(Boolean).join(' ')

        if (isVoice) {
          const checked = await checkSpokenAnswer(currentQuestion, answer)
          // Si chiede di precisare una volta sola per domanda, tenendo la parte buona
          if (!checked.isClear && !partialAnswer) {
            addLessonEntry('Studente', textInput)
            setPartialAnswer(checked.answer || ' ')
            setSpeakingMessage(`${checked.followUp}\n\nDomanda ${questionIndex + 1} di 5:\n${currentQuestion}`)
            setIsThinking(false)
            return
          }
          answer = checked.answer || answer.trim()
        }

        addLessonEntry('Studente', answer.trim())
        setPartialAnswer('')
        const nextAnswers = [...answers, { question: currentQuestion, answer: answer.trim() }]
        setAnswers(nextAnswers)

        if (questionIndex < 4) {
          const nextIndex = questionIndex + 1
          setQuestionIndex(nextIndex)
          setSpeakingMessage(`Domanda ${nextIndex + 1} di 5:\n${quizQuestions[nextIndex]}`)
        } else {
          if (selectedArea === 'photo-quiz') {
            await evaluatePhotoQuiz(nextAnswers, profile.classLevel, profile.subject, profile.topic, effectivePhotos)
          } else {
            await evaluateQuiz(nextAnswers, profile.classLevel, profile.subject, profile.topic)
          }
        }
      } else if (interactionPhase === 'finished') {
        const normalized = textInput.toLowerCase()
        const wantsSame = /(stesso|stessa|altre|ancora|continua|si|sì)/.test(normalized)
        const wantsChange = /(cambia|nuovo|nuova|altro argomento|cambiare|nuove foto|altre foto)/.test(normalized)

        if (wantsSame) {
          if (selectedArea === 'photo-quiz') {
            if (!effectivePhotos.length) {
              setInteractionPhase('photoUpload')
              setSpeakingMessage('Carica di nuovo le pagine con il pulsante delle foto e poi scrivi "inizia".')
            } else {
              await startPhotoQuizFromImages({
                classLevel: profile.classLevel,
                subject: profile.subject,
                topicHint: profile.topic,
                images: effectivePhotos
              })
            }
          } else {
            await startQuiz(profile.classLevel, profile.subject, profile.topic)
          }
        } else if (wantsChange) {
          setInteractionPhase(selectedArea === 'photo-quiz' ? 'photoUpload' : 'askTopic')
          resetQuizState()
          setProfile((prev) => ({ ...prev, topic: '' }))
          if (selectedArea === 'photo-quiz') {
            setStudySourceImages([])
            setSpeakingMessage('Va bene, carica nuove foto con il pulsante delle foto e poi scrivi "inizia".')
          } else {
            setSpeakingMessage('Va bene, cambiamo argomento. Su cosa vuoi essere interrogato adesso?')
          }
        } else {
          setSpeakingMessage(selectedArea === 'photo-quiz'
            ? 'Dimmi "stesse pagine" per continuare oppure "nuove foto" per cambiare materiale.'
            : 'Dimmi "stesso argomento" se vuoi altre domande, oppure "cambiare argomento".')
        }
      } else {
        // Aggiorna l'argomento nella barra senza bloccare la risposta
        const updateTopic = () => {
          extractValue('topic', textInput)
            .then((topicValue) => {
              const cleanedTopic = (topicValue || '').trim()
              if (cleanedTopic) {
                setProfile((prev) => ({ ...prev, topic: cleanedTopic }))
              }
            })
            .catch((topicError) => {
              console.error('Errore estrazione topic chat:', topicError)
            })
        }

        if (!isVoice) {
          const quickTopic = textInput.split(/[.!?\n]/)[0].slice(0, 90)
          if (quickTopic) {
            setProfile((prev) => ({ ...prev, topic: quickTopic }))
          }
          updateTopic()
        }

        const data = await postJson('/api/chat', {
          message: textInput,
          isVoice,
          conversationHistory: conversationHistory.slice(-8),
          area: selectedArea,
          classLevel: profile.classLevel,
          subject: profile.subject,
          studentName: profile.studentName
        })

        const reply = (data.reply || 'Prova a riformulare la domanda in modo piu preciso.').trim()
        setConversationHistory((prev) => {
          const next = [...prev, { role: 'user', content: textInput }, { role: 'assistant', content: reply }]
          return next.slice(-12)
        })
        setSpeakingMessage(reply)

        // Il robot ha chiesto di spiegarsi meglio: niente argomento né immagini
        if (data.needsClarification) {
          setIsThinking(false)
          return
        }
        if (isVoice) updateTopic()

        if (data.imagesEnabled) requestVisualsAsync({
          message: textInput,
          reply,
          visualPlan: {
            imagePrompt: data.imagePrompt,
            visualType: data.visualType,
            visualQuery: data.visualQuery,
            needsSchema: data.needsSchema,
            schemaType: data.schemaType,
            schemaTitle: data.schemaTitle,
            schemaPoints: data.schemaPoints
          }
        })
      }
    } catch (error) {
      console.error('Errore:', error)
      const errorMsg = 'Mi dispiace, ho avuto un problema. Puoi riprovare?'
      setSpeakingMessage(errorMsg, 'confused')
    }

    setIsThinking(false)
  }

  if (!isStudioReady) {
    return (
      <Onboarding
        step={onboardingStep}
        profile={profile}
        lastTopic={savedStudent?.topic}
        recentSubjects={recentSubjects}
        bot={is3D && isSupported ? <Bot3D action="happy" /> : <img src="/bot.png" alt="" />}
        hasLesson={lessonSubjects.length > 0}
        onStep={setOnboardingStep}
        onContinue={() => startStudio(profile.subject)}
        onForget={handleForgetStudent}
        onNameSubmit={handleNameSubmit}
        onClassSelect={handleClassSelect}
        onSubjectSelect={startStudio}
        onOtherSubject={handleOtherSubject}
        onBackToLesson={() => setIsStudioReady(true)}
      />
    )
  }

  return (
    <div className="app-container studio">
      {import.meta.env.DEV && <TTSStatus />} {/* Stato della voce: solo in sviluppo */}

      <StudioHeader
        areas={LEARNING_AREAS}
        selectedArea={selectedArea}
        isChoosing={isChoosing}
        onSelectArea={handleSwitchArea}
        profile={profile}
        status={getStatusLabel()}
        photoCount={studySourceImages.length}
        onChangeClass={() => openOnboarding('class')}
        onChangeSubject={() => openOnboarding('subject')}
        onPrint={handlePrintLessonPdf}
        isBusy={isThinking}
        isPrinting={isPrinting}
        canPrint={lessonEntries.length > 0 || lessonImages.length > 0}
      />

      <main className="studio-stage">
        <Whiteboard text={botMessage} images={boardImages} isVisualLoading={isVisualLoading}>
          {isChoosing && <ActivityList areas={LEARNING_AREAS} onSelect={handleSwitchArea} />}
        </Whiteboard>
        <div className="studio-bot">
          {is3D && isSupported ? <Bot3D action={botAction} /> : <Bot action={botAction} />}
        </div>
      </main>

      <InputArea
        onSendMessage={sendMessage}
        isLoading={isThinking}
        allowPhotoUpload={selectedArea === 'photo-quiz'}
      />
    </div>
  )
}

export default App
