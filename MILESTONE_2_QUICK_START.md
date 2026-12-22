# Milestone 2 - Quick Start

**12 visemi animati + frecquency mapping** in ~1 ora. ⚡

## Cos'è nuovo?

1. **BotFace.jsx** - Volto separato con bocca che si muove basata su 12 visemi
2. **AudioAnalyzer** - Estrae frequenza dal TTS e mappa a visemi
3. **VisemeMapper** - Lookup table frequenza → visema (silence, aa, ee, ii, oo, uu, pp, ff, tt, ss, kk, ll, rr)
4. **AnimationController.viseme** - Nuovo stato per il visema corrente

## Come funziona

```javascript
// In Bot.jsx / App.jsx NON SERVE FARE NULLA - è automatico
speechService.speak("Ciao!")

// 1. SpeechService.speak() avvia AudioAnalyzer
// 2. AudioAnalyzer ascolta gli eventi onboundary
// 3. Per ogni lettera estrae la frequenza caratteristica
// 4. VisemeMapper mappa frequenza → visema
// 5. AnimationController.setViseme(visema) notifica
// 6. BotFace renderizza la forma di bocca corretta
```

## File principali

| File | Righe | Cosa fa |
|------|-------|---------|
| BotFace.jsx | 100 | SVG eyes + mouth shapes (12 visemi) |
| AudioAnalyzer.js | 120 | Orchestrator frequency → viseme |
| VisemeMapper.js | 140 | Lookup table frequenza → visema |
| FrequencyAnalyzer.js | 70 | Web Audio API frequency extraction |

## Visemi a schermo

```
silence → Bocca chiusa
   aa   → /a/ - bocca aperta
   ee   → /e/ - bocca semiaperta
   ii   → /i/ - bocca stretta
   oo   → /o/ - bocca rotonda
   uu   → /u/ - bocca rotonda piccola
   pp   → /p/b/m/ - labbra chiuse
   ff   → /f/v/ - labbro inferiore
   tt   → /t/d/n/ - lingua su
   ss   → /s/z/ - lingua stretta
   kk   → /k/g/ - lingua dietro
   ll/rr → /l/r/ - lingua su / arrotolata
```

## Anti-flickering

VisemeMapper attende **2 frame** prima di confermare un cambio di visema:

```javascript
this.visemeChangeThreshold = 2
// Evita "tremoli" se la frequenza oscilla tra due valori
```

## Debugging

```javascript
// Aggiungi in Bot.jsx per monitorare i visemi
useEffect(() => {
  console.log('Viseme:', viseme, 'Expression:', state.expression)
}, [viseme, state.expression])
```

## Build & Test

```bash
npm run build  # ✓ 0 errori (300 moduli)
npm run dev    # ✓ Localhost:5173
```

Nessuna regressione. Tutto funziona come prima + animazione bocca.

---

**→ Pronto per M3: Gestualità Contestuale**
