/**
 * StudioHeader.jsx
 * Barra unica in alto: menu delle sezioni, materia e argomento, astuccio, profilo studio.
 */

import React, { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { formatClass } from '../data/school'
import './StudioHeader.css'

export default function StudioHeader({
  areas,
  selectedArea,
  isChoosing, // primo messaggio: nessuna attività ancora scelta
  onSelectArea,
  profile,
  status,
  photoCount,
  onChangeClass,
  onChangeSubject,
  onPrint,
  isBusy, // sta arrivando una risposta: cambiare ora la farebbe finire altrove
  isPrinting,
  canPrint
}) {
  const [openPanel, setOpenPanel] = useState(null) // 'menu' | 'profile' | null
  const headerRef = useRef(null)
  const area = areas.find((item) => item.id === selectedArea) || areas[0]
  const toggle = (panel) => setOpenPanel((current) => (current === panel ? null : panel))

  // Si chiude cliccando fuori o con Esc
  useEffect(() => {
    if (!openPanel) return
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setOpenPanel(null)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpenPanel(null)
      headerRef.current?.querySelector(`[data-panel="${openPanel}"]`)?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openPanel])

  const handleSelect = (areaId) => {
    setOpenPanel(null)
    // Riscegliere la sezione attuale non deve azzerare la lezione
    if (isChoosing || areaId !== selectedArea) onSelectArea(areaId)
  }

  return (
    <header className="studio-header" ref={headerRef}>
      <button
        type="button"
        className="header-menu-button"
        data-panel="menu"
        aria-expanded={openPanel === 'menu'}
        aria-controls="studio-menu"
        onClick={() => toggle('menu')}
      >
        <Icon name={area.id} />
        {area.label}
        <Icon name="down" size={20} strokeWidth={3} />
      </button>

      <div className="header-topic">
        {status && <span className="header-status">{status}</span>}
        <span className="header-subject">{profile.subject || 'Materia'}</span>
        {profile.topic && (
          <>
            <Icon name="right" size={16} strokeWidth={3} />
            <span className="header-topic-name" title={profile.topic}>{profile.topic}</span>
          </>
        )}
      </div>

      <img src="/logo.png" alt="AI Studio Amico" className="header-logo" />

      <button
        type="button"
        className="header-profile-button"
        data-panel="profile"
        aria-expanded={openPanel === 'profile'}
        aria-controls="studio-profile"
        onClick={() => toggle('profile')}
      >
        <span className="header-avatar" aria-hidden="true">
          {(profile.studentName || '?').charAt(0).toUpperCase()}
        </span>
        <span className="header-name">{profile.studentName || 'Profilo'}</span>
        <span className="header-class">{formatClass(profile.classLevel)}</span>
        <Icon name="down" size={18} strokeWidth={3} />
      </button>

      {openPanel === 'menu' && (
        <nav id="studio-menu" className="header-panel header-menu" aria-label="Sezioni">
          {areas.map((item) => (
            <button
              key={item.id}
              type="button"
              className="header-menu-item"
              aria-current={item.id === selectedArea ? 'page' : undefined}
              disabled={isBusy}
              onClick={() => handleSelect(item.id)}
            >
              <Icon name={item.id} />
              <span>
                {item.label}
                <small>{item.short}</small>
              </span>
            </button>
          ))}
        </nav>
      )}

      {openPanel === 'profile' && (
        <section id="studio-profile" className="header-panel header-profile" aria-label="Profilo studio">
          <div className="header-profile-row">
            <span>Classe: {formatClass(profile.classLevel) || '---'}</span>
            <button type="button" disabled={isBusy} onClick={onChangeClass} aria-label="Cambia classe">Cambia</button>
          </div>
          <div className="header-profile-row">
            <span>Materia: {profile.subject || '---'}</span>
            <button type="button" disabled={isBusy} onClick={onChangeSubject} aria-label="Cambia materia">Cambia</button>
          </div>
          {selectedArea === 'photo-quiz' && (
            <div className="header-profile-row">
              <span>Pagine caricate: {photoCount}</span>
            </div>
          )}
          <button
            type="button"
            className="header-print"
            onClick={onPrint}
            disabled={isPrinting || !canPrint}
          >
            <Icon name="print" size={22} />
            {isPrinting ? 'Preparo il riassunto…' : 'Fine lezione · Stampa PDF'}
          </button>
        </section>
      )}
    </header>
  )
}
