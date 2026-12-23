/**
 * M8: Bot3D.jsx
 * Componente principale Bot 3D
 * Wrapper di Bot3DScene con error handling
 */

import React, { Suspense, useState, useEffect } from 'react'
import { Bot3DScene } from './Bot3DScene'
import './Bot3D.css'

export function Bot3D() {
  const [error, setError] = useState(null)

  useEffect(() => {
    console.log('🎬 M8: Bot3D component mounting...')
    return () => console.log('🧹 M8: Bot3D component unmounting')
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
