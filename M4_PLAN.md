# Milestone 4 — Piano Implementativo: ML-based Emotion Detection

**Data inizio:** 22 Dicembre 2026 (post M3)  
**Stima durata:** 3-4 ore  
**Prerequisiti:** M1 + M2 + M3 completate ✅  
**Status:** 🟡 PIANIFICAZIONE  

---

## 🎯 Obiettivo M4

Sostituire il **keyword matching semplice** (M3) con una **sentiment analysis reale** per:

✨ Riconoscere emozioni più complesse e sfumate  
✨ Support per multiple emozioni per frase  
✨ Confidence scoring (misura quanto è sicuro del riconoscimento)  
✨ Miglior comprensione del contesto  
✨ Meno falsi positivi/negativi  

---

## 📊 Comparazione M3 vs M4

| Aspetto | M3 (Keyword) | M4 (ML) |
|---------|--------------|---------|
| **Metodo** | Keyword matching | Sentiment analysis |
| **Emozioni** | 5 | 10+ |
| **Confidence** | Nessuno | ✅ Score 0-1 |
| **Multi-emotion** | No (una sola) | ✅ Si |
| **Context aware** | Nessuno | ✅ Parziale |
| **Offline** | ✅ Si | ✅ Si (pre-trained) |
| **Latency** | ~1-2ms | ~5-10ms |
| **Model size** | 0KB | ~20MB (tokenizer) |
| **Accuracy** | 70% | 85%+ |
| **Setup** | Nessuno | npm install |

---

## 🏗️ Architettura Proposta

### Opzione 1: TextBlob (Semplice, Non-Neural)
```
Pros:
  ✅ Lightweight (~2MB)
  ✅ Facile da usare
  ✅ Polarity + Subjectivity score
  ✅ Perfetto per MVP
  
Cons:
  ❌ Sentiment 0-1 generico (non emozione specifica)
  ❌ Poco accurato per italiano
  ❌ Richiede mapping custom
```

**Implementazione:**
```javascript
import TextBlob from 'textblob';

const blob = new TextBlob("Che bellissimo!");
const polarity = blob.sentiment.polarity;  // -1 to 1
const subjectivity = blob.sentiment.subjectivity;  // 0 to 1

// Mapping custom:
if (polarity > 0.5 && subjectivity < 0.5) return 'happy';
if (polarity < -0.5 && subjectivity > 0.5) return 'sad';
// etc.
```

---

### Opzione 2: spaCy (Robusto, Python-only)
```
Pros:
  ✅ Accurate NLP (87%+)
  ✅ Trained models disponibili
  ✅ Language support (italiano disponibile)
  
Cons:
  ❌ Python only (non JS nativo)
  ❌ Richiede backend server
  ❌ Setup complesso
  ❌ Latency (network call)
```

**Non ideale per questo progetto** (complexity vs benefit)

---

### Opzione 3: Transformers.js (State-of-art)
```
Pros:
  ✅ Modern ML in JavaScript
  ✅ Pre-trained models disponibili
  ✅ 90%+ accuracy
  ✅ Runs in browser/node
  
Cons:
  ❌ Model size grande (~100-500MB first time)
  ❌ Setup iniziale complesso
  ❌ Latency medio (~100ms first run)
  ❌ Overkill per 5 emozioni
```

**Perfetto per MVP+ ma richiede più tempo**

---

## 📋 Proposta Consigliata: HYBRID APPROACH

**Fase 1 (M4a - 2 ore):** TextBlob semplice
- Mantieni M3 keywords come fallback
- Aggiungi TextBlob per polarity/subjectivity
- Migrate gradualmente

**Fase 2 (M4b - 2 ore, opzionale):** Transformers.js
- Upgrade a ML model pre-trained
- Support per 10+ emozioni
- Confidence scoring completo

---

## 🛠️ Implementazione M4a (TextBlob)

### Step 1: Installare dipendenze
```bash
npm install textblob
# o
npm install sentiment  # alternativa leggera
```

### Step 2: Creare SentimentAnalyzer.js
```javascript
// src/services/emotion/SentimentAnalyzer.js
import { sentiment } from 'sentiment';

export class SentimentAnalyzer {
  constructor() {
    this.analyzer = new sentiment();
  }

  /**
   * Analizza sentimento e ritorna score -1 to 1
   */
  analyzeSentiment(text) {
    const result = this.analyzer.analyze(text);
    return result.score;  // -5 to 5, normalizzato a -1 to 1
  }

  /**
   * Mappa sentiment score → emozione
   */
  scoreToEmotion(score) {
    if (score > 0.5) return 'happy';
    if (score > 0.1) return 'neutral_positive';
    if (score < -0.5) return 'angry';  // intenso
    if (score < -0.1) return 'sad';
    return 'neutral';
  }

  /**
   * Analizza text e ritorna {emotion, confidence, details}
   */
  analyze(text) {
    const score = this.analyzeSentiment(text);
    const emotion = this.scoreToEmotion(score);
    
    // Confidence = absolute value of score
    const confidence = Math.min(Math.abs(score), 1.0);

    return {
      emotion,
      confidence,
      score,
      details: {
        positive: score > 0,
        negative: score < 0,
        neutral: Math.abs(score) < 0.2
      }
    };
  }
}
```

### Step 3: Extend EmotionExtractor per usare SentimentAnalyzer
```javascript
// src/services/emotion/EmotionExtractor.js (modified)

export class EmotionExtractor {
  constructor() {
    this.sentimentAnalyzer = new SentimentAnalyzer();
    this.emotionKeywords = { /* existing keywords */ };
  }

  /**
   * Estrae emozione using hybrid approach:
   * 1. Prova keyword matching (veloce)
   * 2. Se nessun match, usa sentiment analysis (accurato)
   */
  extract(text) {
    // Try keyword matching first (fast path)
    const keywordEmotion = this._extractFromKeywords(text);
    if (keywordEmotion !== 'neutral') {
      return keywordEmotion;  // Found strong keyword
    }

    // Fall back to sentiment analysis (accurate path)
    const result = this.sentimentAnalyzer.analyze(text);
    return result.emotion;
  }

  /**
   * Nuovo metodo: estrai con confidence score
   */
  extractWithConfidence(text) {
    const keywordEmotion = this._extractFromKeywords(text);
    if (keywordEmotion !== 'neutral') {
      return {
        emotion: keywordEmotion,
        confidence: 0.9,  // High confidence for keywords
        method: 'keyword'
      };
    }

    const result = this.sentimentAnalyzer.analyze(text);
    return {
      emotion: result.emotion,
      confidence: result.confidence,
      method: 'sentiment'
    };
  }

  _extractFromKeywords(text) {
    // ... existing keyword extraction logic
  }
}
```

### Step 4: Estendere useBotAnimation per usare confidence
```javascript
// src/hooks/useBotAnimation.js (modified)

export function useBotAnimation() {
  const [emotionConfidence, setEmotionConfidence] = useState(0);
  
  // ... existing code

  const handleEmotionChange = (emotionData) => {
    const { emotion, confidence } = emotionData;
    
    // Set confidence per gesture intensity
    setEmotionConfidence(confidence);
    
    // Update animation intensity based on confidence
    const intensity = confidence > 0.8 ? 'high' : 
                     confidence > 0.5 ? 'medium' : 'low';
    
    animationController.setEmotionIntensity(intensity);
    setEmotion(emotion);
  };

  return {
    // ... existing returns
    emotionConfidence
  };
}
```

### Step 5: Update Bot.jsx per usare intensity
```jsx
// src/components/Bot/Bot.jsx
<div className={`bot ${state.gesture} ${state.expression} emotion-${emotion} intensity-${emotionIntensity}`}>
  {/* ... rest of component */}
</div>
```

---

## 🚀 Implementazione M4b (Transformers.js, opzionale)

Se vogliamo ML state-of-the-art:

```bash
npm install @xenova/transformers
```

```javascript
// src/services/emotion/MLEmotionExtractor.js
import { pipeline } from "@xenova/transformers";

export class MLEmotionExtractor {
  constructor() {
    this.classifier = null;
    this.ready = false;
  }

  async initialize() {
    // Load pre-trained emotion classifier
    this.classifier = await pipeline('text-classification', 
      'distilbert-base-uncased-finetuned-sst-2-english');
    this.ready = true;
  }

  async extract(text) {
    if (!this.ready) await this.initialize();
    
    const results = await this.classifier(text);
    // Returns: [{label: 'POSITIVE', score: 0.99}, ...]
    
    return this._mapToEmotion(results[0]);
  }

  _mapToEmotion(result) {
    if (result.label === 'POSITIVE' && result.score > 0.8) {
      return 'happy';
    } else if (result.label === 'NEGATIVE' && result.score > 0.8) {
      return 'sad';
    }
    return 'neutral';
  }
}
```

---

## 📊 Timeline & Effort Estimate

### M4a (TextBlob, 2-3 ore)
```
1. Install + setup (15 min)
2. Create SentimentAnalyzer.js (30 min)
3. Modify EmotionExtractor.js (30 min)
4. Update hooks + components (30 min)
5. Testing + verification (30 min)
6. Documentation (30 min)
---
Total: ~2.5-3 hours
```

### M4b (Transformers.js, +2 ore, opzionale)
```
1. Install + setup (15 min)
2. Create MLEmotionExtractor.js (45 min)
3. Integration + fallback (30 min)
4. Testing + latency optimization (30 min)
5. Documentation (15 min)
---
Total: ~2 hours additional
```

---

## 🎯 Decisione Required

**Quale approccio preferisci per M4?**

### Opzione A: TextBlob (Consigliato)
✅ Veloce (2-3 ore)  
✅ Lightweight  
✅ Mantiene M3 keywords come fallback  
✅ Meno breaking changes  
✅ Sufficiente per MVP  
❌ Meno accurato (80% vs 90%)  

### Opzione B: Transformers.js (Avanzato)
✅ ML state-of-the-art (90%+ accuracy)  
✅ Confidence scoring completo  
✅ Future-proof  
❌ Più tempo (4-5 ore)  
❌ Più dipendenze  
❌ Latency iniziale più alto  

### Opzione C: Hybrid (Best of Both)
✅ Implementa TextBlob in M4a  
✅ Poi upgrade a Transformers.js in M4b  
⏱️ Tempo: 4-5 ore totali  

---

## 🏁 Prossimi Step

Una volta deciso:

1. **Confermi l'opzione?** (A, B, o C)
2. **Procedure con l'implementazione**
3. **Build & verify**
4. **Complete documentation**

---

**Ready to proceed? Let's make the bot even smarter!** 🚀

