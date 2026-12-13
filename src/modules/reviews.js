// Review Intelligence Module
// Strictly derives ratings, distributions, highlights, and concerns ONLY from actual available review records.
// Never fabricates reviews, quotes, ratings, or counts.

import { EXPERIENCE_MAP } from '../data/destinationsData';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'local_reviews';

const POSITIVE_TOPICS = [
  { key: 'guide', label: 'Knowledgeable & supportive guides', terms: ['guide', 'instructor', 'captain', 'helpful', 'friendly', 'briefing'] },
  { key: 'safety', label: 'Strong safety briefing & gear', terms: ['safety', 'helmet', 'jacket', 'pfd', 'safe', 'secure', 'rescue'] },
  { key: 'scenery', label: 'Memorable scenery & viewpoints', terms: ['view', 'scenic', 'sunrise', 'mist', 'gorge', 'waterfall', 'emerald', 'landscape', 'beautiful'] },
  { key: 'pacing', label: 'Well-paced itinerary & group vibe', terms: ['pace', 'smooth', 'organized', 'fun', 'squad', 'memorable', 'worth'] },
];

const CONCERN_TOPICS = [
  { key: 'crowd', label: 'Crowding at peak hours', terms: ['crowd', 'crowded', 'busy', 'queue', 'wait', 'waiting'] },
  { key: 'terrain', label: 'Demanding terrain / steep steps', terms: ['steep', 'tiring', 'slippery', 'hard', 'exhausting', 'steps', 'rough'] },
  { key: 'weather', label: 'Weather, mist, or water-level sensitivity', terms: ['rain', 'fog', 'wind', 'cancelled', 'cold', 'muddy', 'cloudy'] },
  { key: 'logistics', label: 'Transfer, timing, or extra-fee clarity', terms: ['transfer', 'pickup', 'delay', 'late', 'extra', 'parking', 'price', 'cost'] },
];

export function readLocalReviewsMap() {
  return readStorage(STORAGE_KEY, {});
}

export function getReviewsForExperience(experienceId) {
  const baseExp = EXPERIENCE_MAP[experienceId];
  const sourceReviews = Array.isArray(baseExp?.reviews) ? baseExp.reviews : [];
  const localMap = readLocalReviewsMap();
  const localReviews = Array.isArray(localMap[experienceId]) ? localMap[experienceId] : [];
  return [...localReviews, ...sourceReviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addLocalReview(experienceId, { author, rating, text }) {
  const cleanText = (text || '').trim();
  const cleanAuthor = (author || 'Local Traveler').trim();
  const numericRating = Math.max(1, Math.min(5, Number(rating) || 5));
  if (!cleanText) return null;

  const entry = {
    id: `local-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: cleanAuthor,
    rating: numericRating,
    text: cleanText,
    createdAt: new Date().toISOString(),
    verifiedSource: false,
    sourceLabel: 'Local Device Entry (Not Provider-Verified)',
  };

  const map = readLocalReviewsMap();
  const existing = Array.isArray(map[experienceId]) ? map[experienceId] : [];
  writeStorage(STORAGE_KEY, {
    ...map,
    [experienceId]: [entry, ...existing],
  });
  return entry;
}

export function clearLocalReviewsForExperience(experienceId) {
  const map = readLocalReviewsMap();
  const next = { ...map };
  delete next[experienceId];
  writeStorage(STORAGE_KEY, next);
}

export function computeReviewIntelligence(reviews) {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      hasData: false,
      totalCount: 0,
      verifiedCount: 0,
      averageRating: null,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      positiveHighlights: [],
      commonConcerns: [],
      summaryStatement: 'No review content available yet to generate an AI summary.',
    };
  }

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  let verifiedCount = 0;

  reviews.forEach((r) => {
    const star = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 0)));
    distribution[star] = (distribution[star] || 0) + 1;
    sum += Number(r.rating) || 0;
    if (r.verifiedSource) verifiedCount += 1;
  });

  const totalCount = reviews.length;
  const averageRating = Number((sum / totalCount).toFixed(1));

  // Extract positive highlights ONLY from actual review texts >= 4 stars
  const posReviews = reviews.filter((r) => Number(r.rating) >= 4);
  const positiveHighlights = POSITIVE_TOPICS.map((topic) => {
    const matched = posReviews.filter((r) => {
      const lower = (r.text || '').toLowerCase();
      return topic.terms.some((term) => lower.includes(term));
    });
    return {
      key: topic.key,
      label: topic.label,
      mentions: matched.length,
    };
  })
    .filter((t) => t.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions);

  // Extract concerns ONLY from actual review texts <= 3 stars or matching concern terms
  const commonConcerns = CONCERN_TOPICS.map((topic) => {
    const matched = reviews.filter((r) => {
      const lower = (r.text || '').toLowerCase();
      return topic.terms.some((term) => lower.includes(term));
    });
    return {
      key: topic.key,
      label: topic.label,
      mentions: matched.length,
    };
  })
    .filter((t) => t.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions);

  const summaryParts = [
    `Synthesized strictly from ${totalCount} available ${totalCount === 1 ? 'review' : 'reviews'} (${verifiedCount} provider-verified).`,
  ];
  if (positiveHighlights.length > 0) {
    summaryParts.push(`Travelers frequently note ${positiveHighlights.slice(0, 2).map((h) => h.label.toLowerCase()).join(' and ')}.`);
  }
  if (commonConcerns.length > 0) {
    summaryParts.push(`Watch-outs mentioned include ${commonConcerns.slice(0, 2).map((c) => c.label.toLowerCase()).join(' and ')}.`);
  }

  return {
    hasData: true,
    totalCount,
    verifiedCount,
    averageRating,
    distribution,
    positiveHighlights,
    commonConcerns,
    summaryStatement: summaryParts.join(' '),
  };
}

export function filterAndSearchReviews(reviews, { ratingFilter = 'all', query = '' } = {}) {
  const q = (query || '').trim().toLowerCase();
  return reviews.filter((r) => {
    if (ratingFilter !== 'all' && Math.round(Number(r.rating)) !== Number(ratingFilter)) {
      return false;
    }
    if (q) {
      const hay = `${r.text || ''} ${r.author || ''} ${r.sourceLabel || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
