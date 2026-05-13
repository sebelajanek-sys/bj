/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — ui.js
   Veškerá manipulace s DOM
   ═══════════════════════════════════════════════════ */

const UI = (() => {

  /* ── DOM refs ──────────────────────────────────── */
  const $ = id => document.getElementById(id);

  const els = {
    lobbyScreen:    $('lobby-screen'),
    gameScreen:     $('game-screen'),
    nicknameInput:  $('nickname-input'),
    joinBtn:        $('join-btn'),
    lobbyError:     $('lobby-error'),
    lobbyStatus:    $('lobby-status'),
    lobbyList:      $('lobby-players-list'),
    hudPhase:       $('hud-phase'),
    hudRound:       $('hud-round'),
    dealerCards:    $('dealer-cards'),
    dealerScore:    $('dealer-score'),
    myBalance:      $('my-balance'),
    betControls:    $('bet-controls'),
    gameActions:    $('game-actions'),
    resultOverlay:  $('result-overlay'),
    currentBetDisp: $('current-bet-display'),
    btnHit:         $('btn-hit'),
    btnStand:       $('btn-stand'),
    btnDouble:      $('btn-double'),
    btnSplit:       $('btn-split'),
    placeBetBtn:    $('place-bet-btn'),
    clearBetBtn:    $('clear-bet-btn'),
    soundToggle:    $('sound-toggle'),
    chatPanel:      $('chat-panel'),
    chatMessages:   $('chat-messages'),
    chatInput:      $('chat-input'),
    chatSend:       $('chat-send'),
    chatToggle:     $('chat-toggle'),
    chatUnread:     $('chat-unread'),
    connToast:      $('conn-toast'),
  };

  let _unreadChat = 0;
  let _chatOpen   = false;
  let _soundOn    = true;
  let _activeSeat = null;

  /* ──────────────────────────────────────────────────
     LOBBY
  ────────────────────────────────────────────────── */
  function showError(msg) {
    els.lobbyError.textContent = msg;
    els.lobbyError.classList.remove('hidden');
    setTimeout(() => els.lobbyError.classList.add('hidden'), 4000);
  }

  function setLobbyStatus(msg) {
    els.lobbyStatus.textContent = msg;
  }

  function updateLobbyPlayers(players) {
    const items = els.lobbyList.querySelectorAll('li');
    let count = 0;
    players.forEach((p, i) => {
      const li = items[i];
      if (!li) return;
      if (p) {
        count++;
        li.textContent = `${i + 1}. ${p.name}${p.isMe ? ' (Vy)' : ''}`;
        li.className   = p.isMe ? 'seat-mine' : 'seat-taken';
      } else {
        li.textContent = '— volné místo —';
        li.className   = 'seat-empty';
      }
    });
    setLobbyStatus(count >= 2 ? `${count} hráčů u stolu — hra brzy začne` : `Čeká se na hráče… (${count}/5)`);
  }

  /* ──────────────────────────────────────────────────
     PŘECHOD LOBBY → HRA
  ────────────────────────────────────────────────── */
  function transitionToGame() {
    els.lobbyScreen.classList.add('leaving');
    setTimeout(() => {
      els.lobbyScreen.classList.remove('active', 'leaving');
      els.lobbyScreen.style.display = 'none';
      els.gameScreen.classList.add('active');
    }, 450);
  }

  /* ──────────────────────────────────────────────────
     SEAT MANAGEMENT
  ────────────────────────────────────────────────── */
  function markMySeat(seat) {
    document.getElementById(`seat-${seat}`)?.classList.add('my-seat');
  }

  function updateSeatName(seat, name) {
    const el = $(`seat-${seat}-name`);
    if (el) el.textContent = name;
  }

  function clearSeat(seat) {
    updateSeatName(seat, '—');
    const cards = $(`seat-${seat}-cards`);
    const score = $(`seat-${seat}-score`);
    const bet   = $(`seat-${seat}-bet`);
    const chips = $(`seat-${seat}-chips`);
    const stat  = $(`seat-${seat}-status`);
    if (cards) cards.innerHTML = '';
    if (score) { score.textContent = ''; score.className = 'seat-score'; }
    if (bet)   bet.textContent = '';
    if (chips) chips.innerHTML = '';
    if (stat)  { stat.textContent = ''; stat.className = 'seat-status'; }
  }

  function renderSeat(seat, p) {
    updateSeatName(seat, p.name);
    const cards = $(`seat-${seat}-cards`);
    if (cards && p.cards) {
      cards.innerHTML = '';
      p.cards.forEach(c => {
        const el = Cards.createElement(c, false);
        cards.appendChild(el);
      });
    }
    if (p.bet) {
      const betEl = $(`seat-${seat}-bet`);
      if (betEl) betEl.textContent = `$${p.bet}`;
      _renderChipsOnSeat(seat, p.bet);
    }
    const score = Cards.scoreLabel(p.cards || []);
    updateSeatScore(seat, score);
  }

  /* ──────────────────────────────────────────────────
     KARTY
  ────────────────────────────────────────────────── */
  function dealCardToSeat(seat, card) {
    const container = $(`seat-${seat}-cards`);
    if (!container) return;
    const el = Cards.createElement(card, true);
    // Malé zpoždění pro kaskádový efekt
    el.style.animationDelay = `${container.children.length * 0.06}s`;
    container.appendChild(el);
  }

  function dealCardToDealer(card) {
    const el = Cards.createElement(card, true);
    el.style.animationDelay = `${els.dealerCards.children.length * 0.06}s`;
    els.dealerCards.appendChild(el);
  }

  function revealDealerCard(card) {
    // Přeotočí první skrytou kartu dealera
    const hidden = els.dealerCards.querySelector('[data-face-down="true"]');
    if (hidden) Cards.flip(hidden, card);
  }

  function updateSeatScore(seat, label) {
    const el = $(`seat-${seat}-score`);
    if (!el) return;
    el.textContent = label;
    el.className = 'seat-score';
    if (label === 'BUST') el.classList.add('bust');
    if (label === 'BJ!')  el.classList.add('bj');
  }

  function renderDealer(cards) {
    els.dealerCards.innerHTML = '';
    els.dealerScore.textContent = '';
    cards.forEach(c => dealCardToDealer(c));
    const score = Cards.scoreLabel(cards);
    els.dealerScore.textContent = score !== '0' ? score : '';
  }

  function clearTable() {
    els.dealerCards.innerHTML = '';
    els.dealerScore.textContent = '';
    for (let i = 0; i < CONFIG.MAX_PLAYERS; i++) {
      const cards = $(`seat-${i}-cards`);
      const score = $(`seat-${i}-score`);
      const bet   = $(`seat-${i}-bet`);
      const chips = $(`seat-${i}-chips`);
      const stat  = $(`seat-${i}-status`);
      if (cards) cards.innerHTML = '';
      if (score) { score.textContent = ''; score.className = 'seat-score'; }
      if (bet)   bet.textContent = '';
      if (chips) chips.innerHTML = '';
      if (stat)  { stat.textContent = ''; stat.className = 'seat-status'; }
    }
  }

  /* ──────────────────────────────────────────────────
     FÁZE HRY
  ────────────────────────────────────────────────── */
  const PHASE_LABELS = {
    [PHASE.LOBBY]:   'Čeká se na hráče',
    [PHASE.BETTING]: 'Vsaďte své sázky',
    [PHASE.DEALING]: 'Rozdávání karet…',
    [PHASE.PLAYING]: 'Tah hráčů',
    [PHASE.DEALER]:  'Tah bankéře',
    [PHASE.RESULTS]: 'Výsledky',
  };

  function setPhase(phase) {
    els.hudPhase.textContent = PHASE_LABELS[phase] || phase;

    // Zobraz/schovej ovládací prvky
    const isBetting = phase === PHASE.BETTING;
    const isPlaying = phase === PHASE.PLAYING;

    _toggleEl(els.betControls, isBetting);
    _toggleEl(els.gameActions, false); // skryjeme — zobrazí se jen na YOUR_TURN
    _toggleEl(els.resultOverlay, phase === PHASE.RESULTS);

    if (isBetting) showPhaseBanner('VSAĎTE SÁZKY');
    if (phase === PHASE.DEALING) showPhaseBanner('ROZDÁVÁNÍ KARET');
    if (phase === PHASE.RESULTS) showPhaseBanner('VÝSLEDKY KOLA');
  }

  function setRound(num) {
    els.hudRound.textContent = `Kolo ${num}`;
  }

  function showPhaseBanner(text) {
    // Odstraníme předchozí
    document.querySelectorAll('.phase-banner').forEach(b => b.remove());
    const b = document.createElement('div');
    b.className = 'phase-banner';
    b.textContent = text;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 3200);
  }

  /* ──────────────────────────────────────────────────
     SÁZKY & ŽETONY
  ────────────────────────────────────────────────── */
  function updateBetDisplay(amount) {
    els.currentBetDisp.textContent = `$${amount}`;
    els.currentBetDisp.classList.remove('bump');
    void els.currentBetDisp.offsetWidth; // reflow pro restart animace
    els.currentBetDisp.classList.add('bump');
  }

  function betPlaced(amount) {
    const betEl = $(`seat-${Game.state.mySeat}-bet`);
    if (betEl) betEl.textContent = `$${amount}`;
    _renderChipsOnSeat(Game.state.mySeat, amount);
    _toggleEl(els.betControls, false);
  }

  function _renderChipsOnSeat(seat, totalBet) {
    const container = $(`seat-${seat}-chips`);
    if (!container) return;
    container.innerHTML = '';

    // Rozlož na žetony
    const chipVals = [100, 50, 25, 10, 5];
    let rem = totalBet;
    chipVals.forEach(v => {
      while (rem >= v) {
        const c = document.createElement('span');
        c.className = `chip-on-table c${v}`;
        c.textContent = `$${v}`;
        container.appendChild(c);
        rem -= v;
      }
    });
  }

  /* ──────────────────────────────────────────────────
     AKCE HRY
  ────────────────────────────────────────────────── */
  function showGameActions(canDouble, canSplit) {
    _toggleEl(els.gameActions, true);
    els.btnDouble.disabled = !canDouble;
    els.btnSplit.disabled  = !canSplit;
  }

  function hideGameActions() {
    _toggleEl(els.gameActions, false);
  }

  function setActiveSeat(seat) {
    // Odeber předchozí
    if (_activeSeat !== null) {
      document.getElementById(`seat-${_activeSeat}`)?.classList.remove('active-turn');
    }
    _activeSeat = seat;
    if (seat !== null) {
      document.getElementById(`seat-${seat}`)?.classList.add('active-turn');
    }
  }

  /* ──────────────────────────────────────────────────
     VÝSLEDKY
  ────────────────────────────────────────────────── */
  const OUTCOME_LABELS = {
    win:       '🏆 VÝHRA',
    lose:      '💸 PROHRA',
    push:      '🤝 REMÍZA',
    blackjack: '🃏 BLACKJACK!',
  };

  function showResult(seat, outcome, amount) {
    const seatEl = document.getElementById(`seat-${seat}`);
    if (!seatEl) return;

    // Badge nad sedadlem
    const badge = document.createElement('div');
    badge.className = `result-badge ${outcome} fade-out`;
    const amtStr = amount >= 0 ? `+$${amount}` : `-$${Math.abs(amount)}`;
    badge.innerHTML = `${OUTCOME_LABELS[outcome] || outcome}<br><small>${amtStr}</small>`;
    seatEl.style.position = 'relative';
    seatEl.appendChild(badge);
    setTimeout(() => badge.remove(), 3500);

    // Status label na sedadle
    const statEl = $(`seat-${seat}-status`);
    if (statEl) {
      statEl.textContent  = outcome.toUpperCase();
      statEl.className    = `seat-status ${outcome === 'win' || outcome === 'blackjack' ? 'win' : outcome}`;
    }

    // Blackjack sparkle
    if (outcome === 'blackjack') _sparkle(seatEl);
  }

  function _sparkle(parent) {
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('div');
      p.className = 'sparkle-particle';
      p.style.cssText = `
        left: ${20 + Math.random()*60}%;
        top: ${10 + Math.random()*80}%;
        animation-delay: ${Math.random()*0.5}s;
        background: ${Math.random()>0.5 ? 'var(--gold)' : '#fff'};
      `;
      parent.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  /* ──────────────────────────────────────────────────
     BALANCE
  ────────────────────────────────────────────────── */
  function updateBalance(amount, gained) {
    els.myBalance.textContent = `$${amount.toLocaleString('cs-CZ')}`;
    if (gained !== undefined) {
      els.myBalance.classList.remove('balance-up', 'balance-down');
      void els.myBalance.offsetWidth;
      els.myBalance.classList.add(gained ? 'balance-up' : 'balance-down');
    }
  }

  /* ──────────────────────────────────────────────────
     CHAT
  ────────────────────────────────────────────────── */
  function addChatMsg(author, text, system = false) {
    const div = document.createElement('div');
    div.className = 'chat-msg';
    if (system) {
      div.innerHTML = `<em style="opacity:0.5">${text}</em>`;
    } else {
      div.innerHTML = `<span class="chat-author">${author}:</span> ${_esc(text)}`;
    }
    els.chatMessages.appendChild(div);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;

    if (!_chatOpen) {
      _unreadChat++;
      els.chatUnread.textContent = _unreadChat > 9 ? '9+' : String(_unreadChat);
    }
  }

  function _esc(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ──────────────────────────────────────────────────
     TOAST
  ────────────────────────────────────────────────── */
  function showToast(msg, duration = 3000) {
    const el = els.connToast;
    $('conn-text').textContent = msg;
    el.classList.add('visible');
    if (duration) setTimeout(() => el.classList.remove('visible'), duration);
  }

  /* ──────────────────────────────────────────────────
     Chat toggle
  ────────────────────────────────────────────────── */
  function _setupChatToggle() {
    els.chatToggle.addEventListener('click', () => {
      _chatOpen = !_chatOpen;
      els.chatPanel.classList.toggle('open', _chatOpen);
      if (_chatOpen) {
        _unreadChat = 0;
        els.chatUnread.textContent = '';
        els.chatInput.focus();
      }
    });

    els.chatSend.addEventListener('click', _sendChat);
    els.chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') _sendChat();
    });
  }

  function _sendChat() {
    const text = els.chatInput.value.trim();
    if (!text) return;
    Game.sendChat(text);
    els.chatInput.value = '';
  }

  /* ──────────────────────────────────────────────────
     Sound toggle
  ────────────────────────────────────────────────── */
  function _setupSound() {
    els.soundToggle.addEventListener('click', () => {
      _soundOn = !_soundOn;
      els.soundToggle.textContent = _soundOn ? '🔊' : '🔇';
    });
  }

  /* ──────────────────────────────────────────────────
     Util
  ────────────────────────────────────────────────── */
  function _toggleEl(el, show) {
    if (!el) return;
    el.classList.toggle('hidden', !show);
  }

  /* ──────────────────────────────────────────────────
     Init UI (event listeners)
  ────────────────────────────────────────────────── */
  function init() {
    _setupChatToggle();
    _setupSound();

    // Chip clicks
    document.querySelectorAll('.chip[data-value]').forEach(btn => {
      btn.addEventListener('click', () => Game.addToBet(parseInt(btn.dataset.value)));
    });

    els.clearBetBtn.addEventListener('click', () => Game.clearBet());
    els.placeBetBtn.addEventListener('click', () => Game.placeBet());

    els.btnHit.addEventListener('click',    () => Game.hit());
    els.btnStand.addEventListener('click',  () => Game.stand());
    els.btnDouble.addEventListener('click', () => Game.double());
    els.btnSplit.addEventListener('click',  () => Game.split());

    // Enter key on lobby
    els.nicknameInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') els.joinBtn.click();
    });
  }

  return {
    init, showError, setLobbyStatus, updateLobbyPlayers,
    transitionToGame, markMySeat, updateSeatName, clearSeat, renderSeat,
    dealCardToSeat, dealCardToDealer, revealDealerCard, renderDealer,
    updateSeatScore, clearTable,
    setPhase, setRound, showPhaseBanner,
    updateBetDisplay, betPlaced,
    showGameActions, hideGameActions, setActiveSeat,
    showResult, updateBalance,
    addChatMsg, showToast,
  };
})();
