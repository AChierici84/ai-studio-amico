/**
 * MorphTargetController.js
 * Muove le shape key del GLB verso i pesi richiesti, un frame alla volta.
 *
 * Il modello è diviso in più mesh e la stessa shape key può stare in più di una:
 * ogni peso viene quindi applicato a tutte le mesh che la contengono.
 */

// Velocità di avvicinamento (più alto = più rapido)
const speedFor = (name) => {
  if (name === 'blink') return 35
  if (name.startsWith('viseme_')) return 30
  return 11
}

export class MorphTargetController {
  constructor(root) {
    this.bindings = new Map() // nome -> [{ influences, index }]
    this.weights = new Map() // nome -> peso attuale 0..1

    root.traverse((node) => {
      if (!node.morphTargetDictionary || !node.morphTargetInfluences) return
      node.frustumCulled = false // i gesti escono dal volume originale della mesh
      Object.entries(node.morphTargetDictionary).forEach(([name, index]) => {
        if (!this.bindings.has(name)) this.bindings.set(name, [])
        this.bindings.get(name).push({ node, index })
        this.weights.set(name, 0)
      })
    })
  }

  /** Avvicina i pesi ai target; le shape key non elencate tornano a 0 */
  update(targets, delta) {
    this.bindings.forEach((nodes, name) => {
      const current = this.weights.get(name)
      const goal = targets[name] || 0
      const next = current + (goal - current) * (1 - Math.exp(-speedFor(name) * delta))
      this.weights.set(name, next)
      nodes.forEach(({ node, index }) => {
        node.morphTargetInfluences[index] = next
      })
    })
  }

  getState() {
    return Object.fromEntries(this.weights)
  }
}
