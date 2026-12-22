/**
 * FrequencyAnalyzer.js
 * Estrae dati di frequenza dall'audio TTS in tempo reale
 */

export class FrequencyAnalyzer {
  constructor() {
    this.analyser = null
    this.dataArray = null
    this.animationId = null
    this.onFrequencyUpdate = null
  }

  /**
   * Inizializza l'analyser con un Web Audio API context
   */
  initialize(audioContext, source) {
    if (this.analyser) return

    this.analyser = audioContext.createAnalyser()
    this.analyser.fftSize = 256
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)
    source.connect(this.analyser)
  }

  /**
   * Avvia l'analisi in tempo reale
   */
  start(onUpdate) {
    if (!this.analyser) return

    this.onFrequencyUpdate = onUpdate

    const analyze = () => {
      this.analyser.getByteFrequencyData(this.dataArray)

      // Estrai frequenza dominante (0-255 scale)
      let max = 0
      let maxIndex = 0
      for (let i = 0; i < this.dataArray.length; i++) {
        if (this.dataArray[i] > max) {
          max = this.dataArray[i]
          maxIndex = i
        }
      }

      const dominantFrequency = (maxIndex / this.dataArray.length) * 100

      if (this.onFrequencyUpdate) {
        this.onFrequencyUpdate({
          dominantFrequency,
          amplitude: max,
          spectrum: Array.from(this.dataArray)
        })
      }

      this.animationId = requestAnimationFrame(analyze)
    }

    analyze()
  }

  /**
   * Ferma l'analisi
   */
  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  /**
   * Rilascia le risorse
   */
  dispose() {
    this.stop()
    this.analyser = null
    this.dataArray = null
  }
}
