// cards.js — the menu: four suits, 24 illustrated drinks, five rival
// warungs, rotating weather and the boons drafted between duels.
// Suits are told apart by colour AND shape, never by text alone:
//   KOPI  coffee bean (brown)   melts  ES
//   ES    ice crystal (cyan)    freezes SUSU
//   SUSU  milk drop (rose)      dilutes GULA
//   GULA  sugar cube (amber)    sweetens KOPI
export const SUITS = {
  kopi: { name: 'KOPI', en: 'coffee', color: '#8a4b21', light: '#e8b07d', shape: 'bean', beats: 'es', verb: 'melts' },
  es: { name: 'ES', en: 'ice', color: '#0e7fa8', light: '#a5e6f7', shape: 'crystal', beats: 'susu', verb: 'freezes' },
  susu: { name: 'SUSU', en: 'milk', color: '#c2437a', light: '#ffd3e4', shape: 'drop', beats: 'gula', verb: 'dilutes' },
  gula: { name: 'GULA', en: 'sugar', color: '#b97a08', light: '#ffe29a', shape: 'cube', beats: 'kopi', verb: 'sweetens' },
};
export const SUIT_ORDER = ['kopi', 'es', 'susu', 'gula'];

// kind: strike = damage, guard = shield, heal = life, draw = cards,
// surge = energy. power is the headline number printed huge on the card.
export const CARDS = [
  { id: 'tubruk', name: 'Kopi Tubruk', sub: 'collision coffee', suit: 'kopi', cost: 1, kind: 'strike', power: 4, art: 'mug', face: 'angry', hat: 'cap', text: 'Deal 4. No filter, no mercy.' },
  { id: 'sanger', name: 'Sanger Panas', sub: 'scalding pour', suit: 'kopi', cost: 2, kind: 'strike', power: 7, art: 'kettle', face: 'grin', hat: 'none', text: 'Deal 7, poured from a height.' },
  { id: 'robusta', name: 'Robusta Raja', sub: 'the king bean', suit: 'kopi', cost: 3, kind: 'strike', power: 11, art: 'king', face: 'royal', hat: 'crown', text: 'Deal 11. Bow to the bean.' },
  { id: 'joss', name: 'Kopi Joss', sub: 'charcoal kiss', suit: 'kopi', cost: 2, kind: 'strike', power: 5, draw: 1, art: 'coal', face: 'wink', hat: 'none', text: 'Deal 5 and draw 1. Sssss.' },
  { id: 'saring', name: 'Saringan Kain', sub: 'cloth filter', suit: 'kopi', cost: 1, kind: 'guard', power: 5, art: 'filter', face: 'calm', hat: 'none', text: 'Gain 5 shield.' },
  { id: 'pekat', name: 'Pekat Sekali', sub: 'extra thick', suit: 'kopi', cost: 0, kind: 'surge', power: 2, art: 'shot', face: 'shock', hat: 'none', text: 'Gain 2 bara energy.' },

  { id: 'es-kopi', name: 'Es Kopi Susu', sub: 'the house legend', suit: 'es', cost: 2, kind: 'strike', power: 6, heal: 2, art: 'glass', face: 'cool', hat: 'shades', text: 'Deal 6, heal 2. Gula aren inside.' },
  { id: 'es-batu', name: 'Es Batu Raksasa', sub: 'giant ice block', suit: 'es', cost: 2, kind: 'strike', power: 8, art: 'block', face: 'angry', hat: 'none', text: 'Deal 8. Mind your toes.' },
  { id: 'es-teh', name: 'Es Teh Manis', sub: 'sweet iced tea', suit: 'es', cost: 1, kind: 'strike', power: 4, art: 'tea', face: 'smile', hat: 'straw', text: 'Deal 4. Warung law, article one.' },
  { id: 'serut', name: 'Es Serut Pelangi', sub: 'rainbow shaved ice', suit: 'es', cost: 1, kind: 'draw', power: 2, art: 'rainbow', face: 'joy', hat: 'umbrella', text: 'Draw 2 cards.' },
  { id: 'beku', name: 'Dinding Beku', sub: 'frozen wall', suit: 'es', cost: 1, kind: 'guard', power: 6, art: 'wall', face: 'calm', hat: 'none', text: 'Gain 6 shield.' },
  { id: 'kristal', name: 'Kristal Senja', sub: 'dusk crystal', suit: 'es', cost: 3, kind: 'strike', power: 10, art: 'crystal', face: 'royal', hat: 'crown', text: 'Deal 10. It sparkles. It hurts.' },

  { id: 'susu-segar', name: 'Susu Segar', sub: 'fresh milk', suit: 'susu', cost: 1, kind: 'heal', power: 5, art: 'bottle', face: 'smile', hat: 'none', text: 'Heal 5.' },
  { id: 'stmj', name: 'STMJ Hangat', sub: 'milk egg honey ginger', suit: 'susu', cost: 2, kind: 'heal', power: 8, draw: 1, art: 'mug', face: 'joy', hat: 'scarf', text: 'Heal 8 and draw 1.' },
  { id: 'susu-jahe', name: 'Susu Jahe', sub: 'ginger kick', suit: 'susu', cost: 1, kind: 'strike', power: 4, heal: 2, art: 'kettle', face: 'grin', hat: 'none', text: 'Deal 4, heal 2. Warm throat, hot temper.' },
  { id: 'buih', name: 'Buih Lembut', sub: 'soft foam', suit: 'susu', cost: 1, kind: 'guard', power: 5, heal: 1, art: 'foam', face: 'calm', hat: 'none', text: 'Gain 5 shield, heal 1.' },
  { id: 'soda-gembira', name: 'Soda Gembira', sub: 'happy soda', suit: 'susu', cost: 2, kind: 'strike', power: 6, draw: 1, art: 'soda', face: 'shock', hat: 'straw', text: 'Deal 6 and draw 1. Fizz attack!' },
  { id: 'ratu-susu', name: 'Ratu Susu', sub: 'the milk queen', suit: 'susu', cost: 3, kind: 'heal', power: 11, art: 'queen', face: 'royal', hat: 'crown', text: 'Heal 11. Her court is creamy.' },

  { id: 'gula-aren', name: 'Gula Aren Cair', sub: 'liquid palm sugar', suit: 'gula', cost: 1, kind: 'strike', power: 5, art: 'jar', face: 'wink', hat: 'none', text: 'Deal 5. Sticky fingers, sticky fate.' },
  { id: 'permen', name: 'Permen Kopi', sub: 'coffee candy', suit: 'gula', cost: 0, kind: 'strike', power: 2, draw: 1, art: 'candy', face: 'joy', hat: 'none', text: 'Deal 2 and draw 1.' },
  { id: 'karamel', name: 'Karamel Bakar', sub: 'burnt caramel', suit: 'gula', cost: 2, kind: 'strike', power: 7, art: 'flame', face: 'angry', hat: 'none', text: 'Deal 7. Torched to order.' },
  { id: 'madu', name: 'Madu Hutan', sub: 'wild honey', suit: 'gula', cost: 1, kind: 'heal', power: 4, draw: 1, art: 'honey', face: 'smile', hat: 'none', text: 'Heal 4 and draw 1.' },
  { id: 'gula-batu', name: 'Gula Batu', sub: 'rock sugar', suit: 'gula', cost: 1, kind: 'guard', power: 6, art: 'rock', face: 'calm', hat: 'none', text: 'Gain 6 shield.' },
  { id: 'sultan', name: 'Sultan Manis', sub: 'the sweet sultan', suit: 'gula', cost: 3, kind: 'strike', power: 9, heal: 3, art: 'sultan', face: 'royal', hat: 'turban', text: 'Deal 9, heal 3. Rich and sweet.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// The campaign ladder: five warungs on one street, each ruder than the last.
export const RIVALS = [
  { name: 'Pak Darto', warung: 'Warung Darto', life: 24, energy: 3, skill: 0.35, blurb: 'Slow pour, kind heart. Mostly.' },
  { name: 'Mbak Sari', warung: 'Kedai Sari', life: 27, energy: 3, skill: 0.55, blurb: 'Her es teh has ended friendships.' },
  { name: 'Bang Jali', warung: 'Kopi Jali 24 Jam', life: 30, energy: 4, skill: 0.7, blurb: 'Never sleeps. Neither will you.' },
  { name: 'Nona Laksmi', warung: 'Laksmi Roastery', life: 33, energy: 4, skill: 0.85, blurb: 'Single-origin. Single-minded.' },
  { name: 'Raja Warung', warung: 'Istana Kopi', life: 38, energy: 5, skill: 1.0, blurb: 'Every street has a king. This is his.' },
];

// Weather turns every three rounds and bends one suit upward.
export const WEATHER = [
  { id: 'panas', name: 'PANAS TERIK', en: 'scorching noon', suit: 'es', bonus: 2, icon: 'sun', text: 'ES cards +2 — everyone wants ice' },
  { id: 'hujan', name: 'HUJAN DERAS', en: 'pouring rain', suit: 'kopi', bonus: 2, icon: 'rain', text: 'KOPI cards +2 — rain begs for hot coffee' },
  { id: 'senja', name: 'SENJA MANIS', en: 'sweet dusk', suit: 'gula', bonus: 2, icon: 'dusk', text: 'GULA cards +2 — dusk is for sweet things' },
  { id: 'subuh', name: 'SUBUH SEGAR', en: 'fresh dawn', suit: 'susu', bonus: 2, icon: 'dawn', text: 'SUSU cards +2 — dawn milk, straight from the cow' },
];

// Boons drafted after each won duel: pick 1 of 3, carry it up the street.
export const BOONS = [
  { id: 'bara', name: 'Bara Abadi', icon: 'flame', text: '+1 bara energy every turn' },
  { id: 'kursi', name: 'Kursi Plastik Sakti', icon: 'chair', text: '+8 max life, heal 8 now' },
  { id: 'gerobak', name: 'Gerobak Baru', icon: 'cart', text: 'Draw +1 card every turn' },
  { id: 'resep', name: 'Resep Rahasia', icon: 'book', text: 'All your strikes deal +1' },
  { id: 'payung', name: 'Payung Warung', icon: 'umbrella', text: 'Start each duel with 8 shield' },
  { id: 'langganan', name: 'Pelanggan Setia', icon: 'heart', text: 'Heal 2 at the start of your turn' },
];
