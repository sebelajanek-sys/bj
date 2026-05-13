# ♠ Royal Blackjack — Školní projekt

Multiplayer Blackjack pro 5 hráčů s WebSocket připojením.

---

## Spuštění

1. Otevřete `index.html` v prohlížeči  
   *nebo* spusťte lokální server:
   ```bash
   npx serve .
   # → http://localhost:3000
   ```
2. Zadejte přezdívku a klikněte **VSTOUPIT**
3. Server vám přiřadí místo automaticky (0–4)

---

## Struktura projektu

```
blackjack/
│
├── index.html                  ← Hlavní stránka (lobby + herní stůl)
│
├── css/
│   ├── main.css                ← Globální styly, lobby, tlačítka
│   ├── game.css                ← Herní stůl, hráči, akce, karty
│   └── animations.css          ← Animace karet, výsledků, efektů
│
├── js/
│   ├── config.js               ← ⚙️  URL serveru, konstanty, protokol
│   ├── cards.js                ← Renderování karet (obr. + CSS fallback)
│   ├── socket.js               ← WebSocket wrapper + auto-reconnect
│   ├── game.js                 ← Stav hry, logika, zpracování zpráv
│   ├── ui.js                   ← Veškerá manipulace s DOM
│   └── main.js                 ← Vstupní bod aplikace
│
└── assets/
    ├── cards/
    │   ├── README.md           ← 📋 Instrukce pro grafiky
    │   ├── faces/              ← 🃏 Obrázky líců (52 souborů)
    │   └── backs/              ← 🔵 Záda karet
    ├── chips/
    │   └── README.md           ← 📋 Instrukce pro žetony
    ├── sounds/
    │   └── README.md           ← 📋 Instrukce pro zvuky
    └── images/
        └── README.md           ← 📋 Logo, favicon atd.
```

---

## Konfigurace serveru

Upravte **`js/config.js`**:

```js
SERVER_URL: 'wss://blackjack-server-fbju.onrender.com',
```

### Protokol WebSocket

#### Server → Klient

| Typ zprávy       | Data                                    |
|------------------|-----------------------------------------|
| `join_ack`       | `{ seat, playerId, balance }`           |
| `player_joined`  | `{ seat, name }`                        |
| `player_left`    | `{ seat }`                              |
| `game_state`     | Plný stav hry                           |
| `phase_change`   | `{ phase }` — viz fáze níže            |
| `card_dealt`     | `{ seat, card: {rank,suit}, hidden }`   |
| `your_turn`      | `{ canDouble, canSplit }`               |
| `turn_change`    | `{ seat }`                              |
| `result`         | `{ seat, outcome, amount }`             |
| `balance_update` | `{ balance }`                           |
| `chat`           | `{ seat, name, text }`                  |
| `round_start`    | `{ roundNum }`                          |

#### Klient → Server

| Typ zprávy | Data            |
|------------|-----------------|
| `join`     | `{ name }`      |
| `bet`      | `{ amount }`    |
| `hit`      | `{}`            |
| `stand`    | `{}`            |
| `double`   | `{}`            |
| `split`    | `{}`            |
| `chat`     | `{ text }`      |

#### Fáze hry (`phase`)

```
lobby → betting → dealing → playing → dealer → results → betting → ...
```

---

## Pro grafiky

Přečtěte si README v každé složce:
- `assets/cards/README.md` — karty
- `assets/chips/README.md` — žetony  
- `assets/sounds/README.md` — zvuky
- `assets/images/README.md` — logo, favicon

Hra funguje i bez grafiky (CSS fallback pro karty, CSS pro žetony).

---

## Technologie

- Čisté HTML5 / CSS3 / Vanilla JavaScript (žádné frameworky)
- WebSocket API
- Google Fonts (Cinzel, Playfair Display, Cormorant Garamond)
- CSS animace a transitions

---

## Autoři

Školní projekt 2025
