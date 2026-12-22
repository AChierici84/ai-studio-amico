/**
 * EmotionExtractor.js
 * Estrae l'emozione dal testo usando keyword matching
 *
 * Emozioni supportate: happy, sad, confused, angry, neutral
 */

export class EmotionExtractor {
  constructor() {
    // Keyword mapping per ogni emozione
    this.emotionKeywords = {
      happy: [
        'bello',
        'bellissimo',
        'fantastico',
        'fantastica',
        'meraviglioso',
        'meravigliosa',
        'stupendo',
        'stupenda',
        'magnifico',
        'magnifica',
        'perfetto',
        'perfetta',
        'eccellente',
        'eccezionale',
        'splendido',
        'splendida',
        'incredibile',
        'incre',
        'bravissimo',
        'bravissima',
        'complimenti',
        'bravo',
        'brava',
        'bene',
        'bene!',
        'fortuna',
        'fortunato',
        'fortunata',
        'fortunati',
        'felice',
        'felici',
        'gioia',
        'gioioso',
        'gioiosa',
        'divertente',
        'divertirsi'
      ],

      sad: [
        'triste',
        'tristezza',
        'male',
        'male!',
        'male...',
        'pessimo',
        'pessima',
        'terribile',
        'orribile',
        'brutto',
        'brutta',
        'butto',
        'buttissimo',
        'buttissima',
        'dolore',
        'dolore!',
        'soffrire',
        'soffrenza',
        'infelice',
        'infelici',
        'sfortunato',
        'sfortunata',
        'sfortunati',
        'disgrazia',
        'disgraziatamente',
        'peccato',
        'peccato!',
        'dispiacere',
        'dispiacere!',
        'arrabbiato (sad version)',
        'calmo (sad)' // Note: this is a hack for the word mapping
      ],

      confused: [
        'cosa',
        'cosa?',
        'che',
        'che?',
        'come',
        'come?',
        'donde',
        'donde?',
        'perché',
        'perche?',
        'confuso',
        'confusa',
        'confusi',
        'confuse',
        'perplessità',
        'perplessità...',
        'incertezza',
        'incertezza...',
        'dubbio',
        'dubbio?',
        'aiuto',
        'aiuto!',
        'help',
        'help!',
        'non capisco',
        'non so',
        'non so...',
        'boh',
        'boh?',
        'strano',
        'strana',
        'strano...',
        'difficile',
        'difficile...',
        'complicato',
        'complicata'
      ],

      angry: [
        'arrabbiato',
        'arrabbiata',
        'arrabbiati',
        'arrabbiato!',
        'rabbia',
        'rabbia!',
        'rabbia!!!',
        'infuriato',
        'infuriata',
        'furioso',
        'furiosa',
        'furiosi',
        'furiose',
        'ira',
        'ira!',
        'ira!!!',
        'cattivo',
        'cattiva',
        'cattivi',
        'cattive',
        'male!!',
        'male!!!',
        'terribile!',
        'orribile!',
        'pessimo!',
        'pessima!',
        'odio',
        'odio!',
        'odio!!!',
        'basta',
        'basta!',
        'basta!!!',
        'no',
        'no!',
        'no!!!',
        'assolutamente no',
        'mai'
      ],

      neutral: []
      // Default fallback
    }

    // Normalizza le keyword per la ricerca
    this.normalizedKeywords = {}
    for (const [emotion, keywords] of Object.entries(this.emotionKeywords)) {
      this.normalizedKeywords[emotion] = keywords.map((kw) =>
        kw.toLowerCase().trim()
      )
    }
  }

  /**
   * Estrae l'emozione dal testo
   * @param {string} text - Testo da analizzare
   * @returns {string} Emozione (happy, sad, confused, angry, neutral)
   */
  extract(text) {
    if (!text) return 'neutral'

    const lowerText = text.toLowerCase().trim()
    const words = lowerText
      .split(/[\s,\.!?;:—–-]+/)
      .filter((w) => w.length > 0)

    // Count per ogni emozione
    const emotionScores = {
      happy: 0,
      sad: 0,
      confused: 0,
      angry: 0,
      neutral: 0
    }

    // Cerca keyword matching
    for (const word of words) {
      for (const [emotion, keywords] of Object.entries(this.normalizedKeywords)) {
        if (keywords.includes(word)) {
          emotionScores[emotion]++
        }
      }
    }

    // Trova l'emozione con il score più alto
    let maxEmotion = 'neutral'
    let maxScore = 0

    for (const [emotion, score] of Object.entries(emotionScores)) {
      if (score > maxScore) {
        maxScore = score
        maxEmotion = emotion
      }
    }

    return maxEmotion
  }

  /**
   * Aggiunge nuove keyword per un'emozione
   */
  addKeywords(emotion, keywords) {
    if (!this.emotionKeywords[emotion]) {
      this.emotionKeywords[emotion] = []
    }
    this.emotionKeywords[emotion].push(...keywords)
    this.normalizedKeywords[emotion] = this.emotionKeywords[emotion].map((kw) =>
      kw.toLowerCase().trim()
    )
  }

  /**
   * Ritorna le keyword di un'emozione
   */
  getKeywords(emotion) {
    return this.emotionKeywords[emotion] || []
  }
}
