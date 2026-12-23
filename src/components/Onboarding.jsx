/**
 * Onboarding.jsx
 * Schermate prima dello studio: bentornato, nome, classe, materia.
 */

import React, { useState } from 'react'
import Icon from './Icon'
import { SCHOOLS, formatClass, getSubjects, toClassLevel } from '../data/school'
import './Onboarding.css'

function Welcome({ profile, lastTopic, bot, onContinue, onChangeSubject, onForget }) {
  return (
    <section className="onboarding-card welcome-card">
      <div className="welcome-bot">{bot}</div>
      <h1>
        Ciao {profile.studentName}!
        <br />
        Continuiamo con {profile.subject}?
      </h1>
      <p>
        {formatClass(profile.classLevel)}
        {lastTopic && ` · L'ultima volta: ${lastTopic}`}
      </p>
      <button type="button" className="onboarding-primary" onClick={onContinue} autoFocus>
        Continua
        <Icon name="arrow" size={26} strokeWidth={3} />
      </button>
      <button type="button" className="onboarding-secondary" onClick={onChangeSubject}>
        Cambia materia
      </button>
      <button type="button" className="onboarding-link" onClick={onForget}>
        Non sono {profile.studentName}
      </button>
    </section>
  )
}

function NameStep({ initialName, onSubmit }) {
  const [name, setName] = useState(initialName)
  const handleSubmit = (event) => {
    event.preventDefault()
    if (name.trim()) onSubmit(name.trim())
  }

  return (
    <section className="onboarding-card name-card">
      <h1 id="name-title">Ciao, sono Amico! Tu come ti chiami?</h1>
      <form className="onboarding-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Es. Luca"
          className="onboarding-input"
          aria-labelledby="name-title"
          autoComplete="off"
          maxLength={40}
          autoFocus
        />
        <button type="submit" className="onboarding-primary" disabled={!name.trim()}>
          Continua
        </button>
      </form>
    </section>
  )
}

function ClassStep({ profile, actions, onSelect }) {
  return (
    <section className="onboarding-card">
      <div className="onboarding-heading">
        <h1>Ciao {profile.studentName}, che classe fai?</h1>
        {actions}
      </div>
      <div className="school-list">
        {SCHOOLS.map((school) => (
          <div key={school.id} className={`school-row tone-${school.tone}`} role="group" aria-label={school.name}>
            <h2>
              <Icon name={school.icon} size={50} strokeWidth={1.7} />
              {school.name}
            </h2>
            {Array.from({ length: school.years }, (_, index) => {
              const classLevel = toClassLevel(school, index + 1)
              return (
                <button
                  key={classLevel}
                  type="button"
                  className="year-button"
                  aria-label={formatClass(classLevel)}
                  aria-pressed={profile.classLevel === classLevel}
                  onClick={() => onSelect(classLevel)}
                >
                  {index + 1}ª
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}

function SubjectStep({ profile, recentSubjects, actions, onSelect, onSubmitOther }) {
  const [isOther, setIsOther] = useState(false)
  const [other, setOther] = useState('')
  const [isSending, setIsSending] = useState(false)
  const subjects = getSubjects(profile.classLevel, recentSubjects)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!other.trim() || isSending) return
    setIsSending(true)
    await onSubmitOther(other.trim())
  }

  return (
    <section className="onboarding-card">
      <div className="onboarding-heading">
        <h1>{profile.studentName}, cosa studiamo oggi?</h1>
        {actions}
      </div>
      <div className={`subject-grid ${subjects.length > 10 ? 'is-dense' : ''}`}>
        {subjects.map((subject) => (
          <button
            key={subject.name}
            type="button"
            className={`subject-tile tone-${subject.tone}`}
            disabled={isSending}
            onClick={() => onSelect(subject.name)}
          >
            {subject.isRecent && <span className="subject-recent">Di recente</span>}
            <Icon name={subject.icon} size={54} strokeWidth={1.7} />
            {subject.name}
          </button>
        ))}
        <button
          type="button"
          className="subject-tile tone-plain"
          aria-expanded={isOther}
          disabled={isSending}
          onClick={() => setIsOther(true)}
        >
          <Icon name="plus" size={54} strokeWidth={1.7} />
          Altra materia
        </button>
      </div>
      {isOther && (
        <form className="onboarding-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={other}
            onChange={(event) => setOther(event.target.value)}
            placeholder="Scrivi la tua materia"
            aria-label="Scrivi la tua materia"
            className="onboarding-input"
            maxLength={80}
            disabled={isSending}
            autoFocus
          />
          <button type="submit" className="onboarding-primary" disabled={!other.trim() || isSending}>
            {isSending ? 'Un attimo…' : 'Inizia'}
          </button>
        </form>
      )}
    </section>
  )
}

export default function Onboarding({
  step, // welcome | name | class | subject
  profile,
  lastTopic,
  recentSubjects,
  bot,
  hasLesson,
  onStep,
  onContinue,
  onForget,
  onNameSubmit,
  onClassSelect,
  onSubjectSelect,
  onOtherSubject,
  onBackToLesson
}) {
  const chip = (label, onClick) => (
    <div className="onboarding-actions">
      {hasLesson && (
        <button type="button" className="onboarding-chip is-back" onClick={onBackToLesson}>
          Torna alla lezione
        </button>
      )}
      <button type="button" className="onboarding-chip" onClick={onClick}>{label}</button>
    </div>
  )

  return (
    <div className="app-container onboarding">
      <main className={`onboarding-wrap step-${step}`}>
        <img src="/logo.png" alt="AI Studio Amico" className="onboarding-logo" />
        {step === 'welcome' && (
          <Welcome
            profile={profile}
            lastTopic={lastTopic}
            bot={bot}
            onContinue={onContinue}
            onChangeSubject={() => onStep('subject')}
            onForget={onForget}
          />
        )}
        {step === 'name' && <NameStep initialName={profile.studentName} onSubmit={onNameSubmit} />}
        {step === 'class' && (
          <ClassStep
            profile={profile}
            actions={chip('Cambia nome', () => onStep('name'))}
            onSelect={onClassSelect}
          />
        )}
        {step === 'subject' && (
          <SubjectStep
            profile={profile}
            recentSubjects={recentSubjects}
            actions={chip(`${formatClass(profile.classLevel)} · Cambia`, () => onStep('class'))}
            onSelect={onSubjectSelect}
            onSubmitOther={onOtherSubject}
          />
        )}
      </main>
    </div>
  )
}
