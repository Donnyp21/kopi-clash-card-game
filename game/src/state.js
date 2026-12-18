// state.js — the duel engine, pure and testable: decks, bara energy,
// the counter wheel, racikan chains, weather, boons and the campaign.
// render.js only draws this state; ai.js only chooses moves in it.
import { CARDS, CARD_BY_ID, RIVALS, WEATHER, SUITS } from './cards.js';

// The five systems, named up front so the outline reads as the design:
// 1) telegraph + counter policy — the rival's next card sits face-up;
//    strike it with the suit that beats it on the wheel for +2.
// 2) RACIKAN chain — a second same-suit card in one turn gets +2.
// 3) weather rotation — every 3 rounds the sky turns and boosts a suit.
// 4) boon draft — after each win, draft 1 of 3 boons up the street.
// 5) the 5-warung ladder — five rival keepers, ruder every rung.
export const COUNTER_WHEEL = 'KOPI→ES→SUSU→GULA→KOPI'; // each suit beats the next
export const COUNTER_BONUS = 2;        // telegraph read correctly (SELERA)
export const RACIKAN_CHAIN_BONUS = 2;  // same-suit chain in one turn
export const WEATHER_ROTATION_TURNS = 3;
export const BOON_DRAFT_CHOICES = 3;
export const WARUNG_LADDER_RUNGS = 5;

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(ids, rng) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// A 24-card menu deck: every drink once. Boons and drafts bend it later.
export function buildDeck(rng) {
  return shuffled(CARDS.map((c) => c.id), rng);
}

let uidSeq = 1;
function side(life, energy) {
  return { life, maxLife: life, shield: 0, energy, maxEnergy: energy, hand: [], deck: [], discard: [], suitsThisTurn: [] };
}

export function weatherForTurn(turn) {
  return WEATHER[Math.floor((turn - 1) / WEATHER_ROTATION_TURNS) % WEATHER.length];
}

export function newCampaign(seed = 1) {
  return { seed, stage: 0, boons: [], score: 0, wins: 0 };
}

export function startDuel(campaign, seed) {
  const rival = RIVALS[campaign.stage];
  const rng = makeRng(seed ?? campaign.seed * 1000 + campaign.stage * 77 + 13);
  const boons = new Set(campaign.boons);
  const player = side(30 + (boons.has('kursi') ? 8 : 0), 3 + (boons.has('bara') ? 1 : 0));
  if (boons.has('payung')) player.shield = 8;
  player.deck = buildDeck(rng);
  const foe = side(rival.life, rival.energy);
  foe.deck = buildDeck(rng);
  const game = {
    screen: 'play', campaign, stage: campaign.stage, rival,
    player, foe, turn: 1, phase: 'player',
    intent: null, banner: null, log: [], lastPlayed: null,
    stats: { damage: 0, combos: 0, counters: 0, cards: 0 },
    hintUid: null, winner: null, boonChoices: null, rngState: seed ?? 0,
  };
  drawCards(game, 'player', 5);
  drawCards(game, 'foe', 5);
  pickIntent(game, rng);
  game.rng = rng;
  log(game, `${rival.name} of ${rival.warung} slams a glass down. "Duel!"`);
  return game;
}

export function log(game, text) {
  game.log = [...game.log.slice(-3), text];
}

export function drawCards(game, who, n) {
  const s = game[who];
  for (let i = 0; i < n; i++) {
    if (s.hand.length >= 7) { log(game, 'Hand full — a card slides off the table.'); return; }
    if (!s.deck.length) {
      if (!s.discard.length) return;
      s.deck = shuffled(s.discard, game.rng || makeRng(game.turn * 31 + 7));
      s.discard = [];
      log(game, 'The discard is reshuffled into a fresh deck.');
    }
    s.hand.push({ uid: uidSeq++, id: s.deck.pop() });
  }
}

// The rival telegraphs its next card face-up: read it, counter its suit.
export function pickIntent(game, rng) {
  const playable = game.foe.hand.filter((h) => CARD_BY_ID[h.id].cost <= game.foe.maxEnergy);
  const pool = playable.length ? playable : game.foe.hand;
  game.intent = pool.length ? pool[Math.floor((rng || game.rng)() * pool.length)] : null;
}

export function counterBonus(game, card) {
  if (!game.intent || card.kind !== 'strike') return 0;
  const intentSuit = CARD_BY_ID[game.intent.id].suit;
  return SUITS[card.suit].beats === intentSuit ? COUNTER_BONUS : 0;
}

export function weatherBonus(game, card) {
  const w = weatherForTurn(game.turn);
  return w.suit === card.suit ? w.bonus : 0;
}

export function chainBonus(game, who, card) {
  return game[who].suitsThisTurn.includes(card.suit) ? RACIKAN_CHAIN_BONUS : 0;
}

// Headline power after weather, counter wheel, racikan chain and boons.
export function effectivePower(game, who, card) {
  let p = card.power + weatherBonus(game, card) + chainBonus(game, who, card);
  if (who === 'player') {
    p += counterBonus(game, card);
    if (card.kind === 'strike' && game.campaign.boons.includes('resep')) p += 1;
  }
  return p;
}

function hurt(game, who, amount) {
  const s = game[who];
  const blocked = Math.min(s.shield, amount);
  s.shield -= blocked;
  s.life -= amount - blocked;
  return { blocked, dealt: amount - blocked };
}

// Play one card from a hand. Returns an event describing what landed,
// or null when the card cannot be played (cost, phase, game over).
export function playCard(game, who, uid) {
  if (game.winner) return null;
  const me = game[who];
  const them = who === 'player' ? 'foe' : 'player';
  const idx = me.hand.findIndex((h) => h.uid === uid);
  if (idx < 0) return null;
  const card = CARD_BY_ID[me.hand[idx].id];
  if (card.cost > me.energy) return null;
  me.energy -= card.cost;
  me.hand.splice(idx, 1);
  me.discard.push(card.id);

  const chain = chainBonus(game, who, card) > 0;
  const counter = who === 'player' && counterBonus(game, card) > 0;
  const power = effectivePower(game, who, card);
  const ev = { who, card, power, chain, counter, dealt: 0, blocked: 0, healed: 0, shielded: 0 };

  if (card.kind === 'strike') {
    const r = hurt(game, them, power);
    ev.dealt = r.dealt; ev.blocked = r.blocked;
    if (who === 'player') game.stats.damage += r.dealt;
  } else if (card.kind === 'guard') {
    me.shield += power; ev.shielded = power;
  } else if (card.kind === 'heal') {
    const before = me.life;
    me.life = Math.min(me.maxLife, me.life + power);
    ev.healed = me.life - before;
  } else if (card.kind === 'surge') {
    me.energy += power;
  }
  if (card.heal) {
    const before = me.life;
    me.life = Math.min(me.maxLife, me.life + card.heal);
    ev.healed += me.life - before;
  }
  if (card.draw) drawCards(game, who, card.draw);
  if (card.kind === 'draw') drawCards(game, who, power);

  me.suitsThisTurn.push(card.suit);
  game.lastPlayed = { ...ev, at: Date.now() };
  if (who === 'player') {
    game.stats.cards += 1;
    if (chain) { game.stats.combos += 1; game.campaign.score += 15; }
    if (counter) { game.stats.counters += 1; game.campaign.score += 20; }
    game.campaign.score += ev.dealt * 2;
    game.hintUid = null;
  }
  const whoName = who === 'player' ? 'You play' : `${game.rival.name} plays`;
  log(game, `${whoName} ${card.name}${ev.dealt ? ` — ${ev.dealt} damage` : ''}${counter ? ' · COUNTER +2' : ''}${chain ? ' · CHAIN +2' : ''}`);
  checkWinner(game);
  return ev;
}

export function checkWinner(game) {
  if (game.winner) return game.winner;
  if (game.foe.life <= 0) game.winner = 'player';
  else if (game.player.life <= 0) game.winner = 'foe';
  if (game.winner === 'player') {
    game.campaign.wins += 1;
    game.campaign.score += 100 + game.player.life * 5;
    game.screen = game.stage >= RIVALS.length - 1 ? 'champion' : 'win';
  } else if (game.winner === 'foe') {
    game.screen = 'loss';
  }
  return game.winner;
}

// End the player's turn: refill, draw, weather may turn, rival readies.
export function endPlayerTurn(game) {
  if (game.winner || game.phase !== 'player') return;
  game.phase = 'foe';
  game.player.suitsThisTurn = [];
}

export function startPlayerTurn(game) {
  game.turn += 1;
  game.phase = 'player';
  const p = game.player;
  p.energy = p.maxEnergy;
  p.suitsThisTurn = [];
  if (game.campaign.boons.includes('langganan')) p.life = Math.min(p.maxLife, p.life + 2);
  drawCards(game, 'player', 1 + (game.campaign.boons.includes('gerobak') ? 1 : 0));
  const w = weatherForTurn(game.turn);
  if ((game.turn - 1) % WEATHER_ROTATION_TURNS === 0) log(game, `Weather turns: ${w.name} — ${w.text}`);
  pickIntent(game);
}

// Boon draft: three distinct choices after a won duel.
export function draftBoons(game) {
  const rng = game.rng || makeRng(99);
  const pool = ['bara', 'kursi', 'gerobak', 'resep', 'payung', 'langganan']
    .filter((b) => !game.campaign.boons.includes(b));
  const picks = shuffled(pool, rng).slice(0, BOON_DRAFT_CHOICES);
  game.boonChoices = picks;
  return picks;
}

export function takeBoon(game, boonId) {
  if (boonId && !game.campaign.boons.includes(boonId)) game.campaign.boons.push(boonId);
  game.campaign.stage += 1;
  return startDuel(game.campaign, game.campaign.seed * 1000 + game.campaign.stage * 77 + 13);
}
