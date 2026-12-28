import React, { useEffect, useRef, useState } from 'react'
import './ImageGallery.css'

const ICONS = {
  zoom: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5M11 8v6M8 11h6',
  previous: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6'
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

function ImageViewer({ images, index, onChange, onClose, onImageError }) {
  const dialogRef = useRef(null)
  const image = images[index]
  const hasMany = images.length > 1
  const move = (step) => onChange((index + step + images.length) % images.length)

  // showModal gestisce da solo il focus, il tasto Esc e lo sfondo
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const handleKeyDown = (event) => {
    if (!hasMany) return
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'ArrowRight') move(1)
  }

  return (
    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-label="Immagine ingrandita"
      onClose={onClose}
      onKeyDown={handleKeyDown}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <div className="image-viewer-layout">
        {hasMany && (
          <button type="button" className="image-viewer-arrow is-previous" onClick={() => move(-1)} aria-label="Immagine precedente">
            <Icon name="previous" />
          </button>
        )}
        <div className="image-viewer-card">
          <img key={image.url} src={image.url} alt={image.caption} onError={() => onImageError(image.url)} />
          <div className="image-viewer-footer">
            <div className="image-viewer-text" aria-live="polite">
              <strong>{image.caption}</strong>
              <span>
                {hasMany && `${index + 1} di ${images.length} · `}
                <a href={image.pageUrl} target="_blank" rel="noopener noreferrer">{image.credit}</a>
              </span>
            </div>
            <button type="button" className="image-viewer-close" onClick={() => dialogRef.current.close()} autoFocus>
              Chiudi
            </button>
          </div>
        </div>
        {hasMany && (
          <button type="button" className="image-viewer-arrow is-next" onClick={() => move(1)} aria-label="Immagine successiva">
            <Icon name="next" />
          </button>
        )}
      </div>
    </dialog>
  )
}

function ImageGallery({ images, onImageError }) {
  const [openIndex, setOpenIndex] = useState(null)

  // Una nuova risposta cambia le immagini: l'ingrandimento non deve restare aperto su altro
  const isOpen = openIndex !== null && openIndex < images.length
  if (!images.length) return null

  return (
    <>
      <ul className="image-gallery" aria-label="Immagini sull'argomento">
        {images.map((image, index) => (
          <li key={image.url}>
            <button type="button" className="gallery-card" onClick={() => setOpenIndex(index)} aria-label={`Ingrandisci: ${image.caption}`}>
              <span className="gallery-card-picture">
                <img src={image.url} alt="" onError={() => onImageError(image.url)} />
                <span className="gallery-card-zoom"><Icon name="zoom" /></span>
              </span>
              <span className="gallery-card-caption">{image.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {isOpen && (
        <ImageViewer
          images={images}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          onImageError={onImageError}
        />
      )}
    </>
  )
}

export default ImageGallery
