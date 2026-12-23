/**
 * botPose.js
 * Traduce lo stato di AnimationController nei nomi delle shape key del GLB.
 * Funzioni pure: nessuna dipendenza da React o Three.js.
 */

const EXPRESSIONS = new Set([
  'neutral', 'happy', 'sad', 'confused', 'thinking', 'angry',
  'surprised', 'embarrassed', 'tired', 'excited', 'worried'
])
const GESTURES = new Set([
  'idle', 'waving', 'pointing', 'shrugging', 'thinking', 'excited', 'confused', 'beckoning'
])
const VISEMES = new Set(['A', 'E', 'I', 'O', 'U', 'PP', 'FF', 'TH', 'DD', 'KK', 'SS', 'NN'])

// Nomi usati dal bot 2D che nel GLB hanno un altro nome
const GESTURE_ALIAS = { none: 'idle', talking: 'idle', angry_shake: 'pointing' }
const VISEME_ALIAS = {
  aa: 'A', ee: 'E', ii: 'I', oo: 'O', uu: 'U', pp: 'PP', ff: 'FF',
  tt: 'DD', ss: 'SS', kk: 'KK', ll: 'DD', rr: 'NN'
}

const toExpression = (name) => (EXPRESSIONS.has(name) ? name : 'neutral')
const toGesture = (name) => {
  const gesture = GESTURE_ALIAS[name] || name
  return GESTURES.has(gesture) ? gesture : 'idle'
}
const toViseme = (name) => {
  const viseme = VISEME_ALIAS[name] || name
  return VISEMES.has(viseme) ? viseme : null
}

const LETTER_VISEME = {
  a: 'A', e: 'E', i: 'I', y: 'I', j: 'I', o: 'O', u: 'U', w: 'U',
  b: 'PP', p: 'PP', m: 'PP', f: 'FF', v: 'FF', t: 'DD', d: 'DD', l: 'DD',
  n: 'NN', r: 'NN', s: 'SS', z: 'SS', x: 'SS', c: 'KK', g: 'KK', k: 'KK', q: 'KK'
}

const CHARS_PER_SECOND = 14 // ritmo medio di una voce italiana a velocità 1

/** Visema della lettera pronunciata in questo momento (null = bocca chiusa) */
export function visemeFromText({ text, elapsed, duration, rate = 1 }) {
  if (!text) return null
  const position = duration
    ? (elapsed / duration) * text.length
    : elapsed * CHARS_PER_SECOND * rate
  const letter = (text[Math.floor(position)] || '')
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return LETTER_VISEME[letter] || null
}

const EMOTION_GESTURE = { happy: 'waving', confused: 'shrugging', angry: 'pointing' }
// Dopo il gesto iniziale: gesti leggeri alternati a pause, 3 secondi ciascuno
const TALK_GESTURES = [['idle', 1], ['pointing', 0.9], ['idle', 1], ['excited', 0.45], ['idle', 1], ['shrugging', 0.5]]

/**
 * Ritorna i pesi desiderati { nomeShapeKey: 0..1 }
 * @param {object} state - stato di AnimationController
 * @param {object} speech - { elapsed, lipSync, isGreeting } se il bot sta parlando
 */
export function getTargetWeights(state, speech) {
  const weights = {}
  const speaking = state.isSpeaking && !state.isPaused

  if (!speaking) {
    weights[`expr_${toExpression(state.expression)}`] = 1
    weights[`gesture_${toGesture(state.gesture)}`] = 1
    return weights
  }

  // Mentre parla l'espressione è attenuata: la bocca appartiene ai visemi
  const expression = state.emotion !== 'neutral' ? state.emotion : state.expression
  weights[`expr_${toExpression(expression)}`] = 0.35

  let gesture = toGesture(state.gesture)
  let amount = 1
  if (state.gesture === 'talking') {
    if (speech.elapsed < 2.5) {
      gesture = EMOTION_GESTURE[state.emotion] || (speech.isGreeting ? 'waving' : 'idle')
    } else {
      const step = Math.floor((speech.elapsed - 2.5) / 3) % TALK_GESTURES.length
      ;[gesture, amount] = TALK_GESTURES[step]
    }
  }
  weights[`gesture_${gesture}`] = amount

  // Il testo dà la forma della bocca; l'analisi audio (cloud) dice quando c'è silenzio
  const viseme = speech.lipSync
    ? (speech.lipSync.silent ? null : visemeFromText(speech.lipSync))
    : toViseme(state.viseme)
  if (viseme) weights[`viseme_${viseme}`] = 0.9

  return weights
}
