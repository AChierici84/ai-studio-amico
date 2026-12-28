import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import ImageGallery from './ImageGallery'
import './Whiteboard.css'

function Whiteboard({ text, images = [], isVisualLoading = false, onImageError, children }) {
  return (
    <div className="whiteboard">
      <div className="whiteboard-content">
        <div className="whiteboard-markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {text || ''}
          </ReactMarkdown>
        </div>
        {children}
        {isVisualLoading && (
          <div className="whiteboard-visual-loader" aria-live="polite" aria-label="Cerco un'immagine">
            <div className="whiteboard-visual-loader-spinner"></div>
            <span>Cerco un'immagine…</span>
          </div>
        )}
        <ImageGallery images={images} onImageError={onImageError} />
      </div>
    </div>
  )
}

export default Whiteboard
