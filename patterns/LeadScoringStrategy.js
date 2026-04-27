// ============================================================
// BEHAVIORAL PATTERN: Strategy
// ============================================================
// The Strategy pattern defines a family of algorithms,
// encapsulates each one, and makes them interchangeable.
// The client code can switch algorithms at runtime without
// using nested if/else or switch blocks.
//
// Problem in SuiteCRM: Lead scoring / priority calculation
// uses deeply nested conditionals, making it hard to test,
// extend, or swap scoring algorithms.
//
// Solution: Each scoring algorithm is a separate class that
// implements the same `calculate(lead)` interface.
// A new algorithm can be added by creating a new class —
// zero changes to existing code (Open/Closed Principle).
// ============================================================

// --- Strategy Interface (by convention in JS) ---
// Every strategy must implement:  calculate(lead) → number

/**
 * FastTrackStrategy
 * Assigns high scores aggressively — useful for campaigns
 * where speed-to-contact matters most.
 */
class FastTrackStrategy {
  constructor() {
    this.name = 'FastTrack';
  }

  calculate(lead) {
    let score = 50; // base score

    // Company presence is a strong buying signal
    if (lead.company && lead.company.trim().length > 0) {
      score += 30;
    }

    // Having a phone number indicates higher engagement
    if (lead.phone && lead.phone.trim().length > 0) {
      score += 20;
    }

    return Math.min(score, 100);
  }
}

/**
 * StandardStrategy
 * A more conservative scoring model that weighs data
 * completeness and recency equally.
 */
class StandardStrategy {
  constructor() {
    this.name = 'Standard';
  }

  calculate(lead) {
    let score = 30; // base score

    if (lead.company && lead.company.trim().length > 0) {
      score += 15;
    }

    if (lead.phone && lead.phone.trim().length > 0) {
      score += 10;
    }

    if (lead.email && lead.email.includes('@')) {
      score += 15;
    }

    // Recency bonus: leads created in the last 7 days get a boost
    const ageInDays =
      (Date.now() - new Date(lead.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    if (ageInDays <= 7) {
      score += 20;
    }

    return Math.min(score, 100);
  }
}

// --- Context: ScoreCalculator ---
// The context delegates the work to the current strategy object.

class ScoreCalculator {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  execute(lead) {
    return this.strategy.calculate(lead);
  }
}

// Map of available strategies for the API layer
const strategies = {
  FastTrack: new FastTrackStrategy(),
  Standard: new StandardStrategy(),
};

module.exports = { ScoreCalculator, strategies, FastTrackStrategy, StandardStrategy };
