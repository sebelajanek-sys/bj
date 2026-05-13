/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — game.js
   Stav hry, logika, zpracování zpráv ze serveru
   ═══════════════════════════════════════════════════ */

const Game = (() => {

  /* ── Stav hry ──────────────────────────────────── */
  const state = {
    mySeat:       null,    // číslo 0-4
    myName:       '',
    myBalance:    CONFIG.STARTING_BALANCE,
    myBet:        0,
    currentBet:   0,       // bet ve sázecí fázi (ne ještě potvrzený)
    phase:        PHASE.LOBBY,
    activeSeat:   null,    // kdo je na tahu
    roundNum:     1,
    canDouble:    false,
    canSplit:     false,
    players:      Array(CONFIG.MAX_PLAYERS).fill(null),
    // players[i] = { name, balance, cards: [], bet, status }
    dealer: {
      cards: [],
      score: 0,
    },
  };

  /* ── Init — zaregistruje socket handlery ───────── */
  function init() {
    Socket.on('__connected__',     _onConnected);
    Socket.on('__disconnected__',  _onDisconnected);
    Socket.on(SERVER_MSG.JOIN_ACK,      _onJoinAck);
    Socket.on(SERVER_MSG.PLAYER_JOINED, _onPlayerJoined);
    Socket.on(SERVER_MSG.PLAYER_LEFT,   _onPlayerLeft);
    Socket.on(SERVER_MSG.GAME_STATE,    _onGameState);
    Socket.on(SERVER_MSG.PHASE_CHANGE,  _onPhaseChange);
    Socket.on(SERVER_MSG.CARD_DEALT,    _onCardDealt);
    Socket.on(SERVER_MSG.YOUR_TURN,     _onYourTurn);
    Socket.on(SERVER_MSG.TURN_CHANGE,   _onTurnChange);
    Socket.on(SERVER_MSG.RESULT,        _onResult);
    Socket.on(SERVER_MSG.BALANCE_UPDATE,_onBalanceUpdate);
    Socket.on(SERVER_MSG.CHAT,          _onChat);
    Socket.on(SERVER_MSG.ROUND_START,   _onRoundStart);
    Socket.on(SERVER_MSG.ERROR,         _onServerError);
  }

  /* ── Akce hráče ────────────────────────────────── */
  function joinGame(name) {
    state.myName = name;
    Socket.send(CLIENT_MSG.JOIN, { name });
  }

  function placeBet() {
    if (state.currentBet < CONFIG.MIN_BET) {
      UI.showError(`Minimální sázka je $${CONFIG.MIN_BET}`);
      return;
    }
    Socket.send(CLIENT_MSG.BET, { amount: state.currentBet });
    state.myBet = state.currentBet;
    UI.betPlaced(state.currentBet);
  }

  function addToBet(amount) {
    const newBet = state.currentBet + amount;
    if (newBet > state.myBalance) return;
    if (newBet > CONFIG.MAX_BET)  return;
    state.currentBet = newBet;
    UI.updateBetDisplay(state.currentBet);
  }

  function clearBet() {
    state.currentBet = 0;
    UI.updateBetDisplay(0);
  }

  function hit()    { Socket.send(CLIENT_MSG.HIT);    }
  function stand()  { Socket.send(CLIENT_MSG.STAND);  }
  function double() { Socket.send(CLIENT_MSG.DOUBLE); }
  function split()  { Socket.send(CLIENT_MSG.SPLIT);  }
  function sendChat(text) {
    if (!text.trim()) return;
    Socket.send(CLIENT_MSG.CHAT, { text: text.trim() });
  }

  /* ── Socket event handlers ─────────────────────── */
  function _onConnected() {
    // Pokud jsme již měli jméno (reconnect), automaticky joinujeme
    if (state.myName) joinGame(state.myName);
  }

  function _onDisconnected({ code }) {
    UI.showToast('Odpojeno…');
  }

  function _onJoinAck({ seat, playerId, balance }) {
    state.mySeat    = seat;
    state.myBalance = balance ?? state.myBalance;
    _log(`Přiřazen seat ${seat}`);

    // Přidej sebe do hráčů
    if (!state.players[seat]) state.players[seat] = {};
    state.players[seat].name = state.myName;
    state.players[seat].balance = state.myBalance;
    state.players[seat].isMe = true;

    UI.transitionToGame();
    UI.markMySeat(seat);
    UI.updateBalance(state.myBalance);
    UI.updateLobbyPlayers(state.players);
  }

  function _onPlayerJoined({ seat, name }) {
    if (!state.players[seat]) state.players[seat] = {};
    state.players[seat].name = name;
    UI.updateSeatName(seat, name);
    UI.updateLobbyPlayers(state.players);
    UI.addChatMsg(null, `${name} se připojil/a k hernímu stolu.`, true);
  }

  function _onPlayerLeft({ seat }) {
    const name = state.players[seat]?.name || `Hráč ${seat+1}`;
    state.players[seat] = null;
    UI.clearSeat(seat);
    UI.addChatMsg(null, `${name} opustil/a stůl.`, true);
  }

  function _onGameState(data) {
    // Plný stav hry — synchronizace po reconnectu
    // data.players = [{seat, name, balance, cards, bet, status}, ...]
    // data.dealer  = { cards: [...] }
    // data.phase, data.activeSeat, data.round
    if (data.players) {
      data.players.forEach(p => {
        if (!p) return;
        state.players[p.seat] = { ...state.players[p.seat], ...p };
        UI.renderSeat(p.seat, p);
      });
    }
    if (data.dealer) {
      state.dealer = data.dealer;
      UI.renderDealer(data.dealer.cards);
    }
    if (data.phase)      _setPhase(data.phase);
    if (data.activeSeat !== undefined) UI.setActiveSeat(data.activeSeat);
    if (data.round)      { state.roundNum = data.round; UI.setRound(data.round); }
    if (data.balance)    { state.myBalance = data.balance; UI.updateBalance(data.balance); }
  }

  function _onPhaseChange({ phase }) {
    _setPhase(phase);
  }

  function _setPhase(phase) {
    state.phase = phase;
    state.currentBet = 0;
    UI.setPhase(phase);
    _log('Fáze:', phase);
  }

  function _onCardDealt({ seat, card, hidden }) {
    // seat = -1 pro dílera
    const cardData = hidden ? null : card;

    if (seat === -1) {
      state.dealer.cards.push(cardData);
      UI.dealCardToDealer(cardData);
    } else {
      if (!state.players[seat]) state.players[seat] = { cards: [] };
      if (!state.players[seat].cards) state.players[seat].cards = [];
      state.players[seat].cards.push(cardData);
      UI.dealCardToSeat(seat, cardData);

      // Aktualizuj skóre
      const score = Cards.scoreLabel(state.players[seat].cards);
      UI.updateSeatScore(seat, score);
    }
  }

  function _onYourTurn({ canDouble, canSplit }) {
    state.canDouble = canDouble;
    state.canSplit  = canSplit;
    UI.showGameActions(canDouble, canSplit);
    UI.setActiveSeat(state.mySeat);
  }

  function _onTurnChange({ seat }) {
    state.activeSeat = seat;
    UI.setActiveSeat(seat);
    UI.hideGameActions();
  }

  function _onResult({ seat, outcome, amount }) {
    // outcome: 'win' | 'lose' | 'push' | 'blackjack'
    UI.showResult(seat, outcome, amount);
    if (seat === state.mySeat) {
      const prev = state.myBalance;
      state.myBalance += amount;
      UI.updateBalance(state.myBalance, state.myBalance >= prev);
    }
  }

  function _onBalanceUpdate({ balance }) {
    const prev = state.myBalance;
    state.myBalance = balance;
    UI.updateBalance(balance, balance >= prev);
  }

  function _onChat({ seat, name, text }) {
    UI.addChatMsg(name, text);
  }

  function _onRoundStart({ roundNum }) {
    state.roundNum = roundNum;
    state.dealer.cards = [];
    state.players.forEach((p, i) => { if (p) { p.cards = []; p.bet = 0; } });
    UI.clearTable();
    UI.setRound(roundNum);
    UI.showPhaseBanner('NOVÉ KOLO');
  }

  function _onServerError({ message }) {
    UI.showError(message);
  }

  function _log(...args) {
    if (CONFIG.DEBUG) console.log('[Game]', ...args);
  }

  return {
    init, state,
    joinGame, placeBet, addToBet, clearBet,
    hit, stand, double, split, sendChat,
  };
})();
