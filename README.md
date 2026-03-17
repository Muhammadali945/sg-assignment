# PIXI Demo

Three small PixiJS demos in one app — fire particles, a card deck animation, and a dialog system.

## Setup

```bash
npm install
npm run dev
```

## Demos

**Fire** — 10 particle sprites with additive blending, colour ramp from white-yellow to ember red. Flame texture is a canvas-drawn radial gradient. Sprites reposition to origin after their max life hence reducing the recreation.

**Card Deck** — 144 cards sharing one texture, arcing between two stacks with ease-in-out timing.

**Dialog** — Fetches lines and avatars from an API. Word-wrapped text with inline emoji. Tap to advance. Assets preload on the home screen. Also noticed that the character "sheldon" avatar fails (the API takes too long to respond) probably due to port :82 in the URL (returned from provided API). Therefore, a set timeout of 3 sec has been added, additionally a failsafe has been added for same.

## Architecture

A `SceneManager` handles switching between views — one active scene at a time. All views extend `MainView`, which is an abstract base class that owns the enter/exit/resize/destroy lifecycle and the home button.

Each demo follows the same structure — a **View** (scene wrapper), **Controllers** (game logic, systems), and **Components** (sprites, textures, UI pieces). So fire has `FireView` → `FireSystem` → `Particle`, cards has `CardView` → `DeckSystem` → `Card`, and so on.

Consideration has been given to resizing in desktop whereas in mobile fones, the view tries to adjust the app's content to adjust according to app.renderer's size. Main.ts is also resposible to capture orientation change, which basically calls resize handler to adjust the objects accordingly

## Deployment

The app is deployed via GitHub Pages and can be found live at:

**https://muhammadali945.github.io/sg-assignment/**

Deployment is automated — every push to `main` triggers a GitHub Actions workflow that builds and deploys the app.

## Tech

PixiJS 7.4 · TypeScript · Vite
