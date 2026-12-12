# The Drowned Lantern

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aldi235/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aldi235/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)

A roguelike deckbuilder built for the [make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600):
**make the best roguelike deckbuilder game** — a deck, a hand, an energy
counter, enemies with intents, and a map of rooms that ends a run.

You are the last lantern-keeper descending a flooded cathedral. The bell
drowned, the choir turned, and every floor between you and the Sunken Cantor
is a choice: fight, gamble, rest, or shop.

## What's in the run

- **26 original cards** (attack / skill / power, common → rare), each with an
  upgraded `+` version earned at rest sites and events.
- **Status warfare:** Poison, Weak, Vulnerable, Strength, Dexterity, Block,
  and persistent Powers that bend every following turn.
- **8 enemy types** with readable intent bubbles — multi-hits, buffs,
  debuffs, shell-ups — plus 2 elites and a boss who gains Strength at 66%
  and 33% HP ("verse two", "final verse").
- **A branching 13-floor map:** fights, elites (relic drops), rest sites
  (heal or upgrade), the Ferryman-Moth's shop (cards, relics, potions, card
  removal), and three gamble-events.
- **9 relics, 4 potions,** gold economy, choose-1-of-3 card rewards,
  floating damage numbers, card play animations, and a fully synthesized
  WebAudio soundscape (no audio files).

## Controls

| Input | Action |
|---|---|
| Click a card / `1`–`9` | Play that card (attacks hit the 🎯 target) |
| Click an enemy | Target it |
| `Space` / End Turn | End turn — intents land |
| `D` | View deck |
| `H` | Help / pause overlay |
| `M` | Mute |
| `Esc` | Close overlay |

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve the repo with `node serve.ts` and open
http://localhost:8080. `node main.ts` hands the entry in (copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`).

Source layout: `game/src/cards.js` (card/relic/potion data),
`enemies.js` (intent patterns), `map.js` (branching run map),
`combat.js` (energy, piles, status engine), `encounters.js`
(shop/rest/events), `art.js` (original inline-SVG art), `audio.js`
(WebAudio synth), `render.js` (all screens), `main.js` (input + wiring).
