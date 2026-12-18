// shots.js — staged screenshot scenes: each sets the real game to a
// fixed, deterministic, genuinely reachable state and freezes it, so
// every screenshot is exactly what a player sees. The cover (first by
// name) is the table mid-duel: both hands, telegraphed intent, weather,
// counter wheel, SELERA banner and both life totals in one frame.
// ?shot=table|title|win|loss
import { newCampaign, startDuel, draftBoons } from './state.js';
import { CARD_BY_ID } from './cards.js';

let uid = 5000;
const held = (id) => ({ uid: uid++, id });

export function stageShot(shot) {
  if (shot === 'title') {
    const campaign = newCampaign(7);
    const game = startDuel(campaign, 7001);
    game.screen = 'title';
    return game;
  }
  if (shot === 'win') {
    const campaign = newCampaign(7);
    campaign.stage = 2; campaign.wins = 3; campaign.score = 640;
    campaign.boons = ['bara', 'resep'];
    const game = startDuel(campaign, 7200);
    game.foe.life = 0;
    game.player.life = 19;
    game.turn = 8;
    game.stats = { damage: 34, combos: 4, counters: 3, cards: 13 };
    game.winner = 'player';
    game.screen = 'win';
    game.frozenShot = true; // confetti frozen mid-fall
    game.boonChoices = ['gerobak', 'kursi', 'payung'];
    return game;
  }
  if (shot === 'loss') {
    const campaign = newCampaign(7);
    campaign.stage = 3; campaign.wins = 3; campaign.score = 512;
    const game = startDuel(campaign, 7300);
    game.player.life = 0;
    game.foe.life = 11;
    game.turn = 9;
    game.stats = { damage: 26, combos: 3, counters: 2, cards: 12 };
    game.winner = 'foe';
    game.screen = 'loss';
    return game;
  }
  // table (the cover): round 5 against Bang Jali, rain boosting KOPI,
  // the player has just countered with a chained Kopi Tubruk while the
  // rival's next card (Es Batu) sits face-up begging another counter.
  const campaign = newCampaign(7);
  campaign.stage = 2; campaign.wins = 2; campaign.score = 385;
  campaign.boons = ['bara', 'payung'];
  const game = startDuel(campaign, 7400);
  game.turn = 5; // HUJAN DERAS: KOPI +2
  game.player.life = 21; game.player.shield = 5;
  game.player.energy = 2; game.player.maxEnergy = 4;
  game.foe.life = 17; game.foe.shield = 0;
  game.player.hand = [held('sanger'), held('es-kopi'), held('susu-jahe'), held('gula-aren'), held('beku')];
  game.foe.hand = [held('es-batu'), held('tubruk'), held('madu'), held('permen'), held('saring')];
  game.intent = game.foe.hand[0]; // Es Batu Raksasa — KOPI melts it
  game.player.suitsThisTurn = ['kopi'];
  game.lastPlayed = {
    who: 'player', card: CARD_BY_ID.tubruk, power: 8, chain: true, counter: true, dealt: 10, blocked: 0,
  };
  game.log = [
    'Bang Jali plays Es Teh Manis — 4 damage.',
    'You play Kopi Joss — 7 damage · COUNTER +2',
    'You play Kopi Tubruk — 10 damage · COUNTER +2 · CHAIN +2',
  ];
  game.phase = 'player';
  game.screen = 'play';
  game.frozenShot = true; // mid-deal card sliding in with its trail
  return game;
}
