// Modular local sample data for FEEL THE TRIP — Rishikesh, Uttarakhand
// All sample pricing, footage labels, and operator policies are clearly marked for prototype clarity.

export const JOURNEY_STAGES = [
  { id: 'discover', step: 1, flowLabel: 'DISCOVER', title: 'Discover Rishikesh' },
  { id: 'quiz', step: 2, flowLabel: 'PERSONALISE', title: 'Adventure Quiz' },
  { id: 'immersive', step: 3, flowLabel: 'EXPLORE', title: '360° Gorge View' },
  { id: 'map3d', step: 4, flowLabel: '3D GAME', title: '3D Valley Explorer' },
  { id: 'experience', step: 5, flowLabel: 'EXPERIENCE', title: 'Feel The Rafting' },
  { id: 'squad', step: 6, flowLabel: 'INVITE', title: 'Build Your Squad' },
  { id: 'confidence', step: 7, flowLabel: 'COMMIT', title: 'Safety & Confidence' },
  { id: 'celebrate', step: 8, flowLabel: 'CELEBRATE', title: 'Squad Card & Book' },
];

export const DESTINATION = {
  name: 'Rishikesh',
  region: 'Uttarakhand, India',
  coordinates: '30.0869° N, 78.2676° E',
  elevation: '372 m above sea level',
  intro:
    'Where emerald Himalayan waters carve through forested limestone gorges. Before you debate dates in a group chat, step inside the valley and feel the rush of Shivpuri rapids firsthand.',
};

export const ACTIVITIES = [
  {
    id: 'rafting',
    name: 'Ganga River Rafting',
    status: 'Complete Experience',
    isFullExperience: true,
    stretch: 'Shivpuri → Rishikesh (16 km)',
    grade: 'Grade II–III Rapids',
    duration: '2.5 – 3 Hours',
    samplePrice: 2499,
    tagline: 'Rollercoaster, Return to Sender & Golf Course rapids through misty canyon walls.',
    artTheme: 'rafting',
  },
  {
    id: 'camping',
    name: 'Riverside Camping',
    status: 'Preview Option',
    isFullExperience: false,
    stretch: 'Shivpuri White-Sand Banks',
    grade: 'Overnight Stay',
    duration: '1 Night / 2 Days',
    samplePrice: 1899,
    tagline: 'Canvas tents beside the river, acoustic bonfires, and stargazing under clear Himalayan skies.',
    artTheme: 'camping',
  },
  {
    id: 'trekking',
    name: 'Himalayan Ridge Trekking',
    status: 'Preview Option',
    isFullExperience: false,
    stretch: 'Neer Garh → Kunjapuri Trail',
    grade: 'Moderate Ascent',
    duration: '4 Hours',
    samplePrice: 1299,
    tagline: 'Misty pine switchbacks, hidden waterfall pools, and sunrise panoramas above the valley.',
    artTheme: 'mountains',
  },
  {
    id: 'cliff',
    name: 'Cliff & Canyon Thrills',
    status: 'Preview Option',
    isFullExperience: false,
    stretch: 'Mohan Chatti & River Cliffs',
    grade: 'Adrenaline Add-On',
    duration: '1 – 2 Hours',
    samplePrice: 3499,
    tagline: 'High-elevation canyon drops and natural river-cliff leaps supervised by certified rigs.',
    artTheme: 'gorge',
  },
];

export const PERSONALITIES = [
  {
    id: 'thrill',
    label: 'Adrenaline Chaser',
    summary: 'Front-seat of the raft, biggest splash, zero hesitation.',
  },
  {
    id: 'scenic',
    label: 'Scenic Explorer',
    summary: 'Chasing golden-hour canyon ridges, waterfalls, and calm river bends.',
  },
  {
    id: 'chill',
    label: 'Campfire & Chill',
    summary: 'Good music by the Ganga, sandbank volleyball, and unhurried mornings.',
  },
  {
    id: 'captain',
    label: 'Squad Captain',
    summary: 'The planner turning “maybe next month” into locked-in dates.',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'experienceType',
    stepTitle: 'Pace & Energy',
    question: 'What kind of experience do you prefer?',
    options: [
      {
        value: 'thrill',
        label: 'Thrill',
        detail: 'High-energy rapids, adrenaline spikes, and unforgettable splash moments.',
      },
      {
        value: 'relaxation',
        label: 'Relaxation',
        detail: 'Riverside calm, acoustic campfire nights, and unhurried valley mornings.',
      },
      {
        value: 'scenic',
        label: 'Scenic exploration',
        detail: 'Hidden trails, panoramic Himalayan ridges, and slow river bends.',
      },
    ],
  },
  {
    id: 'preferredActivity',
    stepTitle: 'Core Activity',
    question: 'Which activity interests you most?',
    options: [
      {
        value: 'rafting',
        label: 'Rafting',
        detail: '16 km Shivpuri stretch through Grade II–III rapids on the Ganga.',
      },
      {
        value: 'camping',
        label: 'Camping',
        detail: 'Stargazing tents right on the white-sand banks above the river.',
      },
      {
        value: 'trekking',
        label: 'Trekking',
        detail: 'Forested ridge trails climbing toward sunrise viewpoints.',
      },
    ],
  },
  {
    id: 'companions',
    stepTitle: 'Crew Dynamic',
    question: 'Who are you planning with?',
    options: [
      {
        value: 'friends',
        label: 'Friends',
        detail: 'College crew, shared laughs, group-chat consensus, and squad reels.',
      },
      {
        value: 'family',
        label: 'Family',
        detail: 'Balanced pace, reassuring safety clarity, and memorable shared views.',
      },
    ],
  },
];

export function generateAdventureProfile(answers) {
  const { experienceType = 'thrill', preferredActivity = 'rafting', companions = 'friends' } = answers || {};

  const activityNames = {
    rafting: 'Ganga River Rafting (16 km Shivpuri)',
    camping: 'Riverside Camping + Rapid Preview',
    trekking: 'Himalayan Ridge Trek + River Run',
  };

  let title = 'The Rapid Tactician';
  let badge = 'Grade III Squad Leader';
  let summary =
    'You thrive where adrenaline meets shared memories. The Shivpuri-to-Rishikesh whitewater corridor gives your crew maximum splash with reliable safety structure.';
  let recommendedStretch = 'Shivpuri → Nim Beach (16 km · Grade II–III)';
  let highlightTag = 'Front-Row Splash';

  if (experienceType === 'thrill' && preferredActivity === 'rafting') {
    title = companions === 'friends' ? 'The Rapid Stormers' : 'The Bold Navigators';
    badge = 'Peak Whitewater Fit';
    summary =
      companions === 'friends'
        ? 'Built for high-five moments through Rollercoaster and Golf Course rapids—front seats of the raft, synchronized paddles, and pure momentum.'
        : 'Energetic Grade II–III thrills paired with certified guide command so everyone feels exhilarated and supported.';
    recommendedStretch = 'Shivpuri → Rishikesh (16 km · 9 Named Rapids)';
    highlightTag = 'High-Adrenaline Rapids';
  } else if (experienceType === 'relaxation') {
    title = companions === 'friends' ? 'Bonfire & Current Crew' : 'Serene Valley Seekers';
    badge = 'Balanced Flow & Camp';
    summary =
      'You want the thrill of the Ganga without feeling rushed. Pair a scenic morning Grade II float with long riverside twilight hours and mountain stillness.';
    recommendedStretch = 'Brahmapuri → Rishikesh (9 km · Gentle Grade I–II) + Riverside Camp';
    highlightTag = 'River Calm & Campfire';
  } else if (experienceType === 'scenic') {
    title = 'Horizon Chasers';
    badge = 'Canyon & Ridge Explorer';
    summary =
      'Misty limestone cliffs, emerald bends, and pine viewpoints define your trip. Combine elevated valley overlooks with an immersive river run.';
    recommendedStretch = 'Kunjapuri Ridge Overlook + Shivpuri Scenic Stretch';
    highlightTag = '360° Gorge Views';
  } else if (preferredActivity === 'trekking') {
    title = 'Summit & Spray';
    badge = 'Trail-to-River Hybrid';
    summary =
      'Early pine trails followed by cooling off in Himalayan rapids—ideal for groups who love earning their river rest.';
    recommendedStretch = 'Neer Garh Waterfall Trail + Brahmapuri Float';
    highlightTag = 'Forest Trails & River';
  } else if (preferredActivity === 'camping') {
    title = 'Dusk on the Ganga';
    badge = 'Sandbank Basecamp';
    summary =
      'Your trip centers on having a home base by the water—sleeping to river sounds and stepping straight onto the raft at sunrise.';
    recommendedStretch = 'Shivpuri Riverside Camp + Morning Raft Dispatch';
    highlightTag = 'Overnight Basecamp';
  }

  return {
    title,
    badge,
    summary,
    recommendedActivity: activityNames[preferredActivity] || activityNames.rafting,
    recommendedStretch,
    highlightTag,
    companionMode: companions === 'family' ? 'Family-Assurance Pace' : 'College Squad Energy',
  };
}

export const MAP_HOTSPOTS = [
  {
    id: 'ganga',
    label: 'Ganga River',
    category: 'Natural Landmark',
    coords3D: [0, 0.35, 0.6],
    elevation: '372 m · Glacial Emerald Flow',
    artTheme: 'gorge',
    description:
      'Fed by Himalayan snowmelt, the Ganga narrows between forested Shivalik cliffs near Shivpuri—creating crystal eddies, calm emerald pools, and playful wave trains.',
    highlights: ['16 km scenic canyon corridor', '14–18°C refreshing glacial water', 'Iconic suspension bridge crossing'],
    ctaLabel: 'Explore River POV',
    targetScreen: 'experience',
  },
  {
    id: 'rafting',
    label: 'Rafting Experience',
    category: 'Flagship Adventure',
    coords3D: [-2.1, 0.55, 2.2],
    elevation: 'Grade II–III · Shivpuri Put-In',
    artTheme: 'rafting',
    description:
      'The signature Rishikesh rush. Navigate Rollercoaster, Golf Course, and Initiation rapids alongside an IRF-certified river guide and safety kayaker.',
    highlights: ['9 named rapids in 2.5 hours', 'Body-surfing calm stretch included', 'Beginner-friendly with full briefing'],
    ctaLabel: 'Launch First-Person POV',
    targetScreen: 'experience',
  },
  {
    id: 'viewpoints',
    label: 'Mountain Viewpoints',
    category: 'Scenic Overlook',
    coords3D: [3.2, 2.45, -2.4],
    elevation: '1,676 m · Ridge Panorama',
    artTheme: 'mountains',
    description:
      'High above the river gorge, limestone ridges open out to sweeping views of the Rishikesh valley floor and distant snow-dusted Himalayan ranges at dawn.',
    highlights: ['Sunrise mist over the Ganga bend', 'Pine & oak ridge trails', 'Ideal pre-raft morning trek'],
    ctaLabel: 'Preview Adventure Flow',
    targetScreen: 'experience',
  },
  {
    id: 'camps',
    label: 'Camps',
    category: 'Riverside Basecamp',
    coords3D: [2.6, 0.75, 2.2],
    elevation: 'Shivpuri White-Sand Banks',
    artTheme: 'camping',
    description:
      'Tucked along sheltered river bends away from highway noise—canvas safari tents, evening bonfires, hot meals, and direct morning raft boarding.',
    highlights: ['Direct sandbank access', 'Acoustic evening bonfires', 'Squad tents for 2–4 friends'],
    ctaLabel: 'Plan With Your Squad',
    targetScreen: 'squad',
  },
];

export const VALLEY_TOKENS = [
  { id: 't1', label: 'Lakshman Bridge Flag', coords: [-0.4, 1.0, -3.6] },
  { id: 't2', label: 'Shivpuri Rapid Crest', coords: [0.8, 0.7, 3.8] },
  { id: 't3', label: 'Pine Ridge Crest', coords: [-4.2, 2.1, -1.8] },
  { id: 't4', label: 'Sandbank Firepit', coords: [2.4, 0.9, 1.4] },
  { id: 't5', label: 'Neer Waterfall Mist', coords: [-3.8, 1.9, 3.4] },
  { id: 't6', label: 'Kunjapuri Trailhead', coords: [4.2, 2.2, -1.0] },
  { id: 't7', label: 'Emerald Eddy Token', coords: [-0.5, 0.7, 0.2] },
  { id: 't8', label: 'Sunset Canyon Overlook', coords: [3.6, 2.5, -3.5] },
];

export const POV_DETAILS = {
  title: 'First-Person Rafting POV — Shivpuri Rapid Run',
  footageNotice: 'Preview Content — Simulated First-Person POV Rafting Footage (Prototype Demo)',
  description:
    'Drop straight into the front bow of an 8-person expedition raft as your crew hits the surging wave train of Rollercoaster Rapid (Grade III).',
  whatToExpect: [
    '15-minute dry-land paddle command & safety drill before launch',
    'Gradual build-up from calm emerald warm-up water into Grade II–III rapids',
    'Optional supervised body-surfing jump in a calm deep-water eddy',
    'Cliff-jump stop (optional) & hot chai waiting at Nim Beach take-out',
  ],
  preparation: [
    'Wear quick-dry nylon/polyester t-shirt & shorts (avoid heavy denim)',
    'Secure sandals or water shoes with heel straps — no loose flip-flops',
    'Leave phones/watches in the operator dry-bag or camp locker',
    'Apply waterproof sunscreen 20 minutes before reaching the put-in',
  ],
  safetyInfo: [
    'Provider-sourced standard: IRF / Uttarakhand Tourism certified river guides on every raft',
    'High-buoyancy PFD life jacket & impact helmet fitted individually before boarding',
    'Dedicated safety kayaker shadows the group through Grade III rapid zones',
    'Non-swimmers welcome in Grade II–III stretches when properly fitted in PFD gear',
  ],
};

export const SAMPLE_FRIENDS = [
  { id: 'f1', name: 'Aarav', role: 'Hype Lead', initials: 'AA', color: '#C8F169' },
  { id: 'f2', name: 'Diya', role: 'Reel Maker', initials: 'DY', color: '#7CE8C1' },
  { id: 'f3', name: 'Kabir', role: 'Navigator', initials: 'KB', color: '#F3C969' },
  { id: 'f4', name: 'Tanya', role: 'First-Timer', initials: 'TN', color: '#9CC5FF' },
  { id: 'f5', name: 'Rohan', role: 'Camp Chef', initials: 'RH', color: '#F29D80' },
  { id: 'f6', name: 'Meera', role: 'Route Scout', initials: 'MR', color: '#D4B2FF' },
];

export const CONFIDENCE_DATA = {
  sampleNotice: 'Sample Prototype Pricing & Operator Policy — Illustrative Demo Data (Not a Live Provider Guarantee)',
  samplePricing: {
    basePerPerson: 2499,
    depositPercent: 10,
    depositPerPerson: 250,
    includes: [
      '16 km Shivpuri → Rishikesh raft run',
      'Certified guide, helmet, life jacket & paddle',
      'Dry bag for essentials & transport from tapovan pickup point',
    ],
    cancellation:
      'Sample policy: Free date reschedule up to 48 hours prior; full refund if river level advisory pauses dispatches.',
  },
  preparationGuide: [
    { item: 'Clothing', detail: 'Quick-dry athletic tee & shorts. Avoid cotton hoodies or jeans on the water.' },
    { item: 'Footwear', detail: 'Strapped sports sandals or lightweight sneakers that can get soaked.' },
    { item: 'Essentials', detail: 'Towel + dry change of clothes waiting at finish point; reusable water bottle.' },
  ],
  safetyStandards: [
    'Pre-launch helmet strap & life-jacket tug inspection by lead river guide',
    'Clear paddle commands (“Forward”, “Back”, “Hold On”) rehearsed before first rapid',
    'Weather & water-flow checks prior to morning and afternoon dispatches',
  ],
  mythBusters: [
    {
      myth: '“I don’t know how to swim — so I can’t go rafting.”',
      fact: 'Modern high-buoyancy life jackets keep you afloat automatically, and guides brief every raft on floating posture (“nose & toes up”) before touching the water.',
    },
    {
      myth: '“River rafting in Rishikesh is too extreme for first-timers.”',
      fact: 'The 16 km Shivpuri stretch blends calm scenic stretches with fun, beginner-accessible Grade II–III rapids—no prior experience required.',
    },
    {
      myth: '“Our group will lose phones or valuables in the river.”',
      fact: 'Operators provide waterproof dry-bags strapped to the raft frame for essentials, or secure lockers at basecamp.',
    },
  ],
  parentSummary: [
    'Regulated Uttarakhand Tourism river corridor with daytime-only dispatches',
    'Zero alcohol/unsafe conduct tolerance enforced at embarkation checkpoints',
    'Accompanying safety kayaker + throw-bag rescue gear carried on every trip',
    'Clear upfront sample pricing with no surprise on-site gear rental fees',
  ],
};
