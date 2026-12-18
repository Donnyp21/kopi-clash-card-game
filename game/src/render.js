// render.js — draws every screen from state: the warung table with both
// hands, telegraphed intent, weather, counter wheel and huge readable
// numerals; the title with its campaign ladder; victory with the boon
// draft; defeat. Screenshots are these exact renders, staged by shots.js.
import { SUITS, SUIT_ORDER, CARD_BY_ID, RIVALS, BOONS } from './cards.js';
import { cardArt, suitGlyph, rivalArt, playerArt } from './art.js';
import { weatherForTurn, effectivePower, counterBonus } from './state.js';

const KIND_ICON = { strike: '⚔', guard: '🛡', heal: '✚', draw: '▦', surge: '🔥' };
const KIND_WORD = { strike: 'DMG', guard: 'SHIELD', heal: 'HEAL', draw: 'DRAW', surge: 'ENERGY' };

export function cardHtml(game, handCard, opts = {}) {
  const card = CARD_BY_ID[handCard.id];
  const suit = SUITS[card.suit];
  const power = game ? effectivePower(game, opts.who || 'player', card) : card.power;
  const boosted = power !== card.power;
  const counter = game && opts.who !== 'foe' && counterBonus(game, card) > 0;
  const playable = opts.playable;
  const classes = ['card', `suit-${card.suit}`, playable ? 'playable' : '', opts.dim ? 'dim' : '',
    opts.hint ? 'hinted' : '', opts.small ? 'card-small' : '', opts.hero ? 'card-hero' : ''].join(' ');
  return `<button class="${classes}" data-uid="${handCard.uid}" ${playable ? '' : 'disabled'}
    style="--suit:${suit.color};--suit-light:${suit.light}" title="${card.name} — ${card.text}">
    <span class="card-cost" title="bara cost">${card.cost}</span>
    <span class="card-suit">${suitGlyph(card.suit, 20)}<b>${suit.name}</b></span>
    <span class="card-art-wrap">${cardArt(card)}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-sub">${card.sub}</span>
    <span class="card-text">${card.text}</span>
    <span class="card-power ${boosted ? 'boosted' : ''}">${KIND_ICON[card.kind]} ${power}<small>${KIND_WORD[card.kind]}</small></span>
    ${counter ? '<span class="card-counter">COUNTER +2!</span>' : ''}
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function cardBackHtml() {
  return `<div class="card-back" aria-hidden="true"><span class="back-bean">${suitGlyph('kopi', 34)}</span><b>KOPI<br>CLASH</b></div>`;
}

function lifeHtml(side, label) {
  const pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  return `<div class="life-box">
    <div class="life-num"><span class="heart">♥</span> ${Math.max(0, side.life)}<small>/${side.maxLife}</small></div>
    <div class="life-bar"><i style="width:${pct}%"></i></div>
    <div class="life-label">${label}${side.shield ? ` · <span class="shield-num">🛡 ${side.shield}</span>` : ''}</div>
  </div>`;
}

function baraHtml(side) {
  let pips = '';
  for (let i = 0; i < Math.max(side.maxEnergy, side.energy); i++) {
    pips += `<span class="bara ${i < side.energy ? 'lit' : ''}">🔥</span>`;
  }
  return `<div class="bara-box" title="bara energy — pays card costs">${pips}<b>ENERGY ${side.energy}/${side.maxEnergy}</b></div>`;
}

function wheelHtml(game) {
  // Arrowed cycle with names, readable at thumbnail size:
  // KOPI ➜ ES ➜ SUSU ➜ GULA ➜ KOPI (each beats the next, +2).
  const intentSuit = game.intent ? CARD_BY_ID[game.intent.id].suit : null;
  const cells = SUIT_ORDER.map((s) => {
    const beats = SUITS[s].beats;
    const hot = intentSuit === beats;
    return `<span class="wheel-cell ${hot ? 'hot' : ''}" title="${SUITS[s].name} ${SUITS[s].verb} ${SUITS[beats].name}">${suitGlyph(s, 17)}<b>${SUITS[s].name}</b><i>➜</i><b>${SUITS[beats].name}</b></span>`;
  }).join('');
  return `<div class="wheel" title="Counter wheel: play a suit that beats the rival's next card for +2">
    <b>COUNTER WHEEL · +2</b><div>${cells}</div></div>`;
}

function ladderHtml(stage, wins) {
  return `<div class="ladder">${RIVALS.map((r, i) =>
    `<span class="rung ${i < wins ? 'won' : ''} ${i === stage ? 'now' : ''}" title="${r.warung} — ${r.name}">${i < wins ? '★' : i + 1}</span>`).join('<i class="rung-line"></i>')}</div>`;
}

function bannerHtml(game) {
  const ev = game.lastPlayed;
  if (!ev) return '';
  if (ev.counter && ev.chain) return '<div class="banner banner-gold">COUNTER + CHAIN! +4 ☕💥</div>';
  if (ev.counter) return '<div class="banner banner-gold">COUNTER! +2 ☕</div>';
  if (ev.chain) return '<div class="banner">CHAIN! +2 🔥</div>';
  if (ev.dealt >= 9) return `<div class="banner banner-red">-${ev.dealt} 💥</div>`;
  return '';
}

export function renderPlay(game) {
  const w = weatherForTurn(game.turn);
  const intentCard = game.intent ? CARD_BY_ID[game.intent.id] : null;
  const myTurn = game.phase === 'player' && !game.winner;
  const hand = game.player.hand.map((h, i) => cardHtml(game, h, {
    who: 'player', key: i + 1, hint: game.hintUid === h.uid,
    playable: myTurn && CARD_BY_ID[h.id].cost <= game.player.energy,
    dim: myTurn && CARD_BY_ID[h.id].cost > game.player.energy,
  })).join('');
  const foeBacks = game.foe.hand.map(cardBackHtml).join('');
  const last = game.lastPlayed
    ? `<div class="last-played ${game.lastPlayed.who}">${cardHtml(game, { uid: 0, id: game.lastPlayed.card.id }, { who: game.lastPlayed.who, small: true })}
       <span class="last-label">${game.lastPlayed.who === 'player' ? 'YOU SERVED' : `${game.rival.name.toUpperCase()} SERVED`}</span></div>`
    : '<div class="last-played empty">☕<span class="last-label">THE TABLE AWAITS</span></div>';
  return `<div class="scene scene-play">
    <div class="awning"></div><div class="string-lights">${'<i></i>'.repeat(18)}</div>
    <header class="topbar">
      <div class="brand">☕ KOPI <b>CLASH</b></div>
      <div class="weather weather-${w.id}"><span class="weather-icon">${{ sun: '☀️', rain: '🌧️', dusk: '🌇', dawn: '🌅' }[w.icon]}</span>
        <span><b>${w.name}</b><small>${w.text}</small></span></div>
      <div class="top-right">${ladderHtml(game.stage, game.campaign.wins)}
        <span class="score">★ ${game.campaign.score}</span>
        <button class="icon-btn" data-act="mute" title="sound on/off">♪</button>
        <button class="icon-btn" data-act="help" title="how to play">?</button></div>
    </header>

    <section class="rival-row">
      <div class="keeper foe-keeper">${rivalArt(game.stage)}
        <div class="keeper-name"><b>${game.rival.name}</b><small>${game.rival.warung}</small></div>
        ${lifeHtml(game.foe, 'RIVAL LIFE')}
      </div>
      <div class="foe-hand">${foeBacks}<span class="deck-count">DECK ${game.foe.deck.length}</span></div>
      <div class="intent-box">
        <span class="intent-label">⚠ RIVAL'S NEXT CARD<br><small>READ IT &amp; COUNTER +2</small></span>
        ${intentCard ? cardHtml(game, game.intent, { who: 'foe', small: true }) : '<div class="intent-none">…</div>'}
      </div>
    </section>

    <section class="table-row">
      ${game.frozenShot ? `<div class="deal-trail" aria-hidden="true"><i class="trail t1"></i><i class="trail t2"></i><i class="trail t3"></i>${cardHtml(game, { uid: 0, id: 'sanger' }, { who: 'player', small: true })}</div>` : ''}
      ${last}
      <div class="table-center">
        ${bannerHtml(game)}
        <div class="turn-badge ${myTurn ? 'mine' : 'theirs'}">${game.winner ? 'DUEL OVER' : myTurn ? '▶ YOUR TURN' : `⏳ ${game.rival.name.toUpperCase()}'S TURN`}</div>
        <div class="log">${game.log.map((l) => `<p>${l}</p>`).join('')}</div>
      </div>
      ${wheelHtml(game)}
    </section>

    <section class="player-row">
      <div class="keeper me-keeper">${playerArt()}
        <div class="keeper-name"><b>YOU</b><small>Warung Traviz</small></div>
        ${lifeHtml(game.player, 'YOUR LIFE')}
        ${baraHtml(game.player)}
      </div>
      <div class="my-hand">${hand || '<div class="hand-empty">No cards — end your turn</div>'}</div>
      <div class="actions">
        <button class="btn btn-hint" data-act="hint" ${myTurn ? '' : 'disabled'}>💡 HINT <small>H</small></button>
        <button class="btn btn-end" data-act="end" ${myTurn ? '' : 'disabled'}>END TURN ▶ <small>Space</small></button>
        <span class="deck-count">DECK ${game.player.deck.length} · discard ${game.player.discard.length}</span>
      </div>
    </section>
    ${game.help ? renderHelp() : ''}
  </div>`;
}

export function renderHelp() {
  return `<div class="overlay"><div class="help-card">
    <h2>☕ How to duel</h2>
    <p><b>Goal:</b> empty the rival keeper's ♥ life before yours. Win all <b>5 warungs</b> on the street.</p>
    <p><b>Bara 🔥</b> pays card costs and refills each turn. Keys <b>1–7</b> play cards, <b>Space</b> ends the turn, <b>H</b> asks the hint search.</p>
    <p><b>Counter wheel:</b> KOPI melts ES · ES freezes SUSU · SUSU dilutes GULA · GULA sweetens KOPI. The rival's next card is face-up — strike with the suit that beats it for <b>SELERA +2</b>.</p>
    <p><b>Racikan chain:</b> a second card of the same suit in one turn gets <b>+2</b>. Weather turns every 3 rounds and boosts one suit.</p>
    <p>After each win, draft <b>1 of 3 boons</b> and carry it up the street.</p>
    <button class="btn btn-end" data-act="help">BACK TO THE DUEL</button>
  </div></div>`;
}

export function renderTitle(game) {
  const heroes = ['robusta', 'es-kopi', 'ratu-susu', 'sultan'].map((id, i) =>
    `<span class="hero-slot hero-${i}">${cardHtml(null, { uid: 0, id }, { hero: true })}</span>`).join('');
  return `<div class="scene scene-title">
    <div class="awning"></div><div class="string-lights">${'<i></i>'.repeat(18)}</div>
    <div class="title-wrap">
      <div class="title-kicker">☕ A CARD DUEL OF RIVAL COFFEE STALLS ☕</div>
      <h1 class="game-title">KOPI<span>CLASH</span></h1>
      <p class="title-sub">Duel Warung Kopi — drawn drink-cards, a 4-suit counter wheel,<br>
      telegraphed rivals, turning weather, and a 5-warung campaign with boon drafts.</p>
      <div class="hero-fan">${heroes}</div>
      <button class="btn btn-play" data-act="play">▶ &nbsp;START THE DUEL&nbsp; <small>Enter</small></button>
      <div class="title-ladder"><b>THE STREET:</b> ${RIVALS.map((r, i) =>
        `<span class="street-stop">${i + 1}. ${r.warung}</span>`).join('<i>➜</i>')}</div>
      <div class="title-rules">
        <span>${suitGlyph('kopi', 18)} KOPI melts ${suitGlyph('es', 18)} ES</span>
        <span>${suitGlyph('es', 18)} ES freezes ${suitGlyph('susu', 18)} SUSU</span>
        <span>${suitGlyph('susu', 18)} SUSU dilutes ${suitGlyph('gula', 18)} GULA</span>
        <span>${suitGlyph('gula', 18)} GULA sweetens ${suitGlyph('kopi', 18)} KOPI</span>
      </div>
      <p class="title-keys">Mouse or keys 1–7 play · Space ends turn · H hint · R restart · sound on 🔊</p>
    </div>
  </div>`;
}

function statsHtml(game) {
  const s = game.stats;
  return `<div class="stats-row">
    <span><b>${s.damage}</b><small>damage dealt</small></span>
    <span><b>${s.counters}</b><small>counters +2</small></span>
    <span><b>${s.combos}</b><small>chains +2</small></span>
    <span><b>${game.turn}</b><small>rounds</small></span>
    <span><b>★ ${game.campaign.score}</b><small>score</small></span>
  </div>`;
}

export function renderWin(game) {
  const champion = game.screen === 'champion';
  const choices = (game.boonChoices || []).map((id) => {
    const boon = BOONS.find((b) => b.id === id);
    return `<button class="boon-card" data-boon="${id}">
      <span class="boon-icon">${{ flame: '🔥', chair: '🪑', cart: '🛒', book: '📖', umbrella: '☂️', heart: '♥' }[boon.icon]}</span>
      <b>${boon.name}</b><small>${boon.text}</small><span class="boon-pick">TAKE IT</span></button>`;
  }).join('');
  const confetti = Array.from({ length: 64 }, (_, i) => game.frozenShot
    ? `<i class="confetti frozen c${i % 6}" style="left:${(i * 37) % 100}%;top:${(i * 53) % 92}%;transform:rotate(${(i * 47) % 360}deg)"></i>`
    : `<i class="confetti c${i % 6}" style="left:${(i * 37) % 100}%;animation-delay:${(i % 12) * 0.14}s"></i>`).join('');
  return `<div class="scene scene-end scene-win">
    <div class="awning"></div><div class="string-lights">${'<i></i>'.repeat(18)}</div>
    <div class="confetti-wrap">${confetti}</div>
    <div class="end-wrap">
      <div class="end-kicker">${champion ? '👑 THE WHOLE STREET IS YOURS 👑' : `★ ${game.rival.warung} FALLS ★`}</div>
      <h1 class="end-title win-title">${champion ? 'RAJA KOPI!' : 'VICTORY!'}</h1>
      <p class="end-sub">${champion
        ? 'Five warungs, five keepers, one legend. The street drinks at Warung Traviz now.'
        : `${game.rival.name} pours you a free es kopi susu. Respect. ${ladderHtml(game.stage + 1, game.campaign.wins)}`}</p>
      ${statsHtml(game)}
      ${champion
        ? '<button class="btn btn-play" data-act="restart">↻ &nbsp;PLAY AGAIN&nbsp; <small>R</small></button>'
        : `<div class="boon-title">🎁 DRAFT A BOON — pick 1 of 3, carry it up the street</div>
           <div class="boon-row">${choices}</div>`}
    </div>
  </div>`;
}

export function renderLoss(game) {
  return `<div class="scene scene-end scene-loss">
    <div class="awning"></div>
    <div class="end-wrap">
      <div class="end-kicker">☕ THE GLASS IS EMPTY ☕</div>
      <h1 class="end-title loss-title">DEFEAT</h1>
      <div class="loss-keeper">${rivalArt(game.stage)}</div>
      <p class="end-sub">${game.rival.name} of ${game.rival.warung} wipes your table clean.<br>
      <i>“${game.rival.blurb} Come back when your racikan is ready.”</i></p>
      ${statsHtml(game)}
      <button class="btn btn-play" data-act="retry">↻ &nbsp;REMATCH THIS WARUNG&nbsp; <small>R</small></button>
      <button class="btn btn-ghost" data-act="restart">restart the street</button>
    </div>
  </div>`;
}

export function render(game) {
  if (game.screen === 'title') return renderTitle(game);
  if (game.screen === 'win' || game.screen === 'champion') return renderWin(game);
  if (game.screen === 'loss') return renderLoss(game);
  return renderPlay(game);
}
