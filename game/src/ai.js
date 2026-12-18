// ai.js — two readable brains: the rival warung keeper, who plays its
// telegraphed intent first and then spends bara greedily (sloppier on
// the early street, sharp at the Istana), and the hint search, a 1-ply
// lookahead that scores every playable card for the player.
import { CARD_BY_ID } from './cards.js';
import { playCard, effectivePower, drawCards, startPlayerTurn, log } from './state.js';

// Telegraph + counter policy: the rival ALWAYS plays its face-up intent
// card first — exactly the card you read and countered — then spends the
// rest of its bara greedily, sloppier on the early street, sharp at the
// Istana. The hint search is the same brain pointed at your hand.
export const TELEGRAPH_COUNTER_POLICY = 'intent-first, then greedy bara spend';

// The rival's whole turn, one card at a time so render can animate it.
// Returns the list of events; the caller replays them with delays.
export function rivalTurn(game) {
  const events = [];
  const foe = game.foe;
  foe.energy = foe.maxEnergy;
  foe.suitsThisTurn = [];
  drawCards(game, 'foe', 1);
  // 1) The telegraphed intent goes first — exactly what you read.
  if (game.intent && foe.hand.some((h) => h.uid === game.intent.uid)) {
    const card = CARD_BY_ID[game.intent.id];
    if (card.cost <= foe.energy) {
      const ev = playCard(game, 'foe', game.intent.uid);
      if (ev) events.push(ev);
    }
  }
  // 2) Then greedy spends, with skill-scaled mistakes up the street.
  let guard = 0;
  while (!game.winner && guard++ < 8) {
    const playable = foe.hand.filter((h) => CARD_BY_ID[h.id].cost <= foe.energy);
    if (!playable.length) break;
    const scored = playable
      .map((h) => ({ h, score: scoreCard(game, 'foe', CARD_BY_ID[h.id]) }))
      .sort((a, b) => b.score - a.score);
    const skill = game.rival.skill;
    const pickIdx = game.rng() < skill ? 0 : Math.min(scored.length - 1, Math.floor(game.rng() * scored.length));
    if (scored[pickIdx].score <= 0.5 && foe.energy > 0 && scored.length > 1) break;
    const ev = playCard(game, 'foe', scored[pickIdx].h.uid);
    if (!ev) break;
    events.push(ev);
  }
  if (!game.winner) {
    log(game, `${game.rival.name} wipes the table. Your move.`);
    startPlayerTurn(game);
  }
  return events;
}

// Scoring + hint search: the greedy brain both sides share.
export function scoreCard(game, who, card) {
  const me = game[who];
  const them = game[who === 'player' ? 'foe' : 'player'];
  const power = effectivePower(game, who, card);
  let score = 0;
  if (card.kind === 'strike') {
    score += Math.min(power, them.life + them.shield) * 3;
    if (power >= them.life + them.shield) score += 60; // lethal
  } else if (card.kind === 'guard') score += power * (me.life <= 10 ? 2.2 : 1.1);
  else if (card.kind === 'heal') score += Math.min(power, me.maxLife - me.life) * (me.life <= 12 ? 2.6 : 1.2);
  else if (card.kind === 'draw') score += power * 2.4;
  else if (card.kind === 'surge') score += power * 1.6;
  if (card.heal) score += Math.min(card.heal, me.maxLife - me.life) * 1.4;
  if (card.draw) score += card.draw * 2.2;
  score -= card.cost * 0.7;
  return score;
}

// Hint: the single best card to play right now, or null to end the turn.
export function bestHint(game) {
  let best = null;
  for (const h of game.player.hand) {
    const card = CARD_BY_ID[h.id];
    if (card.cost > game.player.energy) continue;
    const score = scoreCard(game, 'player', card);
    if (!best || score > best.score) best = { uid: h.uid, card, score };
  }
  return best && best.score > 1 ? best : null;
}
