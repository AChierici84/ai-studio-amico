---
title: AI Studio Amico
emoji: 🤖
colorFrom: yellow
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# AI Studio Amico

[![Apri la demo su Hugging Face Spaces](https://img.shields.io/badge/Demo-Hugging%20Face%20Spaces-FFD21E?logo=huggingface&logoColor=000)](https://huggingface.co/spaces/AChierici84/StudioAmico)

App educativa interattiva per studenti delle scuole primarie e medie. Combina una lavagna digitale, un robot animato, input vocale e percorsi guidati per studio, ripasso e quiz.

Demo online: https://huggingface.co/spaces/AChierici84/StudioAmico

> **🎉 Milestone 1, 2 & 3 completate!** 
> 
> - M1: Bot sincronizzato perfettamente con l'audio ✅
> - M2: Bocca animata con 12 visemi (lip-sync) ✅
> - M3: 5 Emozioni + Gesti + Respiro naturale ✅
> 
> Leggi [INDEX.md](INDEX.md) per la documentazione completa.

## Flusso di utilizzo

1. Inserisci il nome
2. Seleziona la classe (es. `3° Elementare`)
3. Scegli l'area di lavoro
4. Scegli la materia
5. Studia con lavagna, robot e microfono
6. A fine lezione stampa il PDF con trascrizione, immagini e riassunto AI

---

## 🚀 Novità - Milestone 3 (Nuovo!)

**5 Emozioni + Gesti sincronizzati + Respiro naturale** ✨

- **Prima:** Bot con espressioni statiche
- **Dopo:** Bot che riconosce 5 emozioni e le esprime con gesti + espressioni + effetti visivi

**Cosa è nuovo:**
- ✅ Nuovo `EmotionExtractor` - Estrae emozione dal testo (keyword matching)
- ✅ Nuovo `GestureMapper` - Mappa emozione → gesto + espressione + bodyLanguage
- ✅ Nuovo `BotBreathing.jsx` - Respiro naturale in idle
- ✅ Nuovo `BotBody.jsx` - Corpo con color shift per emozione
- ✅ Esteso `AnimationController` - Gestisce stato `emotion`
- ✅ Esteso `SpeechService` - Integra EmotionExtractor
- ✅ Esteso `useBotAnimation` - Gestisce emozioni + callback

**5 Emozioni implementate:**
1. **Happy** (👋 waving, 😊 happy, bounce) - Giallo/luminoso
2. **Sad** (👉 idle, 😢 sad, droop) - Blu/scuro
3. **Confused** (🤔 confused, 😕 confused, tilt) - Arancione/alterato
4. **Angry** (👊 shake, 😠 angry, shake) - Rosso/intenso
5. **Neutral** (👉 idle, 😐 neutral, still) - Default

**Zero regressioni, 100% compatibilità con M1 e M2.**

Leggi [MILESTONE_3_NOTES.md](MILESTONE_3_NOTES.md) per i dettagli tecnici.

---

## 🚀 Novità - Milestone 2 (Precedente)

**Bocca animata con 12 visemi sincronizzati in tempo reale** ✨

- **Prima:** Bocca statica con animazione generica
- **Dopo:** Bocca SVG che cambia forma basata su frequenza dell'audio (12 forme diverse)

**Cosa è nuovo:**
- ✅ Nuovo `BotFace.jsx` - Componente volto con occhi e bocca SVG
- ✅ Nuovo `AudioAnalyzer` - Estrae frequenza dal TTS
- ✅ Nuovo `VisemeMapper` - Mappa frequenza → 12 visemi (aa, ee, ii, oo, uu, pp, ff, tt, ss, kk, ll, rr)
- ✅ Nuovo `FrequencyAnalyzer` - Web Audio API frequency extraction
- ✅ Esteso `AnimationController` - Gestisce stato `viseme`

**Zero regressioni, 100% compatibilità con M1.**

Leggi [MILESTONE_2_NOTES.md](MILESTONE_2_NOTES.md) o [MILESTONE_2_QUICK_START.md](MILESTONE_2_QUICK_START.md) per i dettagli.

---

## 🚀 Novità - Milestone 1

**Bot sincronizzato perfettamente con l'audio** ✅

- **Prima:** Bot si desincronizzava dall'audio (timeout fisso 2500ms)
- **Dopo:** Bot sincronizzato PERFETTAMENTE (legato agli eventi Web Speech API)

**Cosa è cambiato:**
- ✅ Nuovo `SpeechService` - Gestione TTS centralizzata
- ✅ Nuovo `AnimationController` - State manager con observer pattern
- ✅ Nuovo `useBotAnimation` - Hook React per l'integrazione
- ✅ Refactorizzato `Bot.jsx` - Ora usa AnimationController
- ✅ Semplificato `App.jsx` - Rimosso 100 linee di codice legacy

**Zero regressioni, 100% compatibilità.**

Leggi [INDEX.md](INDEX.md) o [QUICK_START_M1.md](QUICK_START_M1.md) per iniziare subito.

---

## Funzionalità principali

### Onboarding guidato
- Schermata iniziale con nome studente
- Selezione classe
- Scelta tra tre aree di lavoro
- Selezione materia

### Aree didattiche
- **Studiamo insieme** — spiegazioni guidate e supporto passo-passo
- **Ripasso** — riepiloghi, concetti chiave e schemi visuali
- **Quiz interattivo** — 5 domande progressive con valutazione finale e feedback
- **Interrogazione da foto** — carichi pagine di libro/quaderno e il quiz viene creato sulle immagini

### Lavagna interattiva
- Rendering Markdown
- Badge con area e materia in corso
- Immagini reali da Wikipedia (Wikimedia Commons), con autore e licenza
- Aggiornamento asincrono delle immagini (non blocca la risposta testuale)

### Bot animato
- Gesti e animazioni in base allo stato (idle, pensiero, parlato, confusione)
- Braccia statiche durante il parlato (nessuna animazione eccessiva)

### Input multimodale
- Scrittura da tastiera
- Dettatura vocale con Web Speech API
- Upload foto (anche da fotocamera su mobile) nella modalita *Interrogazione da foto*
- Sintesi vocale delle risposte del bot
- Selezione automatica della voce italiana maschile/giovane più naturale disponibile
- Pulizia del Markdown prima della lettura vocale

### PWA installabile
- Manifest web app e icona installabile
- Service worker con cache base per shell e asset statici
- Avvio in modalita standalone su dispositivi compatibili

### Immagini didattiche
- Foto e schemi reali presi dalle voci di Wikipedia, mai generati
- Ricerca separata dal flusso chat (risposta testuale immediata)
- L'AI propone le voci e sceglie tra i file trovati: non scrive mai gli indirizzi
- Filtri per i minori: lista di Wikipedia, parole chiave e scelta dell'AI
- Didascalia, autore e licenza sotto ogni immagine

### Memoria delle correzioni

- Se lo studente corregge una risposta, l'AI verifica chi ha ragione: se l'errore c'era, salva la regola giusta in `server/memoria/correzioni.json` e la segue nelle domande successive
- `server/memoria/correzioni-base.json` contiene le regole controllate a mano, valide per tutti: si possono aggiungere con `topic`, `rule` e `mistake`
- Calcoli, dubbi e correzioni passano da un secondo controllo prima di arrivare sulla lavagna (`OPENAI_REVIEW_MODEL` per usare un modello più capace)
- Su Hugging Face il disco si azzera a ogni riavvio: serve lo spazio persistente con `CORRECTIONS_FILE=/data/correzioni.json`, oppure si copiano le regole buone in `correzioni-base.json`

### Archivio lezione
- Accumulo di tutti i messaggi (studente + Amico) durante la sessione
- Raccolta di tutte le immagini mostrate
- Reset automatico a inizio nuova lezione

### PDF di fine lezione
- Generato tramite iframe nascosto (nessuna pagina bianca)
- **Riassunto AI** della lezione in cima (generato da `gpt-4o-mini`)
- Immagini mostrate durante la lezione, con autore e licenza
- Trascrizione completa della conversazione
- Bottone disabilitato con etichetta "Sto generando il riassunto…" durante la chiamata AI

### Logging OpenAI
- Log strutturato di ogni richiesta/risposta verso OpenAI (testo e immagini)
- Attivo di default in sviluppo, disabilitabile via `.env`
- Testi troncati a `OPENAI_IO_LOG_MAX_CHARS` caratteri per leggibilità

---

## Stack tecnico

| Livello | Tecnologia |
|---------|-----------|
| Frontend | React 18, Vite |
| Backend | Node.js, Express 5 (ESM) |
| AI testo | OpenAI Chat Completions (`gpt-4o-mini`) |
| Immagini | API di Wikipedia / Wikimedia Commons |
| Markdown | react-markdown, remark-gfm |
| Voce | Web Speech API |
| PWA | Web App Manifest, Service Worker |
| PDF | iframe `srcdoc` + `window.print()` |

---

## Requisiti

- Node.js 18+
- npm
- Chiave API OpenAI valida

---

## Installazione

```bash
npm install
```

Crea il file `.env` nella root del progetto:

```env
OPENAI_API_KEY=sk-...
PORT=3001
OPENAI_MODEL=gpt-4o-mini
OPENAI_IO_LOG=true
OPENAI_IO_LOG_MAX_CHARS=1800
```

---

## Avvio in sviluppo

Apri due terminali separati.

**Terminale 1 — frontend:**
```bash
npm run dev
```
Disponibile su `http://localhost:5173`

**Terminale 2 — backend:**
```bash
npm run server
```
Disponibile su `http://localhost:3001`

---

## Build produzione

```bash
npm run build
```

La build viene generata nella cartella `dist`.

---

## Deploy su Hugging Face Spaces

Questa app e **full stack** (frontend React + backend Express), quindi va pubblicata come **Docker Space**.

### 1. Pubblicazione automatica da GitHub
A ogni push su `3dbot`, `.github/workflows/huggingface.yml` copia i file nello Space `AChierici84/StudioAmico` (esclusi `MODELLO/` e le patch). I file tolti da GitHub spariscono anche dallo Space.

- Su Hugging Face crea un token con permesso di scrittura sullo Space
- Su GitHub salvalo in Settings > Secrets and variables > Actions con il nome `HF_TOKEN`

### 2. Secrets dello Space
- `OPENAI_API_KEY` (obbligatorio)
- `GOOGLE_TTS_CREDENTIALS`: tutto il contenuto del file JSON del service account Google. Senza, si usa la voce del browser

### 3. Variables dello Space (facoltative)
- `OPENAI_MODEL`, `OPENAI_REVIEW_MODEL`, `OPENAI_IO_LOG`, `OPENAI_IO_LOG_MAX_CHARS`
- `CORRECTIONS_FILE=/data/correzioni.json`, solo con uno spazio persistente collegato a `/data`
- `VITE_BOT_3D_ENABLED`, `VITE_GOOGLE_TTS_VOICE`, `VITE_GOOGLE_TTS_RATE`, `VITE_GOOGLE_TTS_PITCH`: hanno già un valore nel `Dockerfile` e si applicano solo ricostruendo lo Space

Nota: la porta e gestita da `PORT` e nel Dockerfile e gia impostata a `7860`.

### 4. Avvio
Lo Space builda automaticamente l'immagine Docker e avvia:

```bash
npm start
```

Il server Express serve:
- endpoint API (`/api/*`)
- frontend statico buildato (`dist`) su root (`/`)

---

## Struttura del progetto

```text
ai-studio-amico/
├── src/
│   ├── components/
│   │   ├── Bot.jsx / Bot.css
│   │   ├── InputArea.jsx / InputArea.css
│   │   └── Whiteboard.jsx / Whiteboard.css
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── server.js
├── package.json
├── vite.config.js
├── .env
├── index.html
└── README.md
```

---

## Endpoint backend

| Metodo | Percorso | Scopo |
|--------|----------|-------|
| POST | `/api/chat` | Risposta testuale + piano visuale |
| POST | `/api/find-images` | Cerca immagini reali su Wikipedia |
| POST | `/api/extract` | Estrae classe, materia o argomento dal testo |
| POST | `/api/generate-quiz` | Genera 5 domande del quiz |
| POST | `/api/generate-photo-quiz` | Genera 5 domande basate sulle foto caricate |
| POST | `/api/evaluate-quiz` | Valuta il quiz completato |
| POST | `/api/evaluate-photo-quiz` | Valuta risposte basandosi sulle foto caricate |
| POST | `/api/summarize-lesson` | Riassunto AI dell'intera lezione (usato dal PDF) |

---

## Flusso applicativo

### Studio e Ripasso
1. L'utente scrive o detta una richiesta
2. Il backend genera subito la risposta testuale
3. La lavagna si aggiorna immediatamente
4. Parte una richiesta separata per le immagini
5. Le immagini appaiono appena disponibili

### Quiz
1. L'utente sceglie l'argomento
2. Il backend genera 5 domande progressive
3. L'utente risponde una domanda alla volta
4. Il backend valuta e costruisce il riepilogo finale

### Interrogazione da foto
1. L'utente seleziona la modalita **Interrogazione da foto**
2. Carica una o piu foto delle pagine da studiare
3. Il backend analizza le immagini e genera 5 domande coerenti
4. Le risposte vengono valutate sul contenuto visibile nelle foto

### PDF di fine lezione
1. L'utente preme "Fine lezione · Stampa PDF"
2. Il backend genera un riassunto AI della conversazione
3. Il frontend costruisce l'HTML con riassunto, immagini e trascrizione
4. Un iframe nascosto apre la finestra di stampa del browser

---

## Configurazione `.env`

| Variabile | Default | Descrizione |
|-----------|---------|-------------|
| `OPENAI_API_KEY` | — | Chiave API OpenAI (obbligatoria) |
| `PORT` | `3001` | Porta del backend |
| `OPENAI_MODEL` | `gpt-4o-mini` | Modello per chat e riassunti |
| `OPENAI_IO_LOG` | `true` in dev | Attiva il log delle chiamate OpenAI |
| `OPENAI_IO_LOG_MAX_CHARS` | `1800` | Lunghezza massima del testo nei log |

---

## Troubleshooting

### `npm run server` non parte
- Verifica che `.env` esista e che `OPENAI_API_KEY` sia valorizzata
- Riavvia il terminale dopo modifiche a `.env`
- Controlla la sintassi con: `node --check server.js`

### `npm run dev` non parte
- Esegui `npm install`
- Verifica che la porta 5173 non sia già occupata

### Le immagini non appaiono
- Controlla che il backend sia avviato
- Le immagini arrivano in una richiesta separata: possono comparire con qualche secondo di ritardo
- Verifica nei log del server la presenza di errori OpenAI o Wikipedia
- Prova cosa trova una voce: `npm run prova:immagini -- "Fotosintesi clorofilliana"`

### Il PDF è vuoto o bianco
- Accertati che ci siano messaggi o immagini nella sessione corrente
- Usa Chrome o Edge (supporto iframe/print più affidabile)

### Il bot legge simboli Markdown
- Il frontend converte il Markdown in testo pulito prima della lettura
- Se il problema persiste, aggiorna la pagina per caricare la build più recente

### Il microfono non funziona
- Usa Chrome o Edge aggiornati
- Controlla i permessi del browser per il microfono
- In produzione è richiesto HTTPS per l'accesso al microfono

---

## Note

- Le immagini sono file di Wikimedia Commons: l'AI propone le voci e sceglie tra i file trovati, gli indirizzi arrivano solo dall'API di Wikipedia.
- Per vedere cosa trova una voce: `npm run prova:immagini -- "Fotosintesi clorofilliana"`.
- Le immagini vengono richieste solo nelle aree **Studiamo insieme** e **Ripasso**.
- Il riassunto AI nel PDF consuma token aggiuntivi proporzionali alla lunghezza della lezione.