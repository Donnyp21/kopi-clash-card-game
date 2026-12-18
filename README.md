# ☕ KOPI CLASH — Duel Warung Kopi

![genre](https://img.shields.io/badge/genre-card%20duel-8a4b21) ![suits](https://img.shields.io/badge/suits-4%20on%20a%20counter%20wheel-f5b921) ![cards](https://img.shields.io/badge/drawn%20drink--cards-24-e0395e) ![campaign](https://img.shields.io/badge/campaign-5%20warungs%20%2B%20boon%20drafts-2e8b6e) ![offline](https://img.shields.io/badge/offline-no%20network-33415e) ![license](https://img.shields.io/badge/license-MIT-blue)

**A card duel of rival Indonesian coffee stalls.** You are the young keeper of
Warung Traviz. Five rival warungs share your street, and every keeper duels
with drinks: drawn cup-characters with faces, hats and tempers.

![The table mid-duel](screenshots/1-table.jpg)

## How it plays

- **24 illustrated drink-cards** in 4 suits told apart by colour *and* shape:
  🫘 **KOPI** (bean) melts 🧊 **ES** (crystal), ES freezes 💧 **SUSU** (drop),
  SUSU dilutes 🧊 **GULA** (cube), GULA sweetens KOPI.
- **Read the rival:** their next card is face-up. Strike with the suit that
  beats it for **SELERA +2**.
- **Racikan chains:** a second card of the same suit in one turn gets **+2**.
- **Turning weather:** scorching noon, pouring rain, sweet dusk and fresh
  dawn each boost one suit, rotating every three rounds.
- **Bara energy** pays costs; **shield, heal, draw and surge** cards bend the
  tempo; a **hint search** (H) scores every playable card.
- **Campaign:** beat Pak Darto, Mbak Sari, Bang Jali, Nona Laksmi and the
  Raja Warung, drafting **1 of 3 boons** after each win.

Mouse or keys **1–7** play a card, **Space** ends the turn, **H** hints,
**R** restarts. Synthesized WebAudio glass-clinks and combo dings, no files,
no network: open `game/index.html` in desktop Chrome and play.

## Structure

| File | Job |
|---|---|
| `game/src/cards.js` | the menu: suits, 24 drinks, rivals, weather, boons |
| `game/src/art.js` | every card drawn as an original inline-SVG character |
| `game/src/state.js` | the pure duel engine: counter wheel, chains, campaign |
| `game/src/ai.js` | the telegraphing rival brain + the hint search |
| `game/src/render.js` | title, table, victory/boon-draft and defeat screens |
| `game/src/audio.js` | synthesized warung sounds |
| `game/src/shots.js` | staged deterministic screenshot scenes |
| `game/src/main.js` | input, rival-turn replay, scaling |
| `main.ts` | hands `game/` + `screenshots/` in and writes the dossier |

Balance, simulated headlessly over 200 campaigns with a hint-greedy player:
stage wins 167 / 147 / 105 / 89 / 67, champion 67/200, ~4.6 rounds a duel;
a passive player loses. Built by **traviz** ☕ — *Warung Traviz, est. tonight.*

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Donnyp21/kopi-clash-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Donnyp21/kopi-clash-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
