// Card, relic and potion definitions for The Drowned Lantern.
// Every name and effect is original to this game. A card instance in a deck
// is { id, up } — `up` applies the upgraded numbers from the definition.

export const CARD_LIBRARY = {
  // ---- starter deck ----
  emberJab:      { name: 'Ember Jab',       cost: 1, type: 'attack', rarity: 'starter', icon: 'flame',
                   text: 'Deal <b>6</b> damage.', dmg: 6, up: { dmg: 9, text: 'Deal <b>9</b> damage.' } },
  saltWard:      { name: 'Salt Ward',       cost: 1, type: 'skill',  rarity: 'starter', icon: 'shield',
                   text: 'Gain <b>5</b> Block.', block: 5, up: { block: 8, text: 'Gain <b>8</b> Block.' } },
  wickSpark:     { name: 'Wick Spark',      cost: 0, type: 'attack', rarity: 'starter', icon: 'spark',
                   text: 'Deal <b>3</b> damage. Draw <b>1</b> card.', dmg: 3, draw: 1,
                   up: { dmg: 5, text: 'Deal <b>5</b> damage. Draw <b>1</b> card.' } },

  // ---- common ----
  tideLash:      { name: 'Tide Lash',       cost: 1, type: 'attack', rarity: 'common', icon: 'wave',
                   text: 'Deal <b>8</b> damage.', dmg: 8, up: { dmg: 11, text: 'Deal <b>11</b> damage.' } },
  brineShield:   { name: 'Brine Shield',    cost: 1, type: 'skill',  rarity: 'common', icon: 'shield',
                   text: 'Gain <b>8</b> Block.', block: 8, up: { block: 11, text: 'Gain <b>11</b> Block.' } },
  candleFlurry:  { name: 'Candle Flurry',   cost: 1, type: 'attack', rarity: 'common', icon: 'flame',
                   text: 'Deal <b>4</b> damage <b>twice</b>.', dmg: 4, hits: 2,
                   up: { dmg: 5, text: 'Deal <b>5</b> damage <b>twice</b>.' } },
  kelpSnare:     { name: 'Kelp Snare',      cost: 1, type: 'skill',  rarity: 'common', icon: 'kelp',
                   text: 'Apply <b>1 Weak</b> and <b>1 Vulnerable</b>.', weak: 1, vulnerable: 1,
                   up: { weak: 2, vulnerable: 2, text: 'Apply <b>2 Weak</b> and <b>2 Vulnerable</b>.' } },
  netHaul:       { name: 'Net Haul',        cost: 1, type: 'skill',  rarity: 'common', icon: 'net',
                   text: 'Draw <b>2</b> cards. Gain <b>3</b> Block.', draw: 2, block: 3,
                   up: { draw: 3, text: 'Draw <b>3</b> cards. Gain <b>3</b> Block.' } },
  gaffHook:      { name: 'Gaff Hook',       cost: 2, type: 'attack', rarity: 'common', icon: 'hook',
                   text: 'Deal <b>14</b> damage.', dmg: 14, up: { dmg: 18, text: 'Deal <b>18</b> damage.' } },
  waxSeal:       { name: 'Wax Seal',        cost: 1, type: 'skill',  rarity: 'common', icon: 'seal',
                   text: 'Gain <b>6</b> Block. Apply <b>1 Weak</b>.', block: 6, weak: 1,
                   up: { block: 9, text: 'Gain <b>9</b> Block. Apply <b>1 Weak</b>.' } },
  siltStep:      { name: 'Silt Step',       cost: 0, type: 'skill',  rarity: 'common', icon: 'wave',
                   text: 'Gain <b>1</b> Energy. <i>Exhaust.</i>', energy: 1, exhaust: true,
                   up: { energy: 2, text: 'Gain <b>2</b> Energy. <i>Exhaust.</i>' } },
  lanternSwing:  { name: 'Lantern Swing',   cost: 1, type: 'attack', rarity: 'common', icon: 'lantern',
                   text: 'Deal <b>7</b> damage. Gain <b>4</b> Block.', dmg: 7, block: 4,
                   up: { dmg: 9, block: 6, text: 'Deal <b>9</b> damage. Gain <b>6</b> Block.' } },

  // ---- uncommon ----
  venomousInk:   { name: 'Venomous Ink',    cost: 1, type: 'skill',  rarity: 'uncommon', icon: 'ink',
                   text: 'Apply <b>5 Poison</b>.', poison: 5,
                   up: { poison: 8, text: 'Apply <b>8 Poison</b>.' } },
  riptide:       { name: 'Riptide',         cost: 2, type: 'attack', rarity: 'uncommon', icon: 'wave',
                   text: 'Deal <b>10</b> damage to <b>ALL</b> enemies.', dmg: 10, all: true,
                   up: { dmg: 13, text: 'Deal <b>13</b> damage to <b>ALL</b> enemies.' } },
  bellResonance: { name: 'Bell Resonance',  cost: 1, type: 'power',  rarity: 'uncommon', icon: 'bell',
                   text: '<b>Power:</b> gain <b>1 Strength</b> each turn.', power: 'strengthPerTurn', powerAmt: 1,
                   up: { cost: 0, text: '<b>Power:</b> gain <b>1 Strength</b> each turn.' } },
  tidewall:      { name: 'Tidewall',        cost: 2, type: 'skill',  rarity: 'uncommon', icon: 'shield',
                   text: 'Gain <b>14</b> Block.', block: 14, up: { block: 18, text: 'Gain <b>18</b> Block.' } },
  harpoonLine:   { name: 'Harpoon Line',    cost: 1, type: 'attack', rarity: 'uncommon', icon: 'hook',
                   text: 'Deal <b>9</b> damage. Apply <b>2 Vulnerable</b>.', dmg: 9, vulnerable: 2,
                   up: { dmg: 12, text: 'Deal <b>12</b> damage. Apply <b>2 Vulnerable</b>.' } },
  undertow:      { name: 'Undertow',        cost: 1, type: 'attack', rarity: 'uncommon', icon: 'wave',
                   text: 'Deal <b>6</b> damage. Draw <b>1</b> card. Gain <b>1</b> Energy if it kills.',
                   dmg: 6, draw: 1, energyOnKill: 1,
                   up: { dmg: 8, text: 'Deal <b>8</b> damage. Draw <b>1</b> card. Gain <b>1</b> Energy if it kills.' } },
  glassEelBite:  { name: 'Glass Eel Bite',  cost: 1, type: 'attack', rarity: 'uncommon', icon: 'eel',
                   text: 'Deal <b>5</b> damage. Apply <b>3 Poison</b>.', dmg: 5, poison: 3,
                   up: { dmg: 7, poison: 4, text: 'Deal <b>7</b> damage. Apply <b>4 Poison</b>.' } },
  choirOfWax:    { name: 'Choir of Wax',    cost: 2, type: 'power',  rarity: 'uncommon', icon: 'candle',
                   text: '<b>Power:</b> gain <b>4 Block</b> each turn.', power: 'blockPerTurn', powerAmt: 4,
                   up: { powerAmt: 6, text: '<b>Power:</b> gain <b>6 Block</b> each turn.' } },
  secondWind:    { name: 'Second Wind',     cost: 1, type: 'skill',  rarity: 'uncommon', icon: 'spark',
                   text: 'Heal <b>6</b> HP. <i>Exhaust.</i>', heal: 6, exhaust: true,
                   up: { heal: 10, text: 'Heal <b>10</b> HP. <i>Exhaust.</i>' } },
  anchorDrop:    { name: 'Anchor Drop',     cost: 2, type: 'attack', rarity: 'uncommon', icon: 'anchor',
                   text: 'Deal <b>16</b> damage. Apply <b>1 Weak</b> to you.', dmg: 16, selfWeak: 1,
                   up: { dmg: 20, text: 'Deal <b>20</b> damage. Apply <b>1 Weak</b> to you.' } },

  // ---- rare ----
  drownedBellToll: { name: 'Drowned Bell Toll', cost: 3, type: 'attack', rarity: 'rare', icon: 'bell',
                   text: 'Deal <b>26</b> damage. Apply <b>2 Vulnerable</b>.', dmg: 26, vulnerable: 2,
                   up: { dmg: 34, text: 'Deal <b>34</b> damage. Apply <b>2 Vulnerable</b>.' } },
  stormLantern:  { name: 'Storm Lantern',   cost: 2, type: 'power',  rarity: 'rare', icon: 'lantern',
                   text: '<b>Power:</b> gain <b>1 Energy</b> each turn.', power: 'energyPerTurn', powerAmt: 1,
                   up: { cost: 1, text: '<b>Power:</b> gain <b>1 Energy</b> each turn.' } },
  maelstrom:     { name: 'Maelstrom',       cost: 2, type: 'attack', rarity: 'rare', icon: 'wave',
                   text: 'Deal <b>7</b> damage to <b>ALL</b> enemies <b>twice</b>.', dmg: 7, hits: 2, all: true,
                   up: { dmg: 9, text: 'Deal <b>9</b> damage to <b>ALL</b> enemies <b>twice</b>.' } },
  keepersOath:   { name: "Keeper's Oath",   cost: 1, type: 'power',  rarity: 'rare', icon: 'seal',
                   text: '<b>Power:</b> draw <b>1</b> extra card each turn.', power: 'drawPerTurn', powerAmt: 1,
                   up: { cost: 0, text: '<b>Power:</b> draw <b>1</b> extra card each turn.' } },
  dawnReturns:   { name: 'Dawn Returns',    cost: 2, type: 'skill',  rarity: 'rare', icon: 'spark',
                   text: 'Heal <b>14</b> HP. Draw <b>2</b> cards. <i>Exhaust.</i>', heal: 14, draw: 2, exhaust: true,
                   up: { heal: 20, text: 'Heal <b>20</b> HP. Draw <b>2</b> cards. <i>Exhaust.</i>' } },
  leviathanGrasp: { name: 'Leviathan Grasp', cost: 2, type: 'attack', rarity: 'rare', icon: 'kelp',
                   text: 'Deal <b>12</b> damage. Apply <b>6 Poison</b>.', dmg: 12, poison: 6,
                   up: { dmg: 15, poison: 9, text: 'Deal <b>15</b> damage. Apply <b>9 Poison</b>.' } },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'saltWard', 'saltWard', 'saltWard', 'saltWard',
  'wickSpark', 'wickSpark',
];

export function cardDef(instance) {
  const base = CARD_LIBRARY[instance.id];
  if (!instance.up || !base.up) return { ...base, id: instance.id, up: false };
  return { ...base, ...base.up, id: instance.id, up: true, name: base.name + '+' };
}

export function rewardPool(rarity) {
  return Object.keys(CARD_LIBRARY).filter((id) => CARD_LIBRARY[id].rarity === rarity);
}

export function rollRewardCards(rng, count, eliteBonus) {
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const rareChance = eliteBonus ? 0.22 : 0.09;
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + 0.34 ? 'uncommon' : 'common';
    const pool = rewardPool(rarity);
    const id = pool[Math.floor(rng() * pool.length)];
    if (!picks.includes(id)) picks.push(id);
  }
  return picks;
}

export const RELIC_LIBRARY = {
  brassCompass:  { name: 'Brass Compass',  icon: '🧭', desc: 'Start each combat with 6 Block.' },
  tidePearl:     { name: 'Tide Pearl',     icon: '🦪', desc: '+12 Max HP. Heal 12 now.' },
  emberPhial:    { name: 'Ember Phial',    icon: '🔥', desc: 'Gain 1 Energy on turn 1 of each combat.' },
  saltedHeart:   { name: 'Salted Heart',   icon: '🫀', desc: 'Heal 4 HP after each combat.' },
  gildedNet:     { name: 'Gilded Net',     icon: '🪙', desc: 'Gain 25% more gold.' },
  bellClapper:   { name: 'Bell Clapper',   icon: '🔔', desc: 'Start each combat with 1 Strength.' },
  waxenCrown:    { name: 'Waxen Crown',    icon: '👑', desc: 'Draw 1 extra card on turn 1.' },
  drownedKey:    { name: 'Drowned Key',    icon: '🗝️', desc: 'Card removal at shops is free.' },
  lanternOil:    { name: 'Lantern Oil',    icon: '🏮', desc: 'Start each combat with 1 Dexterity.' },
};

export const POTION_LIBRARY = {
  emberDraught:  { name: 'Ember Draught',  icon: '🧪', desc: 'Gain 2 Energy.' },
  brineBomb:     { name: 'Brine Bomb',     icon: '💣', desc: 'Deal 12 damage to the targeted enemy.' },
  mendingSalts:  { name: 'Mending Salts',  icon: '✨', desc: 'Heal 14 HP.' },
  wardTonic:     { name: 'Ward Tonic',     icon: '🛡️', desc: 'Gain 12 Block and draw 1 card.' },
};

export function randomRelic(rng, owned) {
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}

export function randomPotion(rng) {
  const pool = Object.keys(POTION_LIBRARY);
  return pool[Math.floor(rng() * pool.length)];
}
