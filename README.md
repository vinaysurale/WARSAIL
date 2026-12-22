# WARSAIL

**WARSAIL — The Lost Cyber Kingdom** is an original village-strategy browser game and educational Computer Science project about ethical hacking and defensive cybersecurity. Its colorful hand-built settlement and resource loop use familiar strategy-game conventions with original characters, maps, and art.

Protect seven fictional villages from **Kratos** (an original dramatic cyber-trickster villain) with help from **Biwi** (your friendly clockwork lantern-bird guide).

> **Safety Notice:** WARSAIL is a 100% safe, offline-capable fictional simulation. Every attack, building setting, and evidence item is deterministic in-game data. The game never connects to, scans, exploits, or modifies real computers, websites, accounts, networks, or files.

## Features

- **7 Progressive Playable Villages:**
  1. **Patchwork** — Inspect, repair, attack, and retest loop basics
  2. **Gatefall** — Accounts, strong passphrases, and fictional SSH key-only access
  3. **Webhaven** — Website security, fictional HTTPS, and safe form handling
  4. **Keyrock** — File permissions and least-privilege access control
  5. **Signalwood** — Firewalls, default-deny allowlists, and closing unused routes
  6. **Ironroot** — Background services, software updates, central logs, and alerts
  7. **Lastlight** — Multi-step defense-in-depth finale chaining four layers together
- **Kingdom Builder Visual World:** Colorful grassland settlements, raised stone roads, timber-and-stone panels, original armored storm-warlord Kratos, mechanical owl Biwi, and seven location-specific maps drawn with Phaser shapes and lightweight effects.
- **Interactive 2D Phaser 3 World:** Seven original top-down village maps with all 7 selectable building roles (**Login Gate**, **Firewall Tower**, **Web Shop**, **Permission Workshop**, **Service Factory**, **Update Forge**, and **Watchtower**), animated villagers, storm effects, attack beams, and celebratory confetti.
- **Signature CS Showcase — Attack Path & Replay Panel:** Visualizes the exact rule chain (e.g., `Account setting → Login Gate → Village Square`), animates every step, displays **in-game simulated evidence**, supports manual **Replay Timeline**, shows which repair changed the result, and teaches a plain-language lesson.
- **Deterministic Scenario Engine:** Pure TypeScript rule evaluator with zero randomness—identical village states always produce identical outcomes.
- **Real Repairs vs Cosmetic Upgrades:** Cosmetic decorations cheer up villagers and can be reclaimed, while only real security repairs alter scenario outcomes.
- **Manual Security Workbench:** Players inspect simulated evidence, type the rule they traced, enter a configuration value, write a fictional `warsailctl` command, and explain the fix. Incorrect work orders fail verification with guidance; only a correct submission changes the deterministic scenario.
- **Kingdom Themes:** Switch between bright **Kingdom in Daylight** and moody **Kingdom at Dusk**. The Phaser map follows the selected theme, and the preference is saved locally.
- **3-Stage Biwi Hint System:** Broad clue → relevant building/setting → clear exact fix.
- **Original Character Art & Audio:** Hand-crafted SVG portraits, Phaser procedural graphics, and subtle built-in Web Audio chimes (with mute toggle and reduced-motion option). Zero remote assets or APIs.
- **Local Persistence:** Saves village progress, unlocks, repairs, badges, settings, and campaign completion strictly in browser `localStorage`, with safe corruption recovery and confirmation-gated **Reset Demo**.
- **Deployment Hardening:** Static hosting sets a restrictive Content Security Policy, denies framing, disables unused browser permissions, and applies referrer and MIME-sniffing protections.
- **Educational Docs Built In:** Dedicated **How This Simulation Works** page explaining the data model, deterministic evaluation, and safety boundaries.

## Technology Stack

- **React 18** + **TypeScript 5**
- **Vite 6** (fast dev server & optimized static production build)
- **Phaser 3** (2D interactive village scene & animations)
- **Web Audio API** (subtle synthesized chimes, no external audio files)
- **localStorage** (browser-only persistence; no backend or database)

## Local Setup

Requires **Node.js 18+** (tested with Node 22 LTS).

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

### Production Build & Verification

```bash
npm run build
npm run preview
```

## Deploying Live to Render (Recommended)

WARSAIL includes a ready-to-use `render.yaml` Static Site blueprint.

### Option A — Render Dashboard (3 minutes)
1. Push the `warsail/` folder to a GitHub repository.
2. Go to [dashboard.render.com](https://dashboard.render.com/) → **New +** → **Static Site**.
3. Connect your repository (if `warsail` is a subfolder, set **Root Directory** to `warsail`).
4. Confirm:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
5. Under **Redirects / Rewrites**, add: `/*` → `/index.html` (**Rewrite**).
6. Click **Create Static Site** — Render will publish a live `https://warsail.onrender.com` URL automatically.

### Option B — Render Blueprint
In Render Dashboard, click **New +** → **Blueprint** and select the repo containing `render.yaml`. Render applies all build settings and security headers automatically.

## Deploying to Vercel

WARSAIL also includes `vercel.json` if you prefer Vercel:
1. Push the `warsail/` folder to GitHub/GitLab/Bitbucket and import it at [vercel.com/new](https://vercel.com/new).
2. Confirm **Framework Preset:** Vite, **Build Command:** `npm run build`, **Output Directory:** `dist`.
3. Click **Deploy** (or run `npx vercel --prod`).

## Project Structure

```text
src/
├── types/game.ts               # Strongly typed data structures
├── engine/
│   ├── scenarioEngine.ts       # Pure deterministic rule evaluator & checklist builder
│   ├── storage.ts              # Safe localStorage persistence & recovery
│   └── audio.ts                # Subtle Web Audio synth chimes
├── data/
│   ├── buildings.ts            # 7 building role definitions
│   ├── badges.ts               # 10 achievement badges
│   ├── story.ts                # Opening story beats, Kratos exit line, disclaimers
│   └── villages/               # Data-driven definitions for all 7 villages
├── game/
│   ├── drawHelpers.ts          # Original procedural Phaser shapes & character sprites
│   ├── VillageScene.ts         # 2D interactive village map, storms, beams & confetti
│   └── PhaserCanvas.tsx        # React wrapper syncing immutable snapshots to Phaser
└── components/                 # React UI screens, inspector, Attack Path & modals
```

## Additional Presentation Docs

- [Architecture Explanation](docs/ARCHITECTURE.md)
- [Live Demo Walkthrough Script](docs/DEMO_SCRIPT.md)

