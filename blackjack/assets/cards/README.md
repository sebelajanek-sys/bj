# 🃏 Karty — složka pro grafiky

## Struktura

```
assets/cards/
├── faces/          ← líce karet (52 souborů)
│   ├── ace_of_spades.png
│   ├── ace_of_hearts.png
│   ├── ace_of_diamonds.png
│   ├── ace_of_clubs.png
│   ├── 2_of_spades.png
│   ├── ...
│   └── king_of_clubs.png
│
└── backs/          ← záda karet (1 nebo více designů)
    ├── back_blue.png    ← výchozí záda (použité v kódu)
    ├── back_red.png
    └── back_gold.png
```

---

## Pojmenování souborů — líce

Formát: `{hodnota}_of_{barva}.png`

| Hodnota | Soubor prefix |
|---------|---------------|
| Eso     | `ace`         |
| 2–10    | `2`, `3`, … `10` |
| Kluk    | `jack`        |
| Dáma    | `queen`       |
| Král    | `king`        |

| Barva    | Soubor suffix |
|----------|---------------|
| Piky     | `spades`      |
| Srdce    | `hearts`      |
| Káry     | `diamonds`    |
| Kříže    | `clubs`       |

**Příklady:**
- `ace_of_spades.png`
- `king_of_hearts.png`
- `10_of_diamonds.png`
- `jack_of_clubs.png`

---

## Pojmenování souborů — záda

| Soubor             | Popis               |
|--------------------|---------------------|
| `back_blue.png`    | **Výchozí** — použito automaticky |
| `back_red.png`     | Alternativní záda   |
| `back_gold.png`    | Prémiová záda       |

Chcete-li změnit výchozí záda, upravte `js/config.js`:
```js
CARD_BACK_IMG: 'assets/cards/backs/back_blue.png',
```

---

## Doporučené rozměry

| Typ    | Rozměr    | Poměr stran |
|--------|-----------|-------------|
| Líc    | 200×280 px | 5:7        |
| Záda   | 200×280 px | 5:7        |

Kód automaticky škáluje karty na správnou velikost.

---

## Formát

- **PNG** s průhledností (doporučeno) nebo bez
- **JPG** také funguje — změňte `CARD_IMG_EXT: '.jpg'` v `config.js`
- **SVG** funguje — změňte příponu na `.svg`

---

## Fallback

Pokud obrázek chybí, hra automaticky zobrazí CSS kartu s textem. Takže hra funguje i bez grafiky.

---

## Celkem potřebné soubory

52 karet + minimálně 1 záda = **53 souborů**
