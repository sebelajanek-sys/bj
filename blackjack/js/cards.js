/* ═══════════════════════════════════════════════════
   ROYAL BLACKJACK — cards.js
   Renderování karet (obrázky nebo CSS fallback)
   ═══════════════════════════════════════════════════ */

const Cards = (() => {

  // Hodnota karty
  const RANK_NAMES = {
    '2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9','10':'10',
    'J':'jack','Q':'queen','K':'king','A':'ace',
  };

  const SUIT_NAMES = { '♠':'spades','♥':'hearts','♦':'diamonds','♣':'clubs' };
  const RED_SUITS  = new Set(['♥','♦']);
  const SUIT_EMOJI = { '♠':'♠','♥':'♥','♦':'♦','♣':'♣' };

  /* ──────────────────────────────────────────────────
     Vytvoří DOM element karty
     card = { rank: 'A', suit: '♠' }  nebo  null = lícem dolů
  ────────────────────────────────────────────────── */
  function createElement(card, animated = true) {
    const el = document.createElement('div');
    el.classList.add('card');
    if (animated) el.classList.add('deal-anim');

    if (!card) {
      // Lícem dolů (záda)
      _renderBack(el);
    } else {
      _renderFace(el, card);
    }
    return el;
  }

  /* ── Záda karty ───────────────────────────────── */
  function _renderBack(el) {
    el.classList.add('card-back');
    el.dataset.faceDown = 'true';

    const img = document.createElement('img');
    img.src = CONFIG.CARD_BACK_IMG;
    img.alt = 'Záda karty';
    img.onerror = () => { img.remove(); }; // CSS fallback již v .card-back
    el.appendChild(img);
  }

  /* ── Líc karty ────────────────────────────────── */
  function _renderFace(el, card) {
    el.dataset.rank = card.rank;
    el.dataset.suit = card.suit;
    el.dataset.faceDown = 'false';

    const rankFile = RANK_NAMES[card.rank] || card.rank.toLowerCase();
    const suitFile = SUIT_NAMES[card.suit] || card.suit.toLowerCase();
    const imgPath  = `${CONFIG.CARD_IMG_PATH}${rankFile}_of_${suitFile}${CONFIG.CARD_IMG_EXT}`;

    if (CONFIG.CARD_CSS_FALLBACK) {
      // Zkus obrázek, při chybě CSS fallback
      const img = document.createElement('img');
      img.src = imgPath;
      img.alt = `${card.rank}${card.suit}`;
      img.onerror = () => {
        img.remove();
        _renderCssCard(el, card);
      };
      el.appendChild(img);
    } else {
      const img = document.createElement('img');
      img.src = imgPath;
      img.alt = `${card.rank}${card.suit}`;
      el.appendChild(img);
    }
  }

  /* ── CSS fallback karta ───────────────────────── */
  function _renderCssCard(el, card) {
    el.classList.add('card-css');
    el.classList.add(RED_SUITS.has(card.suit) ? 'red' : 'black');

    el.innerHTML = `
      <span class="c-rank-top">${card.rank}${SUIT_EMOJI[card.suit] || card.suit}</span>
      <span class="c-suit-mid">${SUIT_EMOJI[card.suit] || card.suit}</span>
      <span class="c-rank-bot">${card.rank}${SUIT_EMOJI[card.suit] || card.suit}</span>
    `;
  }

  /* ──────────────────────────────────────────────────
     Přeotočí kartu z rubem na líc (flip animace)
  ────────────────────────────────────────────────── */
  function flip(el, card) {
    el.classList.add('flipping-out');
    setTimeout(() => {
      el.classList.remove('card-back', 'flipping-out');
      el.innerHTML = '';
      _renderFace(el, card);
      el.classList.add('flipping-in');
      setTimeout(() => el.classList.remove('flipping-in'), 200);
    }, 180);
  }

  /* ──────────────────────────────────────────────────
     Hodnota ruky pro výpočet skóre
  ────────────────────────────────────────────────── */
  function handValue(cards) {
    let total = 0, aces = 0;
    for (const c of cards) {
      if (!c || c.faceDown) continue;
      if (c.rank === 'A') { aces++; total += 11; }
      else if (['J','Q','K'].includes(c.rank)) total += 10;
      else total += parseInt(c.rank, 10);
    }
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
  }

  /* ──────────────────────────────────────────────────
     Shorthand pro skóre text  "17" / "21" / "BUST"
  ────────────────────────────────────────────────── */
  function scoreLabel(cards) {
    const v = handValue(cards);
    if (v > 21) return 'BUST';
    if (v === 21 && cards.filter(c=>c&&!c.faceDown).length === 2) return 'BJ!';
    return String(v);
  }

  return { createElement, flip, handValue, scoreLabel };
})();
