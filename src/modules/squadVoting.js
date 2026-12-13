// LocalStorage-backed Squad Decision Room Module (Single-Device Prototype)
// Note: Real-time multi-device voting requires a backend sync service (e.g., WebSockets / Supabase / Firestore).

import { DESTINATION_MAP, EXPERIENCE_MAP } from '../data/destinationsData';
import { SAMPLE_FRIENDS } from '../data/rishikeshData';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'squad_decision_room';

export const VOTE_VALUES = {
  interested: { label: 'Interested', score: 2 },
  maybe: { label: 'Maybe', score: 1 },
  not_interested: { label: 'Not Interested', score: -1 },
};

const DEFAULT_SQUAD = {
  squadId: 'squad-1',
  squadName: 'Weekend Escape Crew',
  members: [
    { id: 'host', name: 'You (Captain)', role: 'Trip Starter', initials: 'YO', color: '#C8F169', isHost: true },
    { ...SAMPLE_FRIENDS[0] },
    { ...SAMPLE_FRIENDS[1] },
  ],
  candidateDestinationIds: ['rishikesh', 'manali', 'meghalaya'],
  candidateExperienceIds: ['exp-rishikesh-rafting', 'exp-manali-solang-glide', 'exp-meghalaya-rootbridge'],
  // votes: { [memberId]: { destinations: { [destId]: 'interested'|'maybe'|'not_interested' }, experiences: { [expId]: ... } } }
  votes: {
    host: {
      destinations: { rishikesh: 'interested' },
      experiences: { 'exp-rishikesh-rafting': 'interested' },
    },
  },
  shortlistedExperienceIds: ['exp-rishikesh-rafting'],
  finalChoice: {
    destinationId: null,
    experienceId: null,
    lockedAt: null,
  },
};

export function loadSquadRoomState() {
  const stored = readStorage(STORAGE_KEY, null);
  if (!stored || typeof stored !== 'object') return DEFAULT_SQUAD;
  return {
    ...DEFAULT_SQUAD,
    ...stored,
    members: Array.isArray(stored.members) && stored.members.length > 0 ? stored.members : DEFAULT_SQUAD.members,
    candidateDestinationIds: Array.isArray(stored.candidateDestinationIds)
      ? stored.candidateDestinationIds
      : DEFAULT_SQUAD.candidateDestinationIds,
    candidateExperienceIds: Array.isArray(stored.candidateExperienceIds)
      ? stored.candidateExperienceIds
      : DEFAULT_SQUAD.candidateExperienceIds,
    votes: stored.votes && typeof stored.votes === 'object' ? stored.votes : {},
    shortlistedExperienceIds: Array.isArray(stored.shortlistedExperienceIds)
      ? stored.shortlistedExperienceIds
      : [],
    finalChoice: stored.finalChoice || DEFAULT_SQUAD.finalChoice,
  };
}

export function saveSquadRoomState(state) {
  writeStorage(STORAGE_KEY, state);
  return state;
}

export function castSquadVote(state, { memberId, kind, itemId, vote }) {
  const prevMemberVotes = state.votes[memberId] || { destinations: {}, experiences: {} };
  const bucket = kind === 'destination' ? 'destinations' : 'experiences';
  const currentBucket = prevMemberVotes[bucket] || {};

  // Clicking the same vote toggles it off (unvoted)
  const nextBucket = { ...currentBucket };
  if (nextBucket[itemId] === vote) {
    delete nextBucket[itemId];
  } else {
    nextBucket[itemId] = vote;
  }

  return saveSquadRoomState({
    ...state,
    votes: {
      ...state.votes,
      [memberId]: {
        ...prevMemberVotes,
        [bucket]: nextBucket,
      },
    },
  });
}

export function computeSquadDecisionSummary(state) {
  const members = state.members || [];
  const totalCandidates =
    (state.candidateDestinationIds?.length || 0) + (state.candidateExperienceIds?.length || 0);

  const scoreItem = (kind, id) => {
    const bucket = kind === 'destination' ? 'destinations' : 'experiences';
    let interested = 0;
    let maybe = 0;
    let notInterested = 0;
    let score = 0;
    const voters = [];
    const unvoted = [];

    members.forEach((m) => {
      const v = state.votes?.[m.id]?.[bucket]?.[id];
      if (!v) {
        unvoted.push(m);
      } else {
        voters.push({ member: m, vote: v });
        if (v === 'interested') {
          interested += 1;
          score += 2;
        } else if (v === 'maybe') {
          maybe += 1;
          score += 1;
        } else if (v === 'not_interested') {
          notInterested += 1;
          score -= 1;
        }
      }
    });

    const hasDivergence = interested > 0 && notInterested > 0;
    return { id, interested, maybe, notInterested, score, voters, unvoted, hasDivergence };
  };

  const destinationRankings = (state.candidateDestinationIds || [])
    .filter((id) => DESTINATION_MAP[id])
    .map((id) => ({ item: DESTINATION_MAP[id], ...scoreItem('destination', id) }))
    .sort((a, b) => b.score - a.score || b.interested - a.interested);

  const experienceRankings = (state.candidateExperienceIds || [])
    .filter((id) => EXPERIENCE_MAP[id])
    .map((id) => ({ item: EXPERIENCE_MAP[id], ...scoreItem('experience', id) }))
    .sort((a, b) => b.score - a.score || b.interested - a.interested);

  // Members who have not cast ANY vote across any candidate yet
  const membersNotVoted = members.filter((m) => {
    const mv = state.votes?.[m.id];
    if (!mv) return true;
    const destVotes = Object.keys(mv.destinations || {}).length;
    const expVotes = Object.keys(mv.experiences || {}).length;
    return destVotes + expVotes === 0;
  });

  const mostPreferredDestination =
    destinationRankings.find((r) => r.voters.length > 0) || destinationRankings[0] || null;
  const mostPreferredExperience =
    experienceRankings.find((r) => r.voters.length > 0) || experienceRankings[0] || null;

  const divergentItems = [
    ...destinationRankings.filter((r) => r.hasDivergence).map((r) => ({ kind: 'Destination', name: r.item.name, ...r })),
    ...experienceRankings.filter((r) => r.hasDivergence).map((r) => ({ kind: 'Experience', name: r.item.title, ...r })),
  ];

  const lockedDest = state.finalChoice?.destinationId
    ? DESTINATION_MAP[state.finalChoice.destinationId]
    : null;
  const lockedExp = state.finalChoice?.experienceId
    ? EXPERIENCE_MAP[state.finalChoice.experienceId]
    : null;

  return {
    totalCandidates,
    destinationRankings,
    experienceRankings,
    membersNotVoted,
    mostPreferredDestination,
    mostPreferredExperience,
    divergentItems,
    lockedDest,
    lockedExp,
  };
}

export function buildSquadInviteLink(state) {
  const slug = (state.squadName || 'squad')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://feelthetrip.demo';
  const dests = (state.candidateDestinationIds || []).join(',');
  const exps = (state.candidateExperienceIds || []).join(',');
  return `${origin}/?squad=${encodeURIComponent(slug || 'crew')}&dests=${encodeURIComponent(dests)}&exps=${encodeURIComponent(exps)}`;
}
