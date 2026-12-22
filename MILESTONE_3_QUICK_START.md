# Milestone 3 Quick Start — Emotions & Gestures

**Durata:** 5 minuti  
**Prerequisiti:** M1 & M2 già completati  

---

## 🎯 Cosa è nuovo in M3?

Il bot riconosce **5 emozioni** dal testo che pronuncia e le esprime con:
- 🎭 Gesti (braccia che si muovono)
- 😊 Espressioni facciali (faccia cambia espressione)
- 🌈 Color shift (corpo cambia colore)
- 🌬️ Respiro naturale (in idle)

---

## ⚙️ Come funziona?

### 1. Flusso Automatico
```
"Che bellissimo!" 
  ↓
EmotionExtractor estrae emozione
  ↓
"happy" rilevato
  ↓
GestureMapper ritorna: gesto='waving', espressione='happy'
  ↓
Bot si muove e cambia colore 🎉
```

### 2. 5 Emozioni Implementate

| Emoji | Emozione | Gesto | Espressione | Colore |
|-------|----------|-------|-------------|--------|
| 😊 | happy | Braccia su (waving) | Sorriso | Giallo/Luminoso |
| 😢 | sad | Fermo (idle) | Triste | Blu/Scuro |
| 😕 | confused | Mano alla testa | Confuso | Arancione |
| 😠 | angry | Pugno + shake | Arrabbiato | Rosso/Intenso |
| 😐 | neutral | Fermo (idle) | Neutro | Normale |

---

## 🧪 Test Rapido

Apri il browser e digita questi messaggi nel bot:

### Test Happy
```
"Che bellissimo!" → Bot ondeggia, braccia su, giallo ✨
"Fantastico lavoro!" → Stesso effetto
"Bravissimo!" → Stesso effetto
```

### Test Sad
```
"Che terribile..." → Bot immobile, blu, triste
"Peccato..." → Stesso effetto
"Mi dispiace" → Stesso effetto
```

### Test Confused
```
"Che cosa?" → Bot testa inclinata, arancione
"Come?" → Stesso effetto
"Perché?" → Stesso effetto
```

### Test Angry
```
"Che rabbia!" → Bot tremolo, rosso, pugno
"Odio!" → Stesso effetto
"Basta!" → Stesso effetto
```

### Test Neutral
```
"Ciao" → Bot normale, fermo
"Ok" → Stesso effetto
"D'accordo" → Stesso effetto
```

---

## 🎨 Effetti Visivi

### Idle (Nessun parlato)
- Bot respira lentamente (breathing animation)
- Nessun gesto
- Colore normale

### Durante Parlato
- Visemi labiali sincronizzati (M2, ancora attivo)
- Gesto per l'emozione rilevata
- Colore cambia per emozione
- Respiro si ferma

### Post-Parlato
- Gesto si ferma
- Colore torna a normale gradualmente
- Respiro riprende

---

## 📝 Customizzazione Veloce

### Aggiungi nuovi keyword

**File:** `src/services/emotion/EmotionExtractor.js`

```javascript
// Cerca la section "happy keywords"
this.emotionKeywords['happy'] = [
  'bello', 'bellissimo', 'fantastico',
  // Aggiungi qui:
  'spettacolare', 'meraviglioso'  // ← new
]
```

### Cambia effetto visivo per emozione

**File:** `src/components/Bot.css`

```css
/* Cerca: .bot.emotion-happy */
.bot.emotion-happy {
  filter: brightness(1.1) saturate(1.2);  /* Modifica questi valori */
}
```

### Cambia gesto per emozione

**File:** `src/services/emotion/GestureMapper.js`

```javascript
this.emotionMap = {
  happy: {
    gesture: 'waving',      // ← Modifica qui
    expression: 'happy',
    bodyLanguage: 'bounce',
    armHeight: 'up',
    intensity: 'high'
  },
  // ...
}
```

---

## 🔧 Developer Commands

```bash
# Build & check for errors
npm run build

# Run dev server
npm run dev

# Debug in browser console
window.animationController.state          # Vedi stato attuale
window.emotionExtractor.extract("testo")  # Test estrazione emozione
```

---

## 📊 File Creati/Modificati

### Creati (5 file)
1. `src/services/emotion/EmotionExtractor.js` — Estrae emozione
2. `src/services/emotion/GestureMapper.js` — Mappa emozione → gesto
3. `src/services/emotion/index.js` — Export
4. `src/components/Bot/BotBreathing.jsx` — Respiro
5. `src/components/Bot/BotBody.jsx` — Corpo con color shift

### Modificati (5 file)
1. `src/services/animation/AnimationController.js` — +emotion state
2. `src/services/speech/SpeechService.js` — +emotion extraction
3. `src/hooks/useBotAnimation.js` — +emotion handling
4. `src/components/Bot/Bot.jsx` — +emotion rendering
5. `src/components/Bot.css` — +180 righe di animazioni

---

## ⚠️ Note Importanti

✅ **M1 & M2 ancora attivi** — Nulla è rotto, solo aggiunto  
✅ **Offline** — Nessun call API, tutto locale  
✅ **Fast** — EmotionExtractor ~1-2ms per estrazione  
✅ **Customizzabile** — Tutti i keyword possono essere modificati  
✅ **Italiano** — Keyword specifici per italiano  

---

## 🆘 Troubleshooting

**Q: Il bot non cambia emozione**  
A: Prova con un keyword noto: "Che bellissimo!" (happy)  
Controlla browser console per errori: `console.log(emotionExtractor.extract(text))`

**Q: Il colore non cambia**  
A: Verifica che il bot sia renderizzato con `emotion-${emotion}` class  
Ispeziona in DevTools: `.bot` element deve avere class `emotion-happy`, etc.

**Q: Le braccia non si muovono**  
A: Verifica CSS class `.gesture-waving`, `.gesture-angry_shake`, etc. esista  
Controlla `Bot.css` per le animazioni gesture

**Q: Il respiro non funziona**  
A: Funziona solo in idle (`!isSpeaking`)  
Se il bot sta parlando, il respiro è disattivato (è corretto!)

---

## 🎓 Prossimi Step

Una volta verificato che M3 funziona:

1. **M4 — ML Emotion** — Sostituire keyword matching con sentiment analysis
2. **M5 — Gesture Library** — Aggiungere più gesti (pointing, thinking, dancing, etc.)
3. **M6 — 3D Ready** — Preparare per evoluzione a 3D con Three.js

---

**Happy Testing! 🎉**

Vedi [MILESTONE_3_FINAL.md](MILESTONE_3_FINAL.md) per dettagli tecnici completi.
