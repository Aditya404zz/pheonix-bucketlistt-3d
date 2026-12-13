// Destination module: lookup, summary stats, and safe selection helpers
import { DESTINATIONS, DESTINATION_MAP, EXPERIENCES } from '../data/destinationsData';

export function getAllDestinations() {
  return DESTINATIONS;
}

export function getDestinationById(id) {
  return DESTINATION_MAP[id] || DESTINATIONS[0];
}

export function getDestinationExperienceCount(destinationId) {
  return EXPERIENCES.filter((e) => e.destinationId === destinationId).length;
}

export function getDestinationPriceRange(destinationId) {
  const list = EXPERIENCES.filter((e) => e.destinationId === destinationId && e.price?.amount != null);
  if (list.length === 0) return null;
  const prices = list.map((e) => e.price.amount);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    currency: list[0].price.currency || 'INR',
  };
}
