/**
 * VisemeMapper.js
 * Mappa frequenza dominante → 12 visemi
 *
 * Visemi (International Phonetic Alphabet based):
 * - silence: bocca chiusa
 * - pp: /p/ /b/ /m/ - labbra chiuse
 * - ff: /f/ /v/ - labbro inferiore sotto superiore
 * - tt: /t/ /d/ /n/ - lingua su ai denti
 * - ss: /s/ /z/ - linguetta stretta
 * - kk: /k/ /g/ /ŋ/ - lingua dietro
 * - ll: /l/ - lingua su ai denti
 * - rr: /r/ - lingua arrotolata
 * - aa: /a/ - bocca ben aperta
 * - ee: /e/ - bocca semiaperta
 * - ii: /i/ - bocca stretta
 * - oo: /o/ /ɔ/ - bocca rotonda
 * - uu: /u/ - bocca rotonda piccola
 */

export class VisemeMapper {
  constructor() {
    // Mappatura frequenza dominante (0-100) → visema
    // Frequenze basse = vocali posteriori (oo, uu)
    // Frequenze medie = vocali centrali (aa, ee)
    // Frequenze alte = vocali anteriori (ii) + consonanti sibilanti (ss)
    this.frequencyMap = [
      // 0-10: silence / pausa
      { min: 0, max: 10, viseme: 'silence' },

      // 10-25: vocali posteriori (oo, uu)
      { min: 10, max: 25, viseme: 'oo' },

      // 25-35: bocca rotonda piccola (uu)
      { min: 25, max: 35, viseme: 'uu' },

      // 35-50: vocali centrali basse (aa)
      { min: 35, max: 50, viseme: 'aa' },

      // 50-60: vocali medie (ee)
      { min: 50, max: 60, viseme: 'ee' },

      // 60-70: vocali anteriori (ii)
      { min: 60, max: 70, viseme: 'ii' },

      // 70-78: labbra chiuse (pp/bb/mm)
      { min: 70, max: 78, viseme: 'pp' },

      // 78-83: consonanti fricative (ff/vv)
      { min: 78, max: 83, viseme: 'ff' },

      // 83-88: consonanti dentali (tt/dd/nn)
      { min: 83, max: 88, viseme: 'tt' },

      // 88-92: consonanti sibilanti (ss/zz)
      { min: 88, max: 92, viseme: 'ss' },

      // 92-96: consonanti velari (kk/gg)
      { min: 92, max: 96, viseme: 'kk' },

      // 96-100: consonanti laterali/rotolanti (ll/rr)
      { min: 96, max: 100, viseme: 'll' }
    ]

    // Cache ultimo visema per evitare flickering
    this.lastViseme = 'silence'
    this.visemeChangeThreshold = 2 // frame per confermare cambio
    this.framesSinceChange = 0
  }

  /**
   * Mappa frequenza dominante e ampiezza al visema
   * @param {number} dominantFrequency - Frequenza dominante (0-100)
   * @param {number} amplitude - Ampiezza dell'audio (0-255)
   * @returns {string} Visema
   */
  getViseme(dominantFrequency, amplitude) {
    // Se volume basso → silence
    if (amplitude < 30) {
      return this.updateLastViseme('silence')
    }

    // Trova il visema basato sulla frequenza dominante
    let viseme = 'silence'
    for (const range of this.frequencyMap) {
      if (dominantFrequency >= range.min && dominantFrequency < range.max) {
        viseme = range.viseme
        break
      }
    }

    return this.updateLastViseme(viseme)
  }

  /**
   * Anti-flickering: conferma il cambio dopo N frame
   */
  updateLastViseme(newViseme) {
    if (newViseme === this.lastViseme) {
      this.framesSinceChange = 0
      return this.lastViseme
    }

    this.framesSinceChange++
    if (this.framesSinceChange >= this.visemeChangeThreshold) {
      this.lastViseme = newViseme
      this.framesSinceChange = 0
    }

    return this.lastViseme
  }

  /**
   * Reset lo stato
   */
  reset() {
    this.lastViseme = 'silence'
    this.framesSinceChange = 0
  }
}
