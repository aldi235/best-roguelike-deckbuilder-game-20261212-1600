// Combat engine for The Drowned Lantern: energy, hand/deck/discard piles,
// status effects (Poison, Weak, Vulnerable, Strength, Dexterity), powers,
// enemy intents and boss phases. Rendering lives in render.js; this file
// only mutates run state and reports what happened.

import { cardDef } from './cards.js';
import { spawnEnemy, encounterFor } from './enemies.js';
import { shuffleInPlace, addFloatingNumber, healPlayer } from './state.js';
import { sfx } from './audio.js';

export function startCombat(run, nodeType) {
  const floorScale = Math.min(0.45, run.floor * 0.035);
  const ids = encounterFor(nodeType, run.rng, run.floor);
  const enemies = ids.map((id) => spawnEnemy(id, run.rng, nodeType === 'boss' ? 0 : floorScale));
  run.combat = {
    nodeType, enemies, targetIdx: 0,
    drawPile: shuffleInPlace(run.deck.map((c) => ({ ...c })), run.rng),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0, busy: false, over: false,
    player: { block: 0, poison: 0, weak: 0, vulnerable: 0, strength: 0, dexterity: 0 },
    powers: { strengthPerTurn: 0, blockPerTurn: 0, energyPerTurn: 0, drawPerTurn: 0 },
  };
  if (run.relics.includes('brassCompass')) run.combat.player.block += 6;
  if (run.relics.includes('bellClapper')) run.combat.player.strength += 1;
  if (run.relics.includes('lanternOil')) run.combat.player.dexterity += 1;
  for (const enemy of enemies) rollEnemyIntent(run, enemy);
  beginPlayerTurn(run, true);
  run.screen = 'combat';
  run.log = nodeType === 'boss'
    ? '🔔 The Sunken Cantor rises from the flood!'
    : `${enemies.map((e) => e.name).join(' & ')} ${enemies.length > 1 ? 'block' : 'blocks'} the way!`;
  if (nodeType === 'boss') sfx.bell();
}

export function rollEnemyIntent(run, enemy) {
  enemy.intent = enemy.pattern[enemy.patternIdx % enemy.pattern.length];
  enemy.patternIdx += 1;
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffleInPlace(c.discardPile, run.rng);
      c.discardPile = [];
      run.log = 'Discard pile shuffled into the deck.';
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, firstTurn) {
  const c = run.combat;
  c.turn += 1;
  c.player.block = firstTurn ? c.player.block : 0;
  c.energy = c.maxEnergy + c.powers.energyPerTurn;
  if (firstTurn && run.relics.includes('emberPhial')) c.energy += 1;
  if (c.powers.strengthPerTurn) c.player.strength += c.powers.strengthPerTurn;
  if (c.powers.blockPerTurn) c.player.block += c.powers.blockPerTurn;
  if (c.player.poison > 0) {
    damagePlayer(run, c.player.poison, true);
    addFloatingNumber(run, `☠ ${c.player.poison}`, 'poison-num', 'player');
    c.player.poison = Math.max(0, c.player.poison - 1);
  }
  const drawCount = 5 + c.powers.drawPerTurn + (firstTurn && run.relics.includes('waxenCrown') ? 1 : 0);
  drawCards(run, drawCount);
}

export function applyStatusEffect(target, status, amount) {
  target[status] = (target[status] || 0) + amount;
}

export function damageEnemy(run, enemy, rawAmount, slot) {
  let amount = rawAmount;
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = true;
  if (blocked > 0) addFloatingNumber(run, `🛡 ${blocked}`, 'blocked', 'enemy', slot);
  if (dealt > 0) addFloatingNumber(run, `-${dealt}`, '', 'enemy', slot);
  checkBossPhases(run, enemy);
  return dealt;
}

function checkBossPhases(run, enemy) {
  for (const phase of enemy.phases || []) {
    if (!phase.fired && enemy.hp > 0 && enemy.hp <= enemy.maxHp * phase.at) {
      phase.fired = true;
      enemy.strength += phase.strength;
      run.log = phase.label;
      sfx.bell();
    }
  }
}

export function damagePlayer(run, rawAmount, ignoresBlock) {
  const c = run.combat;
  let amount = rawAmount;
  if (c.player.vulnerable > 0 && !ignoresBlock) amount = Math.floor(amount * 1.5);
  if (!ignoresBlock) {
    const blocked = Math.min(c.player.block, amount);
    c.player.block -= blocked;
    amount -= blocked;
    if (blocked > 0) addFloatingNumber(run, `🛡 ${blocked}`, 'blocked', 'player');
  }
  if (amount > 0) {
    run.hp -= amount;
    addFloatingNumber(run, `-${amount}`, 'hurt', 'player');
  }
  return amount;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function targetedEnemy(run) {
  const c = run.combat;
  if (!c.enemies[c.targetIdx] || c.enemies[c.targetIdx].hp <= 0) {
    c.targetIdx = Math.max(0, c.enemies.findIndex((e) => e.hp > 0));
  }
  return c.enemies[c.targetIdx];
}

// Returns true when the card was played. The caller animates first, then
// re-renders; combat state is already final when this returns.
export function playCard(run, handIndex) {
  const c = run.combat;
  if (!c || c.busy || c.over) return false;
  const instance = c.hand[handIndex];
  if (!instance) return false;
  const def = cardDef(instance);
  if (def.cost > c.energy) {
    run.log = `Not enough Energy for ${def.name}!`;
    return false;
  }
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  sfx.playCard();

  const targets = def.all ? livingEnemies(run) : [targetedEnemy(run)].filter(Boolean);
  let killedSomething = false;

  if (def.dmg) {
    const hits = def.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        if (enemy.hp <= 0) continue;
        let dmg = def.dmg + c.player.strength;
        if (c.player.weak > 0) dmg = Math.floor(dmg * 0.75);
        const slot = c.enemies.indexOf(enemy);
        if (damageEnemy(run, enemy, Math.max(0, dmg), slot) > 0) sfx.hit();
        if (enemy.hp <= 0) killedSomething = true;
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (def.poison) { applyStatusEffect(enemy, 'poison', def.poison); sfx.poison(); }
    if (def.weak) applyStatusEffect(enemy, 'weak', def.weak);
    if (def.vulnerable) applyStatusEffect(enemy, 'vulnerable', def.vulnerable);
  }
  if (def.block) { c.player.block += def.block + c.player.dexterity; sfx.block(); }
  if (def.heal) {
    const healed = healPlayer(run, def.heal);
    addFloatingNumber(run, `+${healed}`, 'heal', 'player');
    sfx.heal();
  }
  if (def.energy) c.energy += def.energy;
  if (def.energyOnKill && killedSomething) c.energy += def.energyOnKill;
  if (def.selfWeak) applyStatusEffect(c.player, 'weak', def.selfWeak);
  if (def.power) { c.powers[def.power] += def.powerAmt; sfx.power(); }
  if (def.draw) drawCards(run, def.draw);

  if (def.type === 'power' || def.exhaust) c.exhaustPile.push(instance);
  else c.discardPile.push(instance);

  run.log = `${def.name} played.`;
  return true;
}

export function usePotion(run, potionIndex) {
  const c = run.combat;
  if (!c || c.over) return false;
  const id = run.potions[potionIndex];
  if (!id) return false;
  run.potions.splice(potionIndex, 1);
  if (id === 'emberDraught') { c.energy += 2; run.log = 'Ember Draught: +2 Energy!'; }
  if (id === 'brineBomb') {
    const enemy = targetedEnemy(run);
    if (enemy) damageEnemy(run, enemy, 12, c.enemies.indexOf(enemy));
    run.log = 'Brine Bomb explodes for 12!';
    sfx.hit();
  }
  if (id === 'mendingSalts') {
    const healed = healPlayer(run, 14);
    addFloatingNumber(run, `+${healed}`, 'heal', 'player');
    run.log = `Mending Salts heal ${healed} HP.`;
    sfx.heal();
  }
  if (id === 'wardTonic') {
    c.player.block += 12;
    drawCards(run, 1);
    run.log = 'Ward Tonic: +12 Block, draw 1.';
    sfx.block();
  }
  return true;
}

// Enemy phase, run with small delays by the caller via the returned steps
// so the player can watch each intent land. Each step mutates state.
export function enemyTurnSteps(run) {
  const c = run.combat;
  const steps = [];
  steps.push(() => {
    c.discardPile.push(...c.hand);
    c.hand = [];
    run.log = 'Enemy turn…';
  });
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    steps.push(() => {
      if (enemy.hp <= 0) return;
      if (enemy.poison > 0) {
        const slot = c.enemies.indexOf(enemy);
        enemy.hp -= enemy.poison;
        addFloatingNumber(run, `☠ ${enemy.poison}`, 'poison-num', 'enemy', slot);
        enemy.flash = true;
        enemy.poison = Math.max(0, enemy.poison - 1);
        sfx.poison();
        checkBossPhases(run, enemy);
        if (enemy.hp <= 0) { run.log = `${enemy.name} dissolves in poison!`; return; }
      }
      enemy.block = 0;
      const it = enemy.intent;
      if (!it) return;
      if (it.kind === 'attack') {
        const hits = it.hits || 1;
        for (let h = 0; h < hits; h++) {
          let dmg = it.dmg + enemy.strength;
          if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
          damagePlayer(run, Math.max(0, dmg), false);
        }
        run.log = `${enemy.name} uses ${it.label}!`;
        sfx.hurt();
      } else if (it.kind === 'defend') {
        enemy.block += it.block;
        run.log = `${enemy.name} gains ${it.block} Block.`;
        sfx.block();
      } else if (it.kind === 'buff') {
        enemy.strength += it.strength;
        run.log = `${enemy.name} grows stronger (+${it.strength} Strength)!`;
        sfx.power();
      } else if (it.kind === 'debuff') {
        if (it.weak) applyStatusEffect(c.player, 'weak', it.weak);
        if (it.vulnerable) applyStatusEffect(c.player, 'vulnerable', it.vulnerable);
        if (it.poison) applyStatusEffect(c.player, 'poison', it.poison);
        run.log = `${enemy.name} uses ${it.label} on you!`;
        sfx.poison();
      }
      if (enemy.weak > 0) enemy.weak -= 1;
      if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
      rollEnemyIntent(run, enemy);
    });
  }
  steps.push(() => {
    if (c.player.weak > 0) c.player.weak -= 1;
    if (c.player.vulnerable > 0) c.player.vulnerable -= 1;
    if (run.hp > 0 && livingEnemies(run).length) {
      beginPlayerTurn(run, false);
      run.log = `Turn ${c.turn} — your move, Keeper.`;
    }
  });
  return steps;
}

export function combatOutcome(run) {
  if (run.hp <= 0) return 'defeat';
  if (run.combat && livingEnemies(run).length === 0) return 'victory';
  return null;
}
