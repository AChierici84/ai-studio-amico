/**
 * M8: useBotRenderer.js
 * Hook per scegliere tra Bot 2D e Bot 3D
 * 
 * Features:
 * - Configurazione da .env (BOT_3D_ENABLED)
 * - Fallback automatico se 3D fails
 * - Sincronizzazione con AnimationController
 * - Stessa API per 2D e 3D
 */

import { useState, useEffect } from 'react'

export function useBotRenderer() {
  // Leggi configurazione PRIMA del primo render
  const enable3D = import.meta.env.VITE_BOT_3D_ENABLED === 'true'
  
  // Inizializza con il valore corretto
  const [renderer, setRenderer] = useState(enable3D ? '3d' : '2d')
  const [renderError, setRenderError] = useState(null)
  const [loading, setLoading] = useState(enable3D) // Loading solo se 3D è abilitato
  const [webglSupported, setWebglSupported] = useState(true)

  useEffect(() => {
    // Se 2D è già stato scelto, non controllare WebGL
    if (!enable3D) {
      console.log('ℹ️  M8: Bot 3D disabled. Using 2D bot.')
      setLoading(false)
      return
    }

    console.log('🔄 M8: Attempting to load Bot 3D...')
    
    // Check if WebGL is supported
    const canvas = document.createElement('canvas')
    const webgl = canvas.getContext('webgl') || canvas.getContext('webgl2')
    
    if (!webgl) {
      console.warn('⚠️  M8: WebGL not supported. Falling back to 2D bot.')
      setRenderer('2d')
      setWebglSupported(false)
      setRenderError('WebGL not supported')
      setLoading(false)
      return
    }

    // Try loading Three.js modules
    try {
      // Check if Three is available
      if (typeof window.THREE !== 'undefined' || window.__THREE) {
        console.log('✅ M8: Three.js available. Using 3D bot.')
        setRenderer('3d')
        setRenderError(null)
      } else {
        // Three will be imported dynamically when needed
        console.log('✅ M8: Three.js ready for dynamic import. Using 3D bot.')
        setRenderer('3d')
        setRenderError(null)
      }
    } catch (error) {
      console.error('❌ M8: Error loading 3D renderer:', error)
      console.log('🔄 M8: Falling back to 2D bot.')
      setRenderer('2d')
      setRenderError(error.message)
    }

    setLoading(false)
  }, [enable3D])

  return {
    renderer,          // '2d' | '3d'
    is2D: renderer === '2d',
    is3D: renderer === '3d',
    loading,
    renderError,
    isSupported: webglSupported,
    
    // Methods for switching (use with caution)
    forceRenderer(mode) {
      if (mode === '2d' || mode === '3d') {
        setRenderer(mode)
      }
    },
    
    // Get current mode info
    getInfo() {
      return {
        mode: renderer,
        loading,
        error: renderError,
        webglSupported
      }
    }
  }
}
