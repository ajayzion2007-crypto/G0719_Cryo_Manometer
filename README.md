# Cryo Manometer (`G0719`)

> **CONTROL THE PRESSURE. SURVIVE THE FREEZE.**

**Genre:** Sports  
**Difficulty:** Medium  
**Live Game URL:** [https://ajayzion2007-crypto.github.io/G0719_Cryo_Manometer/](https://ajayzion2007-crypto.github.io/G0719_Cryo_Manometer/)  
**GitHub Repository:** [https://github.com/ajayzion2007-crypto/G0719_Cryo_Manometer](https://github.com/ajayzion2007-crypto/G0719_Cryo_Manometer)

---

## Description

Step inside a sub-zero cryogenic storage vault. Equalize U-tube manometer liquid columns, balance supply throughput across two competing output chutes, repair brittle frost fractures, and prevent catastrophic tank blowouts.

---

## Screenshots

The welcome page features an interactive custom SVG preview and theme tailored to **Cryo Manometer**, transitioning directly into the 60 FPS HTML5 Canvas arena.

---

## Features

- 4 escalating cryogenic pressure-balancing stages
- Live U-tube manometer liquid columns and dual tank PSI gauges
- Competing Output Chutes (Chute A & Chute B) throughput indicators
- Clickable brittle frost fractures and emergency equalize pulse

---

## Gameplay Instructions

Keep both U-tube columns within ±8 PSI and feed both output chutes evenly for the required hold duration while clearing frost cracks before Frost Damage reaches 100%.

## Controls

| Input | Action |
|-------|--------|
| `Mouse Click` | Operate valves and repair ice cracks |
| `Arrow Keys` | Fine-tune left and right tank pressure |
| `Space` | Activate Emergency Equalize Pulse (6s cooldown) |

---

## Technologies Used

- **HTML5 & HTML5 Canvas**
- **CSS3** (Custom theme, animations, responsive layout)
- **Vanilla JavaScript (ES6+)**
- **Web Audio API** (Procedural sound effects)
- **localStorage** (Persistent high scores and progress)

---

## Project Folder Structure

```text
G0719_Cryo_Manometer/
├── index.html
├── README.md
├── LICENSE
├── .gitignore
├── assets/
│   └── icons/
│       └── gamehub.svg
├── css/
│   ├── common.css
│   └── style.css
├── js/
│   ├── common.js
│   └── game.js
├── docs/
│   ├── GAMEPLAY.md
│   └── DEVELOPMENT.md
└── .github/
    └── workflows/
        └── deploy.yml
```

---

## Installation & Local Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/ajayzion2007-crypto/G0719_Cryo_Manometer.git
   cd G0719_Cryo_Manometer
   ```
2. Start a local static server (or use **VS Code Live Server**):
   ```bash
   python -m http.server 5500
   ```
3. Open `http://localhost:5500/` in your browser.

---

## GitHub Pages Deployment

This repository deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main` (and supports manual `workflow_dispatch`).

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit your changes and open a Pull Request

## Credits

Developed by **Team T113**. Licensed under the [MIT License](./LICENSE).

---

## Automated Smoke Test & Scripts

- Start local server: `npm start` (or `python -m http.server 5500`)
- Run standalone smoke test: `npm test`
- Press `Escape` or `P` anytime during gameplay to pause/resume (auto-pauses when switching browser tabs).
