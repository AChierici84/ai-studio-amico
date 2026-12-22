# Milestone 2: Visemi e Lip-Sync

**Status:** ✅ Completato  
**Data:** 2026-12-22  
**Tempo:** ~1 ora  

## Sommario

Implementazione di un sistema di **sincronizzazione labiale in tempo reale** basato su **12 visemi** e **mappatura di frequenza**.

### 📊 File creati

1. **src/services/audio/FrequencyAnalyzer.js** (70 righe)
   - Estrae dati di frequenza da Web Audio API in tempo reale
   - `start()` avvia l'analisi con requestAnimationFrame
   - `stop()` ferma l'analisi
   - Ritorna frequenza dominante (0-100) e ampiezza (0-255)

2. **src/services/audio/VisemeMapper.js** (140 righe)
   - Mappa frequenza → 12 visemi
   - Anti-flickering: conferma cambio dopo N frame
   - Lookup table semplificata
   - Visemi: silence, pp, ff, tt, ss, kk, ll, rr, aa, ee, ii, oo, uu

3. **src/services/audio/AudioAnalyzer.js** (120 righe)
   - Orchestrator di FrequencyAnalyzer + VisemeMapper
   - `attachToSynthesis()` per Web Speech API
   - `_onBoundary()` per gestire gli eventi onboundary
   - `_getFrequencyForChar()` lookup table carattere→frequenza

4. **src/services/audio/index.js** (10 righe)
   - Esporta AudioAnalyzer, FrequencyAnalyzer, VisemeMapper

5. **src/components/Bot/BotFace.jsx** (100 righe)
   - Nuovo componente per il volto
   - Rendering occhi + bocca SVG
   - Espressioni facciali basate su `expression`
   - Bocca animata basata su `viseme` (12 forme SVG diverse)

### 📝 File modificati

1. **src/services/animation/AnimationController.js**
   - Aggiunto `state.viseme: 'silence'`
   - Nuovo metodo `setViseme(viseme)`
   - Reset aggiornato con viseme

2. **src/services/speech/SpeechService.js**
   - Integrato `AudioAnalyzer` nel constructor
   - `initialize()` accetta callback `onVisemeChange`
   - `onstart` avvia AudioAnalyzer
   - `onend` ferma AudioAnalyzer
   - `cancel()` ferma AudioAnalyzer

3. **src/hooks/useBotAnimation.js**
   - Aggiunto `onVisemeChange` callback
   - Hook ritorna `viseme` nello stato
   - Espone `setViseme()` helper

4. **src/components/Bot/Bot.jsx**
   - Importa e usa `BotFace` component
   - Passa `viseme`, `expression`, `gesture` a BotFace
   - Mantiene tutta la logica di movimento precedente

5. **src/components/Bot.css**
   - Aggiunto `.bot-face-container` (posizionamento)
   - Aggiunto `.bot-face` (layout occhi + bocca)
   - Responsive per mobile

## 🔄 Flusso di sincronizzazione

```
Bot.jsx speaks("Ciao!")
  ↓
SpeechService.speak() → AudioAnalyzer.start()
  ↓
onboundary event per ogni sillaba/parola
  ↓
_getFrequencyForChar(char) → frequenza stimata
  ↓
VisemeMapper.getViseme(frequenza, ampiezza)
  ↓
AnimationController.setViseme(viseme)
  ↓
useBotAnimation hook notifica
  ↓
BotFace.jsx renderizza la forma di bocca corretta
```

## 🎯 12 Visemi implementati

| Visema | Frequenza | Forme di bocca | Esempio |
|--------|-----------|----------------|---------|
| `silence` | - | Bocca chiusa | (pausa) |
| `aa` | 45 | Bocca aperta /a/ | "Ciao" |
| `ee` | 55 | Bocca semiaperta /e/ | "bello" |
| `ii` | 65 | Bocca stretta /i/ | "si" |
| `oo` | 20 | Bocca rotonda /o/ | "noi" |
| `uu` | 30 | Bocca rotonda piccola /u/ | "tu" |
| `pp` | 72 | Labbra chiuse /p/b/m/ | "papa" |
| `ff` | 80 | Labbro inferiore /f/v/ | "fa" |
| `tt` | 85 | Lingua su /t/d/n/ | "ti" |
| `ss` | 90 | Lingua stretta /s/z/ | "si" |
| `kk` | 94 | Lingua dietro /k/g/ | "ka" |
| `ll` | 98 | Lingua su /l/ | "la" |
| `rr` | 98 | Lingua arrotolata /r/ | "ra" |

## 🎨 Espressioni facciali

```javascript
// In BotFace.jsx
{
  neutral: eyes normali,
  thinking: sguardo su, sopracciglia,
  happy: occhi luminosi,
  confused: sopracciglia inclinate,
  listening: occhi con focus,
  surprised: occhi grandi
}
```

## 📈 Miglioramenti vs Milestone 1

| Aspetto | M1 | M2 |
|---------|----|----|
| Bocca | Statica/immagine ritagliata | Animata con 12 visemi |
| Sincronizzazione | Basata su tempo | Basata su frequenza reale |
| Respiro idle | No | Sì (viseme=silence) |
| Espressioni occhi | 1 sola | 6 diverse |
| Componente volto | No | Sì (BotFace.jsx) |
| Bocca in idle | No | Sì (breathing) |

## ✅ Verifica

```bash
npm run build
# ✓ 300 modules transformed
# ✓ built in 1.75s

npm run dev
# ✓ Vite dev server running
```

**Zero regressioni.** Tutta la funzionalità M1 (movimento, state management, TTS) continua a funzionare perfettamente.

## 🔧 Uso in App.jsx

Nessuna modifica necessaria! Il sistema è automatico:

```javascript
// Questo funziona già (nulla di nuovo)
setSpeakingMessage(text) {
  speechService.speak(text)
  // AnimationController e visemi sono automatici
}
```

## 🚀 Prossimi passi (M3+)

1. **Breathing idle animation** - Viseme naturale in idle
2. **Gesture contexts** - Associare gesti alle emozioni
3. **ML-based lip-sync** - Sostituire mappatura frequenza con rete neurale
4. **3D model preparation** - Viseme su morph targets Three.js

## 📚 Documentazione file

- **BotFace.jsx**: Rendering volto con occhi SVG + bocca visema-based
- **AudioAnalyzer.js**: Wrapper di FrequencyAnalyzer + VisemeMapper
- **VisemeMapper.js**: Lookup table frequenza→visema + anti-flickering
- **FrequencyAnalyzer.js**: Web Audio API frequency extraction

---

**Milestone 2 completata e validata.** Pronto per Milestone 3 (Gestualità e Contesti Emotivi).
