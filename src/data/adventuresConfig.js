// Central configuration for "Bucketlistt — Play Before You Go"
// Includes all 5 playable 3D adventures, Explorer Badges, Quiz data,
// Demo Leaderboard storage, and configurable Bucketlistt booking URLs.

export const BUCKETLISTT_BOOKING_URLS = {
  // Official Bucketlistt.com booking URLs with activity context parameters (guaranteed live landing on bucketlistt.com)
  rafting: 'https://www.bucketlistt.com/?activity=river-rafting&source=play-before-you-go',
  paragliding: 'https://www.bucketlistt.com/?activity=paragliding&source=play-before-you-go',
  zipline: 'https://www.bucketlistt.com/?activity=zipline-flying-fox&source=play-before-you-go',
  trekking: 'https://www.bucketlistt.com/?activity=mountain-trekking&source=play-before-you-go',
  camping: 'https://www.bucketlistt.com/?activity=riverside-camping&source=play-before-you-go',
  bungee: 'https://www.bucketlistt.com/?activity=83m-bungee&source=play-before-you-go',
};

export const BUCKETLISTT_PLATFORM_PERKS = [
  { label: 'Verified Operators', detail: 'Licensed guides & certified safety gear' },
  { label: 'Reserve with 10%', detail: 'Flexible partial booking option' },
  { label: 'Instant Confirmation', detail: 'Quick digital pass & easy rescheduling' },
  { label: 'Dedicated Support', detail: 'On-ground Rishikesh & Pan-India help' },
];

export const BUCKETLISTT_COMBOS = [
  {
    id: 'combo-raft-camp',
    title: 'Rishikesh 16 km Rafting + Riverside Camp',
    location: 'Shivpuri, Rishikesh',
    price: '₹2,499',
    tag: 'Most Popular',
    playId: 'rafting',
    bookingUrl: 'https://www.bucketlistt.com/?combo=rafting-camping&source=play-before-you-go',
  },
  {
    id: 'combo-flying-fox',
    title: 'Flying Fox Zipline + Canyon Thrills',
    location: 'Mohan Chatti, Rishikesh',
    price: '₹1,899',
    tag: 'High Speed',
    playId: 'zipline',
    bookingUrl: 'https://www.bucketlistt.com/?combo=flying-fox-zipline&source=play-before-you-go',
  },
  {
    id: 'combo-paragliding',
    title: 'Himalayan Tandem Paragliding Flight',
    location: 'Bir Billing / Solang / Mussoorie',
    price: '₹3,200',
    tag: 'Aerial Hit',
    playId: 'paragliding',
    bookingUrl: 'https://www.bucketlistt.com/?combo=tandem-paragliding&source=play-before-you-go',
  },
  {
    id: 'combo-trek-camp',
    title: 'Sunrise Ridge Trek + Bonfire Stargazing',
    location: 'Kunjapuri & Shivpuri Banks',
    price: '₹1,899',
    tag: 'Squad Favorite',
    playId: 'camping',
    bookingUrl: 'https://www.bucketlistt.com/?combo=trek-and-camp&source=play-before-you-go',
  },
];

export const ADVENTURES_CATALOG = [
  {
    id: 'rafting',
    title: 'White Water Rafting',
    shortTitle: 'Rafting',
    photoUrl: './images/adventures/rafting.jpg',
    difficulty: 'Moderate – High',
    duration: '2.5 – 3 Hours',
    description:
      'Steer your inflatable raft down surging Himalayan Grade III rapids, dodge canyon boulders, and collect glowing adventure coins.',
    mission: 'Navigate the Shivpuri whitewater canyon and cross the Nim Beach finish arch!',
    controlsHint: 'A/D or Left/Right to steer · W/Up to paddle · Space for Wave Surge Boost',
    theme: {
      accent: '#22D3EE',
      secondary: '#FF6B2C',
      glow: 'rgba(34, 211, 238, 0.34)',
      gradientFrom: '#082026',
      gradientTo: '#0A1216',
      artTheme: 'rafting',
    },
    badge: {
      id: 'badge-river',
      name: 'River Explorer',
      tagline: 'Conquered the Shivpuri Whitewater Rapids',
      color: '#22D3EE',
    },
    realBooking: {
      title: 'Shivpuri to Rishikesh 16 km River Rafting',
      location: 'Shivpuri → Nim Beach, Rishikesh, Uttarakhand',
      priceEstimate: '₹2,499 / person',
      highlights: [
        '9 named Grade II–III rapids including Rollercoaster & Golf Course',
        'Certified river guide, PFD life jacket, helmet & safety briefing included',
        'Cliff-jump and body-surfing calmer eddy stretches along the Ganga',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.rafting,
      experienceId: 'exp-rishikesh-rafting',
    },
  },
  {
    id: 'paragliding',
    title: 'Paragliding Adventure',
    shortTitle: 'Paragliding',
    photoUrl: './images/adventures/paragliding.jpg',
    difficulty: 'Thrilling Aerial',
    duration: '1.5 Hours (20–30 min Flight)',
    description:
      'Soar above snow-dusted peaks and deep emerald valleys. Thread through floating sky checkpoints and touch down on the meadow.',
    mission: 'Glide through floating sky rings, ride thermals, and land safely on the alpine meadow!',
    controlsHint: 'Left/Right (A/D) to turn · Up (W) for speed · Down (S) to flare/lift · Space for Thermal Boost',
    theme: {
      accent: '#38BDF8',
      secondary: '#F59E0B',
      glow: 'rgba(56, 189, 248, 0.35)',
      gradientFrom: '#0B1D33',
      gradientTo: '#091019',
      artTheme: 'manali_ridge',
    },
    badge: {
      id: 'badge-sky',
      name: 'Sky Explorer',
      tagline: 'Mastered High-Altitude Thermal Flight',
      color: '#38BDF8',
    },
    realBooking: {
      title: 'Bir Billing & Solang Tandem Mountain Paragliding',
      location: 'Bir Billing / Solang Valley, Himachal Pradesh',
      priceEstimate: '₹3,200 / person',
      highlights: [
        'Tandem flight piloted by a certified Himalayan aero instructor',
        'Launch from 2,400 m alpine ridge over sweeping pine valleys',
        'Helmet, harness, GoPro flight reel option & smooth meadow landing',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.paragliding,
      experienceId: 'exp-manali-solang-glide',
    },
  },
  {
    id: 'zipline',
    title: 'Zipline Adventure',
    shortTitle: 'Zipline',
    photoUrl: './images/adventures/zipline.jpg',
    difficulty: 'High Speed',
    duration: '45 – 60 Mins',
    description:
      'Clip onto a high-tension canyon steel cable and rocket across forested valleys while dodging branches and snagging mid-air coins.',
    mission: 'Race down the valley cable, dodge obstacles, hit aerial checkpoints, and stick the landing deck!',
    controlsHint: 'A/D or Left/Right to swing & dodge · Spacebar for Aero Tuck Turbo Boost',
    theme: {
      accent: '#4ADE80',
      secondary: '#FF6B2C',
      glow: 'rgba(74, 222, 128, 0.34)',
      gradientFrom: '#0A2418',
      gradientTo: '#091210',
      artTheme: 'gorge',
    },
    badge: {
      id: 'badge-speed',
      name: 'Speed Explorer',
      tagline: 'Blazed Across the Forest Canyon Cable',
      color: '#4ADE80',
    },
    realBooking: {
      title: 'Himalayan Gorge Super-Zipline Experience',
      location: 'Shivpuri / Mohan Chatti Canyon, Uttarakhand',
      priceEstimate: '₹1,899 / person',
      highlights: [
        '750 m twin-cable canyon crossing at speeds up to 90 km/h',
        'Double-redundant alpine harness & dual trolley braking system',
        'Panoramic mid-air views above dense deodar & river gorge',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.zipline,
      experienceId: 'exp-rishikesh-rafting',
    },
  },
  {
    id: 'trekking',
    title: 'Mountain Trekking',
    shortTitle: 'Trekking',
    photoUrl: './images/adventures/trekking.jpg',
    difficulty: 'Moderate Endurance',
    duration: '4 – 5 Hours',
    description:
      'Climb misty pine switchbacks toward a panoramic Himalayan summit while leaping over fallen logs, rocks, and managing stamina.',
    mission: 'Reach the glowing Himalayan Summit Overlook while collecting trail tokens!',
    controlsHint: 'A/D or Left/Right to dodge · W/Up to hike faster · Spacebar to Jump obstacles',
    theme: {
      accent: '#FF6B2C',
      secondary: '#C8F169',
      glow: 'rgba(255, 107, 44, 0.32)',
      gradientFrom: '#22140D',
      gradientTo: '#0A1012',
      artTheme: 'mountains',
    },
    badge: {
      id: 'badge-mountain',
      name: 'Mountain Explorer',
      tagline: 'Summited the Misty Himalayan Ridge Trail',
      color: '#FF6B2C',
    },
    realBooking: {
      title: 'Kunjapuri Sunrise & Himalayan Ridge Trek',
      location: 'Kunjapuri → Neer Garh Valley, Rishikesh',
      priceEstimate: '₹1,299 / person',
      highlights: [
        'Guided dawn ascent to panoramic snow-peak overlook (~1,676 m)',
        'Forest switchback descent past cascading mountain waterfalls',
        'Ideal half-day summit challenge for friends and active travelers',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.trekking,
      experienceId: 'exp-rishikesh-trek',
    },
  },
  {
    id: 'camping',
    title: 'Forest Camping',
    shortTitle: 'Camping',
    photoUrl: './images/adventures/camping.jpg',
    difficulty: 'Chill & Interactive',
    duration: '1 Night / 2 Days',
    description:
      'Explore a starry Himalayan forest clearing, gather firewood and gear, pitch your tent, and ignite a crackling virtual campfire.',
    mission: 'Gather firewood & camp gear, pitch your tent, and light the campfire under the stars!',
    controlsHint: 'WASD or Arrow Keys to explore · Spacebar / Action button to collect & build',
    theme: {
      accent: '#FBBF24',
      secondary: '#4ADE80',
      glow: 'rgba(251, 191, 36, 0.32)',
      gradientFrom: '#1B180B',
      gradientTo: '#070E12',
      artTheme: 'camping',
    },
    badge: {
      id: 'badge-wild',
      name: 'Wild Explorer',
      tagline: 'Built Basecamp & Lit the Starry Forest Fire',
      color: '#FBBF24',
    },
    realBooking: {
      title: 'White-Sand Riverside & Forest Stargazing Camp',
      location: 'Shivpuri Riverbanks, Rishikesh, Uttarakhand',
      priceEstimate: '₹1,899 / person',
      highlights: [
        'Weatherproof canvas tents beside pine slopes & river sandbanks',
        'Evening acoustic bonfire, hot camp meals & stargazing session',
        'Morning guided forest trail walk and riverside tea',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.camping,
      experienceId: 'exp-rishikesh-camping',
    },
  },
  {
    id: 'bungee',
    title: '83m Bungee Jump',
    shortTitle: 'Bungee',
    photoUrl: './images/adventures/zipline.jpg',
    difficulty: 'Extreme Gravity',
    duration: '1.5 Hours',
    description:
      'Step onto the cantilevered 83-meter Mohan Chatti jump tower above the rocky river canyon, dive into freefall, and rebound on an elastic cord.',
    mission: 'Leap off the 83m canyon tower, steer through aerial rings, and ride the elastic rebounds!',
    controlsHint: 'Spacebar (or W/Up) to JUMP · A/D or Left/Right to steer in freefall · C to toggle GoPro POV',
    theme: {
      accent: '#F43F5E',
      secondary: '#FF6B2C',
      glow: 'rgba(244, 63, 94, 0.34)',
      gradientFrom: '#260A14',
      gradientTo: '#091014',
      artTheme: 'gorge',
    },
    badge: {
      id: 'badge-gravity',
      name: 'Gravity Explorer',
      tagline: 'Conquered the 83m Himalayan Bungee Plunge',
      color: '#F43F5E',
    },
    realBooking: {
      title: '83m Himalayan Bungee Jumping (Mohan Chatti)',
      location: 'Mohan Chatti Adventure Zone, Rishikesh',
      priceEstimate: '₹3,700 / person',
      highlights: [
        'India’s highest fixed-platform 83m canyon bungee jump',
        'International safety harness, ankle rig & certified jump masters',
        'Includes Dare-to-Jump certificate & optional Tapovan transfer',
      ],
      bookingUrl: BUCKETLISTT_BOOKING_URLS.bungee,
      experienceId: 'exp-rishikesh-rafting',
    },
  },
];

export const ADVENTURE_MAP = Object.fromEntries(
  ADVENTURES_CATALOG.map((adv) => [adv.id, adv])
);

export const TREASURE_BADGE = {
  id: 'badge-treasure',
  adventureId: 'treasure',
  shortTitle: 'Treasure Hunt',
  title: '3D Open World Treasure Hunt',
  badge: {
    id: 'badge-treasure',
    name: 'Treasure Hunter',
    tagline: 'Unlocked all 6 hidden Rishikesh valley relics',
    color: '#FACC15',
  },
};

export const TOTAL_EXPLORER_BADGES = ADVENTURES_CATALOG.length + 1;

export const ADVENTURE_QUIZ_QUESTIONS = [
  {
    id: 'element',
    title: 'Your Element',
    question: 'Where do you feel most alive?',
    options: [
      {
        label: 'Crashing through roaring river rapids',
        detail: 'Cold glacial spray, teamwork paddles, and pure momentum.',
        scores: { rafting: 3, zipline: 1 },
      },
      {
        label: 'Soaring high above valleys in open sky',
        detail: 'Weightless horizon views and wind rushing past your helmet.',
        scores: { paragliding: 3, zipline: 2 },
      },
      {
        label: 'Racing across canyon treetops at full tilt',
        detail: 'Instant speed burst suspended over lush forest gorges.',
        scores: { zipline: 3, rafting: 1 },
      },
      {
        label: 'Climbing mountain trails or camping under stars',
        detail: 'Earthy pine air, summit panoramas, and crackling campfires.',
        scores: { trekking: 2, camping: 2 },
      },
    ],
  },
  {
    id: 'intensity',
    title: 'Adrenaline Dial',
    question: 'Pick your ideal thrill level for this weekend:',
    options: [
      {
        label: 'Maximum Adrenaline — Give me heights & speed!',
        detail: 'Heart-pounding launches and aerial stunts.',
        scores: { paragliding: 2, zipline: 2, bungee: 3 },
      },
      {
        label: 'Active & Splashy — Team energy & waves',
        detail: 'Fast-paced action where everyone cheers together.',
        scores: { rafting: 3, trekking: 1 },
      },
      {
        label: 'Steady Challenge — Earn the summit view',
        detail: 'Satisfying climb with scenic checkpoints.',
        scores: { trekking: 3, rafting: 1 },
      },
      {
        label: 'Unplugged & Cozy — Firelight & starry skies',
        detail: 'Explore at your own pace and gather around the campfire.',
        scores: { camping: 4, trekking: 1 },
      },
    ],
  },
  {
    id: 'role',
    title: 'Crew Role',
    question: 'In your friend group, you are usually the one who...',
    options: [
      {
        label: 'Sits right at the front bow getting soaked first',
        detail: 'Zero hesitation when the guide yells "Forward paddle!"',
        scores: { rafting: 3 },
      },
      {
        label: 'Volunteers to jump or fly off the cliff first',
        detail: 'Always chasing the craziest GoPro shot from the sky.',
        scores: { paragliding: 2, zipline: 2, bungee: 3 },
      },
      {
        label: 'Spots the hidden ridge trail & sets the pace',
        detail: 'Carries the trail playlist and reaches the peak smiling.',
        scores: { trekking: 3 },
      },
      {
        label: 'Organizes the bonfire, lantern & midnight stories',
        detail: 'Turns any forest clearing into the best hangout spot.',
        scores: { camping: 3 },
      },
    ],
  },
  {
    id: 'reward',
    title: 'Perfect Moment',
    question: 'Which moment makes the trip unforgettable?',
    options: [
      {
        label: 'Touching down safely on an alpine meadow after flying',
        detail: 'Pure disbelief that you just soared like a bird.',
        scores: { paragliding: 3 },
      },
      {
        label: 'Zipping 750 meters across a canyon in 30 seconds flat',
        detail: 'High-speed blur of green pine treetops below.',
        scores: { zipline: 3 },
      },
      {
        label: 'High-fiving your crew after surviving a Grade III wave train',
        detail: 'Adrenaline + laughter echoing off canyon cliffs.',
        scores: { rafting: 3 },
      },
      {
        label: 'Golden sunrise from a mountain peak or warm embers at night',
        detail: 'Quiet magic away from city screens.',
        scores: { trekking: 2, camping: 3 },
      },
    ],
  },
];

export function computeQuizRecommendation(selectedIndices) {
  const tally = {
    rafting: 0,
    paragliding: 0,
    zipline: 0,
    trekking: 0,
    camping: 0,
    bungee: 0,
  };
  ADVENTURE_QUIZ_QUESTIONS.forEach((q, idx) => {
    const optIdx = selectedIndices[idx];
    const opt = q.options[optIdx];
    if (opt?.scores) {
      Object.entries(opt.scores).forEach(([key, val]) => {
        tally[key] = (tally[key] || 0) + val;
      });
    }
  });

  const sorted = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const winnerId = sorted[0][0];
  return {
    recommended: ADVENTURE_MAP[winnerId],
    runnerUp: ADVENTURE_MAP[sorted[1][0]],
    scores: tally,
  };
}

// LocalStorage persistence for Player Profile, High Scores, Badges & Demo Leaderboard
const PROFILE_STORAGE_KEY = 'bucketlistt_player_profile_v1';
const LEADERBOARD_STORAGE_KEY = 'bucketlistt_demo_leaderboard_v1';

export const SEEDED_DEMO_LEADERBOARD = [
  { id: 'demo-1', nickname: 'Aarav_Sky', adventureId: 'paragliding', score: 1840, badge: 'Sky Explorer', isDemo: true },
  { id: 'demo-2', nickname: 'MeeraRapids', adventureId: 'rafting', score: 1620, badge: 'River Explorer', isDemo: true },
  { id: 'demo-3', nickname: 'KabirZips', adventureId: 'zipline', score: 1750, badge: 'Speed Explorer', isDemo: true },
  { id: 'demo-4', nickname: 'RiyaPeaks', adventureId: 'trekking', score: 1490, badge: 'Mountain Explorer', isDemo: true },
  { id: 'demo-5', nickname: 'VikramWild', adventureId: 'camping', score: 1350, badge: 'Wild Explorer', isDemo: true },
  { id: 'demo-6', nickname: 'ZoyaGlider', adventureId: 'paragliding', score: 1510, badge: 'Sky Explorer', isDemo: true },
  { id: 'demo-7', nickname: 'DevCanyon', adventureId: 'zipline', score: 1440, badge: 'Speed Explorer', isDemo: true },
  { id: 'demo-8', nickname: 'AnanyaGanga', adventureId: 'rafting', score: 1380, badge: 'River Explorer', isDemo: true },
];

export function loadPlayerProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        nickname: parsed.nickname || 'Trailblazer',
        referralCode: parsed.referralCode || 'BLT-PLAY-2026',
        bestScores: parsed.bestScores || {},
        unlockedBadges: parsed.unlockedBadges || [],
        completedRuns: parsed.completedRuns || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    nickname: 'Trailblazer',
    referralCode: 'BLT-PLAY-2026',
    bestScores: {},
    unlockedBadges: [],
    completedRuns: 0,
  };
}

export function savePlayerProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function loadDemoLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SEEDED_DEMO_LEADERBOARD;
}

export function recordRunToLeaderboard(profile, adventureId, score) {
  const adv = ADVENTURE_MAP[adventureId];
  const badgeName =
    adventureId === 'treasure'
      ? TREASURE_BADGE.badge.name
      : adv?.badge?.name || 'Explorer';
  const current = loadDemoLeaderboard();
  const filtered =
    adventureId === 'treasure'
      ? current.filter((row) => !(row.adventureId === 'treasure' && row.isCurrentUser))
      : current;
  const entry = {
    id: `player-${adventureId}-${Date.now()}`,
    nickname: profile.nickname || 'Trailblazer',
    adventureId,
    score: Math.round(score),
    badge: badgeName,
    isDemo: false,
    isCurrentUser: true,
  };
  const updated = [entry, ...filtered]
    .sort((a, b) => b.score - a.score)
    .slice(0, 30);
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

// Complete All-in-One Bucketlistt Activity, Combo, Rental & Destination Catalog
export const BUCKETLISTT_HUB_CATEGORIES = [
  { id: 'all', label: 'All Bucketlistt Options' },
  { id: 'water', label: 'Rafting & Water' },
  { id: 'aerial', label: 'Bungee, Zipline & Sky' },
  { id: 'trek_camp', label: 'Trekking & Camping' },
  { id: 'combos', label: 'Signature Combos' },
  { id: 'culture_rentals', label: 'Ganga Aarti & Rentals' },
];

export const BUCKETLISTT_FULL_CATALOG = [
  {
    id: 'blt-rafting-16',
    category: 'water',
    destinationId: 'rishikesh',
    title: '16 km Shivpuri White Water Rafting',
    subtitle: 'Grade II–III Rapids · Rollercoaster & Golf Course',
    location: 'Shivpuri → Nim Beach, Rishikesh',
    duration: '2.5 – 3 Hours',
    price: 1499,
    minAge: 14,
    weightRange: '35 – 110 kg',
    seasonAdvisory: 'Open Sept – June · Closed Jul–Aug Monsoon',
    photoUrl: './images/adventures/rafting.jpg',
    play3dId: 'rafting',
    badge: 'Flagship',
    inclusions: ['Certified river guide', 'Life jacket, helmet & paddle', 'Cliff jump & body surf stretch'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=16km-rafting',
  },
  {
    id: 'blt-rafting-26',
    category: 'water',
    destinationId: 'rishikesh',
    title: '26 km Marine Drive Expedition Rafting',
    subtitle: 'Grade III+ Full Canyon Rapids · 13 Named Rapids',
    location: 'Marine Drive → Rishikesh',
    duration: '4 Hours',
    price: 1999,
    minAge: 15,
    weightRange: '40 – 110 kg',
    photoUrl: './images/adventures/rafting.jpg',
    play3dId: 'rafting',
    badge: 'Pro Rapids',
    inclusions: ['13 named rapids', 'GoPro reel option', 'Dry bag + riverside safety kayak escort'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=26km-rafting',
  },
  {
    id: 'blt-rafting-12',
    category: 'water',
    destinationId: 'rishikesh',
    title: '12 km Brahmpuri Family & Beginner Rafting',
    subtitle: 'Grade I–II Gentle Rapids · Ideal for First-Timers',
    location: 'Brahmpuri → Rishikesh',
    duration: '1.5 – 2 Hours',
    price: 999,
    minAge: 10,
    weightRange: '30 – 115 kg',
    photoUrl: './images/adventures/rafting.jpg',
    play3dId: 'rafting',
    badge: 'Beginner Friendly',
    inclusions: ['Gentle rapids', 'Full safety gear', 'Non-swimmer friendly with certified guide'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=12km-rafting',
  },
  {
    id: 'blt-kayaking',
    category: 'water',
    destinationId: 'rishikesh',
    title: 'Ganga Kayaking & Cliff Jumping Session',
    subtitle: 'Solo Inflatable Kayak + Natural Cliff Leap',
    location: 'Shivpuri Eddies / Goa Coast',
    duration: '2 Hours',
    price: 1299,
    minAge: 14,
    weightRange: '35 – 105 kg',
    photoUrl: './images/destinations/goa.jpg',
    play3dId: 'rafting',
    badge: 'Water Thrill',
    inclusions: ['Instructor-led kayak briefing', 'PFD + helmet', 'Supervised river cliff jump'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=kayaking-cliff-jump',
  },
  {
    id: 'blt-bungee-83',
    category: 'aerial',
    destinationId: 'rishikesh',
    title: '83m Himalayan Bungee Jumping',
    subtitle: 'India’s Highest Fixed-Platform Canyon Jump',
    location: 'Mohan Chatti, Rishikesh',
    duration: '1.5 Hours (Incl. Briefing)',
    price: 3700,
    minAge: 12,
    weightRange: '40 – 110 kg',
    seasonAdvisory: 'Open Year-Round (Weather Permitting)',
    photoUrl: './images/adventures/zipline.jpg',
    play3dId: 'bungee',
    badge: 'Extreme #1',
    inclusions: ['International safety rig & crew', 'Jump certificate', 'Optional Tapovan shuttle'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=83m-bungee',
  },
  {
    id: 'blt-zipline',
    category: 'aerial',
    destinationId: 'rishikesh',
    title: 'Flying Fox / Canyon Super Zipline',
    subtitle: 'Up to 90–140 km/h Steel Cable Gorge Crossing',
    location: 'Mohan Chatti / Shivpuri Gorge',
    duration: '45 – 60 Mins',
    price: 1899,
    minAge: 12,
    weightRange: '35 – 115 kg',
    photoUrl: './images/adventures/zipline.jpg',
    play3dId: 'zipline',
    badge: 'High Speed',
    inclusions: ['Solo, tandem or triple harness', 'Dual braking trolley', 'Gorge observation deck'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=flying-fox-zipline',
  },
  {
    id: 'blt-giant-swing',
    category: 'aerial',
    destinationId: 'rishikesh',
    title: '83m Giant Canyon Swing',
    subtitle: 'Freefall Arc Pendulum Over Forested Valley',
    location: 'Mohan Chatti, Rishikesh',
    duration: '1 Hour',
    price: 3700,
    minAge: 12,
    weightRange: '40 – 110 kg',
    seasonAdvisory: 'Open Year-Round (Weather Permitting)',
    photoUrl: './images/adventures/paragliding.jpg',
    play3dId: 'bungee',
    badge: 'Adrenaline Rush',
    inclusions: ['Solo or duo swing rig', 'Certified jump masters', 'Dare-to-jump certificate'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=giant-swing',
  },
  {
    id: 'blt-paragliding',
    category: 'aerial',
    destinationId: 'manali',
    title: 'Himalayan Tandem Paragliding Flight',
    subtitle: 'High-Altitude Thermal Flight with Certified Pilot',
    location: 'Bir Billing / Solang Valley / Mussoorie',
    duration: '1.5 Hours (20–30 min Flight)',
    price: 3200,
    minAge: 16,
    weightRange: '35 – 95 kg',
    seasonAdvisory: 'Wind-Window Dependent · Oct–Jun Best',
    photoUrl: './images/adventures/paragliding.jpg',
    play3dId: 'paragliding',
    badge: 'Sky Explorer',
    inclusions: ['Tandem wing + certified pilot', 'Helmet & safety harness', 'Meadow landing zone'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=paragliding',
  },
  {
    id: 'blt-trek-kunjapuri',
    category: 'trek_camp',
    destinationId: 'rishikesh',
    title: 'Kunjapuri Sunrise & Waterfall Ridge Trek',
    subtitle: 'Golden Dawn Himalayan Peaks + Neer Garh Cascades',
    location: 'Rishikesh / Munnar / Coorg Trails',
    duration: '4 Hours',
    price: 1299,
    minAge: 10,
    weightRange: 'All fit travelers',
    photoUrl: './images/adventures/trekking.jpg',
    play3dId: 'trekking',
    badge: 'Scenic Peak',
    inclusions: ['Local mountain trail guide', 'Sunrise overlook stop', 'Waterfall forest descent'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=ridge-trekking',
  },
  {
    id: 'blt-camp-shivpuri',
    category: 'trek_camp',
    destinationId: 'rishikesh',
    title: 'Shivpuri Luxury Riverside Camping (1N/2D)',
    subtitle: 'Swiss Tents, Acoustic Bonfire, Meals & Volleyball',
    location: 'Shivpuri White-Sand Banks',
    duration: '1 Night / 2 Days',
    price: 1899,
    minAge: 6,
    weightRange: 'All ages (minors w/ adult)',
    photoUrl: './images/adventures/camping.jpg',
    play3dId: 'camping',
    badge: 'Overnight Stay',
    inclusions: ['Twin/triple weatherproof tent', '3 buffet meals + evening snacks', 'Bonfire & stargazing'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=riverside-camping',
  },
  {
    id: 'blt-combo-ultimate',
    category: 'combos',
    destinationId: 'rishikesh',
    title: 'Rishikesh Ultimate Weekend Combo',
    subtitle: '16 km Rafting + 1N Riverside Camp + Zipline',
    location: 'Shivpuri & Mohan Chatti, Rishikesh',
    duration: '2 Days / 1 Night',
    price: 3999,
    minAge: 14,
    weightRange: '40 – 110 kg',
    photoUrl: './images/adventures/rafting.jpg',
    play3dId: 'rafting',
    badge: 'Best Value Combo',
    inclusions: ['16 km Grade III rafting', '1N luxury tent + meals + bonfire', 'Canyon Zipline ride'],
    bookingUrl: 'https://www.bucketlistt.com/?combo=ultimate-weekend',
  },
  {
    id: 'blt-combo-gravity',
    category: 'combos',
    destinationId: 'rishikesh',
    title: 'Extreme Gravity Trio Combo',
    subtitle: '83m Bungee + Giant Swing + Flying Fox Zipline',
    location: 'Mohan Chatti Adventure Park',
    duration: 'Half Day (3–4 Hours)',
    price: 7999,
    minAge: 14,
    weightRange: '40 – 110 kg',
    seasonAdvisory: 'Peak Slots Sept – June · Pre-Book Weekends',
    photoUrl: './images/adventures/zipline.jpg',
    play3dId: 'bungee',
    badge: 'Triple Adrenaline',
    inclusions: ['All 3 gravity sports', 'Priority check-in slot', 'Tapovan transfer assistance'],
    bookingUrl: 'https://www.bucketlistt.com/?combo=gravity-trio',
  },
  {
    id: 'blt-ganga-aarti',
    category: 'culture_rentals',
    destinationId: 'rishikesh',
    title: 'Front-Row Ganga Aarti & Tapovan Walk',
    subtitle: 'Guided Twilight Ghat Ceremony + Temple Heritage',
    location: 'Parmarth Niketan / Triveni Ghat',
    duration: '2 Hours',
    price: 699,
    minAge: 5,
    weightRange: 'All ages',
    photoUrl: './images/destinations/udaipur.jpg',
    play3dId: 'camping',
    badge: 'Cultural Highlight',
    inclusions: ['Reserved ghat seating assistance', 'Diya & floral offering', 'Local storyteller guide'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=ganga-aarti',
  },
  {
    id: 'blt-bike-rental',
    category: 'culture_rentals',
    destinationId: 'rishikesh',
    title: 'Himalayan Bike / Scooty Rental (24h)',
    subtitle: 'Self-Ride Exploration Around Tapovan, Shivpuri & Neer Garh',
    location: 'Tapovan / Lakshman Jhula Hub',
    duration: '24 Hours',
    price: 799,
    minAge: 18,
    weightRange: 'Valid Driving License',
    photoUrl: './images/destinations/hampi.jpg',
    play3dId: 'trekking',
    badge: 'Mobility Pass',
    inclusions: ['2 sanitized ISI helmets', '24-hour flexible pickup', 'Roadside assistance'],
    bookingUrl: 'https://www.bucketlistt.com/?activity=bike-rental',
  },
];

export const BUCKETLISTT_PROFIT_ADDONS = [
  {
    id: 'addon-gopro',
    title: 'GoPro / Drone Action Reel',
    price: 499,
    pricingType: 'per_group',
    tag: 'FREE with Saver Pass',
    detail: 'Edited 1080p highlight reel ready for Reels & Shorts',
  },
  {
    id: 'addon-priority',
    title: 'Weekend Skip-the-Line Priority Slot',
    price: 299,
    pricingType: 'per_person',
    tag: 'Zero Wait',
    detail: 'Fast-track check-in at Shivpuri & Mohan Chatti decks',
  },
  {
    id: 'addon-shield',
    title: 'Weather & Plan-Shift Shield (110% Credit)',
    price: 99,
    pricingType: 'per_person',
    tag: 'Anti-Cancel',
    detail: 'Instant free date shift or 110% Bucketlistt wallet credit',
  },
];
