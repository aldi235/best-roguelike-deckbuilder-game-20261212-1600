// Rendering for The Drowned Lantern: top bar, title, combat arena with
// hand/piles/energy, branching map, reward/shop/rest/event panels and
// floating damage numbers. All state lives in the run object; clicks call
// back into run.actions, which main.js wires to the engine.

import { cardDef, RELIC_LIBRARY, POTION_LIBRARY } from './cards.js';
import { intentText } from './enemies.js';
import { playerSvg, enemySvg, cardIconSvg, roseWindowSvg, NODE_ICONS, NODE_LABELS } from './art.js';
import { isMuted } from './audio.js';

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const cls = ['card', def.type, `rarity-${def.rarity}`, opts.mini ? 'mini' : '',
    opts.playable ? 'playable' : '', opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : '';
  return `<div class="${cls}" ${opts.attrs || ''} role="button" aria-label="${esc(def.name)}, cost ${def.cost}">
    <div class="cost-orb">${def.cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${cardIconSvg(def.icon)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${def.text}</div>${key}</div>`;
}

function statusChips(fighter, isPlayer, powers) {
  const chips = [];
  if (fighter.poison > 0) chips.push(`<span class="status-chip poison">☠ Poison ${fighter.poison}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip weak">▼ Weak ${fighter.weak}</span>`);
  if (fighter.vulnerable > 0) chips.push(`<span class="status-chip vulnerable">◎ Vulnerable ${fighter.vulnerable}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="status-chip strength">⬆ Strength ${fighter.strength}</span>`);
  if (isPlayer && fighter.dexterity > 0) chips.push(`<span class="status-chip dexterity">⬆ Dexterity ${fighter.dexterity}</span>`);
  if (isPlayer && powers) {
    if (powers.strengthPerTurn) chips.push(`<span class="status-chip power">🔔 +${powers.strengthPerTurn} Str/turn</span>`);
    if (powers.blockPerTurn) chips.push(`<span class="status-chip power">🕯 +${powers.blockPerTurn} Block/turn</span>`);
    if (powers.energyPerTurn) chips.push(`<span class="status-chip power">🏮 +${powers.energyPerTurn} Energy/turn</span>`);
    if (powers.drawPerTurn) chips.push(`<span class="status-chip power">📜 +${powers.drawPerTurn} Draw/turn</span>`);
  }
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function renderTopBar(run) {
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELIC_LIBRARY[id].name)}: ${esc(RELIC_LIBRARY[id].desc)}">${RELIC_LIBRARY[id].icon}</span>`).join('');
  const inCombat = run.screen === 'combat';
  const potions = run.potions.map((id, i) =>
    `<span class="potion-chip ${inCombat ? 'usable' : ''}" data-potion="${i}" title="${esc(POTION_LIBRARY[id].name)}: ${esc(POTION_LIBRARY[id].desc)}${inCombat ? ' (click to use)' : ''}">${POTION_LIBRARY[id].icon}</span>`).join('');
  $('#topbar').innerHTML = `
    <span class="brand">🏮 The Drowned Lantern</span>
    <span class="stat">❤️ ${Math.max(0, run.hp)}/${run.maxHp} <small>HP</small></span>
    <span class="stat">🪙 ${run.gold} <small>gold</small></span>
    <span class="stat">🗺️ Floor ${run.floor} <small>/ 13</small></span>
    <span class="stat">🃏 ${run.deck.length} <small>deck</small></span>
    <span class="relic-row">${relics}</span>
    <span class="potion-row">${potions}</span>
    <span class="spacer"></span>
    <button class="icon-btn" data-action="deck" title="View deck (D)">🃏 Deck</button>
    <button class="icon-btn" data-action="help" title="Help (H)">? Help</button>
    <button class="icon-btn" data-action="mute" title="Mute (M)">${isMuted() ? '🔇' : '🔊'}</button>`;
  $('#topbar').querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => run.actions.topBar(btn.dataset.action));
  });
  $('#topbar').querySelectorAll('[data-potion]').forEach((chip) => {
    chip.addEventListener('click', () => run.actions.usePotion(Number(chip.dataset.potion)));
  });
}

function renderTitle(run) {
  const fan = ['drownedBellToll', 'venomousInk', 'stormLantern', 'maelstrom']
    .map((id) => cardHtml({ id, up: false }, { mini: true })).join('');
  return `<div class="screen-inner"><div class="title-wrap">
    <div class="game-title">THE DROWNED<br>LANTERN</div>
    <div class="game-subtitle">A Roguelike Deckbuilder</div>
    <p class="title-lore">The cathedral flooded, the bell drowned, and you are the last
      lantern-keeper. Draft a deck, read every enemy's intent, and climb 13 floors
      to silence the Sunken Cantor — before the tide takes the light.</p>
    <div class="title-heroes">
      <div>${playerSvg(190)}</div>
      <div class="title-fan">${fan}</div>
      <div>${enemySvg('cantor', 200)}</div>
    </div>
    <button class="big-btn" data-action="start">🏮 Begin the Descent</button>
    <div class="feature-chips">
      <span class="feature-chip">🃏 26 cards + upgrades</span>
      <span class="feature-chip">🗺️ Branching map · elites · shops · rests</span>
      <span class="feature-chip">⚔️ Enemy intents · poison · powers</span>
      <span class="feature-chip">🔔 Boss with 3 verses</span>
    </div>
    <p class="controls-line">Click a card or press <b>1–5</b> · <b>Space</b> end turn · <b>D</b> deck · <b>H</b> help · <b>M</b> mute</p>
  </div></div>`;
}

function fighterHtml(run, enemy, idx) {
  const c = run.combat;
  const pct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
  const targeted = c.targetIdx === idx && enemy.hp > 0;
  return `<div class="fighter enemy-side ${idx === 1 ? 'second' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${enemy.flash ? 'hit' : ''}"
      data-enemy="${idx}" title="Click to target">
    ${enemy.hp > 0 ? `<div class="intent-bubble">${esc(intentText(enemy))}</div>` : ''}
    <div class="sprite ${targeted ? 'target-ring' : ''}">${enemySvg(enemy.art, idx === 1 ? 240 : 300)}</div>
    ${enemy.block > 0 ? `<div class="block-badge">${enemy.block}</div>` : ''}
    <div class="nameplate">${esc(enemy.name)}${targeted ? ' 🎯' : ''}</div>
    <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
      <div class="hp-text">❤️ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</div></div>
    ${statusChips(enemy, false)}
  </div>`;
}

function renderCombat(run) {
  const c = run.combat;
  const pct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
  const hand = c.hand.map((instance, i) => {
    const def = cardDef(instance);
    return cardHtml(instance, {
      playable: def.cost <= c.energy && !c.busy,
      unaffordable: def.cost > c.energy,
      keyHint: i < 9 ? String(i + 1) : '',
      attrs: `data-hand="${i}"`,
    });
  }).join('');
  const banner = c.nodeType === 'boss' ? '🔔 BOSS — Floor 13'
    : c.nodeType === 'elite' ? `💀 ELITE — Floor ${run.floor}` : `⚔️ Floor ${run.floor}`;
  return `<div class="screen-inner">
    <div class="floor-banner">${banner}</div>
    <div class="combat-log">${esc(run.log)}</div>
    <div class="combat-arena">
      <div class="fighter player-side ${run.playerFlash ? 'hit' : ''}">
        <div class="sprite">${playerSvg(300)}</div>
        ${c.player.block > 0 ? `<div class="block-badge">${c.player.block}</div>` : ''}
        <div class="nameplate">🏮 Lantern-Keeper</div>
        <div class="hp-bar"><div class="hp-fill player-hp" style="width:${pct}%"></div>
          <div class="hp-text">❤️ ${Math.max(0, run.hp)} / ${run.maxHp}</div></div>
        ${statusChips(c.player, true, c.powers)}
      </div>
      ${c.enemies.map((enemy, i) => fighterHtml(run, enemy, i)).join('')}
    </div>
    <div class="turn-label">— TURN ${c.turn} · click an enemy to target it —</div>
    <div class="hand-zone">
      <div class="pile deck-pile" data-action="deck" title="Draw pile (click to view deck)">
        <span class="pile-count">${c.drawPile.length}</span><span class="pile-label">🃏 Deck</span></div>
      <div class="energy-orb"><span class="energy-num">${c.energy}/${c.maxEnergy}</span>
        <span class="energy-label">⚡ Energy</span></div>
      <div class="hand-cards">${hand || '<p style="font-size:20px;color:#a8e6de;padding-bottom:80px">Hand empty — end your turn.</p>'}</div>
      <button class="end-turn-btn" data-action="end-turn">End Turn ⏭</button>
      <div class="pile discard-pile" data-action="discard" title="Discard pile (click to view)">
        <span class="pile-count">${c.discardPile.length}</span><span class="pile-label">♻ Discard</span></div>
    </div>
  </div>`;
}

function nodePosition(node) {
  const jitter = ((node.row * 7 + node.col * 13) % 5) - 2;
  const x = node.cols === 1 ? 50 : 18 + (node.col / (node.cols - 1)) * 64 + jitter;
  const y = 94 - (node.row / 12) * 90;
  return { x, y };
}

function renderMap(run) {
  const reachable = new Set(run.actions.reachable());
  const all = [...run.map.rows.flat(), run.map.boss];
  let edges = '';
  for (const node of all) {
    const from = nodePosition(node);
    for (const nextId of node.next) {
      const target = all.find((n) => n.id === nextId);
      const to = nodePosition(target);
      const lit = node.id === run.currentNodeId && reachable.has(nextId);
      edges += `<line x1="${from.x}%" y1="${from.y}%" x2="${to.x}%" y2="${to.y}%"
        stroke="${lit ? '#ffb042' : 'rgba(159,216,210,.4)'}" stroke-width="${lit ? 4 : 2.5}"
        stroke-dasharray="${lit ? '0' : '7 7'}"/>`;
    }
  }
  const nodes = all.map((node) => {
    const pos = nodePosition(node);
    const cls = ['map-node', node.type === 'boss' ? 'boss-node' : '', node.type === 'elite' ? 'elite-node' : '',
      node.visited ? 'visited' : '', node.id === run.currentNodeId ? 'current' : '',
      reachable.has(node.id) ? 'reachable' : ''].join(' ');
    return `<div class="${cls}" style="left:${pos.x}%;top:${pos.y}%" data-node="${node.id}"
      title="${NODE_LABELS[node.type]} — floor ${node.row + 1}">
      <span class="node-icon">${NODE_ICONS[node.type]}</span>
      <span class="node-label">${NODE_LABELS[node.type]}</span></div>`;
  }).join('');
  return `<div class="screen-inner"><div class="map-wrap">
    <div class="map-title">🗺️ The Flooded Cathedral</div>
    <div class="map-sub">${run.currentNodeId
      ? `Floor ${run.floor} cleared — choose your next room. Every road ends at the Cantor's bell.`
      : 'Choose your first room. Every road ends at the Cantor\'s bell.'}</div>
    <div class="map-board"><svg class="map-edges">${edges}</svg>${nodes}</div>
    <div class="map-legend">
      <span>⚔️ Fight</span><span>💀 Elite = relic</span><span>🔥 Rest / upgrade</span>
      <span>🪙 Shop</span><span>❓ Event</span><span>🔔 Boss</span>
    </div>
  </div></div>`;
}

function renderReward(run) {
  const r = run.reward;
  const cards = r.cards.map((id) => cardHtml({ id, up: false }, { attrs: `data-reward="${id}"` })).join('');
  return `<div class="screen-inner"><div class="panel-wrap"><div class="panel">
    <h2>🏆 Victory!</h2>
    <p class="panel-sub">You gain <b style="color:#ffd98a">🪙 ${r.gold} gold</b>${r.relic
      ? ` and the relic <b style="color:#ffd98a">${RELIC_LIBRARY[r.relic].icon} ${esc(RELIC_LIBRARY[r.relic].name)}</b> — ${esc(RELIC_LIBRARY[r.relic].desc)}`
      : ''}${r.potion ? ` · potion ${POTION_LIBRARY[r.potion].icon} ${esc(POTION_LIBRARY[r.potion].name)}` : ''}</p>
    <p class="panel-sub">Choose <b>1 card</b> to add to your deck:</p>
    <div class="reward-cards">${cards}</div>
    <div class="choice-row"><button class="choice-btn" data-action="skip-reward">Skip — keep the deck lean</button></div>
  </div></div></div>`;
}

function renderShop(run) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml({ id: item.id, up: false }, { attrs: `data-shop-card="${i}"` })}
      <div class="price-tag">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div>
    </div>`).join('');
  const relicTile = shop.relic ? `
    <div class="shop-item ${shop.relicSold ? 'sold' : ''}">
      <div class="shop-tile" data-action="buy-relic">
        <span class="tile-icon">${RELIC_LIBRARY[shop.relic].icon}</span>
        <span class="tile-name">${esc(RELIC_LIBRARY[shop.relic].name)}</span>
        <span class="tile-desc">${esc(RELIC_LIBRARY[shop.relic].desc)}</span>
      </div>
      <div class="price-tag">${shop.relicSold ? 'SOLD' : `🪙 ${shop.relicPrice}`}</div>
    </div>` : '';
  const potionTile = `
    <div class="shop-item ${shop.potionSold ? 'sold' : ''}">
      <div class="shop-tile" data-action="buy-potion">
        <span class="tile-icon">${POTION_LIBRARY[shop.potion].icon}</span>
        <span class="tile-name">${esc(POTION_LIBRARY[shop.potion].name)}</span>
        <span class="tile-desc">${esc(POTION_LIBRARY[shop.potion].desc)}</span>
      </div>
      <div class="price-tag">${shop.potionSold ? 'SOLD' : `🪙 ${shop.potionPrice}`}</div>
    </div>`;
  return `<div class="screen-inner"><div class="panel-wrap"><div class="panel">
    <h2>🪙 The Ferryman-Moth's Shop</h2>
    <p class="panel-sub">You carry <b style="color:#ffd98a">🪙 ${run.gold} gold</b>. Click to buy.</p>
    <div class="shop-grid">${cards}${relicTile}${potionTile}</div>
    <div class="choice-row">
      <button class="choice-btn" data-action="remove-card" ${shop.removalUsed || run.gold < shop.removalPrice ? 'disabled' : ''}>
        ✂️ Remove a card from deck (🪙 ${shop.removalPrice})</button>
      <button class="choice-btn gold-btn" data-action="leave">Leave shop →</button>
    </div>
    <p class="panel-sub">${esc(run.log)}</p>
  </div></div></div>`;
}

function renderRest(run) {
  if (run.restMode === 'upgrade' || run.restMode === 'remove') {
    const verb = run.restMode === 'upgrade' ? 'upgrade' : 'remove';
    const cards = run.deck.map((instance, i) => {
      if (verb === 'upgrade' && instance.up) return '';
      return cardHtml(instance, { mini: true, attrs: `data-deck-pick="${i}"` });
    }).join('');
    return `<div class="screen-inner"><div class="panel-wrap"><div class="panel">
      <h2>${verb === 'upgrade' ? '🔨 Choose a card to upgrade' : '✂️ Choose a card to remove'}</h2>
      <p class="panel-sub">Click a card. Upgraded cards gain a <b>+</b> and stronger numbers.</p>
      <div class="deck-grid">${cards}</div>
      <div class="choice-row"><button class="choice-btn" data-action="cancel-pick">← Back</button></div>
    </div></div></div>`;
  }
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="screen-inner"><div class="panel-wrap"><div class="panel">
    <h2>🔥 Rest Site</h2>
    <p class="panel-sub">A dry alcove, a small fire, the tide held at bay. HP ${Math.max(0, run.hp)}/${run.maxHp}.</p>
    <div style="font-size:84px;margin:14px 0 4px">🏕️</div>
    <div class="choice-row">
      <button class="choice-btn gold-btn" data-action="rest-heal">❤️ Rest — heal ${healAmt} HP</button>
      <button class="choice-btn" data-action="rest-upgrade">🔨 Smith — upgrade a card</button>
    </div>
  </div></div></div>`;
}

function renderEvent(run) {
  const ev = run.event;
  const choices = ev.resolved
    ? `<p class="panel-sub" style="font-size:22px;color:#ffe9bb">${esc(ev.resolved)}</p>
       <div class="choice-row"><button class="choice-btn gold-btn" data-action="leave">Continue →</button></div>`
    : `<div class="choice-row" style="flex-direction:column;align-items:center">
        ${ev.choices.map((choice, i) =>
          `<button class="choice-btn" data-event-choice="${i}" style="min-width:560px;text-align:left">${esc(choice.label)}</button>`).join('')}
       </div>`;
  return `<div class="screen-inner"><div class="panel-wrap"><div class="panel">
    <h2>${esc(ev.title)}</h2>
    <p class="panel-sub" style="max-width:760px">${esc(ev.body)}</p>
    ${choices}
  </div></div></div>`;
}

function renderEnd(run) {
  const won = run.screen === 'victory';
  return `<div class="screen-inner"><div class="end-wrap">
    <div style="font-size:90px">${won ? '🔔' : '🌊'}</div>
    <div class="end-title ${won ? '' : 'defeat'}">${won ? 'THE BELL RINGS TRUE' : 'THE TIDE TAKES THE LIGHT'}</div>
    <p class="title-lore">${won
      ? 'The Sunken Cantor falls silent, the flood recedes, and dawn pours through the rose window. The lantern burns on.'
      : `Your lantern gutters out on floor ${run.floor}. The cathedral keeps its secret — this time.`}</p>
    <div class="end-stats">
      <div class="end-stat"><div class="end-num">${run.floor}</div><div class="end-label">Floor reached</div></div>
      <div class="end-stat"><div class="end-num">${run.stats.combatsWon}</div><div class="end-label">Combats won</div></div>
      <div class="end-stat"><div class="end-num">${run.deck.length}</div><div class="end-label">Cards in deck</div></div>
      <div class="end-stat"><div class="end-num">${run.stats.goldEarned}</div><div class="end-label">Gold earned</div></div>
      <div class="end-stat"><div class="end-num">${run.relics.length}</div><div class="end-label">Relics</div></div>
    </div>
    <button class="big-btn" data-action="restart">🏮 New Run</button>
  </div></div>`;
}

function renderOverlay(run) {
  const overlay = $('#overlay');
  if (!run.overlay) { overlay.className = ''; overlay.innerHTML = ''; return; }
  overlay.className = 'open';
  if (run.overlay === 'help') {
    overlay.innerHTML = `<div class="panel help-panel">
      <h2>🏮 How to Play</h2>
      <div class="help-cols">
        <div><b>Goal:</b> climb 13 floors of the flooded cathedral and defeat the Sunken Cantor.</div>
        <div><b>Energy ⚡:</b> 3 per turn. Each card costs the number in its orange orb.</div>
        <div><b>Intents:</b> the bubble above an enemy shows exactly what it will do next — plan around it.</div>
        <div><b>Block 🛡:</b> absorbs damage, then fades at the start of your next turn.</div>
        <div><b>Poison ☠:</b> ticks at the start of the victim's turn, then drops by 1.</div>
        <div><b>Weak ▼ / Vulnerable ◎:</b> deal 25% less / take 50% more damage.</div>
        <div><b>Strength / Dexterity:</b> +damage per hit / +Block per card.</div>
        <div><b>Powers:</b> purple cards stay in effect for the whole combat.</div>
        <div><b>Map:</b> elites drop relics, rests heal or upgrade, shops sell cards — choose your road.</div>
        <div><b>Keys:</b> 1–9 play cards · Space end turn · D deck · H help · M mute · Esc close.</div>
      </div>
      <div class="choice-row"><button class="choice-btn gold-btn" data-action="close-overlay">Back to the flood</button></div>
    </div>`;
  } else {
    const list = run.overlay === 'discard' && run.combat ? run.combat.discardPile : run.deck;
    const title = run.overlay === 'discard' ? '♻ Discard Pile' : `🃏 Your Deck (${run.deck.length} cards)`;
    overlay.innerHTML = `<div class="panel help-panel">
      <h2>${title}</h2>
      <div class="deck-grid">${list.length
        ? list.map((instance) => cardHtml(instance, { mini: true })).join('')
        : '<p class="panel-sub">Empty.</p>'}</div>
      <div class="choice-row"><button class="choice-btn gold-btn" data-action="close-overlay">Close</button></div>
    </div>`;
  }
  overlay.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => run.actions.topBar(btn.dataset.action));
  });
}

export function renderFloatingNumbers(run) {
  const layer = $('#fx-layer');
  const now = Date.now();
  run.fx = run.fx.filter((fx) => now - fx.born < 1200);
  const existing = new Set([...layer.children].map((el) => el.dataset.key));
  for (const el of [...layer.children]) {
    if (!run.fx.some((fx) => String(fx.key) === el.dataset.key)) el.remove();
  }
  for (const fx of run.fx) {
    if (existing.has(String(fx.key))) continue;
    const el = document.createElement('div');
    el.className = `float-num ${fx.cls}`;
    el.dataset.key = String(fx.key);
    el.textContent = fx.text;
    const jitter = ((fx.key * 37) % 60) - 30;
    if (fx.side === 'player') { el.style.left = `calc(17% + ${jitter}px)`; el.style.top = '38%'; }
    else if (fx.slot === 1) { el.style.left = `calc(57% + ${jitter}px)`; el.style.top = '30%'; }
    else { el.style.left = `calc(79% + ${jitter}px)`; el.style.top = '30%'; }
    layer.appendChild(el);
  }
}

export function renderAll(run) {
  renderTopBar(run);
  const backdrop = $('#backdrop');
  if (!backdrop.querySelector('.rose-window')) backdrop.innerHTML = roseWindowSvg(430);
  const screens = {
    title: renderTitle, combat: renderCombat, map: renderMap, reward: renderReward,
    shop: renderShop, rest: renderRest, event: renderEvent,
    victory: renderEnd, defeat: renderEnd,
  };
  $('#screen').innerHTML = (screens[run.screen] || renderTitle)(run);
  $('#status').textContent = run.log || '';
  renderOverlay(run);
  renderFloatingNumbers(run);
  bindScreenEvents(run);
}

function bindScreenEvents(run) {
  const screen = $('#screen');
  screen.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => run.actions.screenAction(el.dataset.action));
  });
  screen.querySelectorAll('[data-hand]').forEach((el) => {
    el.addEventListener('click', () => run.actions.playCardAnimated(Number(el.dataset.hand), el));
  });
  screen.querySelectorAll('[data-enemy]').forEach((el) => {
    el.addEventListener('click', () => run.actions.selectEnemy(Number(el.dataset.enemy)));
  });
  screen.querySelectorAll('[data-node]').forEach((el) => {
    el.addEventListener('click', () => run.actions.chooseNode(el.dataset.node));
  });
  screen.querySelectorAll('[data-reward]').forEach((el) => {
    el.addEventListener('click', () => run.actions.pickReward(el.dataset.reward));
  });
  screen.querySelectorAll('[data-shop-card]').forEach((el) => {
    el.addEventListener('click', () => run.actions.buyCard(Number(el.dataset.shopCard)));
  });
  screen.querySelectorAll('[data-deck-pick]').forEach((el) => {
    el.addEventListener('click', () => run.actions.deckPick(Number(el.dataset.deckPick)));
  });
  screen.querySelectorAll('[data-event-choice]').forEach((el) => {
    el.addEventListener('click', () => run.actions.eventChoice(Number(el.dataset.eventChoice)));
  });
}
