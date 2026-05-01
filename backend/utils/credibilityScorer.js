/**
 * Calculate credibility score for a crime report
 * @param {object} report - Report data
 * @param {object} user - User data (optional for anonymous reports)
 * @returns {number} - Credibility score (0-100)
 */
function calculateCredibilityScore(report, user = null) {
  let score = 50; // Base score

  // 1. Description quality (0-20 points)
  const descriptionLength = report.description?.length || 0;
  if (descriptionLength > 200) {
    score += 20;
  } else if (descriptionLength > 100) {
    score += 15;
  } else if (descriptionLength > 50) {
    score += 10;
  } else if (descriptionLength > 20) {
    score += 5;
  }

  // 2. Evidence provided (0-25 points)
  const mediaCount = report.media?.length || 0;
  if (mediaCount >= 3) {
    score += 25;
  } else if (mediaCount === 2) {
    score += 20;
  } else if (mediaCount === 1) {
    score += 15;
  }

  // 3. Location specificity (0-15 points)
  if (report.location?.address && report.location.address.length > 10) {
    score += 15;
  } else if (report.location?.address) {
    score += 10;
  }
  
  if (report.location?.coordinates && report.location.coordinates.length === 2) {
    score += 5;
  }

  // 4. Incident date proximity (0-10 points)
  if (report.incidentDate) {
    const daysDiff = Math.abs(new Date() - new Date(report.incidentDate)) / (1000 * 60 * 60 * 24);
    if (daysDiff <= 1) {
      score += 10;
    } else if (daysDiff <= 7) {
      score += 7;
    } else if (daysDiff <= 30) {
      score += 5;
    } else if (daysDiff <= 90) {
      score += 3;
    }
  }

  // 5. User credibility (0-20 points) - only for non-anonymous reports
  if (user && !report.isAnonymous) {
    const userCredibility = user.credibilityScore || 50;
    score += (userCredibility / 100) * 20;
  } else if (report.isAnonymous) {
    // Penalty for anonymous reports
    score -= 10;
  }

  // 6. Additional details (0-10 points)
  if (report.witnesses && report.witnesses.length > 10) {
    score += 10;
  } else if (report.witnesses) {
    score += 5;
  }

  // Normalize score to 0-100 range
  score = Math.max(0, Math.min(100, score));

  return Math.round(score);
}

/**
 * Determine priority level based on crime type and content
 * @param {string} crimeType - Type of crime
 * @param {string} description - Crime description
 * @param {boolean} isSOS - Whether it's an SOS report
 * @returns {string} - Priority level
 */
function determinePriority(crimeType, description, isSOS = false) {
  if (isSOS) {
    return 'Emergency';
  }

  const highPriorityCrimes = ['Murder', 'Kidnapping', 'Assault', 'Robbery'];
  const mediumPriorityCrimes = ['Burglary', 'Drug-Related', 'Domestic Violence'];
  
  const urgentKeywords = ['emergency', 'urgent', 'happening now', 'in progress', 'help'];
  const descriptionLower = description.toLowerCase();
  
  const hasUrgentKeyword = urgentKeywords.some(keyword => descriptionLower.includes(keyword));

  if (hasUrgentKeyword || highPriorityCrimes.includes(crimeType)) {
    return 'High';
  } else if (mediumPriorityCrimes.includes(crimeType)) {
    return 'Medium';
  } else {
    return 'Low';
  }
}

/**
 * Validate report completeness
 * @param {object} report - Report data
 * @returns {object} - Validation result
 */
function validateReportCompleteness(report) {
  const issues = [];
  let completenessScore = 100;

  if (!report.title || report.title.length < 5) {
    issues.push('Title is too short');
    completenessScore -= 15;
  }

  if (!report.description || report.description.length < 20) {
    issues.push('Description is insufficient');
    completenessScore -= 20;
  }

  if (!report.location || !report.location.coordinates) {
    issues.push('Location not specified');
    completenessScore -= 20;
  }

  if (!report.incidentDate) {
    issues.push('Incident date not provided');
    completenessScore -= 10;
  }

  if (!report.media || report.media.length === 0) {
    issues.push('No evidence attached');
    completenessScore -= 15;
  }

  return {
    isComplete: completenessScore >= 60,
    completenessScore: Math.max(0, completenessScore),
    issues,
  };
}

module.exports = {
  calculateCredibilityScore,
  determinePriority,
  validateReportCompleteness,
};
