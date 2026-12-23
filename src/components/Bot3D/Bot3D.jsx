/**
 * M8: Bot3D.jsx
 * Componente principale Bot 3D
 * Wrapper di Bot3DScene con error handling
 */

import React, { Suspense, useState, useEffect } from 'react'
import { Bot3DScene } from './Bot3DScene'
import { animationController } from '../../services/animation/AnimationController' // M8: Import for subscription
import './Bot3D.css'

export function Bot3D() {
  const [error, setError] = useState(null)

  useEffect(() => {
    console.log('🎬 M8: Bot3D component mounting...')
    
    // M8: Sottoscrivi AnimationController IMMEDIATAMENTE per garantire che i listener siano registrati
    // PRIMA che TTS inizi a parlare
    console.log('📢 M8: Pre-subscribing to AnimationController at Bot3D level')
    console.log('   Current listeners before subscribe:', animationController.listeners.size)
    
    const unsubscribe = animationController.subscribe((state) => {
      console.log('📢 M8: Bot3D level listener received state update (isSpeaking:', state.isSpeaking, ')')
    })
    
    console.log('   Current listeners after subscribe:', animationController.listeners.size)
    
    return () => {
      console.log('🧹 M8: Bot3D component unmounting (listener stays registered)')
      // M8: NON unsubscrivere! Il listener deve rimanere attivo anche se il componente remonta
      // unsubscribe()  ← COMMENTATO INTENZIONALMENTE
    }
  }, [])

  if (error) {
    return (
      <div className="bot-3d-error">
        <p>❌ Error loading 3D bot</p>
        <small>{error.message}</small>
        <button onClick={() => window.location.reload()}>Reload</button>
      </div>
    )
  }

  return (
    <Suspense
      fallback={
        <div className="bot-3d-loading">
          <p>🔄 Loading 3D Bot...</p>
        </div>
      }
    >
      <ErrorBoundary onError={setError}>
        <Bot3DScene />
      </ErrorBoundary>
    </Suspense>
  )
}

// Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Bot3D Error:', error, errorInfo)
    this.props.onError?.(error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bot-3d-error">
          <p>❌ 3D Bot Error</p>
          <button onClick={() => this.setState({ hasError: false })}>Retry</button>
        </div>
      )
    }

    return this.props.children
  }
}
