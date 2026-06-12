/* ============================================================
   DEEP SEA EMPIRE — game data
   Zones, buildings, creatures, shipwrecks, tech tree, upgrades
   ============================================================ */
'use strict';

const DATA = {};

/* ---------- OCEAN ZONES ---------- */
DATA.zones = [
  {
    id: 'sunlight', name: 'Sunlight Zone', sci: 'Epipelagic', depth: '0 – 200 m', depthM: 200,
    icon: '☀️', unlockCost: 0, tech: null,
    blurb: 'Warm, bright waters teeming with life. Your first habitat hums among the kelp.',
    palette: { top: '#2a9df4', bottom: '#0b5e9e', rays: 0.35, snow: 0, glow: 0 }
  },
  {
    id: 'twilight', name: 'Twilight Zone', sci: 'Mesopelagic', depth: '200 – 1,000 m', depthM: 1000,
    icon: '🌗', unlockCost: 5e4, tech: 'sonar1',
    blurb: 'The last whispers of sunlight. Eyes grow huge here, and lights blink in the gloom.',
    palette: { top: '#0d4f7a', bottom: '#072a4a', rays: 0.12, snow: 0.3, glow: 0.2 }
  },
  {
    id: 'midnight', name: 'Midnight Zone', sci: 'Bathypelagic', depth: '1,000 – 4,000 m', depthM: 4000,
    icon: '🌑', unlockCost: 8e6, tech: 'pressure1',
    blurb: 'Total darkness. Hydrothermal vents roar, and anglerfish dangle their cruel lanterns.',
    palette: { top: '#062336', bottom: '#020c18', rays: 0, snow: 0.6, glow: 0.5 }
  },
  {
    id: 'abyssal', name: 'Abyssal Zone', sci: 'Abyssopelagic', depth: '4,000 – 6,000 m', depthM: 6000,
    icon: '🕳️', unlockCost: 3e9, tech: 'pressure2',
    blurb: 'Crushing plains of soft ooze. Things drift here that have never known the sun.',
    palette: { top: '#03101f', bottom: '#01050c', rays: 0, snow: 0.85, glow: 0.7 }
  },
  {
    id: 'hadal', name: 'Hadal Zone', sci: 'Hadalpelagic', depth: '6,000 – 11,000 m', depthM: 11000,
    icon: '👁️', unlockCost: 1.2e12, tech: 'pressure3',
    blurb: 'The trenches. Pressure that folds steel. Something down here is dreaming — try not to wake it.',
    palette: { top: '#070312', bottom: '#000004', rays: 0, snow: 1, glow: 0.9 }
  }
];
DATA.zoneById = Object.fromEntries(DATA.zones.map(z => [z.id, z]));

/* ---------- BUILDINGS ----------
   prod: { b: bubbles/s, p: pearls/s, r: research/s } per unit       */
DATA.buildings = [
  // Sunlight
  { id: 'kelp',     zone: 'sunlight', icon: '🌿', name: 'Kelp Harvester',     cost: 15,    prod: { b: 0.1 },              desc: 'Trained crabs trim the kelp forest for floating biomass.' },
  { id: 'coral',    zone: 'sunlight', icon: '🪸', name: 'Coral Nursery',      cost: 100,   prod: { b: 1 },                desc: 'Cultivated reefs that exhale a steady stream of bubbles.' },
  { id: 'oyster',   zone: 'sunlight', icon: '🦪', name: 'Oyster Bed',         cost: 750,   prod: { b: 4, p: 0.002 },      desc: 'Patient shellfish. Occasionally, a pearl.' },
  { id: 'outpost',  zone: 'sunlight', icon: '🔬', name: 'Research Outpost',   cost: 2500,  prod: { r: 0.05 },             desc: 'A modest dome where marine biologists take very wet notes.' },
  // Twilight
  { id: 'siphon',   zone: 'twilight', icon: '🌀', name: 'Plankton Siphon',    cost: 1.2e4, prod: { b: 30 },               desc: 'Vacuums the nightly migration — the largest on Earth.' },
  { id: 'biofarm',  zone: 'twilight', icon: '✨', name: 'Bioluminal Farm',    cost: 7.5e4, prod: { b: 120 },              desc: 'Rows of glowing cultures light the dark like a drowned city.' },
  { id: 'squid',    zone: 'twilight', icon: '🦑', name: 'Squid Ranch',        cost: 3.5e5, prod: { b: 500, p: 0.01 },     desc: 'Free-range squid. The fences are mostly a suggestion.' },
  { id: 'deeplab',  zone: 'twilight', icon: '🧪', name: 'Twilight Laboratory',cost: 9e5,   prod: { r: 0.6 },              desc: 'Pressure-sealed labs studying the creatures of the gloom.' },
  // Midnight
  { id: 'vent',     zone: 'midnight', icon: '🌋', name: 'Hydrothermal Tap',   cost: 4e6,   prod: { b: 2200 },             desc: 'Harnesses black smokers venting at 400°C.' },
  { id: 'whalefall',zone: 'midnight', icon: '🐋', name: 'Whalefall Refinery', cost: 2.2e7, prod: { b: 9000 },             desc: 'A single whalefall feeds an ecosystem for decades. You speed that up.' },
  { id: 'forge',    zone: 'midnight', icon: '⚙️', name: 'Pressure Forge',     cost: 1.1e8, prod: { b: 38000 },            desc: 'Uses the crushing deep itself as an industrial press.' },
  { id: 'observatory', zone: 'midnight', icon: '🔭', name: 'Abyssal Observatory', cost: 2.8e8, prod: { r: 5 },           desc: 'Watches the dark. Sometimes the dark watches back.' },
  // Abyssal
  { id: 'brine',    zone: 'abyssal', icon: '🧂', name: 'Brine Pool Extractor', cost: 1.6e9, prod: { b: 1.6e5 },           desc: 'Taps toxic underwater lakes that kill whatever swims in.' },
  { id: 'xeno',     zone: 'abyssal', icon: '🕸️', name: 'Xenophyophore Field', cost: 8.5e9, prod: { b: 7e5, p: 0.05 },    desc: 'Farms of giant single-celled organisms the size of your fist.' },
  { id: 'levpen',   zone: 'abyssal', icon: '🐉', name: 'Leviathan Pen',       cost: 4.5e10, prod: { b: 3.2e6 },           desc: 'You domesticated... something. It pays rent in bubbles.' },
  { id: 'voidlab',  zone: 'abyssal', icon: '⚛️', name: 'Void Laboratory',     cost: 1.2e11, prod: { r: 35 },              desc: 'Researches physics that only work below 4,000 meters.' },
  // Hadal
  { id: 'drill',    zone: 'hadal', icon: '🛠️', name: 'Trench Drill',          cost: 7e11,  prod: { b: 1.6e7 },            desc: 'Bores into the trench wall, into sediment older than continents.' },
  { id: 'reactor',  zone: 'hadal', icon: '☢️', name: 'Hadal Reactor',         cost: 3.5e12, prod: { b: 7.5e7 },           desc: 'Runs on pressure differentials and questionable safety margins.' },
  { id: 'spire',    zone: 'hadal', icon: '🗼', name: 'Eldritch Spire',        cost: 1.8e13, prod: { b: 3.4e8, p: 0.4 },   desc: 'It was already here. It hums when you feed it pearls.' },
  { id: 'singlab',  zone: 'hadal', icon: '🌌', name: 'Singularity Lab',       cost: 6e13,  prod: { r: 250 },              desc: 'Science at the bottom of the world, on the edge of something else.' }
];
DATA.buildingById = Object.fromEntries(DATA.buildings.map(b => [b.id, b]));
DATA.COST_GROWTH = 1.15;

/* ---------- TECH TREE ---------- */
DATA.techs = [
  { id: 'sonar1',     icon: '📡', name: 'Sonar Mapping',          cost: 10,    req: [],                       desc: 'Chart the Twilight Zone (200–1,000 m), unlocking descent.' },
  { id: 'biology',    icon: '🧬', name: 'Marine Biology',         cost: 20,    req: [],                       desc: 'Unlocks the Bestiary — study and domesticate marine life.' },
  { id: 'hydraulics', icon: '🦾', name: 'Hydraulic Collectors',   cost: 30,    req: [],                       desc: 'Harvest clicks are 3× as powerful.' },
  { id: 'filtration', icon: '💧', name: 'Efficient Filtration',   cost: 45,    req: ['sonar1'],               desc: 'All production +25%.' },
  { id: 'salvage',    icon: '⚓', name: 'Salvage Operations',     cost: 60,    req: ['sonar1'],               desc: 'Unlocks Expeditions to shipwrecks and lost things.' },
  { id: 'pressure1',  icon: '🛡️', name: 'Reinforced Hulls',       cost: 120,   req: ['sonar1'],               desc: 'Survive the Midnight Zone (1,000–4,000 m).' },
  { id: 'pearlcraft', icon: '🫧', name: 'Pearl Cultivation',      cost: 150,   req: ['biology'],              desc: 'Pearl production ×2.' },
  { id: 'autoharvest',icon: '🤖', name: 'Auto-Harvesters',        cost: 250,   req: ['hydraulics'],           desc: 'Drones harvest automatically: 1 click per second.' },
  { id: 'thermal',    icon: '♨️', name: 'Thermal Recycling',      cost: 400,   req: ['pressure1'],            desc: 'All production +50%.' },
  { id: 'resonance',  icon: '🔊', name: 'Resonant Pulse',         cost: 600,   req: ['hydraulics'],           desc: 'Each click also gains 1% of your bubbles/sec.' },
  { id: 'cryo',       icon: '🧊', name: 'Cryo-Stasis Crews',      cost: 900,   req: ['thermal'],              desc: 'Offline progress at 100% rate (up from 50%), cap 24h (up from 8h).' },
  { id: 'pressure2',  icon: '🫙', name: 'Titanium Bathysphere',   cost: 1200,  req: ['pressure1'],            desc: 'Survive the Abyssal Zone (4,000–6,000 m).' },
  { id: 'symbiosis',  icon: '🤝', name: 'Symbiotic Networks',     cost: 1500,  req: ['biology', 'pearlcraft'],desc: 'Domesticated creature bonuses are 50% stronger.' },
  { id: 'attunement', icon: '🌀', name: 'Abyssal Attunement',     cost: 2500,  req: ['pressure2'],            desc: 'Unlocks Abyssal Rebirth — the prestige layer.' },
  { id: 'pressure3',  icon: '🜏', name: 'Void-Alloy Plating',     cost: 6000,  req: ['pressure2'],            desc: 'Survive the Hadal Zone (6,000–11,000 m). The trenches await.' },
  { id: 'whisper',    icon: '🐚', name: "The Drowned God's Whisper", cost: 25000, req: ['pressure3', 'attunement'], desc: 'All production ×3. You finally understand what the spire is humming.' }
];
DATA.techById = Object.fromEntries(DATA.techs.map(t => [t.id, t]));

/* ---------- CREATURES ----------
   state per creature: 0 = undiscovered, 1 = studied, 2 = domesticated
   effect types: zone (mult on a zone's bubble buildings), global (all production),
                 click, pearls, research, cost (building cost mult)               */
DATA.creatures = [
  // Sunlight
  { id: 'clownfish', zone: 'sunlight', icon: '🐠', name: 'Clownfish', real: true,
    study: 5,  dom: 5,   effect: { type: 'zone', zone: 'sunlight', mult: 1.10 },
    desc: 'Immune to anemone stings. Excellent morale officers for the reef crews.' },
  { id: 'turtle', zone: 'sunlight', icon: '🐢', name: 'Green Sea Turtle', real: true,
    study: 12, dom: 12,  effect: { type: 'global', mult: 1.03 },
    desc: 'Navigates by Earth’s magnetic field. Your couriers follow her routes.' },
  { id: 'reefocto', zone: 'sunlight', icon: '🐙', name: 'Reef Octopus', real: true,
    study: 20, dom: 25,  effect: { type: 'click', mult: 1.25 },
    desc: 'Three hearts, nine brains, zero respect for your equipment locks.' },
  { id: 'dolphin', zone: 'sunlight', icon: '🐬', name: 'Bottlenose Dolphin', real: true,
    study: 35, dom: 45,  effect: { type: 'research', mult: 1.15 },
    desc: 'Calls every researcher by a unique signature whistle. They’re flattered.' },
  // Twilight
  { id: 'lanternfish', zone: 'twilight', icon: '🏮', name: 'Lanternfish', real: true,
    study: 70, dom: 90,  effect: { type: 'zone', zone: 'twilight', mult: 1.12 },
    desc: 'Possibly the most abundant vertebrate on Earth. Free mood lighting.' },
  { id: 'barreleye', zone: 'twilight', icon: '👁️', name: 'Barreleye Fish', real: true,
    study: 110, dom: 140, effect: { type: 'research', mult: 1.20 },
    desc: 'A transparent head with rotating tubular eyes. Sees everything, judges quietly.' },
  { id: 'vampsquid', zone: 'twilight', icon: '🦑', name: 'Vampire Squid', real: true,
    study: 160, dom: 220, effect: { type: 'pearls', mult: 1.25 },
    desc: 'Vampyroteuthis infernalis — “vampire squid from hell.” Mostly eats marine snow. Misunderstood.' },
  { id: 'glimmershoal', zone: 'twilight', icon: '💫', name: 'Glimmershoal', real: false,
    study: 220, dom: 320, effect: { type: 'zone', zone: 'twilight', mult: 1.18 },
    desc: 'A school of fish that swims in perfect synchrony, spelling out words no one taught them.' },
  // Midnight
  { id: 'anglerfish', zone: 'midnight', icon: '🎣', name: 'Humpback Anglerfish', real: true,
    study: 350, dom: 550, effect: { type: 'zone', zone: 'midnight', mult: 1.15 },
    desc: 'Her lure is a colony of glowing bacteria. Males fuse to her body forever. Romance!' },
  { id: 'gulper', zone: 'midnight', icon: '🐍', name: 'Gulper Eel', real: true,
    study: 500, dom: 800, effect: { type: 'global', mult: 1.05 },
    desc: 'A mouth with an eel attached. Swallows prey larger than itself, and your spare wrenches.' },
  { id: 'dumbo', zone: 'midnight', icon: '🐘', name: 'Dumbo Octopus', real: true,
    study: 700, dom: 1100, effect: { type: 'pearls', mult: 1.30 },
    desc: 'Flaps ear-like fins to fly through the dark. The deepest-living octopus known.' },
  { id: 'choir', zone: 'midnight', icon: '🎶', name: 'The Drowned Choir', real: false,
    study: 950, dom: 1500, effect: { type: 'click', mult: 2 },
    desc: 'Voices in the vent-fields, singing in harmony. Sonar says nothing is there. The singing continues.' },
  // Abyssal
  { id: 'isopod', zone: 'abyssal', icon: '🪳', name: 'Giant Isopod', real: true,
    study: 1400, dom: 2600, effect: { type: 'zone', zone: 'abyssal', mult: 1.15 },
    desc: 'A pill bug the size of a cat. Can fast for five years, then eats an entire whale snack.' },
  { id: 'seapig', zone: 'abyssal', icon: '🐖', name: 'Sea Pig', real: true,
    study: 1900, dom: 3600, effect: { type: 'cost', mult: 0.95 },
    desc: 'Scotoplanes — pink sea cucumbers that herd across the ooze. Surprisingly good at logistics.' },
  { id: 'tripodfish', zone: 'abyssal', icon: '🦯', name: 'Tripod Fish', real: true,
    study: 2500, dom: 5000, effect: { type: 'research', mult: 1.30 },
    desc: 'Stands motionless on three bony stilts, facing the current. The deep’s most patient scientist.' },
  { id: 'mimic', zone: 'abyssal', icon: '🌫️', name: 'Abyssal Mimic', real: false,
    study: 3200, dom: 7500, effect: { type: 'zone', zone: 'abyssal', mult: 1.20 },
    desc: 'It imitates your submersibles, then your divers, then their voices. It wants to be helpful. Probably.' },
  // Hadal
  { id: 'snailfish', zone: 'hadal', icon: '🐌', name: 'Hadal Snailfish', real: true,
    study: 6000, dom: 16000, effect: { type: 'zone', zone: 'hadal', mult: 1.20 },
    desc: 'The deepest fish ever filmed (~8,300 m). Soft, translucent, utterly unbothered by 800 atmospheres.' },
  { id: 'amphipod', zone: 'hadal', icon: '🦐', name: 'Giant Hadal Amphipod', real: true,
    study: 8500, dom: 25000, effect: { type: 'global', mult: 1.10 },
    desc: 'Alicella gigantea — a shrimp-like scavenger ten times its cousins’ size, found 7 km down.' },
  { id: 'wyrm', zone: 'hadal', icon: '🐉', name: 'Trench Wyrm', real: false,
    study: 12000, dom: 40000, effect: { type: 'global', mult: 1.25 },
    desc: 'Sonar paints a body 900 m long, threaded through the trench like a vein. It has never once moved. Keep it that way.' },
  { id: 'lumen', zone: 'hadal', icon: '💡', name: 'Lumen Leviathan', real: false,
    study: 18000, dom: 65000, effect: { type: 'global', mult: 1.5 },
    desc: 'A whale-shaped constellation of light, seen only when every lamp is off. It guides lost crews home. No one knows why.' }
];
DATA.creatureById = Object.fromEntries(DATA.creatures.map(c => [c.id, c]));

/* ---------- SHIPWRECKS / EXPEDITIONS ----------
   wreck state: 0 = unexplored, 2 = explored (1 reserved for "in progress")    */
DATA.wrecks = [
  { id: 'minnow', zone: 'sunlight', name: "Smuggler's Skiff “Minnow”", depth: '40 m', real: false,
    cost: 2.5e4, dur: 60, relics: 1, pearls: 20, bonus: 0.04,
    lore: 'A rum-runner’s skiff scuttled in a hurry. The cargo hold is full of pearls and one very confused octopus wearing a hat.' },
  { id: 'yongala', zone: 'sunlight', name: 'SS Yongala', depth: '28 m', real: true,
    cost: 1e5, dur: 120, relics: 2, pearls: 40, bonus: 0.05,
    lore: 'Lost with all 122 souls in a 1911 cyclone off Queensland. Today the wreck is a thriving artificial reef — sea snakes, rays, and giant groupers patrol her decks.' },
  { id: 'sanjose', zone: 'twilight', name: 'San José Galleon', depth: '~600 m', real: true,
    cost: 2e6, dur: 240, relics: 3, pearls: 150, bonus: 0.06,
    lore: 'A Spanish treasure galleon sunk in 1708 carrying gold, silver and emeralds — the “holy grail of shipwrecks,” worth billions. Your divers leave the gold; the maps were worth more.' },
  { id: 'caravel', zone: 'twilight', name: 'The Pale Caravel', depth: '800 m', real: false,
    cost: 6e6, dur: 300, relics: 3, pearls: 220, bonus: 0.06,
    lore: 'No flag, no name, no nails — the hull is grown, not built, from a single piece of bone-white coral. The captain’s log is written in tide tables for a sea that doesn’t exist.' },
  { id: 'titanic', zone: 'midnight', name: 'RMS Titanic', depth: '3,800 m', real: true,
    cost: 1.5e8, dur: 480, relics: 5, pearls: 800, bonus: 0.08,
    lore: 'The unsinkable ship, resting in two pieces since 1912. Rusticles drip from her bow like candle wax — bacteria are slowly eating her back into the sea.' },
  { id: 'vesper', zone: 'midnight', name: 'Lanternfleet “Vesper”', depth: '2,900 m', real: false,
    cost: 4e8, dur: 600, relics: 6, pearls: 1200, bonus: 0.08,
    lore: 'Flagship of a fleet that sailed down, on purpose. Her lanterns still burn without fuel. The crew manifest lists 300 names; all of them yours, in handwriting you recognize.' },
  { id: 'bismarck', zone: 'abyssal', name: 'KMS Bismarck', depth: '4,700 m', real: true,
    cost: 2e10, dur: 900, relics: 8, pearls: 4000, bonus: 0.10,
    lore: 'The great battleship, sunk in 1941 and found upright on the abyssal plain in 1989, having slid down an undersea volcano. Her swastikas are gone; the sea keeps her honest.' },
  { id: 'erebus', zone: 'abyssal', name: 'Voidship “Erebus Dream”', depth: '5,600 m', real: false,
    cost: 6e10, dur: 1100, relics: 10, pearls: 6000, bonus: 0.10,
    lore: 'A vessel built to sail the dark between waters — whatever that means. Its engine is a sealed jar of night. Do not open the jar. The jar is already open. Do not close the jar.' },
  { id: 'johnston', zone: 'hadal', name: 'USS Johnston', depth: '6,456 m', real: true,
    cost: 2e12, dur: 1500, relics: 14, pearls: 25000, bonus: 0.12,
    lore: 'The destroyer that charged a battleship fleet at Samar, 1944. Found in 2019 — the deepest shipwreck ever surveyed. Her hull number, 557, is still bright on the bow.' },
  { id: 'firstvessel', zone: 'hadal', name: 'The First Vessel', depth: '10,900 m', real: false,
    cost: 1e13, dur: 2000, relics: 20, pearls: 60000, bonus: 0.15,
    lore: 'At the very bottom of the trench: a boat. Older than boats. Older than the trench. A single oar rests across the seats, still wet, as if someone just stepped out.' }
];
DATA.wreckById = Object.fromEntries(DATA.wrecks.map(w => [w.id, w]));

/* ---------- ARTIFACTS (relic shop) ---------- */
DATA.artifacts = [
  { id: 'bell',      icon: '🔔', name: "Ship's Bell",           cost: 3,  desc: 'All production +15%. It rings at midnight; the fish gather.' },
  { id: 'astrolabe', icon: '🧭', name: "Captain's Astrolabe",   cost: 6,  desc: 'Research +50%. It points down. It has always pointed down.' },
  { id: 'crown',     icon: '👑', name: 'Drowned Crown',         cost: 10, desc: 'Click power ×5. Heavy is the head, wet is the crown.' },
  { id: 'idol',      icon: '🗿', name: 'Black Pearl Idol',      cost: 18, desc: 'Pearl gain ×3. Its eyes follow your oyster beds approvingly.' },
  { id: 'starchart', icon: '🌠', name: 'Star Chart of the Deep',cost: 30, desc: 'Essence gain from Rebirth +50%. The constellations are wrong, but useful.' },
  { id: 'heart',     icon: '💜', name: 'Heart of the Trench',   cost: 50, desc: 'All production ×2. It beats once per tide. Now your empire does too.' }
];
DATA.artifactById = Object.fromEntries(DATA.artifacts.map(a => [a.id, a]));

/* ---------- UPGRADES ---------- */
// Click upgrades (bubbles)
DATA.clickUpgrades = [
  { id: 'c1', icon: '🧤', name: 'Reinforced Gloves',   cost: 100,   mult: 2, desc: 'Click power ×2.' },
  { id: 'c2', icon: '🪠', name: 'Suction Harvester',   cost: 2500,  mult: 2, desc: 'Click power ×2.' },
  { id: 'c3', icon: '🕸️', name: 'Sonic Net',           cost: 5e4,   mult: 2, desc: 'Click power ×2.' },
  { id: 'c4', icon: '🎼', name: 'Harmonic Collector',  cost: 1e6,   mult: 3, desc: 'Click power ×3.' },
  { id: 'c5', icon: '🌀', name: 'Graviton Scoop',      cost: 5e7,   mult: 3, desc: 'Click power ×3.' },
  { id: 'c6', icon: '🌊', name: 'Tidal Singularity',   cost: 5e9,   mult: 4, desc: 'Click power ×4.' },
  { id: 'c7', icon: '🐚', name: 'Whisper of the Deep', cost: 5e11,  mult: 5, desc: 'Click power ×5.' }
];

// Pearl upgrades
DATA.pearlUpgrades = [
  { id: 'irid',      icon: '🌈', name: 'Iridescent Coating',  cost: 50,    desc: 'All production +10%.' },
  { id: 'siren',     icon: '🧜', name: 'Siren Song',          cost: 150,   desc: 'Click power ×2.' },
  { id: 'nacre',     icon: '⚙️', name: 'Nacre Engines',       cost: 400,   desc: 'Sunlight & Twilight production ×2.' },
  { id: 'abyssglow', icon: '🔮', name: 'Abyssal Glow',        cost: 1200,  desc: 'Midnight & Abyssal production ×2.' },
  { id: 'moonpool',  icon: '🌕', name: 'Moonpool Resonator',  cost: 3000,  desc: 'All production +25%.' },
  { id: 'hadalchant',icon: '🕯️', name: 'Hadal Chant',         cost: 10000, desc: 'Hadal production ×3.' }
];

// Building tier upgrades (auto-generated): at N owned, buy a ×2 boost
DATA.buildingUpgrades = [];
DATA.buildings.forEach(b => {
  [
    { n: 10,  costMult: 25,    tag: 'I'   },
    { n: 25,  costMult: 250,   tag: 'II'  },
    { n: 50,  costMult: 2500,  tag: 'III' },
    { n: 100, costMult: 40000, tag: 'IV'  }
  ].forEach(t => {
    DATA.buildingUpgrades.push({
      id: `bu_${b.id}_${t.n}`, building: b.id, need: t.n,
      icon: b.icon, name: `${b.name} ${t.tag}`,
      cost: b.cost * t.costMult, mult: 2,
      desc: `${b.name} output ×2. (Requires ${t.n} owned)`
    });
  });
});
DATA.upgradeById = Object.fromEntries(
  [...DATA.clickUpgrades, ...DATA.pearlUpgrades, ...DATA.buildingUpgrades].map(u => [u.id, u])
);

/* ---------- ESSENCE (prestige) UPGRADES ---------- */
DATA.essenceUpgrades = [
  { id: 'tide',    icon: '🌊', name: 'Tidal Inheritance',  cost: 2,  desc: 'Begin each Rebirth with 100,000 bubbles.' },
  { id: 'glow',    icon: '🌟', name: 'Everglow',           cost: 4,  desc: 'All production +30%, forever.' },
  { id: 'hoard',   icon: '💰', name: "Pearl Hoard",        cost: 6,  desc: 'Keep your pearls through Rebirth.' },
  { id: 'charts',  icon: '🗺️', name: 'Ancient Charts',     cost: 10, desc: 'Expeditions are twice as fast and award double relics.' },
  { id: 'memory',  icon: '🧠', name: 'Deep Memory',        cost: 15, desc: 'Keep all researched technology through Rebirth.' },
  { id: 'dream',   icon: '💤', name: 'Dreaming Spires',    cost: 25, desc: 'Research production ×3.' },
  { id: 'levheart',icon: '🫀', name: "Leviathan's Heart",  cost: 60, desc: 'All production ×3. The trench approves.' }
];
DATA.essenceUpgradeById = Object.fromEntries(DATA.essenceUpgrades.map(e => [e.id, e]));

/* ---------- CURRENCY META ---------- */
DATA.currencies = [
  { id: 'bubbles',  icon: '🫧', name: 'Bubbles' },
  { id: 'pearls',   icon: '⚪', name: 'Pearls' },
  { id: 'research', icon: '🧪', name: 'Research' },
  { id: 'relics',   icon: '🏺', name: 'Relics' },
  { id: 'essence',  icon: '🔮', name: 'Essence' }
];
