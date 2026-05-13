/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — socket.js
   WebSocket wrapper — připojení, reconnect, zprávy
   ═══════════════════════════════════════════════════ */

const Socket = (() => {
  let ws = null;
  let _attempt    = 0;
  let _reconnTimer = null;
  let _handlers   = {};  // { eventType: [fn, ...] }
  let _connected  = false;

  /* ──────────────────────────────────────────────────
     Připojit se na server
  ────────────────────────────────────────────────── */
  function connect() {
    if (ws && ws.readyState <= 1) return; // already connecting / open

    _log(`Připojuji na ${CONFIG.SERVER_URL} (pokus ${_attempt + 1})`);
    _showToast('Připojování…');

    ws = new WebSocket(CONFIG.SERVER_URL);

    ws.addEventListener('open', _onOpen);
    ws.addEventListener('close', _onClose);
    ws.addEventListener('error', _onError);
    ws.addEventListener('message', _onMessage);
  }

  /* ──────────────────────────────────────────────────
     Odeslat zprávu serveru
     send('join', { name: 'Alice' })
  ────────────────────────────────────────────────── */
  function send(type, payload = {}) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      _log('⚠ send() — socket není otevřen', type);
      return false;
    }
    const msg = JSON.stringify({ type, ...payload });
    ws.send(msg);
    _log('↑ SEND', type, payload);
    return true;
  }

  /* ──────────────────────────────────────────────────
     Registrovat handler na typ zprávy
     Socket.on('card_dealt', (data) => { ... })
  ────────────────────────────────────────────────── */
  function on(type, fn) {
    if (!_handlers[type]) _handlers[type] = [];
    _handlers[type].push(fn);
  }

  function off(type, fn) {
    if (!_handlers[type]) return;
    _handlers[type] = _handlers[type].filter(h => h !== fn);
  }

  function isConnected() { return _connected; }

  /* ── Interní ──────────────────────────────────── */
  function _onOpen() {
    _connected = true;
    _attempt   = 0;
    if (_reconnTimer) { clearTimeout(_reconnTimer); _reconnTimer = null; }
    _log('✅ Připojeno');
    _showToast('Připojeno ✓', 2000);
    _emit('__connected__');
  }

  function _onClose(ev) {
    _connected = false;
    _log(`❌ Spojení uzavřeno (code ${ev.code})`);
    _emit('__disconnected__', { code: ev.code });

    if (_attempt < CONFIG.RECONNECT_ATTEMPTS) {
      const delay = CONFIG.RECONNECT_DELAY_MS * Math.pow(1.5, _attempt);
      _attempt++;
      _showToast(`Odpojeno – zkouším znovu za ${Math.round(delay/1000)}s…`);
      _reconnTimer = setTimeout(connect, delay);
    } else {
      _showToast('Nelze se připojit k serveru. Obnovte stránku.');
    }
  }

  function _onError(ev) {
    _log('⚡ WebSocket chyba', ev);
  }

  function _onMessage(ev) {
    let data;
    try { data = JSON.parse(ev.data); }
    catch { _log('⚠ Nečitelná zpráva', ev.data); return; }

    _log('↓ RECV', data.type, data);
    _emit(data.type, data);
  }

  function _emit(type, data = {}) {
    const fns = _handlers[type] || [];
    fns.forEach(fn => fn(data));

    // wildcard '*' pro debug / logging
    (_handlers['*'] || []).forEach(fn => fn({ type, data }));
  }

  /* ── Toast pomocná funkce ──────────────────────── */
  function _showToast(msg, hideAfterMs = 0) {
    const el = document.getElementById('conn-toast');
    if (!el) return;
    el.querySelector('#conn-text').textContent = msg;
    el.classList.add('visible');
    if (hideAfterMs) setTimeout(() => el.classList.remove('visible'), hideAfterMs);
  }

  function _log(...args) {
    if (CONFIG.DEBUG) console.log('[Socket]', ...args);
  }

  return { connect, send, on, off, isConnected };
})();
