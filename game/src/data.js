// Emberfall Deck — all game content: cards, enemies, relics, events.
// Card effect fields are interpreted by the combat engine in main.js:
// dmg/hits, block, draw, energy, vuln, weak, poison, burn, strength,
// heal, gold, selfDmg, plated, power flags, exhaust, aoe, randomHits.
export const CARDS = {
  strike:      { name: 'Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'single', icon: 'sword', hue: 8,
                 text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  guard:       { name: 'Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', hue: 210,
                 text: 'Gain 5 Block.', fx: { block: 5 }, up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  lanternFlare:{ name: 'Lantern Flare', cost: 1, type: 'attack', rarity: 'starter', target: 'single', icon: 'flame', hue: 32,
                 text: 'Deal 4 damage. Apply 2 Burn.', fx: { dmg: 4, burn: 2 }, up: { text: 'Deal 6 damage. Apply 3 Burn.', fx: { dmg: 6, burn: 3 } } },
  cinderSlash: { name: 'Cinder Slash', cost: 1, type: 'attack', rarity: 'common', target: 'single', icon: 'sword', hue: 16,
                 text: 'Deal 8 damage.', fx: { dmg: 8 }, up: { text: 'Deal 11 damage.', fx: { dmg: 11 } } },
  twinSparks:  { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'single', icon: 'spark', hue: 44,
                 text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },
  ironShutter: { name: 'Iron Shutter', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'shield', hue: 220,
                 text: 'Gain 8 Block.', fx: { block: 8 }, up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  piercingLight:{ name: 'Piercing Light', cost: 1, type: 'attack', rarity: 'common', target: 'single', icon: 'beam', hue: 52,
                 text: 'Deal 6 damage. Apply 1 Vulnerable.', fx: { dmg: 6, vuln: 1 }, up: { text: 'Deal 8 damage. Apply 2 Vulnerable.', fx: { dmg: 8, vuln: 2 } } },
  oilFlask:    { name: 'Oil Flask', cost: 1, type: 'skill', rarity: 'common', target: 'single', icon: 'flask', hue: 28,
                 text: 'Apply 4 Burn.', fx: { burn: 4 }, up: { text: 'Apply 6 Burn.', fx: { burn: 6 } } },
  venomWick:   { name: 'Venom Wick', cost: 1, type: 'skill', rarity: 'common', target: 'single', icon: 'drop', hue: 130,
                 text: 'Apply 4 Poison.', fx: { poison: 4 }, up: { text: 'Apply 6 Poison.', fx: { poison: 6 } } },
  sweepingFlame:{ name: 'Sweeping Flame', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'wave', hue: 20,
                 text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5, aoe: true }, up: { text: 'Deal 7 damage to ALL enemies.', fx: { dmg: 7, aoe: true } } },
  guardedStrike:{ name: 'Guarded Strike', cost: 1, type: 'attack', rarity: 'common', target: 'single', icon: 'swordShield', hue: 190,
                 text: 'Deal 6 damage. Gain 6 Block.', fx: { dmg: 6, block: 6 }, up: { text: 'Deal 8 damage. Gain 8 Block.', fx: { dmg: 8, block: 8 } } },
  slipstream:  { name: 'Slipstream', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'wind', hue: 180,
                 text: 'Draw 1 card.', fx: { draw: 1 }, up: { text: 'Draw 2 cards.', fx: { draw: 2 } } },
  kindle:      { name: 'Kindle', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'cards', hue: 38,
                 text: 'Draw 2 cards.', fx: { draw: 2 }, up: { cost: 0, text: 'Draw 2 cards.', fx: { draw: 2 } } },
  weakeningGlare:{ name: 'Weakening Glare', cost: 1, type: 'skill', rarity: 'common', target: 'single', icon: 'eye', hue: 265,
                 text: 'Apply 2 Weak and 1 Vulnerable.', fx: { weak: 2, vuln: 1 }, up: { text: 'Apply 3 Weak and 2 Vulnerable.', fx: { weak: 3, vuln: 2 } } },
  heavyBell:   { name: 'Heavy Bell', cost: 2, type: 'attack', rarity: 'uncommon', target: 'single', icon: 'bell', hue: 46,
                 text: 'Deal 15 damage. Apply 1 Weak.', fx: { dmg: 15, weak: 1 }, up: { text: 'Deal 19 damage. Apply 2 Weak.', fx: { dmg: 19, weak: 2 } } },
  aegisGlow:   { name: 'Aegis Glow', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'aegis', hue: 205,
                 text: 'Gain 13 Block. Draw 1 card.', fx: { block: 13, draw: 1 }, up: { text: 'Gain 16 Block. Draw 1 card.', fx: { block: 16, draw: 1 } } },
  shatter:     { name: 'Shatter', cost: 1, type: 'attack', rarity: 'uncommon', target: 'single', icon: 'shatter', hue: 195,
                 text: 'Deal 7 damage. If the target is Vulnerable, deal 8 more.', fx: { dmg: 7, vulnBonus: 8 },
                 up: { text: 'Deal 9 damage. If the target is Vulnerable, deal 10 more.', fx: { dmg: 9, vulnBonus: 10 } } },
  drainingWick:{ name: 'Draining Wick', cost: 1, type: 'attack', rarity: 'uncommon', target: 'single', icon: 'fang', hue: 335,
                 text: 'Deal 6 damage. Heal 3 HP.', fx: { dmg: 6, heal: 3 }, up: { text: 'Deal 8 damage. Heal 4 HP.', fx: { dmg: 8, heal: 4 } } },
  ricochet:    { name: 'Ricochet', cost: 1, type: 'attack', rarity: 'uncommon', target: 'none', icon: 'ricochet', hue: 55,
                 text: 'Deal 4 damage to a random enemy 3 times.', fx: { dmg: 4, randomHits: 3 },
                 up: { text: 'Deal 4 damage to a random enemy 4 times.', fx: { dmg: 4, randomHits: 4 } } },
  stoke:       { name: 'Stoke', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'flame', hue: 24,
                 text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true }, up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } } },
  secondWind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'heart', hue: 350,
                 text: 'Heal 7 HP. Exhaust.', fx: { heal: 7, exhaust: true }, up: { text: 'Heal 10 HP. Exhaust.', fx: { heal: 10, exhaust: true } } },
  caltropOil:  { name: 'Caltrop Oil', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'spikes', hue: 110,
                 text: 'Apply 3 Poison to ALL enemies.', fx: { poison: 3, aoe: true }, up: { text: 'Apply 4 Poison to ALL enemies.', fx: { poison: 4, aoe: true } } },
  fortify:     { name: 'Fortify', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'tower', hue: 230,
                 text: 'Gain 7 Block and 1 Strength.', fx: { block: 7, strength: 1 }, up: { text: 'Gain 9 Block and 1 Strength.', fx: { block: 9, strength: 1 } } },
  battleHymn:  { name: 'Battle Hymn', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'note', hue: 280,
                 text: 'Gain 2 Strength.', fx: { strength: 2 }, up: { text: 'Gain 3 Strength.', fx: { strength: 3 } } },
  stoneSkin:   { name: 'Stone Skin', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: 'stone', hue: 90,
                 text: 'At the start of your turn, gain 3 Block.', fx: { plated: 3 }, up: { text: 'At the start of your turn, gain 4 Block.', fx: { plated: 4 } } },
  infernoArc:  { name: 'Inferno Arc', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'inferno', hue: 12,
                 text: 'Deal 10 damage and apply 2 Burn to ALL enemies.', fx: { dmg: 10, burn: 2, aoe: true },
                 up: { text: 'Deal 13 damage and apply 3 Burn to ALL enemies.', fx: { dmg: 13, burn: 3, aoe: true } } },
  execution:   { name: 'Execution', cost: 2, type: 'attack', rarity: 'rare', target: 'single', icon: 'axe', hue: 0,
                 text: 'Deal 11 damage. Double damage if the target is below half HP.', fx: { dmg: 11, execute: true },
                 up: { text: 'Deal 14 damage. Double damage if the target is below half HP.', fx: { dmg: 14, execute: true } } },
  bulwarkSlam: { name: 'Bulwark Slam', cost: 2, type: 'attack', rarity: 'rare', target: 'single', icon: 'slam', hue: 215,
                 text: 'Deal damage equal to your Block.', fx: { dmgFromBlock: true }, up: { cost: 1, text: 'Deal damage equal to your Block.', fx: { dmgFromBlock: true } } },
  emberHeart:  { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'rare', target: 'self', icon: 'heartFlame', hue: 18,
                 text: 'At the start of your turn, apply 2 Burn to ALL enemies.', fx: { emberHeart: 2 },
                 up: { text: 'At the start of your turn, apply 3 Burn to ALL enemies.', fx: { emberHeart: 3 } } },
  phoenixSigil:{ name: 'Phoenix Sigil', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'phoenix', hue: 30,
                 text: 'Deal 18 damage to ALL enemies. Heal 6 HP. Exhaust.', fx: { dmg: 18, heal: 6, aoe: true, exhaust: true },
                 up: { text: 'Deal 23 damage to ALL enemies. Heal 8 HP. Exhaust.', fx: { dmg: 23, heal: 8, aoe: true, exhaust: true } } },
  adrenalWick: { name: 'Adrenal Wick', cost: 0, type: 'skill', rarity: 'rare', target: 'self', icon: 'bolt', hue: 58,
                 text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true },
                 up: { text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', fx: { energy: 2, draw: 2, exhaust: true } } },
  gildedStrike:{ name: 'Gilded Strike', cost: 1, type: 'attack', rarity: 'rare', target: 'single', icon: 'coinSword', hue: 48,
                 text: 'Deal 9 damage. Gain 12 Gold.', fx: { dmg: 9, gold: 12 }, up: { text: 'Deal 12 damage. Gain 16 Gold.', fx: { dmg: 12, gold: 16 } } },
};
export const STARTER_DECK = ['strike','strike','strike','strike','strike','guard','guard','guard','guard','lanternFlare'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export const RARITY_PRICE = { common: 45, uncommon: 75, rare: 130, starter: 30 };
export const RARITY_WEIGHT = { common: 62, uncommon: 30, rare: 8 };

// Enemy move kinds: atk (dmg x hits), block, buff (strength), debuff (weak/vuln on player),
// poison (on player), burn (on player), summon handled as buff for the boss.
export const ENEMIES = {
  drownedRat:  { name: 'Drowned Rat', hp: 30, kind: 'rat', hue: 150, moves: [
    { kind: 'atk', dmg: 6, label: 'Bite' }, { kind: 'atk', dmg: 4, hits: 2, label: 'Gnaw' }, { kind: 'atk', dmg: 8, label: 'Lunge' }] },
  gearBat:     { name: 'Gear Bat', hp: 26, kind: 'bat', hue: 270, moves: [
    { kind: 'atk', dmg: 5, hits: 2, label: 'Wing Slashes' }, { kind: 'debuff', weak: 1, label: 'Screech' }, { kind: 'atk', dmg: 9, label: 'Dive' }] },
  rustCultist: { name: 'Rust Cultist', hp: 36, kind: 'cultist', hue: 20, moves: [
    { kind: 'buff', strength: 2, label: 'Rust Prayer' }, { kind: 'atk', dmg: 7, label: 'Hex Bolt' }, { kind: 'atk', dmg: 10, label: 'Corrode' }] },
  floodHound:  { name: 'Flood Hound', hp: 42, kind: 'hound', hue: 200, moves: [
    { kind: 'atk', dmg: 8, label: 'Snap' }, { kind: 'atk', dmg: 4, hits: 3, label: 'Maul' }, { kind: 'debuff', vuln: 1, label: 'Howl' }] },
  bellWraith:  { name: 'Bell Wraith', hp: 46, kind: 'wraith', hue: 240, moves: [
    { kind: 'atk', dmg: 11, label: 'Toll' }, { kind: 'debuff', weak: 2, label: 'Mourn' }, { kind: 'atk', dmg: 7, poison: 2, label: 'Grave Chime' }] },
  clockKnight: { name: 'Clockwork Knight', hp: 58, kind: 'knight', hue: 45, moves: [
    { kind: 'atk', dmg: 12, label: 'Gear Blade' }, { kind: 'block', block: 12, label: 'Wind Up' }, { kind: 'atk', dmg: 7, hits: 2, label: 'Escapement' }] },
  tideSerpent: { name: 'Tide Serpent', hp: 50, kind: 'serpent', hue: 175, moves: [
    { kind: 'atk', dmg: 9, poison: 2, label: 'Venom Fang' }, { kind: 'atk', dmg: 13, label: 'Coil Crush' }, { kind: 'block', block: 10, label: 'Submerge' }] },
  gildedGolem: { name: 'Gilded Golem', hp: 92, kind: 'golem', hue: 48, elite: true, moves: [
    { kind: 'atk', dmg: 14, label: 'Vault Slam' }, { kind: 'block', block: 16, label: 'Gild' },
    { kind: 'atk', dmg: 8, hits: 2, label: 'Coin Fists' }, { kind: 'buff', strength: 2, label: 'Hoard Rage' }] },
  drownedAbbot:{ name: 'Drowned Abbot', hp: 84, kind: 'abbot', hue: 160, elite: true, moves: [
    { kind: 'debuff', vuln: 2, label: 'Drowning Sermon' }, { kind: 'atk', dmg: 12, poison: 2, label: 'Baptism' },
    { kind: 'atk', dmg: 16, label: 'Final Bell' }, { kind: 'buff', strength: 3, label: 'Deep Prayer' }] },
  hourkeeper:  { name: 'The Sunken Hourkeeper', hp: 158, kind: 'boss', hue: 18, boss: true, moves: [
    { kind: 'atk', dmg: 15, label: 'Hour Strike' }, { kind: 'debuff', weak: 2, vuln: 1, label: 'Time Rot' },
    { kind: 'atk', dmg: 8, hits: 3, label: 'Chime Barrage' }, { kind: 'buff', strength: 3, label: 'Wind the Heart' },
    { kind: 'atk', dmg: 22, label: 'Midnight Toll' }, { kind: 'block', block: 18, label: 'Floodgate' }] },
};
export const NORMAL_ENCOUNTERS = [
  ['drownedRat', 'gearBat'], ['rustCultist'], ['floodHound', 'drownedRat'], ['bellWraith'],
  ['gearBat', 'gearBat', 'drownedRat'], ['clockKnight'], ['tideSerpent', 'gearBat'],
  ['rustCultist', 'floodHound'], ['bellWraith', 'drownedRat'], ['clockKnight', 'gearBat'],
];
export const ELITE_ENCOUNTERS = [['gildedGolem'], ['drownedAbbot']];

export const RELICS = {
  brassHeart:  { name: 'Brass Heart', icon: 'heart', hue: 40, text: '+12 Max HP. Heal 12 HP when found.' },
  everflame:   { name: 'Everflame Wick', icon: 'flame', hue: 28, text: 'Gain 1 extra Energy on your first turn of each combat.' },
  sharpWick:   { name: 'Sharpened Wick', icon: 'sword', hue: 10, text: 'Start each combat with 1 Strength.' },
  ironLocket:  { name: 'Iron Locket', icon: 'shield', hue: 215, text: 'Start each combat with 6 Block.' },
  coinPurse:   { name: 'Sunken Coin Purse', icon: 'coin', hue: 50, text: 'Gain 30% more Gold from battles.' },
  salve:       { name: 'Keeper\u2019s Salve', icon: 'flask', hue: 140, text: 'Heal 4 HP after each battle.' },
  drawstring:  { name: 'Lantern Drawstring', icon: 'cards', hue: 190, text: 'Draw 1 extra card on your first turn of each combat.' },
  emberCrown:  { name: 'Ember Crown', icon: 'crown', hue: 22, text: 'Burn on enemies ticks for 2 extra damage.' },
  venomVial:   { name: 'Venom Vial', icon: 'drop', hue: 125, text: 'Poison on enemies ticks for 2 extra damage.' },
  hourglass:   { name: 'Cracked Hourglass', icon: 'hourglass', hue: 260, text: 'Every 3rd turn, gain 1 extra Energy.' },
};
export const RELIC_POOL = Object.keys(RELICS);

export const EVENTS = [
  { id: 'shrine', title: 'The Drowned Shrine', art: 'shrine',
    body: 'A shrine to the old lighthouse keeper stands waist-deep in black water. Coins glint on its altar, and the candle still burns under the surface.',
    choices: [
      { label: 'Offer 40 Gold', sub: 'Heal 18 HP', fx: { gold: -40, heal: 18 } },
      { label: 'Take the altar coins', sub: 'Gain 65 Gold, lose 6 HP', fx: { gold: 65, hp: -6 } },
      { label: 'Pray in silence', sub: 'Upgrade a random card', fx: { upgradeRandom: true } },
    ] },
  { id: 'ferryman', title: 'The Ferryman\u2019s Toll', art: 'boat',
    body: 'A hooded ferryman poles a flat boat through the flooded nave. "One fare," he says. "Coin, blood, or a memory of fire."',
    choices: [
      { label: 'Pay 35 Gold', sub: 'Gain a random Relic', fx: { gold: -35, relic: true } },
      { label: 'Pay in blood', sub: 'Lose 9 HP, gain a random Relic', fx: { hp: -9, relic: true } },
      { label: 'Swim instead', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'library', title: 'The Soggy Library', art: 'book',
    body: 'Shelves of swollen ledgers lean over the flood. One dry page flutters above the waterline, covered in a duelist\u2019s handwriting.',
    choices: [
      { label: 'Study the page', sub: 'Add a random rare card to your deck', fx: { rareCard: true } },
      { label: 'Dry your supplies', sub: 'Heal 12 HP', fx: { heal: 12 } },
      { label: 'Tear out a page', sub: 'Remove a random starter card', fx: { removeStarter: true } },
    ] },
  { id: 'forge', title: 'The Sunken Forge', art: 'anvil',
    body: 'The forge fire burns blue beneath the flood, impossibly. A hammer rests on the anvil, still warm, waiting for one last job.',
    choices: [
      { label: 'Reforge a card', sub: 'Upgrade a random card', fx: { upgradeRandom: true } },
      { label: 'Forge a heart of brass', sub: '+8 Max HP', fx: { maxHp: 8 } },
      { label: 'Melt scrap for coin', sub: 'Gain 50 Gold', fx: { gold: 50 } },
    ] },
];
export const NODE_META = {
  battle: { label: 'Battle', icon: 'sword', hue: 8 },
  elite:  { label: 'Elite', icon: 'crown', hue: 48 },
  rest:   { label: 'Rest Site', icon: 'flame', hue: 28 },
  shop:   { label: 'Shop', icon: 'coin', hue: 50 },
  event:  { label: 'Mystery', icon: 'eye', hue: 265 },
  boss:   { label: 'The Hourkeeper', icon: 'hourglass', hue: 0 },
};
