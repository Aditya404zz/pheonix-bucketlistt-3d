// Experience Module: lookups, related experiences, and age/safety eligibility checks

import { EXPERIENCE_MAP, EXPERIENCES } from '../data/destinationsData';

export function getExperienceById(id) {
  return EXPERIENCE_MAP[id] || EXPERIENCES[0];
}

export function getRelatedExperiences(experience, limit = 3) {
  if (!experience) return [];
  return EXPERIENCES.filter((e) => e.id !== experience.id)
    .map((e) => {
      let score = 0;
      if (e.destinationId === experience.destinationId) score += 3;
      if (e.category === experience.category) score += 2;
      const overlap = (e.interests || []).filter((i) =>
        (experience.interests || []).includes(i)
      ).length;
      score += overlap;
      return { exp: e, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.exp);
}

/**
 * Checks whether a traveler meets age & guardian requirements for an experience.
 * Never enables booking for underage or ineligible users.
 */
export function checkTravelerEligibility(experience, travelerAge, hasGuardian = false) {
  const req = experience?.ageRequirement || { minAge: 0, maxAge: null };
  const age = Number(travelerAge);

  if (!Number.isFinite(age) || age <= 0) {
    return {
      eligible: false,
      reason: 'Enter a valid traveler age to verify safety and age eligibility.',
      guardianGuidance: req.guardianGuidance || null,
      isUnderage: false,
    };
  }

  if (req.minAge && age < req.minAge) {
    return {
      eligible: false,
      isUnderage: true,
      reason:
        req.underageBlockedReason ||
        `Minimum age for this activity is ${req.minAge} years. Booking is disabled for travelers under ${req.minAge}.`,
      guardianGuidance:
        req.guardianGuidance ||
        'Please select an age-appropriate activity or consult an adult guardian.',
    };
  }

  if (req.maxAge && age > req.maxAge) {
    return {
      eligible: false,
      isUnderage: false,
      reason: `Operator safety guideline caps this activity at age ${req.maxAge}.`,
      guardianGuidance: 'Consider lower-impact scenic or heritage experiences in this destination.',
    };
  }

  if (age < 18 && !hasGuardian) {
    return {
      eligible: false,
      isUnderage: true,
      reason:
        'Travelers under 18 cannot complete independent activity bookings without an accompanying adult or guardian.',
      guardianGuidance:
        req.guardianGuidance ||
        'An adult/guardian (18+) must confirm supervision or complete the authorized provider booking.',
    };
  }

  return {
    eligible: true,
    isUnderage: age < 18,
    reason:
      age < 18
        ? 'Eligible with accompanying adult/guardian supervision.'
        : 'Meets age eligibility requirements.',
    guardianGuidance: age < 18 ? req.guardianGuidance : null,
  };
}
