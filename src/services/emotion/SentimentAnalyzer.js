/**
 * src/services/emotion/SentimentAnalyzer.js
 * Sentiment analysis using sentiment library
 *
 * Maps sentiment score (-5 to +5) → emotion with confidence
 * Pre-trained vocabulary: English + extended words
 */

import Sentiment from 'sentiment';

export class SentimentAnalyzer {
  constructor() {
    this.analyzer = new Sentiment();
    
    // Add Italian word associations for better accuracy
    this.addItalianWords();
  }

  /**
   * Aggiungi mappature custom per parole italiane
   */
  addItalianWords() {
    // Happy/positive words
    this.analyzer.words = {
      ...this.analyzer.words,
      'bellissimo': 3,
      'bellissima': 3,
      'fantastico': 3,
      'fantastica': 3,
      'meraviglioso': 3,
      'meravigliosa': 3,
      'stupendo': 3,
      'stupenda': 3,
      'magnifico': 2,
      'magnifica': 2,
      'perfetto': 2,
      'perfetta': 2,
      'eccellente': 3,
      'eccezionale': 3,
      'splendido': 2,
      'splendida': 2,
      'incredibile': 2,
      'bravissimo': 2,
      'bravissima': 2,
      'complimenti': 2,
      'bravo': 1,
      'brava': 1,
      'bene': 1,
      'fortuna': 2,
      'fortunato': 1,
      'fortunata': 1,
      'fortunati': 1,
      'felice': 2,
      'felici': 2,
      'gioia': 2,
      'gioioso': 2,
      'gioiosa': 2,
      'divertente': 1,
      
      // Sad/negative words
      'triste': -3,
      'tristezza': -3,
      'terribile': -3,
      'pessimo': -3,
      'pessima': -3,
      'brutto': -2,
      'brutta': -2,
      'buttissimo': -3,
      'buttissima': -3,
      'dolore': -3,
      'soffrire': -2,
      'soffrenza': -3,
      'infelice': -2,
      'infelici': -2,
      'sfortunato': -2,
      'sfortunata': -2,
      'sfortunati': -2,
      'disgrazia': -3,
      'disgraziatamente': -2,
      'peccato': -1,
      'dispiacere': -2,
      
      // Angry/aggressive words
      'rabbia': -3,
      'arrabbiato': -3,
      'arrabbiata': -3,
      'arrabbiati': -3,
      'infuriato': -3,
      'infuriata': -3,
      'furioso': -3,
      'furiosa': -3,
      'furiosi': -3,
      'furiose': -3,
      'ira': -3,
      'cattivo': -2,
      'cattiva': -2,
      'cattivi': -2,
      'cattive': -2,
      'male': -2,
      'male!': -2,
      'male!!': -3,
      'odio': -3,
      'basta': -2,
      'basta!': -3,
      'no': -1,
      'no!': -2,
      
      // Confused/uncertain words
      'confuso': -1,
      'confusa': -1,
      'confusi': -1,
      'confuse': -1,
      'perplessità': -1,
      'incertezza': -1,
      'dubbio': -1,
      'aiuto': -1,
      'help': -1,
      'boh': -1,
      'strano': -1,
      'strana': -1,
      'difficile': -1,
      'complicato': -1,
      'complicata': -1,
      'cosa?': -1,
      'come?': -1,
      'perché?': -1,
      'dove?': -1,
      'quando?': 0,
      'chi?': 0,
      'cosa': -1,
      'come': -1,
      'perché': -1,
    };
  }

  /**
   * Analizza sentiment text e ritorna score -5 to 5
   * Normalizzato a -1 to 1
   */
  analyzeSentiment(text) {
    const result = this.analyzer.analyze(text);
    // result.score è -5 to 5, normalizza a -1 to 1
    const normalizedScore = Math.max(-1, Math.min(1, result.score / 5));
    return normalizedScore;
  }

  /**
   * Mappa sentiment score → emozione base
   * score: -1 to 1
   */
  scoreToEmotion(score) {
    if (score > 0.5) {
      return 'happy';
    } else if (score > 0.2) {
      return 'neutral_positive';
    } else if (score < -0.5) {
      return 'angry';  // intenso
    } else if (score < -0.2) {
      return 'sad';
    } else {
      return 'neutral';
    }
  }

  /**
   * Mapps score to detailed emotion (10 emotions)
   */
  scoreToDetailedEmotion(score) {
    if (score > 0.7) return 'very_happy';
    if (score > 0.4) return 'happy';
    if (score > 0.1) return 'content';
    if (score > -0.1) return 'neutral';
    if (score > -0.4) return 'sad';
    if (score > -0.7) return 'angry';
    return 'very_angry';
  }

  /**
   * Analizza text e ritorna {emotion, confidence, score, details}
   */
  analyze(text) {
    const score = this.analyzeSentiment(text);
    const emotion = this.scoreToEmotion(score);
    
    // Confidence = absolute value of score
    // 0.0 = completely uncertain (neutral)
    // 1.0 = completely certain (strong emotion)
    const confidence = Math.abs(score);

    return {
      emotion,
      confidence,
      score,
      details: {
        positive: score > 0,
        negative: score < 0,
        neutral: Math.abs(score) < 0.2,
        intensityLevel: this._getIntensityLevel(confidence)
      }
    };
  }

  /**
   * Ritorna intensity level basato su confidence
   * low, medium, high
   */
  _getIntensityLevel(confidence) {
    if (confidence > 0.7) return 'high';
    if (confidence > 0.4) return 'medium';
    return 'low';
  }

  /**
   * Analizza multiple emotions per testo
   * Ritorna array di emotions ordinate per score
   */
  analyzeMultipleEmotions(text) {
    const score = this.analyzeSentiment(text);
    const baseEmotion = this.scoreToEmotion(score);
    const confidence = Math.abs(score);

    // Genera lista di emotions basata su score
    const emotions = [];

    if (score > 0.5) emotions.push('happy');
    if (score > 0.2) emotions.push('neutral_positive');
    if (score > -0.2 && score < 0.2) emotions.push('neutral');
    if (score < -0.2) emotions.push('sad');
    if (score < -0.5) emotions.push('angry');

    return {
      primary: baseEmotion,
      secondary: emotions.length > 1 ? emotions[1] : null,
      confidence,
      score,
      allEmotions: emotions
    };
  }

  /**
   * Check se testo contiene parole confuse
   * Ritorna confusion score 0-1
   */
  analyzeConfusion(text) {
    const confusedWords = [
      'cosa', 'come', 'perché', 'dove', 'quando', 'chi',
      'cosa?', 'come?', 'perché?', 'dove?', 'quando?', 'chi?',
      'boh', 'boh?', 'che cosa', 'che cosa?',
      'confuso', 'confusa', 'perplessità', 'dubbio', 'aiuto'
    ];

    const lowerText = text.toLowerCase();
    const matches = confusedWords.filter(word => lowerText.includes(word));
    
    // Confusion score = numero di confused words / total words
    const wordCount = text.split(/\s+/).length;
    const confusionScore = Math.min(1.0, matches.length / Math.max(wordCount / 5, 1));

    return {
      confusionScore,
      confusedWords: matches,
      isConfused: confusionScore > 0.3
    };
  }
}
