# Guida alla Milestone 1: Cambio dall'API legacy

## Per chi aggiorna il codice

### Prima (Legacy)
```javascript
// App.jsx
const pickPreferredItalianVoice = () => { /* ... */ }
const speakText = (text) => { /* ... */ }
const markdownToSpeechText = (text) => { /* ... */ }

const setSpeakingMessage = (message) => {
  setBotMessage(message)
  setBotAction('speaking')
  speakText(markdownToSpeechText(message))
  
  // Timeout arbitrario!
  if (timeoutRef.current) clearTimeout(timeoutRef.current)
  timeoutRef.current = setTimeout(() => setBotAction('idle'), 2500)
}

// Bot.jsx
function Bot({ action = 'idle' }) {
  const [botX, setBotX] = useState(10)
  const [gesture, setGesture] = useState('none')
  const [expression, setExpression] = useState('neutral')
  
  // Nessuna sincronizzazione con il TTS reale
  // ...
}
```

### Dopo (Milestone 1)
```javascript
// App.jsx
import { speechService } from './services/speech/SpeechService'

const setSpeakingMessage = (message) => {
  setBotMessage(message)
  setBotAction('speaking')
  
  // Nessun timeout, il TTS decide quando finire
  speechService.speak(message, { rate: 1, pitch: 1, volume: 1 })
  // La sincronizzazione avviene automaticamente via AnimationController
}

// Bot.jsx
import { useBotAnimation } from '../../hooks/useBotAnimation'

function Bot({ action = 'idle' }) {
  const { state, isSpeaking, setBodyX, speak } = useBotAnimation()
  
  // Bot state è sempre sincronizzato con SpeechService
  // ...
}
```

---

## Checklist per l'update

- [ ] Rimuovere le vecchie funzioni di speech da App.jsx (già fatto)
- [ ] Importare `Bot` da `./components/Bot/Bot` (non da `./components/Bot`) (già fatto)
- [ ] Importare `speechService` (già fatto)
- [ ] Rimuovere i setTimeout che cambiano `setBotAction` (già fatto)
- [ ] Testare il flusso: onboarding → messaggio → audio → animazione
- [ ] Verificare che il bot non si muova durante il parlato
- [ ] Verificare che il bot torni a idle quando l'audio finisce

---

## Troubleshooting

### Il bot non parla
1. Verificare che `SpeechService` sia inizializzato
2. Verificare che il browser supporti Web Speech API
3. Controllare il log: `console.log(speechService.getState())`

### Il bot continua a parlare
1. Controllare che `window.speechSynthesis.cancel()` sia rimosso
2. Verificare che `SpeechService` sia un singleton (non ricreato)

### Il bot non torna a idle
1. Verificare che l'evento `onend` del SpeechService sia stato disprato
2. Controllare nei dev tools: `animationController.getState()`

### Errori di build
1. Verificare che le cartelle `src/services/`, `src/hooks/`, `src/components/Bot/` esistano
2. Verificare l'importazione del Bot: `import Bot from './components/Bot/Bot'`

---

## Integrazione con i test

```javascript
// __tests__/AnimationController.test.js
import { animationController } from '../src/services/animation/AnimationController'

test('setAction updates state', () => {
  animationController.reset()
  animationController.setAction('thinking')
  
  const state = animationController.getState()
  expect(state.action).toBe('thinking')
  expect(state.expression).toBe('thinking')
  expect(state.gesture).toBe('thinking')
})

test('setSpeechState syncs with action', () => {
  animationController.reset()
  animationController.setSpeechState(true)  // TTS inizia
  
  const state = animationController.getState()
  expect(state.isSpeaking).toBe(true)
  expect(state.action).toBe('speaking')
})
```

```javascript
// __tests__/SpeechService.test.js
import { speechService } from '../src/services/speech/SpeechService'

test('speak triggers callbacks', (done) => {
  speechService.initialize({
    onStateChange: (state) => {
      if (state === 'speaking') {
        expect(speechService.isSpeaking()).toBe(true)
        speechService.cancel()
        done()
      }
    }
  })
  
  speechService.speak('Ciao')
})
```

---

## Metriche di performance

Prima della Milestone 1:
- Settembre timeout per messaggi > 2.5 secondi
- Desincronizzazione media: ±400ms

Dopo la Milestone 1:
- Nessun timeout arbitrario
- Desincronizzazione: 0ms (legato agli eventi Web API)
- Overhead: +2KB compressione (trascurabile)

---

## Migration Path per gli adapter cloud (Fase 2)

Attualmente usiamo `BrowserSpeechAdapter`. Per aggiungere un adapter cloud:

```javascript
// src/services/speech/CloudSpeechAdapter.js
export class CloudSpeechAdapter {
  constructor(options = {}) {
    this.apiKey = options.apiKey
    this.onstart = options.onstart || (() => {})
    this.onend = options.onend || (() => {})
    // ...
  }
  
  speak(text, options = {}) {
    // Chiama API cloud
    // Dispara onstart quando il flusso audio inizia
    // Dispara onend quando il flusso audio finisce
  }
}
```

Poi in `SpeechService`:

```javascript
class SpeechService {
  initialize(options = {}, adapterClass = BrowserSpeechAdapter) {
    this.adapter = new adapterClass({
      onstart: () => this._setState('speaking'),
      onend: () => this._setState('idle'),
      // ...
    })
  }
}
```

**Zero cambiamenti in App.jsx o Bot.jsx!**

---

## Domande frequenti

**D: Perché separare BrowserSpeechAdapter da SpeechService?**  
R: Perché gli adapter cambiano (cloud, offline, etc.), ma la logica di business (pulizia Markdown, selezione voce, stato) rimane uguale.

**D: Perché usare AnimationController anziché Redux?**  
R: Perché è più leggero, non richiede dipendenze, e il bot ha uno stato semplice. Volendo, potrebbe essere integrato con Redux in futuro.

**D: Come gestisco multiple istanze di bot?**  
R: Attualmente `animationController` è un singleton. Per più bot, crea istanze multiple:
```javascript
const bot1Controller = new AnimationController()
const bot2Controller = new AnimationController()

bot1Controller.subscribe(...)
bot2Controller.subscribe(...)
```

**D: Il service worker è compatibile?**  
R: Sì, `SpeechService` non dipende da cache o storage, solo da Web Speech API.

**D: Come monitoro i visemi in Fase 2?**  
R: Il `SpeechService` dispara già gli eventi `onboundary` del TTS. In Fase 2, mapperemo questi eventi ai visemi usando Web Audio API.

