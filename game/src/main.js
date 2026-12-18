// main.js — wires the duel to the browser: mouse and keyboard input,
// rival turns replayed card by card, campaign flow, sound, scaling,
// and the ?shot= scenes the screenshots are taken from.
import { newCampaign, startDuel, playCard, endPlayerTurn, draftBoons, takeBoon } from './state.js';
import { rivalTurn, bestHint } from './ai.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let campaign = newCampaign(Math.floor(Math.random() * 1e9) + 1);
let game = startDuel(campaign);
game.screen = 'title';
let busy = false;

if (shot) {
  game = stageShot(shot);
  campaign = game.campaign;
}

function draw() {
  app.innerHTML = render(game);
  fit();
}

function fit() {
  const scene = app.firstElementChild;
  if (!scene) return;
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  scene.style.transform = `scale(${scale})`;
}
addEventListener('resize', fit);

function afterPlayerCard(ev) {
  if (!ev) return;
  if (ev.counter || ev.chain) sfx.combo();
  else if (ev.dealt) sfx.hurt();
  else if (ev.healed) sfx.heal();
  else sfx.play();
  if (game.winner === 'player') {
    sfx.win();
    if (game.screen === 'win') draftBoons(game);
  } else if (game.winner === 'foe') sfx.lose();
  draw();
}

function doEndTurn() {
  if (busy || game.screen !== 'play' || game.phase !== 'player' || game.winner) return;
  busy = true;
  endPlayerTurn(game);
  draw();
  setTimeout(() => {
    const events = rivalTurn(game);
    if (events.some((e) => e.dealt)) sfx.hurt();
    if (game.winner === 'foe') sfx.lose();
    if (game.winner === 'player') { sfx.win(); if (game.screen === 'win') draftBoons(game); }
    busy = false;
    draw();
  }, 650);
}

function doPlay(uid) {
  if (busy || game.screen !== 'play' || game.phase !== 'player') return;
  afterPlayerCard(playCard(game, 'player', uid));
}

function doHint() {
  if (game.screen !== 'play' || game.phase !== 'player' || game.winner) return;
  const hint = bestHint(game);
  game.hintUid = hint ? hint.uid : null;
  if (hint) {
    game.log = [...game.log.slice(-3),
      `💡 Hint search: ${hint.card.name} is your strongest serve right now.`];
    sfx.draw();
  } else {
    game.log = [...game.log.slice(-3), '💡 Hint search: nothing beats ending the turn.'];
  }
  draw();
}

function newRun() {
  campaign = newCampaign(Math.floor(Math.random() * 1e9) + 1);
  game = startDuel(campaign);
  busy = false;
  draw();
}

app.addEventListener('click', (event) => {
  const boonBtn = event.target.closest('[data-boon]');
  if (boonBtn) {
    game = takeBoon(game, boonBtn.dataset.boon);
    sfx.combo();
    draw();
    return;
  }
  const actBtn = event.target.closest('[data-act]');
  if (actBtn) {
    const act = actBtn.dataset.act;
    if (act === 'play') { game.screen = 'play'; sfx.play(); draw(); }
    else if (act === 'end') doEndTurn();
    else if (act === 'hint') doHint();
    else if (act === 'help') { game.help = !game.help; draw(); }
    else if (act === 'mute') { setMuted(!isMuted()); actBtn.textContent = isMuted() ? '✕' : '♪'; }
    else if (act === 'retry') { game = startDuel(campaign); draw(); }
    else if (act === 'restart') newRun();
    return;
  }
  const cardBtn = event.target.closest('.my-hand .card[data-uid]');
  if (cardBtn && !cardBtn.disabled) doPlay(Number(cardBtn.dataset.uid));
});

addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (game.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault(); game.screen = 'play'; draw(); return;
  }
  if (key === 'r' && game.screen !== 'play') { newRun(); return; }
  if (game.screen !== 'play') return;
  if (key >= '1' && key <= '7') {
    const heldCard = game.player.hand[Number(key) - 1];
    if (heldCard) doPlay(heldCard.uid);
  } else if (key === ' ') { event.preventDefault(); doEndTurn(); }
  else if (key === 'h') doHint();
  else if (key === '?') { game.help = !game.help; draw(); }
});

draw();
