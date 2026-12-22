# ⚡ Quick Start - Milestone 1

## 30 secondi di spiegazione

**Prima:** Bot si desincronizzava dall'audio (timeout 2500ms fisso)  
**Dopo:** Bot sincronizzato PERFETTAMENTE (legato agli eventi Web Speech API)

## Come è cambiato

| Aspetto | Prima | Dopo |
|---------|-------|------|
| **Gestione voce** | 4 funzioni sparse in App.jsx | 1 `SpeechService` centralizzato |
| **Sincronizzazione** | `setTimeout(..., 2500)` | Eventi `onstart/onend` reali |
| **Animazioni** | Gestite in `Bot.jsx` | Centralizzate in `AnimationController` |
| **Build** | ✅ Funziona | ✅ Funziona + sincronizzato |

## Per sviluppatori

### Import corretto
```javascript
// Bot
import Bot from './components/Bot/Bot'

// Speech
import { speechService } from './services/speech/SpeechService'

// Animation (raro, di solito usi lo hook)
import { animationController } from './services/animation/AnimationController'

// Hook (raccomandato nei componenti)
import { useBotAnimation } from './hooks/useBotAnimation'
```

### Uso nel codice
```javascript
// PRIMA: Complicato
const setSpeakingMessage = (message) => {
  setBotAction('speaking')
  speakText(markdownToSpeechText(message))
  if (timeoutRef.current) clearTimeout(timeoutRef.current)
  timeoutRef.current = setTimeout(() => setBotAction('idle'), 2500)
}

// DOPO: Semplice
const setSpeakingMessage = (message) => {
  setBotAction('speaking')
  speechService.speak(message)
  // Basta! La sincronizzazione è automatica
}
```

### Nel componente Bot
```javascript
// PRIMA
function Bot({ action = 'idle' }) {
  const [botX, setBotX] = useState(10)
  const [gesture, setGesture] = useState('none')
  // ... manuale e desincronizzato
}

// DOPO
function Bot({ action = 'idle' }) {
  const { state, isSpeaking, setBodyX } = useBotAnimation()
  
  // useEffect per il movimento
  useEffect(() => {
    if (isSpeaking) return  // Non muovere durante il parlato
    // ... movimento
  }, [isSpeaking])
  
  return <div className={`bot ${state.gesture}`}>...</div>
}
```

## Flusso mentale

```
Utente parla
  ↓
speechService.speak(message)
  ↓
"Hey AnimationController, il TTS sta iniziando"
  ↓
AnimationController notifica useBotAnimation hook
  ↓
Bot.jsx riceve state.isSpeaking = true
  ↓
Bot NON si muove
  ↓
TTS finisce
  ↓
"Hey AnimationController, il TTS è finito"
  ↓
AnimationController notifica useBotAnimation hook
  ↓
Bot.jsx riceve state.isSpeaking = false
  ↓
Bot riprende a muoversi
```

## Verifiche rapide

```javascript
// Nella console del browser:

// 1. Verificare lo stato del bot
animationController.getState()
// Output: {action: 'idle', expression: 'neutral', gesture: 'idle', bodyX: 42, isSpeaking: false, ...}

// 2. Verificare lo stato della voce
speechService.getState()
// Output: 'idle' | 'speaking' | 'paused' | 'error'

// 3. Verificare se sta parlando
speechService.isSpeaking()
// Output: true | false

// 4. Forzare un'azione manuale
animationController.setAction('thinking')
// Il bot passerà a "thinking" anche senza TTS
```

## Troubleshooting rapido

| Problema | Soluzione |
|----------|-----------|
| Bot non parla | Verificare: `speechService.getState()` nella console |
| Bot continua a parlare | Verificare che `speechService.cancel()` funzioni |
| Bot non torna a idle | Verificare nei dev tools: `animationController.getState()` |
| Errore di build | Verificare che le cartelle `src/services/`, `src/hooks/`, `src/components/Bot/` existano |

## File importanti

| File | Leggi se... |
|------|------------|
| `src/services/index.js` | Vuoi capire gli export |
| `src/hooks/useBotAnimation.js` | Vuoi usare il bot in un nuovo componente |
| `src/components/Bot/README.md` | Vuoi capire come funziona il bot |
| `MIGRATION_GUIDE_M1.md` | Vuoi aggiornare codice vecchio |
| `CHECKLIST_M1.md` | Vuoi verificare che tutto funzioni |

## Build & Deploy

```bash
# Build
npm run build
# ✓ 296 modules transformed
# ✓ built in 2.77s

# Dev
npm run dev
# ✓ VITE ready in 385ms

# Preview
npm run preview

# Deploy (nessun cambio, funziona come prima)
# - Dockerfile invariato
# - server.js invariato
# - Build output invariato
```

## Prossimo step

Quando sei pronto, procediamo con **Milestone 2: Visemi e Lip-Sync**.

Contattami per iniziare! 🚀

---

**Ultima modifica:** 22 Dicembre 2026  
**Versione:** 1.0 (Milestone 1)
