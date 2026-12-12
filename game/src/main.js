// Entry point for The Drowned Lantern: wires the engine (combat.js,
// encounters.js) to the renderer (render.js), handles keyboard + mouse,
// and provides deterministic ?scene= setups used for screenshots.

import { createRun, gainGold, healPlayer } from './state.js';
import { startCombat, playCard, usePotion, enemyTurnSteps, combatOutcome } from './combat.js';
import { openShop, openEvent, resolveEventChoice, buyShopCard, buyShopRelic, buyShopPotion, gainRelic } from './encounters.js';
import { rollRewardCards, randomRelic, randomPotion } from './cards.js';
import { findNode, reachableNodes } from './map.js';
import { renderAll } from './render.js';
import { sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let run = createRun(seed);

function refresh() { renderAll(run); }

function afterCombatCheck() {
  const outcome = combatOutcome(run);
  if (!outcome) return false;
  const nodeType = run.combat.nodeType;
  run.combat.over = true;
  if (outcome === 'defeat') {
    run.screen = 'defeat';
    sfx.death();
    refresh();
    return true;
  }
  run.stats.combatsWon += 1;
  if (nodeType === 'elite') run.stats.elitesSlain += 1;
  if (run.relics.includes('saltedHeart')) healPlayer(run, 4);
  if (nodeType === 'boss') {
    run.screen = 'victory';
    sfx.victory();
    sfx.bell();
    refresh();
    return true;
  }
  const baseGold = nodeType === 'elite' ? 55 + Math.floor(run.rng() * 30) : 18 + Math.floor(run.rng() * 22);
  const gold = gainGold(run, baseGold);
  let relic = null;
  if (nodeType === 'elite') {
    relic = randomRelic(run.rng, run.relics);
    if (relic) gainRelic(run, relic);
  }
  let potion = null;
  if (run.rng() < 0.35 && run.potions.length < 3) {
    potion = randomPotion(run.rng);
    run.potions.push(potion);
  }
  run.reward = { gold, relic, potion, cards: rollRewardCards(run.rng, 3, nodeType === 'elite') };
  run.screen = 'reward';
  sfx.coin();
  refresh();
  return true;
}

function playCardAnimated(handIndex, element) {
  const c = run.combat;
  if (!c || c.busy || c.over || run.screen !== 'combat') return;
  const el = element || document.querySelector(`[data-hand="${handIndex}"]`);
  if (el) el.classList.add('playing');
  c.busy = true;
  setTimeout(() => {
    c.busy = false;
    const played = playCard(run, handIndex);
    if (played) {
      const hurt = c.enemies.some((e) => e.flash);
      setTimeout(() => { c.enemies.forEach((e) => { e.flash = false; }); refresh(); }, hurt ? 420 : 60);
    }
    refresh();
    afterCombatCheck();
  }, 270);
}

function endTurn() {
  const c = run.combat;
  if (!c || c.busy || c.over || run.screen !== 'combat') return;
  c.busy = true;
  const steps = enemyTurnSteps(run);
  let i = 0;
  const runStep = () => {
    if (i >= steps.length) {
      c.busy = false;
      refresh();
      afterCombatCheck();
      return;
    }
    const hpBefore = run.hp;
    steps[i++]();
    run.playerFlash = run.hp < hpBefore;
    refresh();
    if (afterCombatCheck()) { c.busy = false; return; }
    setTimeout(() => { run.playerFlash = false; runStep(); }, 680);
  };
  runStep();
}

function chooseNode(nodeId) {
  if (run.screen !== 'map') return;
  if (!reachableNodes(run.map, run.currentNodeId).includes(nodeId)) return;
  const node = findNode(run.map, nodeId);
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    openShop(run);
  } else if (node.type === 'rest') {
    run.restMode = null;
    run.screen = 'rest';
    run.log = 'A moment of dry ground.';
  } else if (node.type === 'event') {
    openEvent(run);
  }
  refresh();
}

function backToMap() {
  run.screen = 'map';
  run.restMode = null;
  run.log = '';
  refresh();
}

run.actions = {
  reachable: () => reachableNodes(run.map, run.currentNodeId),
  playCardAnimated,
  selectEnemy(idx) {
    if (run.combat && run.combat.enemies[idx] && run.combat.enemies[idx].hp > 0) {
      run.combat.targetIdx = idx;
      sfx.click();
      refresh();
    }
  },
  usePotion(idx) {
    if (run.screen === 'combat' && usePotion(run, idx)) {
      refresh();
      afterCombatCheck();
    }
  },
  chooseNode,
  pickReward(cardId) {
    run.deck.push({ id: cardId, up: false });
    sfx.coin();
    backToMap();
  },
  buyCard(idx) {
    if (buyShopCard(run, idx)) run.log = 'A fine addition to the deck.';
    else run.log = 'Not enough gold for that.';
    refresh();
  },
  deckPick(idx) {
    if (run.restMode === 'upgrade') {
      run.deck[idx].up = true;
      sfx.power();
      backToMap();
    } else if (run.restMode === 'remove') {
      run.deck.splice(idx, 1);
      run.shop.removalUsed = true;
      run.gold -= run.shop.removalPrice;
      run.restMode = null;
      run.screen = 'shop';
      run.log = 'The ferryman-moth eats the card. Deck thinned!';
      refresh();
    }
  },
  eventChoice(idx) {
    resolveEventChoice(run, idx);
    refresh();
  },
  topBar(action) {
    if (action === 'mute') { toggleMute(); refresh(); }
    else if (action === 'help') { run.overlay = run.overlay === 'help' ? null : 'help'; refresh(); }
    else if (action === 'deck') { run.overlay = run.overlay === 'deck' ? null : 'deck'; refresh(); }
    else if (action === 'close-overlay') { run.overlay = null; refresh(); }
  },
  screenAction(action) {
    if (action === 'start' || action === 'restart') {
      const fresh = createRun(Math.floor(Math.random() * 1e9));
      fresh.actions = run.actions;
      run = fresh;
      run.screen = 'map';
      sfx.bell();
      refresh();
    } else if (action === 'end-turn') endTurn();
    else if (action === 'deck') { run.overlay = 'deck'; refresh(); }
    else if (action === 'discard') { run.overlay = 'discard'; refresh(); }
    else if (action === 'skip-reward') backToMap();
    else if (action === 'leave') backToMap();
    else if (action === 'buy-relic') {
      run.log = buyShopRelic(run) ? 'The relic hums in your pack.' : 'Not enough gold.';
      refresh();
    } else if (action === 'buy-potion') {
      run.log = buyShopPotion(run) ? 'Potion bottled and belted.' : 'Cannot buy that potion.';
      refresh();
    } else if (action === 'remove-card') {
      run.restMode = 'remove';
      run.screen = 'rest';
      refresh();
    } else if (action === 'rest-heal') {
      const healed = healPlayer(run, Math.round(run.maxHp * 0.3));
      run.log = `Rested. Healed ${healed} HP.`;
      sfx.heal();
      backToMap();
    } else if (action === 'rest-upgrade') {
      run.restMode = 'upgrade';
      refresh();
    } else if (action === 'cancel-pick') {
      if (run.shop && !run.shop.removalUsed && run.restMode === 'remove') {
        run.restMode = null;
        run.screen = 'shop';
      } else run.restMode = null;
      refresh();
    }
  },
};

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); refresh(); return; }
  if (key === 'h') { run.overlay = run.overlay === 'help' ? null : 'help'; refresh(); return; }
  if (key === 'd') { run.overlay = run.overlay === 'deck' ? null : 'deck'; refresh(); return; }
  if (key === 'escape') { run.overlay = null; refresh(); return; }
  if (run.overlay) return;
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    run.actions.screenAction('start');
    return;
  }
  if (run.screen === 'combat') {
    if (key === ' ' || key === 'enter') { event.preventDefault(); endTurn(); }
    else if (/^[1-9]$/.test(key)) playCardAnimated(Number(key) - 1);
  }
});

// ---- deterministic screenshot / play-test scenes (?scene=combat&seed=7) ----
function setupScene(name) {
  if (name === 'combat' || name === 'boss') {
    run.floor = name === 'boss' ? 13 : 6;
    run.gold = name === 'boss' ? 264 : 187;
    run.hp = name === 'boss' ? 47 : 58;
    run.relics = name === 'boss'
      ? ['brassCompass', 'emberPhial', 'bellClapper', 'saltedHeart', 'lanternOil']
      : ['brassCompass', 'bellClapper', 'gildedNet'];
    run.potions = ['brineBomb', 'mendingSalts'];
    run.deck.push(
      { id: 'venomousInk', up: true }, { id: 'candleFlurry', up: false },
      { id: 'bellResonance', up: false }, { id: 'riptide', up: false },
      { id: 'harpoonLine', up: true }, { id: 'tidewall', up: false },
    );
    startCombat(run, name === 'boss' ? 'boss' : 'elite');
    const c = run.combat;
    if (name === 'combat') {
      // A second foe joins so targeting + AoE read clearly in the shot.
      c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
      c.enemies[0].poison = 4;
      c.enemies[0].vulnerable = 2;
      c.hand = [
        { id: 'candleFlurry', up: false }, { id: 'venomousInk', up: true },
        { id: 'brineShield', up: false }, { id: 'bellResonance', up: false },
        { id: 'harpoonLine', up: true },
      ];
      c.discardPile = [{ id: 'emberJab', up: false }, { id: 'saltWard', up: false }];
      c.player.block = 8;
      c.player.strength = 1;
      c.energy = 3;
      run.log = '💀 ELITE — read the intent, then strike!';
    } else {
      const boss = c.enemies[0];
      boss.hp = 104;
      boss.poison = 6;
      boss.strength = 2;
      boss.phases[0].fired = true;
      boss.intent = boss.pattern[2]; // Choir of Chains 7x3
      c.hand = [
        { id: 'drownedBellToll', up: false }, { id: 'maelstrom', up: false },
        { id: 'tidewall', up: true }, { id: 'stormLantern', up: false },
        { id: 'wickSpark', up: true },
      ];
      c.discardPile = [{ id: 'emberJab', up: false }, { id: 'kelpSnare', up: false }, { id: 'saltWard', up: true }];
      c.player.block = 12;
      c.player.strength = 3;
      c.powers.strengthPerTurn = 1;
      c.powers.energyPerTurn = 1;
      c.energy = 4;
      c.maxEnergy = 4;
      c.turn = 4;
      run.log = '🔔 Verse two — the Cantor grows stronger!';
    }
  } else if (name === 'map') {
    run.floor = 5;
    run.gold = 203;
    run.hp = 61;
    run.relics = ['brassCompass', 'gildedNet', 'waxenCrown'];
    run.potions = ['emberDraught', 'wardTonic'];
    // Walk a plausible path so visited/current/reachable all show.
    let node = run.map.rows[0][1];
    for (let row = 0; row < 5; row++) {
      node.visited = true;
      run.currentNodeId = node.id;
      const nextId = node.next[Math.min(1, node.next.length - 1)];
      node = findNode(run.map, nextId);
    }
    run.screen = 'map';
  } else if (name === 'reward') {
    run.floor = 6;
    run.reward = { gold: 68, relic: 'emberPhial', potion: 'brineBomb', cards: ['maelstrom', 'venomousInk', 'keepersOath'] };
    run.relics = ['brassCompass', 'emberPhial'];
    run.screen = 'reward';
  }
}

setupScene(params.get('scene'));
refresh();

// Debug/play-test hook (harmless in normal play).
window.__lantern = {
  get run() { return run; },
  actions: () => run.actions,
  startCombat, playCard, endTurn, chooseNode,
};
