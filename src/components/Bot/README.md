# Bot Component - Milestone 1

## Overview

Il componente Bot è stato refactorizzato per usare `AnimationController` e `SpeechService`, sincronizzando le animazioni con il reale ciclo di vita della sintesi vocale.

## Files

### Bot.jsx
Il componente principale del robot. Usa `useBotAnimation()` per sincronizzarsi con AnimationController.

**Usage:**
```javascript
import Bot from './Bot/Bot'

<Bot action="idle" />
```

**Props:**
- `action` (string): azione passata al bot (deprecated, viene sovrascritto da AnimationController)

**Features:**
- Movimento orizzontale sul bordo inferiore (5% - 85%)
- Pausa tra i movimenti (1200-3400ms)
- Nessun movimento durante il parlato (`isSpeaking = true`)
- Bolle parlanti quando `action = 'speaking'`
- Pallini di pensiero quando `action = 'thinking'`
- Animazioni di bocca e braccia sincronizzate con `state.expression` e `state.gesture`

### Bot.css
Stili del bot. Include:
- Posizionamento e movimento del corpo
- Animazioni di braccia (sinistra e destra)
- Animazioni di bocca
- Effetti di profondità (3D transforms)
- Responsive design per mobile
- Bolle parlanti e pallini di pensiero

## Hook Integration

Il componente usa `useBotAnimation()`:

```javascript
const {
  state,                    // { action, expression, gesture, bodyX, isSpeaking, isPaused }
  action,                   // 'idle' | 'thinking' | 'speaking' | 'happy' | 'confused'
  expression,               // 'neutral' | 'thinking' | 'happy' | 'confused' | ...
  gesture,                  // 'none' | 'idle' | 'thinking' | 'talking' | 'waving' | ...
  bodyX,                    // percentuale left position (5-95)
  isSpeaking,               // boolean
  setAction,                // (action) => void
  setBodyX,                 // (percentX) => void
  speak,                    // (text, options) => void
  cancel,                   // () => void
  scheduleTransition        // (fromAction, toAction, delayMs) => void
} = useBotAnimation()
```

## State Machine

```
AnimationController.state = {
  action: 'idle',           // Current animation state
  expression: 'neutral',    // Face expression (synced with action)
  gesture: 'none',          // Hand gesture (synced with action)
  bodyX: 10,                // Position on stage (0-100%)
  isSpeaking: false,        // Synced with SpeechService
  isPaused: false           // Synced with SpeechService
}
```

### Action → Expression/Gesture Mapping

```
'idle'      → expression: 'neutral',  gesture: 'idle'
'thinking'  → expression: 'thinking', gesture: 'thinking'
'speaking'  → expression: 'happy',    gesture: 'talking'
'happy'     → expression: 'happy',    gesture: 'waving'
'confused'  → expression: 'confused', gesture: 'confused'
```

## Animation Timeline

### Idle
- Body oscillates gently (2.5s cycle)
- Left arm waves (2.5s delay)
- Right arm waves (2.5s delay + 0.4s offset)
- Mouth breathes
- Moves every 3-5s

### Thinking
- Head tilts (1.2s cycle)
- Both arms gesture (synchronized)
- Mouth pulses
- Stationary on stage

### Speaking
- Body bounces (0.5s cycle)
- Braccia statiche (no movement)
- Mouth opens/closes rapidly (0.3s)
- Bolle parlanti float up
- NO movimento sul bordo

### Happy
- Body bounces energetically
- Arms wave
- Mouth open
- Brightness increased

### Confused
- Body shakes side-to-side
- Arms shake
- Mouth twists
- Hue rotated

## Connection to SpeechService

```
SpeechService
  ↓ onstart
  AnimationController.setSpeechState(true, false)
  ↓
  animationController.state.isSpeaking = true
  ↓
  useBotAnimation hook notifies
  ↓
  Bot.jsx re-renders
  ↓
  Movement stops (useEffect gates on isSpeaking)
  ↓
  
SpeechService
  ↓ onend
  AnimationController.setSpeechState(false, false)
  ↓
  animationController.state.isSpeaking = false
  ↓
  useBotAnimation hook notifies
  ↓
  Bot.jsx re-renders
  ↓
  Movement resumes
```

## Responsive Design

| Breakpoint | Changes |
|-----------|---------|
| Desktop (> 768px) | 520px bot, full animations |
| Mobile (< 768px) | 370px bot, optimized transitions |

**MediaQuery:**
```css
@media (max-width: 768px) {
  .bot-container { height: 340px; }
  .bot { width: 370px; height: 370px; }
}
```

## Migration from Legacy

### Before (Vite < Milestone 1)
```javascript
import Bot from './components/Bot'

// In App.jsx
setBotAction('speaking')
speakText(markdownToSpeechText(message))
setTimeout(() => setBotAction('idle'), 2500)  // ❌ Arbitrary timeout
```

### After (Milestone 1+)
```javascript
import Bot from './components/Bot/Bot'

// In App.jsx
setBotAction('speaking')
speechService.speak(message)  // ✅ Synced with SpeechService
// No timeout needed!
```

## Future Extensions

### Milestone 2: Visemi
```javascript
// Coming soon:
animationController.state.viseme  // 'a', 'e', 'i', 'o', 'u', etc.
```

### Milestone 3: Espressioni avanzate
```javascript
// Eyes, eyebrows, blink animation
state.eyePosition    // { x, y }
state.eyeOpen        // 0-1
state.eyebrowAngle   // -45 to +45 degrees
```

### Milestone 4: Gestualità contestuale
```javascript
// Backend sends emotion and gesture hints
state.emotion        // 'happy', 'confused', 'excited', etc.
state.gesturePlan    // 'point', 'wave', 'shrug', etc.
```

### Milestone 5: 3D (Three.js)
```javascript
// Same interface, different renderer
import Bot3D from './components/Bot3D/Bot3D'
// Everything else stays the same!
```

## Performance Tips

- **Render optimization:** useMemo() per le curve di Bezier (future)
- **Animation optimization:** CSS animations instead of JS (current)
- **Memory:** unsubscribe automatico nel cleanup
- **Build:** CSS viene minificato, nessun junk code

## Debugging

```javascript
// In browser console
animationController.subscribe((state) => {
  console.log('Bot state:', state)
})

// Watch speech state
speechService.initialize({
  onStateChange: (state) => console.log('Speech:', state)
})

// Force animation
animationController.setAction('thinking')
setTimeout(() => animationController.setAction('idle'), 2000)
```

## Accessibility

- ✅ `aria-hidden="true"` on decorative bot element
- ✅ No keyboard interaction (decorative component)
- ✅ Animations respect `prefers-reduced-motion`
- ⚠️ Future: Add screen reader description of bot state

## Browser Support

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome | ✅ Full | Preferred |
| Firefox | ✅ Full | Web Speech API supported |
| Safari | ✅ Full | Web Speech API supported |
| Edge | ✅ Full | Chromium-based |
| IE 11 | ❌ Not supported | Web Speech API required |

---

**Ultima modifica:** Dicembre 22, 2026  
**Versione:** 1.0 (Milestone 1)  
**Prossima:** Milestone 2 - Visemi e Lip-Sync
