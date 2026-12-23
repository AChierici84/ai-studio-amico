/**
 * school.js
 * Classi, materie e attività proposte nelle schermate di scelta.
 */

export const SCHOOLS = [
  { id: 'elementari', name: 'Elementari', unit: 'Elementare', years: 5, icon: 'pencil', tone: 'yellow' },
  { id: 'medie', name: 'Medie', unit: 'Media', years: 3, icon: 'backpack', tone: 'blue' },
  { id: 'superiori', name: 'Superiori', unit: 'Superiore', years: 5, icon: 'graduation', tone: 'orange' }
]

// Valore salvato nel profilo e inviato al server, es. "4° Elementare"
export const toClassLevel = (school, year) => `${year}° ${school.unit}`

// Come si legge sullo schermo, es. "4ª elementare"
export const formatClass = (classLevel) => String(classLevel || '').replace('°', 'ª').toLowerCase()

const schoolOf = (classLevel) =>
  SCHOOLS.find((school) => String(classLevel || '').endsWith(school.unit)) || SCHOOLS[0]

const COMMON = ['Italiano', 'Matematica', 'Storia', 'Geografia', 'Scienze', 'Inglese', 'Arte', 'Musica', 'Tecnologia']

const SUBJECTS = {
  elementari: COMMON,
  medie: [...COMMON, 'Francese', 'Spagnolo', 'Tedesco'],
  superiori: [
    'Italiano', 'Matematica', 'Inglese', 'Storia', 'Filosofia', 'Fisica', 'Chimica', 'Scienze',
    'Latino', 'Greco', "Storia dell'arte", 'Informatica', 'Diritto ed economia'
  ]
}

const SUBJECT_ICONS = {
  Italiano: 'pencil',
  Matematica: 'math',
  Storia: 'history',
  Geografia: 'globe',
  Scienze: 'leaf',
  Inglese: 'speech',
  Arte: 'palette',
  "Storia dell'arte": 'palette',
  Musica: 'music',
  Tecnologia: 'gear',
  Francese: 'languages',
  Spagnolo: 'languages',
  Tedesco: 'languages',
  Filosofia: 'bulb',
  Fisica: 'atom',
  Chimica: 'flask',
  Latino: 'scroll',
  Greco: 'scroll',
  Informatica: 'computer',
  'Diritto ed economia': 'scales'
}

const TONES = ['blue', 'yellow', 'orange', 'green']
const ALL_SUBJECTS = new Set(Object.values(SUBJECTS).flat())

/** Materie per la classe, con le ultime due usate in testa */
export function getSubjects(classLevel, recent = []) {
  const list = SUBJECTS[schoolOf(classLevel).id]
  // Una materia scritta a mano ("Astronomia") resta tra le recenti; una di
  // un'altra scuola (Latino alle elementari) no
  const latest = recent.filter((name) => list.includes(name) || !ALL_SUBJECTS.has(name)).slice(0, 2)
  const toTile = (name) => ({
    name,
    icon: SUBJECT_ICONS[name] || 'study',
    tone: TONES[Math.max(0, list.indexOf(name)) % TONES.length],
    isRecent: latest.includes(name)
  })
  return [...latest, ...list.filter((name) => !latest.includes(name))].map(toTile)
}

export const LEARNING_AREAS = [
  {
    id: 'study',
    label: 'Studiamo insieme',
    short: 'Ti spiego passo dopo passo',
    description: 'Spiego e rispondo alle tue domande passo dopo passo.',
    tone: 'yellow'
  },
  {
    id: 'review',
    label: 'Ripasso',
    short: 'Rivediamo le cose importanti',
    description: 'Rivediamo i concetti principali in modo semplice.',
    tone: 'blue'
  },
  {
    id: 'quiz',
    label: 'Quiz interattivo',
    short: '5 domande e un voto',
    description: 'Ti faccio 5 domande e poi ti do un voto.',
    tone: 'green'
  },
  {
    id: 'photo-quiz',
    label: 'Interrogazione da foto',
    short: 'Ti interrogo sulle tue pagine',
    description: 'Carichi pagine o appunti e ti interrogo su quelli.',
    tone: 'orange'
  }
]
