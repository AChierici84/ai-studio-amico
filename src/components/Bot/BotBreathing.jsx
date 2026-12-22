/**
 * BotBreathing.jsx
 * Animazione di respiro naturale per il bot in idle
 * Pulsa e respira in modo naturale quando non parla
 */

export function BotBreathing({ isActive = true, intensity = 'low' }) {
  const getBreathingAnimation = () => {
    switch (intensity) {
      case 'high':
        return 'breathing-high'
      case 'medium':
        return 'breathing-medium'
      case 'low':
      default:
        return 'breathing-low'
    }
  }

  if (!isActive) {
    return null
  }

  return (
    <div className={`bot-breathing ${getBreathingAnimation()}`}>
      {/* Visually, the breathing is handled via CSS animation on the bot container */}
      {/* This component just manages the breathing state/intensity */}
    </div>
  )
}
