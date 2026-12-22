/**
 * src/services/emotion/EmotionExtractor.js
 * M4 Version: Hybrid approach (Sentiment Analysis + Keyword Fallback)
 *
 * Estrae l'emozione dal testo usando:
 * 1. Sentiment Analysis (ML-based, accurato) - metodo principale
 * 2. Keyword Matching (fallback, veloce) - per edge cases
 *
 * Emozioni supportate: happy, sad, confused, angry, neutral
 */

import { SentimentAnalyzer } from './SentimentAnalyzer.js';

export class EmotionExtractor {
  constructor() {
    // Initialize sentiment analyzer (M4 feature)
    this.sentimentAnalyzer = new SentimentAnalyzer();

    // Keep keyword mapping as fallback (M3 legacy)
    this.emotionKeywords = {
      happy: [
        'bello', 'bellissimo', 'fantastico', 'fantastica', 'meraviglioso',
        'meravigliosa', 'stupendo', 'stupenda', 'magnifico', 'magnifica',
        'perfetto', 'perfetta', 'eccellente', 'eccezionale', 'splendido',
        'splendida', 'incredibile', 'bravissimo', 'bravissima', 'complimenti',
        'bravo', 'brava', 'bene', 'bene!', 'fortuna', 'fortunato', 'fortunata',
        'fortunati', 'felice', 'felici', 'gioia', 'gioioso', 'gioiosa', 'divertente'
      ],
      sad: [
        'triste', 'tristezza', 'male', 'male!', 'pessimo', 'pessima', 'terribile',
        'orribile', 'brutto', 'brutta', 'buttissimo', 'buttissima', 'dolore',
        'dolore!', 'soffrire', 'soffrenza', 'infelice', 'infelici', 'sfortunato',
        'sfortunata', 'sfortunati', 'disgrazia', 'disgraziatamente', 'peccato',
        'peccato!', 'dispiacere', 'dispiacere!'
      ],
      confused: [
        'cosa', 'cosa?', 'che', 'che?', 'come', 'come?', 'donde', 'donde?',
        'perché', 'perche?', 'confuso', 'confusa', 'confusi', 'confuse',
        'perplessità', 'perplessità...', 'incertezza', 'incertezza...', 'dubbio',
        'dubbio?', 'aiuto', 'aiuto!', 'help', 'help!', 'non capisco', 'non so',
        'non so...', 'boh', 'boh?', 'strano', 'strana', 'strano...', 'difficile',
        'difficile...', 'complicato', 'complicata'
      ],
      angry: [
        'arrabbiato', 'arrabbiata', 'arrabbiati', 'arrabbiato!', 'rabbia', 'rabbia!',
        'rabbia!!!', 'infuriato', 'infuriata', 'furioso', 'furiosa', 'furiosi', 'furiose',
        'ira', 'ira!', 'ira!!!', 'cattivo', 'cattiva', 'cattivi', 'cattive', 'male!!',
        'male!!!', 'terribile!', 'orribile!', 'pessimo!', 'pessima!', 'odio', 'odio!',
        'odio!!!', 'basta', 'basta!', 'basta!!!', 'no', 'no!', 'no!!!', 'assolutamente no'
      ]
    };
  }

  /**
   * Estrae emozione using hybrid approach:
   * 1. Prova sentiment analysis (accurato, ML-based)
   * 2. Se confidence bassa, prova keyword matching (veloce)
   */
  extract(text) {
    // Try sentiment analysis first (more accurate)
    const result = this.sentimentAnalyzer.analyze(text);

    // Se confidence è alta, usa sentiment result
    if (result.confidence > 0.5) {
      return result.emotion;
    }

    // Fallback: try keyword matching (for edge cases)
    const keywordEmotion = this._extractFromKeywords(text);
    if (keywordEmotion !== 'neutral') {
      return keywordEmotion;
    }

    return result.emotion;  // sentiment result, anche se bassa confidence
  }

  /**
   * Estrai emozione con confidence score
   * Ritorna {emotion, confidence, score, method, details}
   */
  extractWithConfidence(text) {
    // Try sentiment analysis (M4 feature)
    const sentimentResult = this.sentimentAnalyzer.analyze(text);

    if (sentimentResult.confidence > 0.5) {
      return {
        emotion: sentimentResult.emotion,
        confidence: sentimentResult.confidence,
        score: sentimentResult.score,
        method: 'sentiment',
        details: sentimentResult.details
      };
    }

    // Fallback: keyword matching
    const keywordEmotion = this._extractFromKeywords(text);
    if (keywordEmotion !== 'neutral') {
      return {
        emotion: keywordEmotion,
        confidence: 0.9,  // High confidence for strong keywords
        score: null,
        method: 'keyword',
        details: null
      };
    }

    // Final fallback: sentiment with low confidence
    return {
      emotion: sentimentResult.emotion,
      confidence: sentimentResult.confidence,
      score: sentimentResult.score,
      method: 'sentiment_fallback',
      details: sentimentResult.details
    };
  }

  /**
   * Analizza multiple emotions per testo (M4 feature)
   * Ritorna primary + secondary + confidence
   */
  extractMultiple(text) {
    return this.sentimentAnalyzer.analyzeMultipleEmotions(text);
  }

  /**
   * Check se testo è confuso (special case, M4 feature)
   */
  checkConfusion(text) {
    return this.sentimentAnalyzer.analyzeConfusion(text);
  }

  /**
   * Keyword matching (fallback method, M3 legacy)
   */
  _extractFromKeywords(text) {
    const lowerText = text.toLowerCase();
    let highestScore = 0;
    let detectedEmotion = 'neutral';

    for (const [emotion, keywords] of Object.entries(this.emotionKeywords)) {
      const matches = keywords.filter(keyword =>
        lowerText.includes(keyword)
      ).length;

      if (matches > highestScore) {
        highestScore = matches;
        detectedEmotion = emotion;
      }
    }

    return detectedEmotion;
  }

  /**
   * Aggiungi keyword custom per un'emozione
   */
  addKeywords(emotion, keywords) {
    if (!this.emotionKeywords[emotion]) {
      this.emotionKeywords[emotion] = [];
    }
    this.emotionKeywords[emotion].push(...keywords);
  }

  /**
   * Ritorna tutti i keyword per un'emozione
   */
  getKeywords(emotion) {
    return this.emotionKeywords[emotion] || [];
  }

  /**
   * Reset a default keywords
   */
  resetKeywords() {
    // Reinitialize with defaults
    this.emotionKeywords = {
      happy: [
        'bello', 'bellissimo', 'fantastico', 'fantastica', 'meraviglioso',
        'meravigliosa', 'stupendo', 'stupenda', 'magnifico', 'magnifica',
        'perfetto', 'perfetta', 'eccellente', 'eccezionale', 'splendido',
        'splendida', 'incredibile', 'bravissimo', 'bravissima', 'complimenti',
        'bravo', 'brava', 'bene', 'bene!', 'fortuna', 'fortunato', 'fortunata',
        'fortunati', 'felice', 'felici', 'gioia', 'gioioso', 'gioiosa', 'divertente'
      ],
      sad: [
        'triste', 'tristezza', 'male', 'male!', 'pessimo', 'pessima', 'terribile',
        'orribile', 'brutto', 'brutta', 'buttissimo', 'buttissima', 'dolore',
        'dolore!', 'soffrire', 'soffrenza', 'infelice', 'infelici', 'sfortunato',
        'sfortunata', 'sfortunati', 'disgrazia', 'disgraziatamente', 'peccato',
        'peccato!', 'dispiacere', 'dispiacere!'
      ],
      confused: [
        'cosa', 'cosa?', 'che', 'che?', 'come', 'come?', 'donde', 'donde?',
        'perché', 'perche?', 'confuso', 'confusa', 'confusi', 'confuse',
        'perplessità', 'perplessità...', 'incertezza', 'incertezza...', 'dubbio',
        'dubbio?', 'aiuto', 'aiuto!', 'help', 'help!', 'non capisco', 'non so',
        'non so...', 'boh', 'boh?', 'strano', 'strana', 'strano...', 'difficile',
        'difficile...', 'complicato', 'complicata'
      ],
      angry: [
        'arrabbiato', 'arrabbiata', 'arrabbiati', 'arrabbiato!', 'rabbia', 'rabbia!',
        'rabbia!!!', 'infuriato', 'infuriata', 'furioso', 'furiosa', 'furiosi', 'furiose',
        'ira', 'ira!', 'ira!!!', 'cattivo', 'cattiva', 'cattivi', 'cattive', 'male!!',
        'male!!!', 'terribile!', 'orribile!', 'pessimo!', 'pessima!', 'odio', 'odio!',
        'odio!!!', 'basta', 'basta!', 'basta!!!', 'no', 'no!', 'no!!!', 'assolutamente no'
      ]
    };
  }
}
