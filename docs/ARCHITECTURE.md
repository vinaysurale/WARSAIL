# WARSAIL Architecture Explanation (CS Showcase)

## Design Goal

WARSAIL separates **game data**, **deterministic simulation logic**, **2D rendering**, and **educational UI** so that new villages, buildings, or cybersecurity scenarios can be added purely as typed data objects without rewriting the engine.

## Layered Architecture

```text
┌──────────────────────────────────────────────────────────┐
│                 React UI & Screen Layer                  │
│  Title · Story · TopHud · Inspector · Checklist · Modals │
│         Attack Path & Replay Panel · Recap · Docs        │
└───────────────┬───────────────────────────┬──────────────┘
                │ snapshots / callbacks     │ pure calls
                ▼                           ▼
┌───────────────────────────┐   ┌──────────────────────────┐
│   Phaser 3 Rendering      │   │  Deterministic Engine    │
│   VillageScene.ts         │   │  scenarioEngine.ts       │
│   drawHelpers.ts          │   │  - evaluateScenario()    │
│   (Buildings, Villagers,  │   │  - buildVillageChecklist │
│    Storms, Beams, FX)     │   │  - getVillageReadiness   │
└───────────────────────────┘   └───────────┬──────────────┘
                                            │ reads
                                            ▼
                                ┌──────────────────────────┐
                                │   Data-Driven Content    │
                                │   villages/*.ts          │
                                │   buildings.ts · badges  │
                                └──────────────────────────┘
                                            │ persists
                                            ▼
                                ┌──────────────────────────┐
                                │   Browser localStorage   │
                                │   storage.ts (validated) │
                                └──────────────────────────┘
```

## Why Determinism Matters

The core evaluator `evaluateScenario(village, scenario, progress)` is a **pure function**:

- Zero `Math.random()` calls
- Zero timers or side effects inside rule checks
- Zero network requests or real system interactions

Given the same `settings` map (for example `{ pw_gate_default_pass: false }`), it always returns the exact same:
- Outcome (`breached` or `blocked`)
- Ordered replay event timeline (`events[]`)
- Labeled **in-game simulated evidence** (`simulatedEvidence[]`)
- Exact failed or blocking check (`failedCheck` / `blockingCheck`)

This lets students demonstrate causal cause-and-effect live: inspect a building → investigate the relevant rule → manually configure a work order → run the scenario → use the replay to inspect the result. A security repair requires both selecting a configuration and identifying the simulated rule it should close; cosmetic upgrades never change scenario outcomes.

## Multi-Step Finale (Defense-in-Depth)

Standard scenarios evaluate a single weak rule chain, while **Lastlight Scenario 3** (`isMultiStep: true`) chains four distinct buildings together:

1. **Login Gate** — strong passphrases & key-only fictional SSH
2. **Firewall Tower** — default-deny allowlist
3. **Permission Workshop** — least-privilege scroll access
4. **Watchtower** — unified logs & alert bells

All four layers must hold to stop Kratos's Grand Finale, teaching why real-world security relies on overlapping defenses rather than a single magic lock.

## Safety & Offline Guarantees

- Built strictly with static assets (CSS, SVG, procedural Phaser graphics, Web Audio synthesis).
- No remote fonts, CDN scripts, telemetry, databases, or API endpoints.
- Safe `localStorage` validation recovers gracefully from missing or corrupted save data.

