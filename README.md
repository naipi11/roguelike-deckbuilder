# Emberfall Deck

[![make.fun · best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/naipi11/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/naipi11/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

A complete original roguelike deckbuilder made for the
[make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600).
No libraries, no network, no image or audio files — every creature, card and
the flooded clocktower itself are drawn in code as SVG, and every sound is
synthesized with WebAudio.

## The climb

You are the Lantern Keeper. The tide drowned the lower city and the great
clock stopped at midnight. Climb 9 floors of the flooded clocktower along a
branching map — battles, elites, rest sites, a sunken shop and mysteries —
building your deck as you go, until you face **The Sunken Hourkeeper**.

- **Combat:** 3 Energy per turn, draw 5, click cards (or press 1–9), pick
  targets, and read the intent badge above every enemy before you commit.
  Block, Vulnerable, Weak, Poison, Burn, Strength and Plated all interact.
- **Deckbuilding:** 30 cards across common/uncommon/rare, 1-of-3 rewards
  after every battle (or skip), shop purchases and card removal, rest-site
  healing or upgrades (`Strike` → `Strike+`), and 10 relics from elites,
  events and the shop.
- **Enemies:** 7 regular foes (Drowned Rats, Gear Bats, Bell Wraiths,
  Clockwork Knights…), 2 elites (Gilded Golem, Drowned Abbot) and the boss,
  each with its own move pattern and telegraphed intents.
- **Runs:** seeded RNG (`?seed=123`), HP and gold persist between fights,
  death and victory screens with a full run summary and score.

## How to play

- **Mouse:** click a glowing map room; click a card, then click a target.
- **Keyboard:** 1–9 play a card, Space/E end turn, D view deck, H help,
  M mute, Esc cancel/close.
- Click the draw/discard piles or the Deck counter to inspect them.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are deterministic renders of the game itself:
`?shot=map|combat|reward|boss&seed=1` stages each moment (see `shots.json`).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
