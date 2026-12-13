// LocalStorage-backed Day-Wise Trip Planner Module
// Honesty Rules:
// - Estimates total ONLY from known item prices; never fabricates transport times or travel costs.

import { DESTINATION_MAP, EXPERIENCE_MAP } from '../data/destinationsData';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'trip_planner_state';

const DEFAULT_ITINERARY = {
  title: 'My Multi-Destination Plan',
  days: [
    { dayNumber: 1, label: 'Day 1', notes: '', experienceIds: [] },
    { dayNumber: 2, label: 'Day 2', notes: '', experienceIds: [] },
  ],
};

export function loadItineraryState() {
  const stored = readStorage(STORAGE_KEY, null);
  if (!stored || !Array.isArray(stored.days) || stored.days.length === 0) {
    return DEFAULT_ITINERARY;
  }
  return {
    title: stored.title || DEFAULT_ITINERARY.title,
    days: stored.days,
  };
}

export function saveItineraryState(state) {
  writeStorage(STORAGE_KEY, state);
  return state;
}

export function addExperienceToDay(state, expId, dayNumber = 1) {
  let targetDay = Number(dayNumber) || 1;
  const hasDay = state.days.some((d) => d.dayNumber === targetDay);
  let days = state.days;
  if (!hasDay) {
    days = [...days, { dayNumber: targetDay, label: `Day ${targetDay}`, notes: '', experienceIds: [] }];
  }

  days = days.map((d) => {
    if (d.dayNumber !== targetDay) return d;
    if (d.experienceIds.includes(expId)) return d;
    return { ...d, experienceIds: [...d.experienceIds, expId] };
  });

  return saveItineraryState({ ...state, days });
}

export function removeExperienceFromDay(state, dayNumber, expId) {
  const days = state.days.map((d) =>
    d.dayNumber === dayNumber
      ? { ...d, experienceIds: d.experienceIds.filter((id) => id !== expId) }
      : d
  );
  return saveItineraryState({ ...state, days });
}

export function moveExperienceBetweenDays(state, fromDayNumber, toDayNumber, expId) {
  if (fromDayNumber === toDayNumber) return state;
  const without = removeExperienceFromDay(state, fromDayNumber, expId);
  return addExperienceToDay(without, expId, toDayNumber);
}

export function reorderExperienceInDay(state, dayNumber, expId, direction) {
  const days = state.days.map((d) => {
    if (d.dayNumber !== dayNumber) return d;
    const idx = d.experienceIds.indexOf(expId);
    if (idx === -1) return d;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= d.experienceIds.length) return d;
    const copy = [...d.experienceIds];
    [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
    return { ...d, experienceIds: copy };
  });
  return saveItineraryState({ ...state, days });
}

export function updateDayNotes(state, dayNumber, notes) {
  const days = state.days.map((d) => (d.dayNumber === dayNumber ? { ...d, notes } : d));
  return saveItineraryState({ ...state, days });
}

export function addItineraryDay(state) {
  const nextNum = state.days.reduce((max, d) => Math.max(max, d.dayNumber), 0) + 1;
  const days = [...state.days, { dayNumber: nextNum, label: `Day ${nextNum}`, notes: '', experienceIds: [] }];
  return saveItineraryState({ ...state, days });
}

export function removeItineraryDay(state, dayNumber) {
  if (state.days.length <= 1) return state;
  const filtered = state.days
    .filter((d) => d.dayNumber !== dayNumber)
    .map((d, idx) => ({ ...d, dayNumber: idx + 1, label: `Day ${idx + 1}` }));
  return saveItineraryState({ ...state, days: filtered });
}

export function computeItineraryTotals(state) {
  let knownTotal = 0;
  let knownCount = 0;
  let unpricedCount = 0;
  const destinationIds = new Set();

  state.days.forEach((day) => {
    day.experienceIds.forEach((expId) => {
      const exp = EXPERIENCE_MAP[expId];
      if (!exp) return;
      destinationIds.add(exp.destinationId);
      if (typeof exp.price?.amount === 'number') {
        knownTotal += exp.price.amount;
        knownCount += 1;
      } else {
        unpricedCount += 1;
      }
    });
  });

  return {
    knownTotal,
    knownCount,
    unpricedCount,
    totalExperiences: knownCount + unpricedCount,
    destinationIds: Array.from(destinationIds),
  };
}

export function buildItineraryShareText(state) {
  const totals = computeItineraryTotals(state);
  const lines = [`FEEL THE TRIP · ${state.title}`];
  state.days.forEach((day) => {
    lines.push(`\n${day.label}:`);
    if (day.experienceIds.length === 0) {
      lines.push('  - Open / Flexible day');
    } else {
      day.experienceIds.forEach((id) => {
        const exp = EXPERIENCE_MAP[id];
        if (exp) {
          const dest = DESTINATION_MAP[exp.destinationId]?.name || exp.destinationId;
          lines.push(`  • ${exp.title} (${dest}) — ${exp.durationLabel} · Sample ₹${exp.price.amount.toLocaleString('en-IN')}`);
        }
      });
    }
    if (day.notes?.trim()) {
      lines.push(`  Notes: ${day.notes.trim()}`);
    }
  });
  lines.push(`\nKnown Sample Activity Total: ₹${totals.knownTotal.toLocaleString('en-IN')} per person (excludes unverified local transport & travel costs).`);
  return lines.join('\n');
}
