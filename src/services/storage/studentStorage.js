/**
 * studentStorage.js
 * Ricorda lo studente su questo dispositivo, senza passare dal server.
 * Se il browser blocca il salvataggio (es. navigazione privata) l'app funziona lo stesso.
 */

const KEY = 'studio-amico.student'
const MAX_RECENT = 5

/** @returns {{studentName, classLevel, subject, topic, recentSubjects}|null} */
export function loadStudent() {
  try {
    const data = JSON.parse(window.localStorage.getItem(KEY))
    const isText = (value) => typeof value === 'string' && value.trim() !== ''
    if (!data || ![data.studentName, data.classLevel, data.subject].every(isText)) return null
    return {
      studentName: data.studentName,
      classLevel: data.classLevel,
      subject: data.subject,
      topic: isText(data.topic) ? data.topic : '',
      recentSubjects: Array.isArray(data.recentSubjects) ? data.recentSubjects.filter(isText) : []
    }
  } catch {
    return null
  }
}

export function saveStudent(profile, recentSubjects) {
  try {
    // L'ultimo argomento resta finché la materia è la stessa
    const previous = loadStudent()
    const topic = profile.topic || (previous?.subject === profile.subject ? previous.topic : '')
    window.localStorage.setItem(KEY, JSON.stringify({ ...profile, topic, recentSubjects }))
  } catch {
    // Salvataggio non disponibile: si ricomincia dal nome la prossima volta
  }
}

export function clearStudent() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    // Niente da cancellare
  }
}

export const addRecentSubject = (recent, subject) =>
  [subject, ...recent.filter((name) => name !== subject)].slice(0, MAX_RECENT)
