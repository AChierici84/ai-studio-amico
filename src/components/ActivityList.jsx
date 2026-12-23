import React from 'react'
import Icon from './Icon'

/** Le quattro attività, mostrate sulla lavagna nel primo messaggio */
export default function ActivityList({ areas, onSelect }) {
  return (
    <div className="activity-list" role="group" aria-label="Attività">
      {areas.map((area) => (
        <button
          key={area.id}
          type="button"
          className={`activity-card tone-${area.tone}`}
          onClick={() => onSelect(area.id)}
        >
          <Icon name={area.id} size={46} strokeWidth={1.8} />
          <span>
            <strong>{area.label}</strong>
            <span className="activity-long">{area.description}</span>
            <span className="activity-short">{area.short}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
