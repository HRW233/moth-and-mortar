# Moth & Mortar

**Play now:** <https://hrw233.github.io/moth-and-mortar/>

A touch-first pocket grimoire. Draw sigils that become your spell loadout, mix potions from six ingredients, and hold the hearth through three nights.

## How to play

- **Spellbook:** Draw a sigil in each of the three slots with one finger. Sharp bends add power, loops fork the spell and add a ward, five bends pierce, long strokes add reach, and open curves seek foes. Four inks add their own kick: Ember sears, Tide slows, Gale pushes and flies fast, Hex bursts on impact.
- **Cauldron:** Pick two or three ingredients. Every mix resolves to one of eleven potions. Your belt holds four bottles, each with up to six doses. Brew, inspect bottles, then use them in a night.
- **Trials:** Tap a ready spell to cast it at the foe nearest the hearth. Survive three waves (four on Night Three, home of The Hollow Crown). Coins and unlocked nights are saved in your browser.

No accounts, no network calls while playing. Progress is stored in `localStorage` under `moth-mortar-save-v1`.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL. To check the production build:

```bash
npm run build
npm run preview
```

## Publishing

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`.

## Tech

Vite, TypeScript, and Canvas 2D with no UI framework. Fraunces and Bricolage Grotesque are bundled locally through Fontsource. All art is custom SVG or drawn on canvas.
