const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

// Crime type keywords mapping
const crimeKeywords = {
  'Theft': ['steal', 'stolen', 'theft', 'shoplifting', 'pickpocket', 'larceny', 'stole'],
  'Assault': ['assault', 'attack', 'hit', 'punch', 'beat', 'violence', 'fight', 'attacked'],
  'Robbery': ['robbery', 'robbed', 'mugging', 'holdup', 'armed', 'gunpoint'],
  'Burglary': ['burglary', 'break-in', 'breaking', 'entered', 'burglar', 'broke in'],
  'Vandalism': ['vandalism', 'damage', 'graffiti', 'destroyed', 'vandalized', 'smashed'],
  'Drug-Related': ['drug', 'drugs', 'narcotics', 'cocaine', 'heroin', 'marijuana', 'meth', 'trafficking'],
  'Cyber Crime': ['hacking', 'phishing', 'cyber', 'online fraud', 'identity theft', 'scam', 'ransomware'],
  'Traffic Violation': ['speeding', 'reckless driving', 'hit and run', 'drunk driving', 'dui', 'traffic'],
  'Murder': ['murder', 'killed', 'homicide', 'dead', 'death', 'killing', 'shot dead'],
  'Fraud': ['fraud', 'scam', 'cheat', 'fraudulent', 'embezzlement', 'forgery'],
  'Kidnapping': ['kidnap', 'abduction', 'kidnapped', 'abducted', 'missing person'],
  'Domestic Violence': ['domestic', 'abuse', 'spouse', 'partner', 'family violence'],
};

/**
 * Detect crime type from description using NLP
 * @param {string} description - Crime description text
 * @returns {string} - Detected crime type
 */
function detectCrimeType(description) {
  if (!description || description.trim().length === 0) {
    return 'Other';
  }

  const lowerDescription = description.toLowerCase();
  const tokens = tokenizer.tokenize(lowerDescription);
  
  const scores = {};
  
  // Calculate match scores for each crime type
  for (const [crimeType, keywords] of Object.entries(crimeKeywords)) {
    let score = 0;
    
    keywords.forEach(keyword => {
      // Direct keyword match
      if (lowerDescription.includes(keyword)) {
        score += 10;
      }
      
      // Token-based match
      tokens.forEach(token => {
        if (token === keyword) {
          score += 5;
        }
        // Partial match
        if (token.includes(keyword) || keyword.includes(token)) {
          score += 2;
        }
      });
    });
    
    scores[crimeType] = score;
  }
  
  // Find crime type with highest score
  let maxScore = 0;
  let detectedType = 'Other';
  
  for (const [crimeType, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      detectedType = crimeType;
    }
  }
  
  // Return 'Other' if confidence is too low
  return maxScore >= 5 ? detectedType : 'Other';
}

/**
 * Analyze sentiment of the description
 * @param {string} text - Text to analyze
 * @returns {object} - Sentiment analysis result
 */
function analyzeSentiment(text) {
  const Analyzer = natural.SentimentAnalyzer;
  const stemmer = natural.PorterStemmer;
  const analyzer = new Analyzer('English', stemmer, 'afinn');
  
  const tokens = tokenizer.tokenize(text);
  const sentiment = analyzer.getSentiment(tokens);
  
  return {
    score: sentiment,
    classification: sentiment > 0 ? 'positive' : sentiment < 0 ? 'negative' : 'neutral'
  };
}

/**
 * Extract key phrases from description
 * @param {string} text - Text to analyze
 * @returns {array} - Array of key phrases
 */
function extractKeyPhrases(text) {
  const tfidf = new TfIdf();
  tfidf.addDocument(text);
  
  const keyPhrases = [];
  tfidf.listTerms(0).slice(0, 10).forEach(item => {
    if (item.tfidf > 0.5) {
      keyPhrases.push(item.term);
    }
  });
  
  return keyPhrases;
}

module.exports = {
  detectCrimeType,
  analyzeSentiment,
  extractKeyPhrases,
};
