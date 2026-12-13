// Configuration for the 3D Open-World Rishikesh Tour & Treasure Hunt
// Seamlessly connects the IRL Rishikesh valley preview with Bucketlistt's 6 standalone 3D mini-games.

export const WORLD_BRIDGES = [
  { name: 'Devprayag Gorge Bridge', z: -80, x0: 40.0, x1: 76.0, deckH: 2.6 },
  { name: 'Lakshman Jhula', z: 4, x0: 0.0, x1: 33.0, deckH: 3.5 },
  { name: 'Janaki Setu', z: 44, x0: -16.0, x1: 16.0, deckH: 3.0 },
  { name: 'Ram Jhula', z: 68, x0: -28.0, x1: 3.0, deckH: 3.1 },
];

export function riverCenterX(z) {
  return 9.0 - z * 0.45 + Math.sin(z * 0.045) * 4.5;
}

export const OPEN_WORLD_SPOT_ORDER = [
  'tapovan',
  'rafting',
  'bungee',
  'aarti',
  'zipline',
  'park',
  'paragliding',
  'climbing',
];

export const OPEN_WORLD_SPOTS = {
  tapovan: {
    id: 'tapovan',
    label: 'Tapovan Hub',
    mapShort: 'Tapovan',
    rideLabel: 'Meet Squad at Tapovan',
    title: 'Tapovan Office & Squad Hub (NH-7)',
    x: -34.0,
    z: 14.0,
    color: '#00E5FF',
    miniGameId: null,
    miniGameLabel: 'Take Adventure Vibe Quiz',
    vibe: 'Artist’s layout (compressed IRL scale): Along Badrinath Rd (NH-7) in Tapovan opposite cafes, verified squadmates gather outside the Bucketlistt lobby before heading upstream.',
    facts: [
      'Public, staffed reporting point in Tapovan — arrive at least 15 minutes early.',
      'Pay 10% to reserve and the rest at the location on verified Bucketlistt listings.',
      'Wave to your waiting squadmates (Meera, Aarav, and Neha) right on the plaza!',
    ],
    bookingUrl: 'https://www.bucketlistt.com/',
  },
  rafting: {
    id: 'rafting',
    label: 'Brahmpuri Raft',
    mapShort: 'Brahmpuri',
    rideLabel: 'Play In-World Endless Rapids',
    title: '12 km – 16 km Ganga Rafting (Brahmpuri → NIM Beach)',
    x: 18.0,
    z: -36.0,
    color: '#FF5E2B',
    miniGameId: 'rafting',
    miniGameLabel: 'Launch Full 3D Rafting Mission',
    vibe: 'Artist’s layout: Launch upstream from Tapovan into the curving Ganga rapids! Test your steering in the endless in-world river run or enter the glowing portal for the full 320m 3D Rafting game.',
    facts: [
      'Verified 12 km rafting with GoPro video: ₹850/person · Grade II–II+ rapids (~3 hrs total).',
      'Limits: ages 14–55, weight 40–100 kg; guide has final say. Pauses during monsoon.',
      '100% refund >24h before (check individual listing rules before booking).',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/river-rafting/12-km-river-rafting-with-video',
  },
  bungee: {
    id: 'bungee',
    label: 'Devprayag Bungee',
    mapShort: 'Devprayag',
    rideLabel: 'Dive Upside-Down Bungee',
    title: 'Maa Ganga 83m Bungee Tower (Upstream Gorge)',
    x: 76.0,
    z: -96.0,
    color: '#F43F5E',
    miniGameId: 'bungee',
    miniGameLabel: 'Launch Full 83m Bungee Game',
    vibe: 'Artist’s layout: Cross Devprayag Gorge Bridge to the East cliff tower. Step out onto the high cantilevered jump deck for an upside-down rebound dive, or enter the full 83m Bungee arcade course!',
    facts: [
      'Check the Bucketlistt booking page for age, weight, health, and pickup rules.',
      'Reserve with 10% online and settle the rest at the location.',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/maa-ganga-bungee-indias-highest-bungy-jump',
  },
  aarti: {
    id: 'aarti',
    label: 'Triveni Ghat',
    mapShort: 'Triveni',
    rideLabel: 'Light Evening Diya Lamp',
    title: 'Triveni Ghat · Ganga Aarti (Rishikesh Town)',
    x: -44.0,
    z: 94.0,
    color: '#FBBF24',
    miniGameId: null,
    miniGameLabel: 'Explore Real Experience Details',
    vibe: 'Artist’s layout: Follow the southern road past Janaki Setu and Ram Jhula to the sacred Triveni Ghat steps overlooking the evening Ganga current.',
    facts: [
      'Great calm/sacred quest or weather backup plan if monsoon pauses water sports.',
      'Check the Bucketlistt booking page for evening session timing and seating rules.',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/front-row-seats-at-ganga-aarti-triveni-ghat',
  },
  zipline: {
    id: 'zipline',
    label: 'Shivpuri Zip',
    mapShort: 'Zip',
    rideLabel: 'Ride Gorge Zipline',
    title: 'Zip Line Over Ganga (Shivpuri Corridor)',
    x: 57.0,
    z: -50.0,
    color: '#4ADE80',
    miniGameId: 'zipline',
    miniGameLabel: 'Launch Full Zipline Arcade Game',
    vibe: 'Artist’s layout: Launch from the high East canyon tower and glide across the rushing Ganga straight down to the West bank Badrinath Rd steps.',
    facts: [
      'Check Bucketlistt’s Zip Line page for official weight/age limits and combo deals.',
      'Or launch the full high-speed canyon dodging Zipline game from the portal right beside the deck!',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/zip-line-over-ganga',
  },
  park: {
    id: 'park',
    label: 'Shivpuri Camp & Park',
    mapShort: 'Shivpuri',
    rideLabel: 'Cross Rope Bridge',
    title: 'Shivpuri Riverside Camp & Hikers Adventure Park',
    x: -3.0,
    z: -68.0,
    color: '#22D3EE',
    miniGameId: 'camping',
    secondaryMiniGameId: 'trekking',
    miniGameLabel: 'Play Forest Camping 3D',
    secondaryMiniGameLabel: 'Play Mountain Trekking 3D',
    vibe: 'Artist’s layout: Along NH-7 in Shivpuri hills — balance across the elevated adventure park log bridge, explore Swiss riverside camp tents, or launch Camping & Trekking arcade missions!',
    facts: [
      'Includes elevated rope bridge demo in open world plus portals to Forest Camping & Mountain Trekking.',
      'Check Bucketlistt’s Hikers Adventure Park page for activity list and official limits.',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/hap-hikers-adventure-park',
  },
  paragliding: {
    id: 'paragliding',
    label: 'Kunjapuri Fly',
    mapShort: 'Kunjapuri',
    rideLabel: 'Soar Kunjapuri Ridge',
    title: 'Kunjapuri Ridge · Paragliding Launch Peak',
    x: -80.0,
    z: -94.0,
    color: '#38BDF8',
    miniGameId: 'paragliding',
    miniGameLabel: 'Launch Full Paragliding Game',
    vibe: 'Artist’s layout: Walk or climb the West Himalayan ridge road past prayer flags and the 4x4 shuttle, launch off the slope with your wing, catch golden wind rings, and land on the valley bullseye!',
    facts: [
      'Steer Left/Right while gliding in-world to hit thermal wind rings above NH-7.',
      'Check Bucketlistt’s Rishikesh & Himalayan pages for real paragliding windows and limits.',
    ],
    bookingUrl: 'https://www.bucketlistt.com/',
  },
  climbing: {
    id: 'climbing',
    label: 'Neelkanth Climb',
    mapShort: 'Climb',
    rideLabel: 'Try Safe Rock Climb',
    title: 'Neelkanth Crag · Rock Climbing (Safety Preview)',
    x: 82.0,
    z: 84.0,
    color: '#D2FF3A',
    miniGameId: 'trekking',
    miniGameLabel: 'Launch Mountain Trekking Game',
    vibe: 'Artist’s layout: Across Ram Jhula in the East foothills — walk straight onto the padded crash mat or click Climb to ascend colorful holds with helmet, harness, top-rope anchor & belayer.',
    facts: [
      'Safety shown in 3D: yellow safety helmet, double waist/leg harness, top-rope steel anchor, ground belayer holding the brake rope, first-aid board & padded crash mat.',
      'Supports both auto-climb and manual controls (W/Up faster, A/D side holds, S/Down lower).',
      'Check Bucketlistt’s Rishikesh pages or call/WhatsApp them for real climbing limits and pricing.',
    ],
    bookingUrl: 'https://www.bucketlistt.com/rishikesh/hap-hikers-adventure-park',
  },
};

export const SURROUNDING_WORLD_LABELS = [
  { label: 'Lakshman Jhula', x: 16.5, y: 6.4, z: 4 },
  { label: 'NIM Beach (Finish)', x: -12.8, y: 2.6, z: 26 },
  { label: 'Janaki Setu', x: -0.1, y: 6.0, z: 44 },
  { label: 'Ram Jhula', x: -12.6, y: 6.0, z: 68 },
  { label: 'Swarg Ashram', x: 14.0, y: 4.5, z: 68 },
  { label: 'NH-7 Badrinath Rd', x: -23.0, y: 1.6, z: 24 },
  { label: 'River Ganga', x: 22.0, y: 1.8, z: -14 },
];

export const TREASURE_CHESTS = [
  {
    id: 't-conch',
    name: 'Sacred Conch of Triveni',
    area: 'Triveni Ghat Steps',
    clue: 'Seek where evening brass diya lamps meet the southern ghat stone steps.',
    x: -49.0,
    z: 88.5,
    xp: 200,
    color: '#FBBF24',
  },
  {
    id: 't-emerald',
    name: 'Lakshman Jhula Emerald',
    area: 'Lakshman Jhula East Pier',
    clue: 'Cross the iconic white twin-tower suspension bridge to its East bank lookout.',
    x: 24.5,
    z: 10.5,
    xp: 200,
    color: '#22D3EE',
  },
  {
    id: 't-compass',
    name: 'River Guide’s Compass',
    area: 'NIM Beach Sandbars',
    clue: 'Left behind on golden sandbars downstream where 12 km rafts finish at NIM Beach.',
    x: -12.8,
    z: 27.5,
    xp: 200,
    color: '#FF5E2B',
  },
  {
    id: 't-scroll',
    name: 'Kunjapuri Sky Scroll',
    area: 'Kunjapuri Summit Shrine',
    clue: 'Ascend the high West mountain ramp to fluttering Tibetan prayer flags beside the temple.',
    x: -86.5,
    z: -87.4,
    xp: 200,
    color: '#38BDF8',
  },
  {
    id: 't-carabiner',
    name: 'Belayer’s Golden Carabiner',
    area: 'Neelkanth Crag Base',
    clue: 'Beside the spare climbing helmets and first-aid board East of Ram Jhula.',
    x: 75.5,
    z: 79.8,
    xp: 200,
    color: '#D2FF3A',
  },
  {
    id: 't-key',
    name: 'Swarg Ashram Relic Key',
    area: 'Swarg Ashram East Path',
    clue: 'Tucked quietly beside the warm ochre ashram courtyard across Ram Jhula.',
    x: 19.0,
    z: 68.5,
    xp: 200,
    color: '#A855F7',
  },
];

const TREASURE_STORAGE_KEY = 'bucketlistt_treasure_hunt_v1';

export function loadTreasureState() {
  try {
    const raw = localStorage.getItem(TREASURE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.foundIds)) {
        return {
          foundIds: parsed.foundIds,
          xp: Number(parsed.xp) || parsed.foundIds.length * 200,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { foundIds: [], xp: 0 };
}

export function saveTreasureState(treasureState) {
  try {
    localStorage.setItem(TREASURE_STORAGE_KEY, JSON.stringify(treasureState));
  } catch {
    // ignore storage errors
  }
}
