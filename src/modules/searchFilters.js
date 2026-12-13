// Smart Discovery Search, Multi-Facet Filter & Sorting Engine

import { DESTINATION_MAP, EXPERIENCES } from '../data/destinationsData';
import { computeReviewIntelligence, getReviewsForExperience } from './reviews';

export const DURATION_FILTERS = [
  { id: 'all', label: 'Any Duration' },
  { id: 'short', label: 'Up to 2.5 Hours' },
  { id: 'half', label: '2.5 – 4.5 Hours' },
  { id: 'long', label: '5+ Hours / Overnight' },
];

export const SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'highest_rated', label: 'Highest Rated (Verified/Actual)' },
  { id: 'most_reviewed', label: 'Most Reviewed' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'duration_asc', label: 'Duration: Shortest First' },
];

export function getAllCategories() {
  return Array.from(new Set(EXPERIENCES.map((e) => e.category)));
}

export function getAllInterests() {
  const set = new Set();
  EXPERIENCES.forEach((e) => (e.interests || []).forEach((i) => set.add(i)));
  return Array.from(set).sort();
}

export function searchAndFilterExperiences({
  query = '',
  destinationId = 'all',
  category = 'all',
  interest = 'all',
  duration = 'all',
  maxPrice = 5000,
  minRating = 0,
  accessibility = 'all', // 'all' | 'wheelchair' | 'easy_fitness'
  requireVerifiedAvailability = false,
  selectedDate = '',
  sortBy = 'recommended',
} = {}) {
  const q = query.trim().toLowerCase();

  // Enrich with real review stats
  const enriched = EXPERIENCES.map((exp) => {
    const dest = DESTINATION_MAP[exp.destinationId];
    const reviews = getReviewsForExperience(exp.id);
    const reviewSummary = computeReviewIntelligence(reviews);
    return {
      ...exp,
      destinationName: dest?.name || exp.destinationId,
      destinationState: dest?.state || '',
      reviewSummary,
    };
  });

  const filtered = enriched.filter((exp) => {
    if (destinationId !== 'all' && exp.destinationId !== destinationId) return false;
    if (category !== 'all' && exp.category !== category) return false;
    if (interest !== 'all' && !(exp.interests || []).includes(interest)) return false;

    if (duration === 'short' && exp.durationMinutes > 150) return false;
    if (duration === 'half' && (exp.durationMinutes <= 150 || exp.durationMinutes > 270)) return false;
    if (duration === 'long' && exp.durationMinutes <= 270) return false;

    if (exp.price?.amount != null && exp.price.amount > maxPrice) return false;

    if (minRating > 0) {
      if (!exp.reviewSummary.hasData || exp.reviewSummary.averageRating < minRating) {
        return false;
      }
    }

    if (accessibility === 'wheelchair' && !exp.accessibility?.wheelchairAccessible) return false;
    if (accessibility === 'easy_fitness') {
      const lvl = (exp.accessibility?.fitnessLevel || '').toLowerCase();
      if (!lvl.includes('easy')) return false;
    }

    // Honest date availability filter: only passes if verified live availability exists for date
    if (requireVerifiedAvailability || selectedDate) {
      if (!exp.availability?.verified) return false;
    }

    if (q) {
      const haystack = [
        exp.title,
        exp.destinationName,
        exp.destinationState,
        exp.category,
        exp.locationLabel,
        exp.introduction,
        ...(exp.interests || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'highest_rated') {
      const rA = a.reviewSummary.averageRating ?? -1;
      const rB = b.reviewSummary.averageRating ?? -1;
      if (rB !== rA) return rB - rA;
      return b.reviewSummary.totalCount - a.reviewSummary.totalCount;
    }
    if (sortBy === 'most_reviewed') {
      return b.reviewSummary.totalCount - a.reviewSummary.totalCount;
    }
    if (sortBy === 'price_asc') {
      return (a.price?.amount ?? Infinity) - (b.price?.amount ?? Infinity);
    }
    if (sortBy === 'price_desc') {
      return (b.price?.amount ?? -1) - (a.price?.amount ?? -1);
    }
    if (sortBy === 'duration_asc') {
      return a.durationMinutes - b.durationMinutes;
    }
    // 'recommended': favor entries with 360/POV previews, then alphabetical
    const scoreA = (a.media?.hasSimulatedPOV ? 2 : 0) + (a.media?.has360Preview ? 1 : 0);
    const scoreB = (b.media?.hasSimulatedPOV ? 2 : 0) + (b.media?.has360Preview ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.title.localeCompare(b.title);
  });

  return sorted;
}
