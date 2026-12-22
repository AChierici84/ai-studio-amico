# 🗺️ Service Map - Milestone 1

## Visione d'insieme

```
┌─────────────────────────────────────────────────────────────┐
│                          App Layer                          │
│  (didattica: chat, quiz, PDF, lavagna, trascrizione)        │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ useState, useRef, useEffect
                        │
            ┌───────────┴────────────┐
            │                        │
            v                        v
    ┌──────────────┐        ┌──────────────┐
    │  setBotAction│        │  speechService
    │   (manual)   │        │   .speak()   │
    └──────┬───────┘        └──────┬───────┘
           │                       │
           └───────────┬───────────┘
                       │
                       v
    ┌──────────────────────────────────────────┐
    │     AnimationController (Singleton)      │
    │                                          │
    │  .state = {                              │
    │    action, expression, gesture,          │
    │    bodyX, isSpeaking, isPaused           │
    │  }                                       │
    │                                          │
    │  .subscribe(callback)                    │
    │  .setAction(), .setExpression(),         │
    │  .setSpeechState(), .setBodyX()          │
    └───────┬────────────────────────────────┘
            │
            │ notify listeners
            │
            v
    ┌──────────────────────────────────────────┐
    │      useBotAnimation Hook                │
    │                                          │
    │  Returns: state, action, expression,     │
    │           gesture, bodyX, isSpeaking,    │
    │           setAction, speak, cancel, ...  │
    └───────┬────────────────────────────────┘
            │
            │ useState, useEffect
            │
            v
    ┌──────────────────────────────────────────┐
    │          Bot.jsx Component               │
    │                                          │
    │  <div className={`bot ${gesture} ...`}>  │
    │    Rendering con state.action, etc       │
    │  </div>                                  │
    └──────────────────────────────────────────┘
```

## Flusso della comunicazione

### 1. User invia messaggio
```
App.jsx: sendMessage()
  ↓
App.jsx: setSpeakingMessage(message, 'speaking')
  ↓
Animation: setBotAction('speaking')  [se manual]
Voce: speechService.speak(message)   [se automatico]
```

### 2. SpeechService inizia
```
speechService.speak(message)
  ↓
BrowserSpeechAdapter.speak()
  ↓
window.speechSynthesis.speak(utterance)
  ↓
utterance.onstart → SpeechService._setState('speaking')
  ↓
SpeechService.onStateChange(callback)
  ↓
AnimationController.setSpeechState(true, false)
  ↓
animationController.state.isSpeaking = true
animationController.state.action = 'speaking'
  ↓
animationController.listeners.forEach(callback)  [notify]
  ↓
useBotAnimation hook: setState(newState)
  ↓
Bot.jsx: re-render with state.isSpeaking = true
```

### 3. Bot si ferma durante il parlato
```
Bot.jsx: useEffect(() => {
  if (isSpeaking) return  // ← Ferma il movimento
  // altrimenti continua il movimento
}, [isSpeaking])
```

### 4. SpeechService finisce
```
window.speechSynthesis.onend
  ↓
utterance.onend → SpeechService._setState('idle')
  ↓
SpeechService.onStateChange(callback)
  ↓
AnimationController.setSpeechState(false, false)
  ↓
animationController.state.isSpeaking = false
animationController.state.action = 'idle'
  ↓
animationController.listeners.forEach(callback)  [notify]
  ↓
useBotAnimation hook: setState(newState)
  ↓
Bot.jsx: re-render with state.isSpeaking = false
  ↓
useEffect vede isSpeaking = false, riprende il movimento
```

## Componenti principali

### AnimationController (State Manager)
```javascript
State: {
  action: 'idle' | 'thinking' | 'speaking' | 'happy' | 'confused'
  expression: 'neutral' | 'thinking' | 'happy' | 'confused'
  gesture: 'idle' | 'thinking' | 'talking' | 'waving' | 'confused'
  bodyX: 5-95  // percentuale
  isSpeaking: boolean
  isPaused: boolean
}

Methods:
  subscribe(callback) → unsubscribe function
  setAction(action) → void
  setSpeechState(isSpeaking, isPaused) → void  [da SpeechService]
  setBodyX(percentX) → void
  setExpression(expr) → void
  setGesture(gesture) → void
  getState() → {...state}
  reset() → void
  dispose() → void

Listeners: Set<function>
```

### SpeechService (TTS Manager)
```javascript
State: 'idle' | 'speaking' | 'paused' | 'error'

Initialization:
  initialize(options = {}, adapterClass = BrowserSpeechAdapter)
    options.onStateChange(state) → callback
    adapterClass: class che implementa l'adapter

Methods:
  speak(text, options)
  pause() / resume() / cancel()
  isSpeaking() → boolean
  getState() → 'idle' | 'speaking' | 'paused' | 'error'
  getPreferredItalianVoice() → Voice object
  setPreferredVoice(voice) → void

Internal:
  _cleanTextForSpeech(text) → string pulito
  _setState(newState) → void [notifica onStateChange]
  _handleError(error) → void [logga e ritorna a idle]
  _handleBoundary(evt) → void [per visemi futuri]
```

### BrowserSpeechAdapter (Web Speech API Wrapper)
```javascript
Initialization:
  constructor(options = {})
    options.onstart, onend, onerror, onboundary, onpause, onresume

State:
  isSupported: boolean
  isSpeaking: boolean
  isPaused: boolean
  activeUtterances: SpeechSynthesisUtterance[]

Methods:
  speak(text, options) → void
  pause() / resume() / cancel() → void
  isSpeakingNow() → boolean
  isPausedNow() → boolean
  getVoices() → Voice[]

Internal:
  _splitIntoChunks(text, maxLength=340) → string[]
```

### useBotAnimation (React Integration)
```javascript
Initialization:
  - Calls speechService.initialize()
  - Gets preferred Italian voice
  - Subscribes to animationController
  - Returns unsubscribe on cleanup

Returns:
  state: {...}  [da AnimationController]
  action: string
  expression: string
  gesture: string
  bodyX: number
  isSpeaking: boolean
  isPaused: boolean
  
  setAction(action) → void
  setExpression(expr) → void
  setGesture(gesture) → void
  setBodyX(percentX) → void
  speak(text, options) → void  [delegato a speechService]
  cancel() → void  [delegato a speechService]
  pause() / resume() → void  [delegati a speechService]
  scheduleTransition(from, to, delayMs) → void
```

## Debug checklist

### 1. Build
```bash
npm run build 2>&1 | grep -E '(error|✓|dist)'
```

### 2. Services initialized?
```javascript
// Console
animationController
// Output: AnimationController { state: {...}, listeners: Set(1), ... }

speechService
// Output: SpeechService { adapter: BrowserSpeechAdapter, ...}
```

### 3. State correct?
```javascript
animationController.getState()
// Output: {action: 'idle', expression: 'neutral', gesture: 'idle', bodyX: 10, ...}

speechService.getState()
// Output: 'idle'

speechService.isSpeaking()
// Output: false
```

### 4. Listeners working?
```javascript
animationController.subscribe((state) => {
  console.log('Animation state changed:', state)
})
// Prova: animationController.setAction('thinking')
// Output: Animation state changed: {action: 'thinking', ...}
```

### 5. Speech working?
```javascript
speechService.speak('Ciao!')
// Dovresti sentire il bot parlare
// E nella console: animationController.state.isSpeaking = true
```

### 6. Desync test
```javascript
// Prova questo:
animationController.subscribe((state) => {
  if (state.action === 'speaking' && !state.isSpeaking) {
    console.warn('⚠️ DESYNC: action=speaking but isSpeaking=false')
  }
})

speechService.speak('Test di sincronizzazione')
// Verifica che non appaia nessun warning
```

## Common issues

### Bot non si sincronizza
```
Causa: SpeechService non inizializzato
Soluzione: useBotAnimation chiama initialize() automaticamente
Verifica: animationController.getState().isSpeaking

Causa: Timeout conflittuale in App.jsx
Soluzione: Rimuovere setTimeout(..., 2500) da setSpeakingMessage
Verifica: Cercare 'timeoutRef' in App.jsx
```

### Bot non parla
```
Causa: speechService.speak() non trova la voce
Soluzione: Verificare speechService.getPreferredItalianVoice()
Verifica: speechService.initialize() completa senza errori

Causa: Web Speech API non supportato
Soluzione: Verificare browser support
Verifica: window.speechSynthesis !== undefined
```

### Hook non aggiorna
```
Causa: AnimationController non sottoscritto
Soluzione: useBotAnimation chiama subscribe() automaticamente
Verifica: animationController.listeners.size > 0

Causa: setState() non triggerato
Soluzione: Verificare che AnimationController notifichi
Verifica: animationController.subscribe(...) funziona
```

## Performance profiling

```javascript
// Timing di inizializzazione
console.time('Animation setup')
const { state } = useBotAnimation()
console.timeEnd('Animation setup')
// Target: < 10ms

// Rendering benchmark
console.time('Bot render cycle')
animationController.setAction('thinking')
console.timeEnd('Bot render cycle')
// Target: < 50ms

// Memory check
console.memory  // Chrome DevTools
// Listeners: Set con 1-3 elementi
// State objects: Pochi, sempre lo stesso
```

## Extension points

Dove aggiungere nuove feature:

```javascript
// 1. Nuovo visema?
// → AnimationController.state.viseme

// 2. Nuova azione del bot?
// → AnimationController.state.action += 'newAction'
// → Bot.jsx switch case

// 3. Nuovo tipo di voce?
// → SpeechService.getPreferredVoice() logic
// → BrowserSpeechAdapter._scoreVoice() logic

// 4. Nuovo adapter (es. cloud)?
// → Creare CloudSpeechAdapter extends BrowserSpeechAdapter
// → SpeechService.initialize(options, CloudSpeechAdapter)
// → Zero cambio in Bot.jsx o App.jsx
```

---

**Versione:** 1.0  
**Ultimo aggiornamento:** 22 Dicembre 2026  
**Prossima versione:** 2.0 (Milestone 2 - Visemi)
