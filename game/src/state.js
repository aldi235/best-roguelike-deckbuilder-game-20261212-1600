// Run state for The Drowned Lantern: one object the whole game reads and
// mutates, plus the seeded RNG that makes screenshot scenes reproducible.

import { STARTER_DECK } from './cards.js';
import { generateMap } from './map.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffleInPlace(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title', // title | map | combat | reward | shop | rest | event | victory | defeat
    overlay: null,   // null | help | deck | discard
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['emberDraught'],
    map: generateMap(rng),
    currentNodeId: null, floor: 0,
    combat: null, reward: null, shop: null, event: null,
    stats: { combatsWon: 0, cardsPlayed: 0, goldEarned: 0, elitesSlain: 0 },
    log: '',
    fx: [], // floating numbers: { text, cls, side, slot, key }
    fxKey: 0,
  };
}

export function gainGold(run, amount) {
  const bonus = run.relics.includes('gildedNet') ? Math.round(amount * 0.25) : 0;
  run.gold += amount + bonus;
  run.stats.goldEarned += amount + bonus;
  return amount + bonus;
}

export function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function addFloatingNumber(run, text, cls, side, slot) {
  run.fx.push({ text, cls, side, slot: slot || 0, key: ++run.fxKey, born: Date.now() });
  if (run.fx.length > 14) run.fx.splice(0, run.fx.length - 14);
}
