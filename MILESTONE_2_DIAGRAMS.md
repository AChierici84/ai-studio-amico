# Milestone 2 - Diagrammi e Flussi

## 🎯 Architettura Visemi

```
┌─────────────────────────────────────────────────────────────┐
│                     Bot.jsx (React)                         │
│                                                             │
│  useBotAnimation hook                                       │
│  ├─ state.viseme (12 stati)                                │
│  ├─ state.expression (6 stati)                             │
│  └─ speechService.speak(text)                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ↓
        ┌──────────────────────────────┐
        │     SpeechService.js         │
        │  (Singleton con AudioAnalyzer)
        │                              │
        │ initialize({                 │
        │  onStateChange,              │
        │  onVisemeChange ← NUOVO     │
        │ })                           │
        └──────────────────┬───────────┘
                           │
         ┌─────────────────┼─────────────────┐
         ↓                 ↓                 ↓
    ┌─────────┐    ┌──────────────┐   ┌────────────┐
    │ Adapter │    │ AudioAnalyzer│   │ onboundary │
    │ (TTS)   │    │              │   │  callback  │
    └─────────┘    └──────┬───────┘   └────────────┘
                           │
         ┌─────────────────┼─────────────────┐
         ↓                 ↓                 ↓
    ┌──────────────┐ ┌──────────────┐ ┌───────────────┐
    │ Frequency    │ │ Viseme       │ │  _getFrequency│
    │ Analyzer     │ │  Mapper      │ │  ForChar      │
    │ (Web Audio)  │ │ (Lookup)     │ │ (Char table)  │
    └──────┬───────┘ └──────┬───────┘ └───────┬───────┘
           │                │                 │
           └────────────────┼─────────────────┘
                            │
                 Frequenza dominante
                 (0-100 Hz scale)
                            │
                            ↓
                   ┌─────────────────┐
                   │ VisemeMapper    │
                   │ .getViseme()    │
                   └────────┬────────┘
                            │
              Visema (12 stati: aa, ee, ii, oo, uu, pp, ff, tt, ss, kk, ll, rr, silence)
                            │
                            ↓
              ┌──────────────────────────┐
              │ AnimationController      │
              │ .setViseme(viseme)       │
              └───────────┬──────────────┘
                          │
                          ↓
              ┌──────────────────────────┐
              │ useBotAnimation hook     │
              │ setState({...state,      │
              │   viseme: newViseme})    │
              └───────────┬──────────────┘
                          │
                          ↓
              ┌──────────────────────────┐
              │ BotFace.jsx              │
              │ <svg path={visemePath}   │
              │   d={mouthShapes[viseme]}│
              └──────────────────────────┘
```

## 🔊 Flusso di sincronizzazione labiale

```
Utente clicca "Parla"
     ↓
setSpeakingMessage(text) in App.jsx
     ↓
speechService.speak(text)
     ↓
BrowserSpeechAdapter.speak()
     ↓
─────────────────────────────────────────────
│  speechSynthesis.onstart fired
│  ↓
│  SpeechService._setState('speaking')
│  ↓
│  SpeechService.onStateChange → AnimationController.setSpeechState(true)
│  ↓
│  useBotAnimation hook notifica Bot.jsx
│  ↓
│  Bot.jsx usa isSpeak=true per fermare movimento
│
│  PARALLELO: AudioAnalyzer.start()
│  ↓
│  Monitorare onboundary events
│
─────────────────────────────────────────────
│  Per ogni utterance boundary:
│    - charIndex = posizione nel testo
│    - currentChar = testo[charIndex]
│    - frequenza = _getFrequencyForChar(currentChar)
│    - viseme = VisemeMapper.getViseme(frequenza, amplitude)
│    - AnimationController.setViseme(viseme)
│    - BotFace.jsx renderizza SVG mouth[viseme]
│
│  Timeline:
│    0ms:   "C" (kk) → bocca lingua dietro
│    40ms:  "i" (ii) → bocca stretta
│    80ms:  "a" (aa) → bocca aperta
│    120ms: "o" (oo) → bocca rotonda
│    160ms: silence → bocca chiusa
│
─────────────────────────────────────────────
│  speechSynthesis.onend fired
│  ↓
│  SpeechService._setState('idle')
│  ↓
│  AudioAnalyzer.stop()
│  ↓
│  AnimationController.setViseme('silence')
│  ↓
│  Bot torna in idle con movimento
│
─────────────────────────────────────────────
```

## 🎨 Rendering della bocca (12 forme SVG)

```javascript
// Ogni visema ha un percorso SVG diverso
mouthShapes = {
  silence: "M12,15 Q12,13 14,13 Q16,13 16,15 Z",
  pp:      "M11,15 Q11,14 14,14 Q17,14 17,15 Z",  // labbra chiuse
  ff:      "M11,15 L12,16 L16,16 L17,15",        // labbro inferiore
  tt:      "M11,16 Q14,17 17,16",                 // lingua su
  ss:      "M11,15 Q14,16 17,15",                 // lingua stretta
  kk:      "M11,14 Q14,15 17,14",                 // lingua dietro
  ll:      "M11,15.5 Q14,17 17,15.5",            // lingua su /l/
  rr:      "M11,16 Q14,17.5 17,16",              // lingua arrotolata
  aa:      "M11,13 Q14,18 17,13",                 // bocca aperta
  ee:      "M11,14 Q14,17 17,14",                 // bocca semiaperta
  ii:      "M12,15 Q14,16 16,15",                 // bocca stretta
  oo:      "M12,12 Q14,17 16,12",                 // bocca rotonda
  uu:      "M12.5,13 Q14,16.5 15.5,13"           // bocca rotonda piccola
}

// SVG renderizzato:
<svg width="40" height="40" viewBox="0 0 28 28">
  <path d={mouthShapes[viseme]} stroke="#2c3e50" strokeWidth="1.5" fill="none" />
</svg>
```

## 📊 Mappatura frequenza → visema

```
Frequenza    │ Visema      │ Spiegazione
─────────────┼─────────────┼──────────────────────────────────────
0-10         │ silence     │ Pausa / silenzio
10-25        │ oo          │ Vocale posteriore (baciarsi = /o/)
25-35        │ uu          │ Vocale posteriore piccola /u/
35-50        │ aa          │ Vocale centrale aperta /a/
50-60        │ ee          │ Vocale media /e/
60-70        │ ii          │ Vocale anteriore stretta /i/
70-78        │ pp          │ Labbra chiuse /p/, /b/, /m/
78-83        │ ff          │ Fricativa labiale /f/, /v/
83-88        │ tt          │ Consonante dentale /t/, /d/, /n/
88-92        │ ss          │ Fricativa sibilante /s/, /z/
92-96        │ kk          │ Velari /k/, /g/, /ŋ/
96-100       │ ll/rr       │ Laterali/Rotolanti /l/, /r/
```

**Anti-flickering:** VisemeMapper attende 2 frame prima di confermare il cambio, evitando tremoli se la frequenza oscilla.

## 🔄 Anti-Flickering Logic

```
Frame 0: frequenza=55 (ee)
  → framesSinceChange = 0
  → continua a ritornare il visema precedente (aa)

Frame 1: frequenza=55 (ee)
  → framesSinceChange++
  → framesSinceChange < threshold (1 < 2)
  → continua a ritornare aa

Frame 2: frequenza=55 (ee)
  → framesSinceChange = 2
  → framesSinceChange >= threshold (2 >= 2)
  → updateLastViseme('ee')
  → ritorna 'ee'

Frame 3: frequenza=51 (aa)
  → newViseme !== lastViseme ('aa' !== 'ee')
  → framesSinceChange++
  → continua a ritornare ee

Frame 4: frequenza=51 (aa)
  → framesSinceChange = 2
  → updateLastViseme('aa')
  → ritorna 'aa'
```

Questo evita cambi rapidi e innaturali della bocca.

## 🧠 Lookup Table Caratteri → Frequenza

```javascript
_getFrequencyForChar(char) {
  const map = {
    // Vocali
    a: 45,  // /a/ bocca aperta
    e: 55,  // /e/ bocca semiaperta
    i: 65,  // /i/ bocca stretta
    o: 20,  // /o/ bocca rotonda bassa
    u: 30,  // /u/ bocca rotonda piccoloissima

    // Consonanti labiali
    p: 72,  // labbra chiuse
    b: 72,  // labbra chiuse
    m: 72,  // labbra chiuse

    // Consonanti fricative
    f: 80,  // labbro inferiore
    v: 80,  // labbro inferiore
    s: 90,  // lingua stretta sibilante
    z: 90,  // lingua stretta sibilante

    // Consonanti dentali
    t: 85,  // lingua su
    d: 85,  // lingua su
    n: 85,  // lingua su
    l: 98,  // lingua su laterale
    r: 98,  // lingua arrotolata

    // Consonanti velari
    k: 94,  // lingua dietro
    g: 94,  // lingua dietro

    // Default
    ' ': 5  // spazio → silence
  }
  return map[char] || 50
}
```

## 📱 Responsive Design

```css
.bot-face-container {
  width: 120px;    /* Desktop */
  height: 100px;
  top: 15%;
  left: 50%;
}

@media (max-width: 768px) {
  .bot-face-container {
    width: 80px;   /* Mobile */
    height: 70px;
  }
}
```

## 🧪 Testing

```javascript
// Test viseme mapping
import { VisemeMapper } from './VisemeMapper'

const mapper = new VisemeMapper()
console.log(mapper.getViseme(45, 150))  // 'aa'
console.log(mapper.getViseme(90, 200))  // 'ss'
console.log(mapper.getViseme(5, 50))    // 'silence'

// Test character frequency
import { AudioAnalyzer } from './AudioAnalyzer'

const analyzer = new AudioAnalyzer()
console.log(analyzer._getFrequencyForChar('a'))  // 45
console.log(analyzer._getFrequencyForChar('s'))  // 90
```

---

**Flusso completo:** Testo → Frequenza → Visema → SVG → Volto animato
