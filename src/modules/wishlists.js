// LocalStorage-backed Wishlist, Named Collections & Experience Comparison Module

import { DESTINATION_MAP, EXPERIENCE_MAP } from '../data/destinationsData';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'wishlist_state';

const DEFAULT_STATE = {
  savedExperienceIds: [],
  savedDestinationIds: [],
  collections: [
    {
      id: 'col-shortlist',
      name: 'Top Shortlist',
      description: 'Experiences our group wants to preview together.',
      experienceIds: [],
      createdAt: new Date().toISOString(),
    },
  ],
  compareIds: [],
};

export function loadWishlistState() {
  const stored = readStorage(STORAGE_KEY, null);
  if (!stored || typeof stored !== 'object') return DEFAULT_STATE;
  return {
    savedExperienceIds: Array.isArray(stored.savedExperienceIds) ? stored.savedExperienceIds : [],
    savedDestinationIds: Array.isArray(stored.savedDestinationIds) ? stored.savedDestinationIds : [],
    collections: Array.isArray(stored.collections) && stored.collections.length > 0
      ? stored.collections
      : DEFAULT_STATE.collections,
    compareIds: Array.isArray(stored.compareIds) ? stored.compareIds : [],
  };
}

export function saveWishlistState(state) {
  writeStorage(STORAGE_KEY, state);
  return state;
}

export function toggleSavedExperience(state, expId) {
  const exists = state.savedExperienceIds.includes(expId);
  const savedExperienceIds = exists
    ? state.savedExperienceIds.filter((id) => id !== expId)
    : [...state.savedExperienceIds, expId];
  // Also prune from compareIds if removed
  const compareIds = exists
    ? state.compareIds.filter((id) => id !== expId)
    : state.compareIds;
  return saveWishlistState({ ...state, savedExperienceIds, compareIds });
}

export function toggleSavedDestination(state, destId) {
  const exists = state.savedDestinationIds.includes(destId);
  const savedDestinationIds = exists
    ? state.savedDestinationIds.filter((id) => id !== destId)
    : [...state.savedDestinationIds, destId];
  return saveWishlistState({ ...state, savedDestinationIds });
}

export function createNamedCollection(state, name, description = '') {
  const clean = (name || '').trim();
  if (!clean) return state;
  const col = {
    id: `col-${Date.now()}`,
    name: clean,
    description: description.trim(),
    experienceIds: [],
    createdAt: new Date().toISOString(),
  };
  return saveWishlistState({ ...state, collections: [...state.collections, col] });
}

export function deleteNamedCollection(state, collectionId) {
  const collections = state.collections.filter((c) => c.id !== collectionId);
  return saveWishlistState({
    ...state,
    collections: collections.length > 0 ? collections : DEFAULT_STATE.collections,
  });
}

export function toggleExperienceInCollection(state, collectionId, expId) {
  const collections = state.collections.map((c) => {
    if (c.id !== collectionId) return c;
    const has = c.experienceIds.includes(expId);
    return {
      ...c,
      experienceIds: has ? c.experienceIds.filter((id) => id !== expId) : [...c.experienceIds, expId],
    };
  });
  // Ensure it's also in savedExperienceIds if added to a collection
  const savedExperienceIds = state.savedExperienceIds.includes(expId)
    ? state.savedExperienceIds
    : [...state.savedExperienceIds, expId];
  return saveWishlistState({ ...state, collections, savedExperienceIds });
}

export function toggleCompareExperience(state, expId) {
  const exists = state.compareIds.includes(expId);
  if (exists) {
    return saveWishlistState({
      ...state,
      compareIds: state.compareIds.filter((id) => id !== expId),
    });
  }
  const next = [...state.compareIds, expId].slice(-3); // max 3 side-by-side
  return saveWishlistState({ ...state, compareIds: next });
}

export function buildCollectionSharePayload(collection) {
  const items = (collection.experienceIds || [])
    .map((id) => EXPERIENCE_MAP[id])
    .filter(Boolean);
  const lines = [
    `FEEL THE TRIP · Collection: ${collection.name}`,
    collection.description ? `Note: ${collection.description}` : null,
    items.length > 0
      ? items
          .map(
            (e, i) =>
              `${i + 1}. ${e.title} (${DESTINATION_MAP[e.destinationId]?.name || e.destinationId}) · ${e.durationLabel} · Sample ₹${e.price?.amount?.toLocaleString('en-IN')}`
          )
          .join('\n')
      : 'No experiences added yet.',
    '',
    'Shared from FEEL THE TRIP 2.0 (Local Prototype Collection)',
  ].filter(Boolean);

  const encoded = encodeURIComponent(collection.experienceIds.join(','));
  const url = `${typeof window !== 'undefined' ? window.location.origin : 'https://feelthetrip.demo'}/?collection=${encodeURIComponent(collection.name)}&items=${encoded}`;
  return { text: lines.join('\n'), url };
}
