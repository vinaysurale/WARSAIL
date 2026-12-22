# WARSAIL Live Demo Walkthrough Script (~4 Minutes)

Use this concise script when presenting WARSAIL at a college Computer Science showcase.

## 1. Opening Hook (30 sec)
- Open on the **Title Screen** and point out the bottom safety badge: *zero real scans, zero backend, 100% browser simulation*.
- Click **Start Game** to show **Patchwork** under purple storm clouds.
- Step through the comic-book opening beats introducing **Kratos** (original cyber-trickster) and **Biwi** (friendly guide).

## 2. Inspect & Show Real vs Cosmetic Choices (60 sec)
- Click **Patchwork Login Gate** on the 2D Phaser map (show how the Security Checklist updates from *Unknown* to *Needs Attention*).
- Point out the difference between **Replace Starter Gate Passcode** (*Security Fix*) and **Hang Painted Welcome Banner** (*Cosmetic Only*).
- Mention that players can ask **Biwi** for progressive clues (Stage 1 → 2 → 3) without spoiling the answer immediately.

## 3. Show a Breach First, Then Fix & Retest (90 sec)
- Press **Ready for Attack** → confirm **Launch Simulated Attack** (emphasize: *no attack ever runs automatically!*).
- Watch Kratos's beam hit the Login Gate and watch the **Attack Path & Replay** chain light up red.
- Scroll briefly to **In-Game Simulated Evidence** and click **Replay Timeline** to step through the deterministic proof.
- Open the Login Gate **Field Work Order**. Read its simulated case file, identify the passcode rule, and type the proposed setting. Try an incorrect rule once to show that the work order is rejected, then solve it and point out Kratos's comic reaction.
- Click **Retest Scenario** and watch the exact same rule chain turn teal and block Kratos.

## 4. Complete Patchwork & Show Victory (30 sec)
- Inspect **Market Watchtower**, read its case file, identify the alert rule, type the correct proposed state, and verify **Reconnect Warning Bell & Logbook**. Then press **Ready for Attack** and launch Scenario 2.
- Watch the confetti celebration, badge award, and Kratos's signature exit line:
  *“I hate you guys! You never let me win!”*

## 5. Showcase Scale & CS Rigor (30 sec)
- Open **Villages (1/7)** to show all seven progressively harder villages (*Patchwork → Gatefall → Webhaven → Keyrock → Signalwood → Ironroot → Lastlight*).
- Open **How It Works** to show the deterministic pipeline (`Village Settings → Scenario Rules → evaluateScenario() → Replay & Outcome`).
- Optionally mention **Settings → Reset Demo** (with confirmation dialog) so the next judge gets a clean run.

