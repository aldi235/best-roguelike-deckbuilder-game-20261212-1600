// Non-combat rooms for The Drowned Lantern: the shop, the rest site and
// three gamble-events. Each returns the next screen through run state.

import { rollRewardCards, randomRelic, randomPotion, CARD_LIBRARY } from './cards.js';
import { gainGold, healPlayer } from './state.js';
import { sfx } from './audio.js';

export function openShop(run) {
  const cardIds = rollRewardCards(run.rng, 3, false);
  run.shop = {
    cards: cardIds.map((id) => ({
      id, sold: false,
      price: CARD_LIBRARY[id].rarity === 'rare' ? 150 : CARD_LIBRARY[id].rarity === 'uncommon' ? 95 : 55,
    })),
    relic: randomRelic(run.rng, run.relics),
    relicPrice: 165, relicSold: false,
    potion: randomPotion(run.rng), potionPrice: 50, potionSold: false,
    removalUsed: false,
    removalPrice: run.relics.includes('drownedKey') ? 0 : 75,
  };
  run.screen = 'shop';
  run.log = 'The ferryman-moth spreads her wares.';
}

export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push({ id: item.id, up: false });
  sfx.coin();
  return true;
}

export function buyShopRelic(run) {
  const shop = run.shop;
  if (!shop.relic || shop.relicSold || run.gold < shop.relicPrice) return false;
  run.gold -= shop.relicPrice;
  shop.relicSold = true;
  gainRelic(run, shop.relic);
  sfx.coin();
  return true;
}

export function buyShopPotion(run) {
  const shop = run.shop;
  if (shop.potionSold || run.gold < shop.potionPrice || run.potions.length >= 3) return false;
  run.gold -= shop.potionPrice;
  shop.potionSold = true;
  run.potions.push(shop.potion);
  sfx.coin();
  return true;
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'tidePearl') {
    run.maxHp += 12;
    healPlayer(run, 12);
  }
  sfx.power();
}

const EVENTS = [
  {
    id: 'sunkenShrine', title: '⛪ The Sunken Shrine',
    body: 'A shrine to the First Keeper stands waist-deep in black water. Coins glint in the offering bowl — and something glints back.',
    choices: [
      { label: '🪙 Take the offering (+70 gold, lose 6 HP)', apply(run) { gainGold(run, 70); run.hp -= 6; return 'The water bites as you pocket the coins. +70 gold, -6 HP.'; } },
      { label: '🕯️ Light a candle (heal 12 HP)', apply(run) { const h = healPlayer(run, 12); sfx.heal(); return `Warmth returns to your hands. Healed ${h} HP.`; } },
      { label: '🚶 Wade on by', apply() { return 'You leave the shrine to the tide.'; } },
    ],
  },
  {
    id: 'waxMerchant', title: '🕯️ The Wax Merchant',
    body: 'A figure of dripping wax offers a card from inside its own chest. "One of yours for one of mine, Keeper. Fair is fair."',
    choices: [
      { label: '🃏 Trade a random card for a rare card', apply(run) {
          const idx = Math.floor(run.rng() * run.deck.length);
          const [gone] = run.deck.splice(idx, 1);
          const rare = rollRewardCards(run.rng, 1, true)[0];
          run.deck.push({ id: rare, up: false });
          return `You trade away ${CARD_LIBRARY[gone.id].name} and receive ${CARD_LIBRARY[rare].name}.`;
        } },
      { label: '💰 Pay 60 gold for a relic', apply(run) {
          if (run.gold < 60) return 'You cannot afford it. The merchant melts away, disappointed.';
          run.gold -= 60;
          const relic = randomRelic(run.rng, run.relics);
          if (relic) gainRelic(run, relic);
          sfx.coin();
          return relic ? 'The wax chest opens. A relic is yours!' : 'The chest is empty. The merchant shrugs.';
        } },
      { label: '🚶 Refuse and leave', apply() { return 'Some bargains are best left unmelted.'; } },
    ],
  },
  {
    id: 'drownedLibrary', title: '📚 The Drowned Library',
    body: 'Waterlogged hymnals float in a slow circle. One page still glows with a verse of power — reading it will cost you.',
    choices: [
      { label: '📖 Read the verse (upgrade a random card, lose 5 HP)', apply(run) {
          const upgradable = run.deck.filter((c) => !c.up);
          if (upgradable.length) upgradable[Math.floor(run.rng() * upgradable.length)].up = true;
          run.hp -= 5;
          sfx.power();
          return 'The verse burns itself into your deck. A card is upgraded, -5 HP.';
        } },
      { label: '🧪 Bottle the glowing water (gain a potion)', apply(run) {
          if (run.potions.length < 3) run.potions.push(randomPotion(run.rng));
          return 'The bottle hums faintly in your pack.';
        } },
      { label: '🚶 Close the door softly', apply() { return 'The hymnals keep circling without you.'; } },
    ],
  },
];

export function openEvent(run) {
  const ev = EVENTS[Math.floor(run.rng() * EVENTS.length)];
  run.event = { ...ev, resolved: null };
  run.screen = 'event';
}

export function resolveEventChoice(run, index) {
  const choice = run.event.choices[index];
  run.event.resolved = choice.apply(run);
  if (run.hp <= 0) run.screen = 'defeat';
}
