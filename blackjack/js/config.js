/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — config.js
   Konfigurace serveru a herní konstanty
   ═══════════════════════════════════════════════════ */

const CONFIG = {
  // ── Server ────────────────────────────────────────
  // Render URL — ws:// nebo wss:// podle serveru
  SERVER_URL: 'https://blackjack-server-fbju.onrender.com',

  // Záložní HTTP pro health-check
  SERVER_HTTP:  'https://blackjack-server-fbju.onrender.com',

  // ── Reconnect ─────────────────────────────────────
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY_MS: 2000,  // zdvojuje se po každém pokusu

  // ── Hra ───────────────────────────────────────────
  MAX_PLAYERS:   5,
  MIN_BET:       5,
  MAX_BET:       500,
  STARTING_BALANCE: 1000,

  // Délka sázecí fáze v sekundách (0 = bez timeru)
  BET_TIMER_SECS: 30,
  // Délka tahu hráče v sekundách
  TURN_TIMER_SECS: 20,

  // ── Debug ─────────────────────────────────────────
  DEBUG: true,   // console.log ze socketu a hry

  // ── Karty ─────────────────────────────────────────
  // Cesta ke složce s obrázky karet
  CARD_IMG_PATH: 'assets/cards/faces/',
  CARD_BACK_IMG: 'assets/cards/backs/back_blue.png',
  // Formát souboru: {rank}_of_{suit}.png  např. ace_of_spades.png
  CARD_IMG_EXT:  '.png',

  // Pokud obrázek neexistuje → použít CSS fallback
  CARD_CSS_FALLBACK: true,
};

// ── Zprávy serveru → klient ─────────────────────────
// Upravte podle vašeho WebSocket protokolu
const SERVER_MSG = {
  JOIN_ACK:      'join_ack',       // {seat, playerId, balance}
  PLAYER_JOINED: 'player_joined',  // {seat, name}
  PLAYER_LEFT:   'player_left',    // {seat}
  GAME_STATE:    'game_state',     // plný stav hry (viz GameState níže)
  PHASE_CHANGE:  'phase_change',   // {phase: 'betting'|'dealing'|'playing'|'dealer'|'results'}
  CARD_DEALT:    'card_dealt',     // {seat: -1=dealer, card: {rank,suit}, hidden: bool}
  YOUR_TURN:     'your_turn',      // {canDouble, canSplit}
  TURN_CHANGE:   'turn_change',    // {seat}
  RESULT:        'result',         // {seat, outcome: 'win'|'lose'|'push'|'blackjack', amount}
  CHAT:          'chat',           // {seat, name, text}
  ERROR:         'error',          // {message}
  ROUND_START:   'round_start',    // {roundNum}
  BALANCE_UPDATE:'balance_update', // {balance}
};

// ── Zprávy klient → server ──────────────────────────
const CLIENT_MSG = {
  JOIN:    'join',    // {name}
  BET:     'bet',     // {amount}
  HIT:     'hit',     // {}
  STAND:   'stand',   // {}
  DOUBLE:  'double',  // {}
  SPLIT:   'split',   // {}
  CHAT:    'chat',    // {text}
};

// ── Herní fáze ──────────────────────────────────────
const PHASE = {
  LOBBY:    'lobby',
  BETTING:  'betting',
  DEALING:  'dealing',
  PLAYING:  'playing',
  DEALER:   'dealer',
  RESULTS:  'results',
};
