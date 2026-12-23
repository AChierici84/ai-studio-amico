/**
 * M8: Bot3D.jsx
 * Componente principale Bot 3D
 * Wrapper di Bot3DScene con error handling
 */

import React, { Suspense, useState, useEffect } from 'react'
import { Bot3DScene } from './Bot3DScene'
import { animationController } from '../../services/animation/AnimationController'
import { useBotAnimation } from '../../hooks/useBotAnimation'
import './Bot3D.css'

export function Bot3D({ action = 'idle' }) {
  const [error, setError] = useState(null)

  // Collega voce ed emozioni ad AnimationController (stesso hook del bot 2D)
  const { setAction } = useBotAnimation()

  // Azione decisa dall'app: thinking, happy, confused...
  // "speaking" arriva invece dalla voce, quando l'audio parte davvero
  useEffect(() => {
    if (action === 'speaking') return
    if (animationController.state.isSpeaking && action !== 'thinking') return
    setAction(action)
  }, [action])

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
