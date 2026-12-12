// Enemy definitions and intent patterns for The Drowned Lantern.
// Each enemy cycles a pattern of intents; the next intent is always shown
// to the player before it happens, so every turn is a planning puzzle.

export const ENEMY_LIBRARY = {
  brineHusk: {
    name: 'Brine Husk', hp: [34, 40], art: 'husk', tier: 'normal',
    pattern: [
      { kind: 'attack', dmg: 7, label: 'Claw' },
      { kind: 'attack', dmg: 7, label: 'Claw' },
      { kind: 'defend', block: 8, label: 'Shell Up' },
    ],
  },
  gutterEel: {
    name: 'Gutter Eel', hp: [28, 34], art: 'eel', tier: 'normal',
    pattern: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Bite' },
      { kind: 'debuff', weak: 1, label: 'Murk Spit' },
      { kind: 'attack', dmg: 9, label: 'Lunge' },
    ],
  },
  waxAcolyte: {
    name: 'Wax Acolyte', hp: [32, 38], art: 'acolyte', tier: 'normal',
    pattern: [
      { kind: 'buff', strength: 2, label: 'Kindle' },
      { kind: 'attack', dmg: 6, label: 'Wax Bolt' },
      { kind: 'attack', dmg: 6, label: 'Wax Bolt' },
      { kind: 'defend', block: 10, label: 'Melted Veil' },
    ],
  },
  mirrorMoth: {
    name: 'Mirror Moth', hp: [30, 36], art: 'moth', tier: 'normal',
    pattern: [
      { kind: 'debuff', vulnerable: 1, label: 'Dazzle' },
      { kind: 'attack', dmg: 8, label: 'Wing Slash' },
      { kind: 'attack', dmg: 3, hits: 3, label: 'Flutter' },
    ],
  },
  siltBrute: {
    name: 'Silt Brute', hp: [52, 60], art: 'brute', tier: 'normal',
    pattern: [
      { kind: 'attack', dmg: 12, label: 'Slam' },
      { kind: 'defend', block: 12, label: 'Mud Wall' },
      { kind: 'attack', dmg: 12, label: 'Slam' },
      { kind: 'buff', strength: 3, label: 'Swell' },
    ],
  },
  chainWarden: {
    name: 'Chain Warden', hp: [86, 94], art: 'warden', tier: 'elite',
    pattern: [
      { kind: 'attack', dmg: 10, label: 'Chain Lash' },
      { kind: 'debuff', weak: 2, label: 'Shackle' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Flail' },
      { kind: 'defend', block: 16, label: 'Iron Prayer' },
    ],
  },
  bellRevenant: {
    name: 'Bell Revenant', hp: [78, 86], art: 'revenant', tier: 'elite',
    pattern: [
      { kind: 'attack', dmg: 13, label: 'Toll Strike' },
      { kind: 'buff', strength: 2, label: 'Deepen' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Tolls' },
      { kind: 'debuff', vulnerable: 2, label: 'Cracked Note' },
    ],
  },
  sunkenCantor: {
    name: 'The Sunken Cantor', hp: [168, 168], art: 'cantor', tier: 'boss',
    pattern: [
      { kind: 'attack', dmg: 14, label: 'Drowned Hymn' },
      { kind: 'debuff', weak: 1, vulnerable: 1, label: 'False Verse' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Choir of Chains' },
      { kind: 'defend', block: 20, label: 'Floodgate' },
    ],
    phases: [
      { at: 0.66, strength: 2, label: 'The Cantor rises — verse two!' },
      { at: 0.33, strength: 3, label: 'The bell cracks — final verse!' },
    ],
  },
};

export function spawnEnemy(id, rng, floorScale) {
  const def = ENEMY_LIBRARY[id];
  const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  const hp = Math.round(base * (1 + floorScale));
  return {
    id, name: def.name, art: def.art, tier: def.tier,
    hp, maxHp: hp, block: 0,
    poison: 0, weak: 0, vulnerable: 0, strength: 0,
    pattern: def.pattern, patternIdx: Math.floor(rng() * def.pattern.length),
    phases: def.phases ? def.phases.map((p) => ({ ...p, fired: false })) : [],
    intent: null, flash: false,
  };
}

export function encounterFor(nodeType, rng, floor) {
  const normals = ['brineHusk', 'gutterEel', 'waxAcolyte', 'mirrorMoth', 'siltBrute'];
  const elites = ['chainWarden', 'bellRevenant'];
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (nodeType === 'boss') return ['sunkenCantor'];
  if (nodeType === 'elite') return [pick(elites)];
  if (floor >= 4 && rng() < 0.38) {
    const first = pick(normals.slice(0, 4));
    let second = pick(normals.slice(0, 4));
    if (second === first) second = 'gutterEel';
    return [first, second];
  }
  return [pick(normals)];
}

export function intentText(enemy) {
  const it = enemy.intent;
  if (!it) return '';
  if (it.kind === 'attack') {
    const per = Math.max(0, it.dmg + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    return it.hits > 1 ? `⚔ ${shown}×${it.hits} ${it.label}` : `⚔ ${shown} ${it.label}`;
  }
  if (it.kind === 'defend') return `🛡 ${it.block} ${it.label}`;
  if (it.kind === 'buff') return `⬆ +${it.strength} Str ${it.label}`;
  return `☠ ${it.label}`;
}
