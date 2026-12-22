## M7: Google Cloud Text-to-Speech Integration

Guida all'integrazione di Google Cloud TTS in Studio Amico.

### 🎯 Obiettivi M7

- Integrare Google Cloud Text-to-Speech per voce naturale cloud-based
- Mantener fallback a Browser Speech API
- Supportare caching audio per performance
- Configurazione via variabili di ambiente

### 📋 Prerequisiti

1. Account Google Cloud (creane uno su https://console.cloud.google.com/)
2. Progetto Google Cloud creato
3. API Text-to-Speech abilitata
4. API key generata

### 🚀 Setup Google Cloud TTS

#### Passo 1: Accedi a Google Cloud Console

```bash
# Vai su: https://console.cloud.google.com/
# Accedi con il tuo account Google
```

#### Passo 2: Crea un nuovo progetto (se necessario)

```
1. Clicca su "Select a project" in alto
2. Clicca "New Project"
3. Dai un nome (es. "Studio Amico")
4. Clicca "Create"
```

#### Passo 3: Abilita l'API Text-to-Speech

```
1. Nel menu, vai a "APIs & Services" → "Library"
2. Cerca "Text-to-Speech"
3. Clicca sulla voce "Google Cloud Text-to-Speech API"
4. Clicca "Enable"
```

#### Passo 4: Crea un'API key

```
1. Vai a "APIs & Services" → "Credentials"
2. Clicca "+ Create Credentials" → "API Key"
3. Copia la chiave generata
4. Aggiungi la chiave al file .env (vedi Passo 5)
```

**⚠️ IMPORTANTE:** Proteggi questa chiave! Non commitarla su GitHub.

#### Passo 5: Configura il .env

Nel file `.env` del progetto:

```env
# Google Cloud Text-to-Speech
REACT_APP_GOOGLE_TTS_KEY=YOUR_API_KEY_HERE

# Configurazioni vocali (opzionali)
REACT_APP_GOOGLE_TTS_VOICE=it-IT-Neural2-A      # it-IT-Neural2-C per voce femminile
REACT_APP_GOOGLE_TTS_RATE=1.0                    # Velocità (0.25-4.0)
REACT_APP_GOOGLE_TTS_SAMPLE_RATE=24000           # Qualità Hz (8000-48000)
```

### 🎤 Voci disponibili

#### Italiano maschili (Neural2):
- `it-IT-Neural2-A` (giovane, naturale) **← Consigliato**

#### Italiano femminili (Neural2):
- `it-IT-Neural2-C` (naturale, chiaro)

#### Altre voci standard:
- `it-IT-Standard-A` (maschile)
- `it-IT-Standard-B` (maschile)
- `it-IT-Standard-C` (femminile)
- `it-IT-Standard-D` (femminile)

**Nota:** Le voci Neural2 hanno qualità superiore ma costi leggermente più alti.

### 📊 Parametri configurabili

| Parametro | Range | Default | Descrizione |
|-----------|-------|---------|-------------|
| `GOOGLE_TTS_VOICE` | String | it-IT-Neural2-A | Nome della voce |
| `GOOGLE_TTS_RATE` | 0.25-4.0 | 1.0 | Velocità di lettura |
| `GOOGLE_TTS_SAMPLE_RATE` | 8000-48000 | 24000 | Qualità audio (Hz) |

### 💾 Caching Audio

Il sistema implementa un cache automatico per:
- Ridurre latenza su testi ripetuti
- Risparmiare su API calls
- Migliorare UX

**Capacità cache:** 50 audio files
**Gestione:** Auto-cleanup quando limite raggiunto (FIFO)

Pulisci manualmente il cache (console browser):
```javascript
speechService.clearCloudCache()
console.log(speechService.getCloudStats())
```

### 🔄 Fallback automatico

Se Google Cloud TTS non è disponibile/configurato:
- ✅ Sistema fallback a Browser Speech API
- ✅ Nessun errore o crash
- ✅ Continuità di funzionamento garantita

Log di debug nella console:
```
✅ M7: Google Cloud TTS configurato
   Voice: it-IT-Neural2-A
   Rate: 1.0
   Sample Rate: 24000 Hz

--- oppure ---

ℹ️  M7: Google Cloud TTS non configurato
   Usando Browser Speech API (fallback)
```

### 🎨 Componente TTSStatus

Studio Amico mostra uno stato visivo in basso a destra:

```
☁️ Google Cloud TTS  [IDLE]
Cache: 12/50 (24%)
```

Indicatori di stato:
- **IDLE** (grigio): In attesa
- **SPEAKING** (verde): Riproduzione in corso
- **PAUSED** (arancione): In pausa
- **ERROR** (rosso): Errore

### 💰 Costi Google Cloud TTS

**Piano gratuito:**
- Primi 1 milione di caratteri/mese: **GRATIS**
- Dopo: ~$16 per milione di caratteri

**Stima di utilizzo:**
- Una lezione (500 char) = ~$0.008
- 100 lezioni/mese = ~$0.80

Monitora utilizzo: https://console.cloud.google.com/billing/resourcemanagement

### 🔐 Sicurezza della API key

**NON committare la API key:**
```bash
# ✅ Corretto: nel .env locale
REACT_APP_GOOGLE_TTS_KEY=sk_***

# ❌ SBAGLIATO: committare la key
git add .env  # NO!
```

**Se la key è stata compromessa:**
1. Va su https://console.cloud.google.com/apis/credentials
2. Elimina la vecchia key
3. Genera una nuova key
4. Aggiorna il .env

### 🧪 Testing

Prova con il browser console:

```javascript
// Visualizza stato TTS
console.log(speechService.useCloud)        // true se Google TTS
console.log(speechService.getState())      // 'idle', 'speaking', 'paused'
console.log(speechService.getCloudStats()) // Cache stats

// Parla con Google TTS (se configurato)
speechService.speak('Ciao, sono Studio Amico!', {
  voice: 'it-IT-Neural2-A',
  rate: 1.0
})

// Disabilita Cloud TTS (usa Browser Speech)
speechService.disableCloud()

// Clearizza cache
speechService.clearCloudCache()
```

### 🐛 Troubleshooting

#### Errore: "API key required"
- ✅ Verifica che `REACT_APP_GOOGLE_TTS_KEY` sia nel .env
- ✅ Restart dev server dopo modifiche a .env

#### Errore: "texttospeech.googleapis.com 403"
- ✅ Verifica che API Text-to-Speech sia abilitata
- ✅ Verifica che API key sia valida
- ✅ Verifica quote Google Cloud (nella console)

#### Audio non si sente
- ✅ Verifica volume browser
- ✅ Verifica permessi audio browser
- ✅ Prova con Browser Speech API (disabilita Cloud)

#### Cache non funziona
- ✅ Visualizza stats: `speechService.getCloudStats()`
- ✅ Pulisci cache: `speechService.clearCloudCache()`

### 📚 Documentazione

- [Google Cloud Text-to-Speech Docs](https://cloud.google.com/text-to-speech/docs)
- [Available Voices](https://cloud.google.com/text-to-speech/docs/voices)
- [Pricing](https://cloud.google.com/text-to-speech/pricing)
- [SSML Support](https://cloud.google.com/text-to-speech/docs/ssml)

### ✨ Prossime fasi

- **M8:** Integrazione Azure Speech Services
- **M9:** SSML markup per control avanzato
- **M10:** WebRTC streaming per latenza ultra-bassa

---

**Status:** ✅ Implementato e testato
**Ultima modifica:** Dicembre 2024
