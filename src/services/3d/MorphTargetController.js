/**
 * M8: MorphTargetController.js
 * Gestisce l'animazione dei morph targets del bot 3D
 * Sarà utilizzato da AnimationController per sincronizzare le espressioni
 */

export class MorphTargetController {
  constructor(mesh) {
    this.mesh = mesh
    this.meshes = []  // Array di tutti i mesh con morph targets
    this.morphTargets = {}
    this.activeTransitions = new Map()
    this.transitionDuration = 300 // ms

    // M8: Estrai tutti i mesh con morph targets dal Group/Scene
    if (mesh) {
      mesh.traverse((node) => {
        if (node.morphTargetInfluences && node.morphTargetDictionary) {
          this.meshes.push(node)
          console.log(`✅ MorphTargetController: Found mesh with ${Object.keys(node.morphTargetDictionary).length} morph targets: ${node.name}`)
        }
      })
      console.log(`✅ MorphTargetController: Total meshes with morph targets: ${this.meshes.length}`)
    }
  }

  /**
   * Imposta il valore di un morph target
   * @param {string} targetName - Nome del morph target
   * @param {number} value - Valore (0-100)
   * @param {number} duration - Durata transizione (ms)
   */
  setMorphTarget(targetName, value, duration = 0) {
    if (this.meshes.length === 0) {
      console.warn('⚠️ No meshes with morph targets available')
      return
    }

    // Applica il morph target a TUTTI i mesh che lo hanno
    this.meshes.forEach((meshNode) => {
      const index = meshNode.morphTargetDictionary?.[targetName]
      if (index !== undefined) {
        if (duration > 0) {
          this._animateTransition(meshNode, index, value, duration)
        } else {
          meshNode.morphTargetInfluences[index] = value / 100
        }
      }
    })

    this.morphTargets[targetName] = value
  }

  /**
   * Anima una transizione tra valori
   */
  _animateTransition(meshNode, index, targetValue, duration) {
    const startTime = Date.now()
    const startValue = meshNode.morphTargetInfluences[index] * 100 || 0

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      const currentValue =
        startValue + (targetValue - startValue) * this._easeInOutCubic(progress)

      meshNode.morphTargetInfluences[index] = currentValue / 100

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    animate()
  }

  /**
   * Easing function cubic
   */
  _easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  /**
   * Imposta un'espressione facciale
   * Disabilita automaticamente l'espressione precedente
   */
  setExpression(expressionName, intensity = 100, duration = this.transitionDuration) {
    console.log(`Setting expression: ${expressionName} (${intensity}%)`)

    // Disabilita tutte le altre espressioni
    const expressions = [
      'neutral',
      'happy',
      'sad',
      'confused',
      'thinking',
      'angry',
      'surprised',
      'embarrassed',
      'tired',
      'excited',
      'worried'
    ]

    expressions.forEach((expr) => {
      if (expr !== expressionName) {
        this.setMorphTarget(`expr_${expr}`, 0, duration)
      }
    })

    // Abilita l'espressione selezionata
    this.setMorphTarget(`expr_${expressionName}`, intensity, duration)
  }

  /**
   * Imposta un viseme (per lip-sync)
   */
  setViseme(visemeName, intensity = 100) {
    console.log(`🔊 M8: MorphTargetController.setViseme(${visemeName}, ${intensity})`)
    console.log(`   Available meshes: ${this.meshes.length}`)

    // Disabilita tutti gli altri visemi
    const visemes = ['A', 'E', 'I', 'O', 'U', 'PP', 'FF', 'TH', 'DD', 'KK', 'SS', 'NN']
    visemes.forEach((v) => {
      if (v !== visemeName) {
        this.setMorphTarget(`viseme_${v}`, 0, 50)
      }
    })

    // Abilita il viseme selezionato
    console.log(`   → Enabling viseme_${visemeName} with intensity ${intensity}`)
    this.setMorphTarget(`viseme_${visemeName}`, intensity, 50)
  }

  /**
   * Imposta un gesto corporeo
   */
  setGesture(gestureName, intensity = 100, duration = this.transitionDuration) {
    console.log(`Setting gesture: ${gestureName}`)

    // Disabilita gli altri gesti
    const gestures = [
      'idle',
      'waving',
      'pointing',
      'shrugging',
      'thinking',
      'excited',
      'confused',
      'beckoning'
    ]

    gestures.forEach((g) => {
      if (g !== gestureName) {
        this.setMorphTarget(`gesture_${g}`, 0, duration)
      }
    })

    // Abilita il gesto selezionato
    this.setMorphTarget(`gesture_${gestureName}`, intensity, duration)
  }

  /**
   * Imposta multiple morph targets contemporaneamente
   */
  setMultiple(targets, duration = this.transitionDuration) {
    Object.entries(targets).forEach(([name, value]) => {
      this.setMorphTarget(name, value, duration)
    })
  }

  /**
   * Reset a neutral state
   */
  reset(duration = this.transitionDuration) {
    console.log('Resetting to neutral state')
    this.setExpression('neutral', 100, duration)
    this.setGesture('idle', 100, duration)

    // Reset all visemes
    const visemes = ['A', 'E', 'I', 'O', 'U', 'PP', 'FF', 'TH', 'DD', 'KK', 'SS', 'NN']
    visemes.forEach((v) => {
      this.setMorphTarget(`viseme_${v}`, 0, duration)
    })
  }

  /**
   * Get current morph target values
   */
  getState() {
    return {
      targets: { ...this.morphTargets },
      count: Object.keys(this.morphTargets).length
    }
  }

  /**
   * Dispose controller
   */
  dispose() {
    this.activeTransitions.clear()
    this.morphTargets = {}
    this.mesh = null
  }
}
