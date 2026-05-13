/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — main.js
   Vstupní bod aplikace
   ═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Init ──────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    UI.init();
    Game.init();

    // Join button
    const joinBtn     = document.getElementById('join-btn');
    const nameInput   = document.getElementById('nickname-input');
    const lobbyError  = document.getElementById('lobby-error');

    joinBtn.addEventListener('click', () => {
      const name = nameInput.value.trim();

      if (!name) {
        lobbyError.textContent = 'Zadejte prosím přezdívku.';
        lobbyError.classList.remove('hidden');
        nameInput.focus();
        return;
      }
      if (name.length < 2) {
        lobbyError.textContent = 'Jméno musí mít alespoň 2 znaky.';
        lobbyError.classList.remove('hidden');
        return;
      }

      lobbyError.classList.add('hidden');
      joinBtn.disabled = true;
      joinBtn.querySelector('span').textContent = 'Připojuji…';

      // Připoj a pošli join zprávu
      Socket.connect();

      // Jakmile je socket otevřen, socket.js automaticky zavolá Game.joinGame(name)
      // protože state.myName je nastaven před connect()
      Game.state.myName = name;
    });

    // ESC zavře chat
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.getElementById('chat-panel').classList.remove('open');
      }
    });

    console.log('%c♠ Royal Blackjack ♠', 'color:#c9a84c;font-size:22px;font-weight:bold');
    console.log('%cServer: ' + CONFIG.SERVER_URL, 'color:#888');
  });

})();
