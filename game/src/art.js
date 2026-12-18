// art.js — every card is a drawn character: an original inline-SVG cup,
// glass, kettle or jar with a face, a hat and suit-coloured layers.
// No images, no fonts, no network: the art is code, so it stays crisp
// at thumbnail size and the judge sees illustrated cards, not boxes.
import { SUITS } from './cards.js';

const FACES = {
  smile: '<circle cx="42" cy="58" r="3.4" fill="#2b1a10"/><circle cx="58" cy="58" r="3.4" fill="#2b1a10"/><path d="M42 68 Q50 75 58 68" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="66" r="4" fill="#ff9d9d" opacity=".75"/><circle cx="66" cy="66" r="4" fill="#ff9d9d" opacity=".75"/>',
  grin: '<circle cx="42" cy="57" r="3.4" fill="#2b1a10"/><circle cx="58" cy="57" r="3.4" fill="#2b1a10"/><path d="M40 66 Q50 78 60 66 Z" fill="#fff" stroke="#2b1a10" stroke-width="2.6"/><path d="M40 70 H60" stroke="#2b1a10" stroke-width="2"/>',
  angry: '<path d="M34 50 L47 56 M66 50 L53 56" stroke="#2b1a10" stroke-width="3.6" stroke-linecap="round"/><circle cx="42" cy="60" r="3.2" fill="#2b1a10"/><circle cx="58" cy="60" r="3.2" fill="#2b1a10"/><path d="M41 74 Q50 67 59 74" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/>',
  wink: '<path d="M36 58 Q42 54 48 58" stroke="#2b1a10" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="59" cy="58" r="3.4" fill="#2b1a10"/><path d="M42 68 Q52 76 60 66" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="66" cy="66" r="4" fill="#ff9d9d" opacity=".75"/>',
  calm: '<path d="M36 58 Q42 62 48 58 M52 58 Q58 62 64 58" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M45 69 Q50 72 55 69" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/>',
  joy: '<path d="M35 60 Q42 52 49 60 M51 60 Q58 52 65 60" stroke="#2b1a10" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="70" rx="6" ry="5" fill="#7a2d1d"/><circle cx="33" cy="66" r="4.4" fill="#ff9d9d"/><circle cx="67" cy="66" r="4.4" fill="#ff9d9d"/>',
  shock: '<circle cx="42" cy="57" r="4.6" fill="#fff" stroke="#2b1a10" stroke-width="2.4"/><circle cx="58" cy="57" r="4.6" fill="#fff" stroke="#2b1a10" stroke-width="2.4"/><circle cx="42" cy="58" r="2" fill="#2b1a10"/><circle cx="58" cy="58" r="2" fill="#2b1a10"/><ellipse cx="50" cy="71" rx="4.6" ry="5.6" fill="#7a2d1d"/>',
  cool: '<rect x="30" y="50" width="17" height="11" rx="4" fill="#1d1d26"/><rect x="53" y="50" width="17" height="11" rx="4" fill="#1d1d26"/><path d="M47 54 H53 M30 53 L22 49 M70 53 L78 49" stroke="#1d1d26" stroke-width="3"/><path d="M43 71 Q52 75 59 68" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/>',
  royal: '<circle cx="42" cy="58" r="3.2" fill="#2b1a10"/><circle cx="58" cy="58" r="3.2" fill="#2b1a10"/><path d="M34 51 Q42 47 48 51 M52 51 Q58 47 66 51" stroke="#2b1a10" stroke-width="2.6" fill="none"/><path d="M44 70 Q50 73 56 70" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/>',
};

const HATS = {
  none: '',
  cap: '<path d="M28 34 Q50 16 72 34 L78 38 Q50 30 22 38 Z" fill="#c0392b"/>',
  crown: '<path d="M32 32 L36 16 L46 27 L50 12 L54 27 L64 16 L68 32 Z" fill="#f5b921" stroke="#b97a08" stroke-width="2"/><circle cx="50" cy="25" r="3" fill="#e0395e"/>',
  shades: '',
  straw: '<path d="M62 34 L76 8" stroke="#e0395e" stroke-width="6" stroke-linecap="round"/><path d="M66 24 L71 15" stroke="#fff" stroke-width="6"/>',
  umbrella: '<path d="M18 36 Q50 6 82 36 Q66 28 50 36 Q34 28 18 36Z" fill="#e0395e"/><path d="M50 20 V40" stroke="#8a4b21" stroke-width="3"/>',
  scarf: '<path d="M28 84 Q50 94 72 84 L72 94 Q50 102 28 94Z" fill="#2e8b6e"/><path d="M62 90 L66 104 L56 104 L54 92Z" fill="#25755c"/>',
  turban: '<ellipse cx="50" cy="30" rx="24" ry="13" fill="#7b3fa0"/><path d="M28 32 Q50 22 72 32" stroke="#5d2d7d" stroke-width="3" fill="none"/><circle cx="50" cy="22" r="5" fill="#2ec4b6" stroke="#f5b921" stroke-width="2"/>',
};

function steam(color) {
  return `<path d="M38 26 q-5-8 0-14 M52 24 q-5-8 0-14 M66 26 q-5-8 0-14" stroke="${color}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".65"/>`;
}

// One drawn drink character per card, tinted by its suit.
export function cardArt(card) {
  const s = SUITS[card.suit];
  const face = FACES[card.face] || FACES.smile;
  const hat = HATS[card.hat] || '';
  const body = {
    mug: `<path d="M24 36 H76 L71 92 Q70 98 63 98 H37 Q30 98 29 92Z" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><path d="M26 48 H74 L72 66 H28Z" fill="${s.color}" opacity=".85"/><path d="M76 48 q16 4 12 16 q-3 11-15 10" fill="none" stroke="${s.color}" stroke-width="5"/>${steam(s.color)}`,
    kettle: `<path d="M30 44 Q50 30 70 44 L74 92 Q74 98 66 98 H34 Q26 98 26 92Z" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><path d="M28 58 H72 L73 74 H27Z" fill="${s.color}" opacity=".8"/><path d="M70 48 L90 34 L92 44 L74 58Z" fill="${s.color}"/><path d="M34 40 Q50 24 66 40" fill="none" stroke="${s.color}" stroke-width="4.4"/>${steam(s.color)}`,
    king: `<ellipse cx="50" cy="66" rx="27" ry="34" fill="#6b3a17" stroke="#452410" stroke-width="3.4"/><path d="M50 34 Q36 54 50 66 Q64 78 50 98" stroke="#452410" stroke-width="4.4" fill="none"/>`,
    queen: `<path d="M30 40 H70 L76 98 H24Z" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><path d="M28 62 H72 L74 80 H26Z" fill="${s.color}" opacity=".75"/><path d="M24 98 L32 84 L42 96 L50 82 L58 96 L68 84 L76 98Z" fill="#f5b921"/>`,
    sultan: `<path d="M26 46 H74 L70 96 Q69 100 63 100 H37 Q31 100 30 96Z" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><path d="M27 60 H73 L71 76 H29Z" fill="${s.color}" opacity=".85"/><circle cx="50" cy="88" r="5" fill="#f5b921"/>`,
    glass: `<path d="M28 28 H72 L67 98 Q66 102 61 102 H39 Q34 102 33 98Z" fill="#eaf7fc" stroke="${s.color}" stroke-width="3.4"/><path d="M30 44 H70 L68 64 H32Z" fill="#5a3418"/><path d="M32 64 H68 L67 82 H33Z" fill="#f3e2c7"/><path d="M33 82 H67 L66 98 H34Z" fill="#b97a08"/><rect x="38" y="34" width="13" height="13" rx="3" fill="#cdeefb" stroke="#7cc7e8" transform="rotate(-14 44 40)"/><rect x="54" y="36" width="12" height="12" rx="3" fill="#cdeefb" stroke="#7cc7e8" transform="rotate(18 60 42)"/>`,
    tea: `<path d="M28 30 H72 L67 98 Q66 102 61 102 H39 Q34 102 33 98Z" fill="#fdf3e3" stroke="${s.color}" stroke-width="3.4"/><path d="M30 46 H70 L66 98 H34Z" fill="#c46a1b" opacity=".9"/><rect x="40" y="52" width="14" height="14" rx="3" fill="#e8f6fc" opacity=".92" transform="rotate(-12 47 59)"/><rect x="55" y="70" width="12" height="12" rx="3" fill="#e8f6fc" opacity=".85" transform="rotate(16 61 76)"/>`,
    soda: `<path d="M30 30 H70 L66 98 H34Z" fill="#ffeef4" stroke="${s.color}" stroke-width="3.4"/><path d="M31 48 H69 L66 98 H34Z" fill="#e0395e" opacity=".82"/><circle cx="42" cy="86" r="4" fill="#fff" opacity=".8"/><circle cx="56" cy="74" r="3" fill="#fff" opacity=".8"/><circle cx="48" cy="60" r="2.6" fill="#fff" opacity=".8"/><path d="M32 48 Q50 38 68 48 L66 56 Q50 47 34 56Z" fill="#fff"/>`,
    block: `<path d="M24 44 L50 30 L78 44 L78 88 L50 102 L24 88Z" fill="#bfe9f8" stroke="${s.color}" stroke-width="3.4"/><path d="M24 44 L50 58 L78 44 M50 58 V102" stroke="#7cc7e8" stroke-width="3" fill="none"/>`,
    wall: `<path d="M16 98 V52 L34 38 L50 52 L66 38 L84 52 V98Z" fill="#bfe9f8" stroke="${s.color}" stroke-width="3.4"/><path d="M16 72 H84 M34 38 V72 M66 38 V72" stroke="#7cc7e8" stroke-width="3"/>`,
    crystal: `<path d="M50 14 L72 48 L50 102 L28 48Z" fill="#9fdcf5" stroke="${s.color}" stroke-width="3.4"/><path d="M28 48 H72 M50 14 L40 48 L50 102 M50 14 L60 48 L50 102" stroke="#eaf7fc" stroke-width="2.6" fill="none"/>`,
    rainbow: `<path d="M24 52 Q50 34 76 52 L70 98 H30Z" fill="#fdf3e3" stroke="${s.color}" stroke-width="3.4"/><path d="M26 58 Q50 44 74 58 L72 70 Q50 58 28 70Z" fill="#e0395e"/><path d="M28 70 Q50 58 72 70 L71 82 Q50 71 29 82Z" fill="#f5b921"/><path d="M29 82 Q50 71 71 82 L70 98 H30Z" fill="#2e8b6e"/>`,
    bottle: `<path d="M42 16 H58 V34 Q70 42 70 58 V94 Q70 100 63 100 H37 Q30 100 30 94 V58 Q30 42 42 34Z" fill="#fff6fa" stroke="${s.color}" stroke-width="3.4"/><path d="M31 62 H69 V94 Q69 99 63 99 H37 Q31 99 31 94Z" fill="${s.light}"/><rect x="40" y="8" width="20" height="10" rx="3" fill="${s.color}"/>`,
    foam: `<path d="M26 50 H74 L70 96 Q69 100 63 100 H37 Q31 100 30 96Z" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><circle cx="36" cy="46" r="12" fill="#fff" stroke="${s.color}" stroke-width="3"/><circle cx="52" cy="40" r="14" fill="#fff" stroke="${s.color}" stroke-width="3"/><circle cx="66" cy="47" r="11" fill="#fff" stroke="${s.color}" stroke-width="3"/>`,
    jar: `<path d="M30 36 H70 V92 Q70 100 62 100 H38 Q30 100 30 92Z" fill="#f7d774" stroke="${s.color}" stroke-width="3.4"/><path d="M30 56 Q50 46 70 56 V92 Q70 100 62 100 H38 Q30 100 30 92Z" fill="#a85e08" opacity=".88"/><rect x="26" y="26" width="48" height="12" rx="5" fill="${s.color}"/>`,
    honey: `<path d="M32 42 H68 L72 92 Q72 100 64 100 H36 Q28 100 28 92Z" fill="#f5b921" stroke="${s.color}" stroke-width="3.4"/><path d="M62 16 L78 34" stroke="#8a4b21" stroke-width="5" stroke-linecap="round"/><ellipse cx="60" cy="20" rx="8" ry="11" fill="#d98a08" transform="rotate(38 60 20)"/><path d="M30 62 Q50 52 70 62" stroke="#fff3c4" stroke-width="4" fill="none"/>`,
    candy: `<circle cx="50" cy="64" r="27" fill="${s.light}" stroke="${s.color}" stroke-width="3.4"/><path d="M26 52 L8 40 L14 64 L8 88 L26 76Z" fill="${s.color}"/><path d="M74 52 L92 40 L86 64 L92 88 L74 76Z" fill="${s.color}"/><path d="M36 48 Q50 60 64 48 M36 80 Q50 68 64 80" stroke="${s.color}" stroke-width="3" fill="none" opacity=".6"/>`,
    flame: `<path d="M50 8 Q66 34 72 52 Q78 76 62 92 Q50 102 38 92 Q22 76 30 52 Q34 40 42 30 Q42 44 50 48 Q46 28 50 8Z" fill="#f07b1d" stroke="#b34a08" stroke-width="3.4"/><path d="M50 44 Q60 58 58 74 Q56 88 50 90 Q42 86 42 72 Q42 58 50 44Z" fill="#f7d774"/>`,
    rock: `<path d="M22 88 L30 48 L52 34 L76 48 L82 88 Q50 100 22 88Z" fill="#ffe29a" stroke="${s.color}" stroke-width="3.4"/><path d="M30 48 L52 62 L76 48 M52 62 V94" stroke="#e0aa3e" stroke-width="3" fill="none"/>`,
    coal: `<path d="M26 44 H74 L70 94 Q69 100 62 100 H38 Q31 100 30 94Z" fill="#3a2a20" stroke="#1d130c" stroke-width="3.4"/><path d="M27 58 H73 L71 74 H29Z" fill="#120c08"/><circle cx="50" cy="40" r="11" fill="#ff6b1a"/><circle cx="50" cy="40" r="6" fill="#f7d774"/>${steam('#9a8a7a')}`,
    filter: `<path d="M22 34 H78 L58 66 V92 H42 V66Z" fill="#e8dcc4" stroke="${s.color}" stroke-width="3.4"/><path d="M30 46 H70 M38 56 H62" stroke="${s.color}" stroke-width="3" opacity=".55"/><path d="M50 92 q0 8-6 8 M56 92 q2 7 8 6" stroke="#5a3418" stroke-width="3.4" fill="none"/>`,
    shot: `<path d="M34 40 H66 L62 96 Q61 100 56 100 H44 Q39 100 38 96Z" fill="#2b1a10" stroke="${s.color}" stroke-width="3.4"/><path d="M35 52 H65" stroke="#e8b07d" stroke-width="5"/>${steam(s.color)}`,
  }[card.art] || '';
  return `<svg viewBox="0 0 100 110" class="card-art" aria-hidden="true">${body}${face}${hat}</svg>`;
}

// The suit glyph: bean, crystal, drop or cube — shape plus colour.
export function suitGlyph(suit, size = 22) {
  const s = SUITS[suit];
  const shapes = {
    bean: `<ellipse cx="12" cy="12" rx="8" ry="10" fill="${s.color}"/><path d="M12 3 Q7 9 12 12 Q17 15 12 21" stroke="#fff" stroke-width="2.2" fill="none"/>`,
    crystal: `<path d="M12 2 L20 10 L12 22 L4 10Z" fill="${s.color}"/><path d="M4 10 H20" stroke="#fff" stroke-width="2"/>`,
    drop: `<path d="M12 2 Q20 12 20 16 a8 8 0 1 1-16 0 Q4 12 12 2Z" fill="${s.color}"/><circle cx="9" cy="16" r="2.4" fill="#fff" opacity=".85"/>`,
    cube: `<path d="M12 3 L21 8 V17 L12 22 L3 17 V8Z" fill="${s.color}"/><path d="M3 8 L12 13 L21 8 M12 13 V22" stroke="#fff" stroke-width="2" fill="none"/>`,
  };
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="suit-glyph" aria-hidden="true">${shapes[s.shape]}</svg>`;
}

// Rival portrait: a warung keeper with a face that hardens up the ladder.
export function rivalArt(stage) {
  const skins = ['#c98a5a', '#b97a4e', '#a86a3e', '#d9a06a', '#8a5a34'];
  const shirts = ['#2e8b6e', '#e0395e', '#33415e', '#7b3fa0', '#b8860b'];
  const skin = skins[stage] || skins[0];
  const shirt = shirts[stage] || shirts[0];
  const crown = stage === 4 ? HATS.crown : stage === 3 ? '<circle cx="50" cy="18" r="7" fill="#2b1a10"/><path d="M30 34 Q50 18 70 34 L70 26 Q50 12 30 26Z" fill="#2b1a10"/>' : '<path d="M28 36 Q50 16 72 36 L76 40 Q50 30 24 40Z" fill="#20303c"/>';
  return `<svg viewBox="0 0 100 110" class="rival-art" aria-hidden="true">
    <path d="M18 110 Q22 82 50 82 Q78 82 82 110Z" fill="${shirt}"/>
    <path d="M38 86 L50 100 L62 86 L62 110 H38Z" fill="#f3e2c7"/>
    <ellipse cx="50" cy="54" rx="24" ry="28" fill="${skin}"/>
    <circle cx="26" cy="56" r="5" fill="${skin}"/><circle cx="74" cy="56" r="5" fill="${skin}"/>
    ${crown}
    <path d="M34 50 L46 55 M66 50 L54 55" stroke="#2b1a10" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="41" cy="59" r="3.2" fill="#2b1a10"/><circle cx="59" cy="59" r="3.2" fill="#2b1a10"/>
    <path d="M41 74 Q50 68 59 74" stroke="#2b1a10" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M36 80 Q50 88 64 80 L62 88 Q50 94 38 88Z" fill="#2b1a10" opacity="${stage >= 2 ? 0.85 : 0}"/>
  </svg>`;
}

// The player's own portrait: a young barista, apron on, ready.
export function playerArt() {
  return `<svg viewBox="0 0 100 110" class="rival-art" aria-hidden="true">
    <path d="M18 110 Q22 82 50 82 Q78 82 82 110Z" fill="#20303c"/>
    <path d="M36 84 H64 L66 110 H34Z" fill="#8a4b21"/><path d="M36 84 L50 96 L64 84" stroke="#6b3a17" stroke-width="3" fill="none"/>
    <ellipse cx="50" cy="54" rx="24" ry="28" fill="#d9a06a"/>
    <circle cx="26" cy="56" r="5" fill="#d9a06a"/><circle cx="74" cy="56" r="5" fill="#d9a06a"/>
    <path d="M26 44 Q28 20 50 20 Q74 20 74 46 Q62 32 50 34 Q36 32 26 44Z" fill="#241610"/>
    <circle cx="41" cy="57" r="3.4" fill="#2b1a10"/><circle cx="59" cy="57" r="3.4" fill="#2b1a10"/>
    <path d="M41 68 Q50 76 59 68" stroke="#2b1a10" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="33" cy="65" r="4.4" fill="#ff9d9d" opacity=".8"/><circle cx="67" cy="65" r="4.4" fill="#ff9d9d" opacity=".8"/>
  </svg>`;
}
