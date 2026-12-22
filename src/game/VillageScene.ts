import Phaser from 'phaser';
import type { BuildingRole, ThemeMode, VillageDefinition } from '../types/game';
import {
  drawBuildingShape,
  drawKratosFigure,
  drawPropShape,
  drawVillager,
  hexToNumber,
} from './drawHelpers';

export interface SceneBuildingState {
  id: string;
  role: BuildingRole;
  name: string;
  x: number;
  y: number;
  status: 'protected' | 'attention' | 'unknown';
  inspected: boolean;
}

export interface VillageSceneSnapshot {
  village: VillageDefinition;
  buildings: SceneBuildingState[];
  selectedBuildingId: string | null;
  attackActive: boolean;
  attackTargetBuildingId: string | null;
  attackOutcome: 'idle' | 'breached' | 'blocked' | 'running';
  secured: boolean;
  reducedMotion: boolean;
  theme: ThemeMode;
}

/**
 * Interactive 2D top-down Phaser scene rendering a WARSAIL village.
 * React pushes immutable snapshots via `applySnapshot`; clicking a building
 * emits `onSelectBuilding` back to React.
 */
export class VillageScene extends Phaser.Scene {
  private snapshot: VillageSceneSnapshot | null = null;
  private onSelectBuilding: (buildingId: string) => void = () => {};
  private onVillagerClick: (villagerName: string, line: string) => void = () => {};

  private worldLayer!: Phaser.GameObjects.Container;
  private buildingLayer!: Phaser.GameObjects.Container;
  private actorLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private stormLayer!: Phaser.GameObjects.Container;
  private kratosContainer: Phaser.GameObjects.Container | null = null;
  private lastVillageId: string | null = null;
  private lastTheme: ThemeMode | null = null;
  private activeBeamTween: Phaser.Tweens.Tween | null = null;

  constructor() {
    super({ key: 'VillageScene' });
  }

  init(data: {
    snapshot?: VillageSceneSnapshot;
    onSelectBuilding?: (buildingId: string) => void;
    onVillagerClick?: (villagerName: string, line: string) => void;
  }) {
    if (data.snapshot) this.snapshot = data.snapshot;
    if (data.onSelectBuilding) this.onSelectBuilding = data.onSelectBuilding;
    if (data.onVillagerClick) this.onVillagerClick = data.onVillagerClick;
  }

  create() {
    this.worldLayer = this.add.container(0, 0);
    this.buildingLayer = this.add.container(0, 0);
    this.actorLayer = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);
    this.stormLayer = this.add.container(0, 0);

    if (this.snapshot) {
      this.renderFullScene(this.snapshot);
    }
  }

  public applySnapshot(snapshot: VillageSceneSnapshot) {
    const villageChanged =
      this.lastVillageId !== snapshot.village.id || this.lastTheme !== snapshot.theme;
    this.snapshot = snapshot;
    if (!this.scene || !this.worldLayer) return;

    if (villageChanged) {
      this.renderFullScene(snapshot);
    } else {
      this.renderBuildings(snapshot);
      this.renderActors(snapshot);
      this.renderStormAndEffects(snapshot);
    }
  }

  public triggerAttackBeam(targetBuildingId: string, outcome: 'breached' | 'blocked' | 'running') {
    if (!this.snapshot || !this.fxLayer) return;
    const target = this.snapshot.buildings.find((b) => b.id === targetBuildingId);
    if (!target) return;

    if (this.activeBeamTween) {
      this.activeBeamTween.stop();
      this.activeBeamTween = null;
    }

    this.fxLayer.removeAll(true);

    // Kratos swoops in at the left edge if not already shown
    if (this.kratosContainer) {
      this.kratosContainer.setVisible(true);
      this.kratosContainer.setPosition(target.x < 400 ? 865 : 135, 130);
    }

    const startX = this.kratosContainer ? this.kratosContainer.x : 135;
    const startY = this.kratosContainer ? this.kratosContainer.y : 130;

    const beamColor =
      outcome === 'blocked' ? 0x0e9f8e : outcome === 'breached' ? 0xe14d43 : 0x7c3aed;

    const orb = this.add.circle(startX, startY, 12, beamColor, 1);
    orb.setStrokeStyle(3, 0x13203b, 1);
    this.fxLayer.add(orb);

    const duration = this.snapshot.reducedMotion ? 160 : 580;
    this.activeBeamTween = this.tweens.add({
      targets: orb,
      x: target.x,
      y: target.y - 6,
      duration,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        const ring = this.add.circle(target.x, target.y, 18, beamColor, 0.35);
        ring.setStrokeStyle(5, beamColor, 1);
        this.fxLayer.add(ring);
        orb.destroy();

        if (!this.snapshot?.reducedMotion) {
          this.tweens.add({
            targets: ring,
            scale: 2.3,
            alpha: 0,
            duration: 500,
            onComplete: () => ring.destroy(),
          });
        } else {
          this.time.delayedCall(250, () => ring.destroy());
        }
      },
    });
  }

  public triggerCelebrationConfetti() {
    if (!this.snapshot || !this.fxLayer || this.snapshot.reducedMotion) return;
    const colors = [0x0e9f8e, 0xf59e0b, 0x7c3aed, 0x16a34a, 0xfbf5e8];
    for (let i = 0; i < 36; i++) {
      const x = 140 + ((i * 23) % 720);
      const y = 30 + ((i * 17) % 120);
      const dot = this.add.rectangle(x, y, 10, 6, colors[i % colors.length], 1);
      dot.setStrokeStyle(1.5, 0x13203b, 0.7);
      dot.setAngle((i * 37) % 180);
      this.fxLayer.add(dot);
      this.tweens.add({
        targets: dot,
        y: y + 360 + (i % 4) * 35,
        x: x + (i % 2 === 0 ? 45 : -45),
        angle: dot.angle + 220,
        alpha: 0,
        duration: 1800 + (i % 5) * 260,
        ease: 'Sine.easeIn',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private renderFullScene(snapshot: VillageSceneSnapshot) {
    this.lastVillageId = snapshot.village.id;
    this.lastTheme = snapshot.theme;
    this.worldLayer.removeAll(true);
    this.fxLayer.removeAll(true);

    const { palette, roads, props, name, order } = snapshot.village;
    const isDark = snapshot.theme === 'dark';

    // Bright strategy-game ground: layered grass, quiet texture, and clear roads.
    const bg = this.add.graphics();
    const grass = isDark ? 0x35533c : 0x79bd58;
    const grassLight = isDark ? 0x456745 : 0x91ce68;
    bg.fillStyle(grass, 1);
    bg.fillRect(0, 0, 1000, 600);
    // Hand-painted irregular turf patches replace the old visible checkerboard.
    for (let i = 0; i < 104; i++) {
      const x = (i * 137 + 29) % 1000;
      const y = (i * 83 + 37) % 600;
      const w = 20 + (i * 17) % 54;
      const h = 11 + (i * 11) % 23;
      bg.fillStyle(i % 3 === 0 ? grassLight : 0x477b48, i % 3 === 0 ? 0.22 : 0.12);
      bg.fillEllipse(x, y, w, h);
    }
    bg.lineStyle(14, isDark ? 0x493c2d : 0x76502d, 0.96);
    bg.strokeRoundedRect(7, 7, 986, 586, 19);
    bg.lineStyle(3, isDark ? 0xb39658 : 0xe6cc83, 0.92);
    bg.strokeRoundedRect(17, 17, 966, 566, 12);

    // Every realm gets a distinct piece of terrain beyond its props and palette.
    const terrain = this.add.graphics();
    if (name === 'Webhaven') {
      terrain.fillStyle(isDark ? 0x246a74 : 0x42adbf, 0.78);
      terrain.fillPoints([{ x: 0, y: 410 }, { x: 180, y: 370 }, { x: 340, y: 405 }, { x: 520, y: 368 }, { x: 700, y: 408 }, { x: 850, y: 370 }, { x: 1000, y: 402 }, { x: 1000, y: 600 }, { x: 0, y: 600 }], true);
      terrain.lineStyle(4, 0xd8e9c0, 0.48);
      for (let x = 45; x < 980; x += 112) terrain.lineBetween(x, 455 + (x % 3) * 18, x + 65, 452 + (x % 2) * 19);
    } else if (name === 'Gatefall') {
      terrain.fillStyle(isDark ? 0x65747b : 0x9aabb0, 0.62);
      terrain.fillTriangle(0, 252, 120, 42, 250, 252); terrain.fillTriangle(735, 248, 866, 30, 1000, 250);
      terrain.fillStyle(isDark ? 0xaab5aa : 0xe3dfcf, 0.55);
      terrain.fillTriangle(82, 108, 120, 42, 158, 108); terrain.fillTriangle(826, 97, 866, 30, 906, 97);
    } else if (name === 'Keyrock' || name === 'Lastlight') {
      terrain.fillStyle(isDark ? 0x7c7566 : 0xcab783, 0.32);
      terrain.fillRoundedRect(70, 84, 860, 430, 24);
      terrain.lineStyle(3, isDark ? 0xd6c696 : 0x765b35, 0.32);
      terrain.strokeRoundedRect(70, 84, 860, 430, 24);
      for (let x = 105; x < 900; x += 116) terrain.lineBetween(x, 100, x, 498);
      for (let y = 130; y < 480; y += 96) terrain.lineBetween(88, y, 912, y);
    } else if (name === 'Ironroot') {
      terrain.fillStyle(isDark ? 0x73513b : 0xa87849, 0.43);
      terrain.fillEllipse(500, 295, 780, 390);
      terrain.fillStyle(isDark ? 0x45504a : 0x758050, 0.46);
      for (let x = 95; x < 950; x += 142) terrain.fillEllipse(x, 108 + (x % 4) * 16, 84, 54);
    }
    if (name === 'Signalwood') {
      for (let i = 0; i < 9; i++) {
        const x = 24 + i * 119;
        terrain.fillStyle(isDark ? 0x1e493e : 0x477c48, 0.44);
        terrain.fillTriangle(x - 40, 290, x, 146 + (i % 3) * 18, x + 42, 290);
        terrain.fillTriangle(x - 31, 238, x, 120 + (i % 2) * 24, x + 33, 238);
      }
    }
    this.worldLayer.add(terrain);

    // Draw roads
    const roadColor = isDark ? 0x3b495f : hexToNumber(palette.path);
    for (const seg of roads) {
      if (seg.length < 2) continue;
      // Road border
      bg.lineStyle(40, 0x13203b, 0.2);
      bg.beginPath();
      bg.moveTo(seg[0][0], seg[0][1]);
      for (let i = 1; i < seg.length; i++) bg.lineTo(seg[i][0], seg[i][1]);
      bg.strokePath();

      // Road fill
      bg.lineStyle(32, roadColor, 1);
      bg.beginPath();
      bg.moveTo(seg[0][0], seg[0][1]);
      for (let i = 1; i < seg.length; i++) bg.lineTo(seg[i][0], seg[i][1]);
      bg.strokePath();

      // Cozy stepping-stone centerline
      bg.lineStyle(3, 0xfbf5e8, 0.45);
      for (let i = 0; i < seg.length - 1; i++) {
        const [x1, y1] = seg[i];
        const [x2, y2] = seg[i + 1];
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const steps = Math.max(2, Math.floor(dist / 36));
        for (let s = 1; s < steps; s += 2) {
          const t1 = s / steps;
          const t2 = Math.min(1, (s + 0.5) / steps);
          bg.lineBetween(
            x1 + (x2 - x1) * t1,
            y1 + (y2 - y1) * t1,
            x1 + (x2 - x1) * t2,
            y1 + (y2 - y1) * t2
          );
        }
      }
    }

    this.worldLayer.add(bg);

    // Decorative props
    const treePrimary = hexToNumber(palette.treePrimary);
    const treeSecondary = hexToNumber(palette.treeSecondary);
    const waterColor = hexToNumber(palette.water ?? '#5EA9B3');
    for (const prop of props) {
      const pg = this.add.graphics();
      drawPropShape(pg, prop.kind, treePrimary, treeSecondary, waterColor);
      pg.setPosition(prop.x, prop.y);
      pg.setScale(prop.scale ?? 1);
      this.worldLayer.add(pg);
    }

    // Small tasteful village corner nameplate inside the world
    const tagBg = this.add.graphics();
    tagBg.fillStyle(isDark ? 0x0d1526 : 0x13203b, 0.92);
    tagBg.fillRoundedRect(20, 18, 224, 42, 12);
    tagBg.lineStyle(2.5, isDark ? 0x2dd4bf : 0xfbf5e8, 0.9);
    tagBg.strokeRoundedRect(20, 18, 224, 42, 12);
    this.worldLayer.add(tagBg);

    const tagText = this.add.text(36, 28, `VILLAGE ${order} · ${name.toUpperCase()}`, {
      fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: isDark ? '#EEF2F7' : '#FBF5E8',
    });
    this.worldLayer.add(tagText);

    // Cozy lantern glow halos in dark theme
    if (isDark) {
      for (const prop of props) {
        if (prop.kind === 'lamp') {
          const halo = this.add.graphics();
          halo.fillStyle(0xfbbf24, 0.16);
          halo.fillCircle(prop.x, prop.y - 20, 44);
          halo.fillStyle(0xfde68a, 0.12);
          halo.fillCircle(prop.x, prop.y - 20, 22);
          this.worldLayer.add(halo);
          if (!snapshot.reducedMotion) {
            this.tweens.add({ targets: halo, alpha: { from: 0.7, to: 1 }, duration: 1900 + (prop.x % 700), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          }
        }
      }
    }

    this.renderBuildings(snapshot);
    this.renderActors(snapshot);
    this.renderStormAndEffects(snapshot);
  }

  private renderBuildings(snapshot: VillageSceneSnapshot) {
    this.buildingLayer.removeAll(true);

    for (const b of [...snapshot.buildings].sort((a, b) => a.y - b.y)) {
      const isSelected = snapshot.selectedBuildingId === b.id;
      const container = this.add.container(b.x, b.y);

      const g = this.add.graphics();
      drawBuildingShape(g, b.role, b.status, isSelected);
      container.add(g);

      // Status pill badge on top-right corner of the building
      const badgeColor =
        b.status === 'protected'
          ? 0x0e9f8e
          : b.status === 'attention'
          ? 0xe14d43
          : 0xd97706;
      const badgeSymbol = b.status === 'protected' ? '✓' : b.status === 'attention' ? '!' : '?';
      const badgeBg = this.add.circle(36, -34, 14, badgeColor, 1);
      badgeBg.setStrokeStyle(3, 0x13203b, 1);
      const badgeTxt = this.add
        .text(36, -34, badgeSymbol, {
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      container.add([badgeBg, badgeTxt]);

      // Building nameplate underneath
      const labelWidth = Math.max(106, b.name.length * 7.6 + 22);
      const plate = this.add.graphics();
      plate.fillStyle(isSelected ? 0xf59e0b : 0x13203b, 0.96);
      plate.fillRoundedRect(-labelWidth / 2, 34, labelWidth, 25, 8);
      plate.lineStyle(2, 0xfbf5e8, 0.9);
      plate.strokeRoundedRect(-labelWidth / 2, 34, labelWidth, 25, 8);

      const nameTxt = this.add
        .text(0, 46.5, b.name, {
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          fontSize: '11.5px',
          fontStyle: 'bold',
          color: isSelected ? '#13203B' : '#FBF5E8',
        })
        .setOrigin(0.5);

      container.add([plate, nameTxt]);

      // Interactive hit zone
      const hitZone = this.add.zone(0, 4, 118, 108).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        this.onSelectBuilding(b.id);
      });
      hitZone.on('pointerover', () => {
        if (!snapshot.reducedMotion) {
          this.tweens.add({ targets: container, scale: 1.06, duration: 110 });
        }
      });
      hitZone.on('pointerout', () => {
        if (!snapshot.reducedMotion) {
          this.tweens.add({ targets: container, scale: 1.0, duration: 110 });
        }
      });
      container.add(hitZone);

      // Gentle highlight pulse for unknown/attention targets when not secured
      if (!snapshot.secured && b.status !== 'protected' && !snapshot.reducedMotion && !isSelected) {
        this.tweens.add({
          targets: badgeBg,
          scale: 1.16,
          duration: 850,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      this.buildingLayer.add(container);
    }
  }

  private renderActors(snapshot: VillageSceneSnapshot) {
    this.actorLayer.removeAll(true);

    const mood: 'idle' | 'attack' | 'victory' = snapshot.secured
      ? 'victory'
      : snapshot.attackActive
      ? 'attack'
      : 'idle';

    // Villagers
    for (const v of snapshot.village.villagers) {
      const vc = this.add.container(v.x, v.y);
      const vg = this.add.graphics();
      drawVillager(vg, v.shirtColor, v.hairColor, mood);
      vc.add(vg);

      const line =
        mood === 'victory' ? v.victoryLine : mood === 'attack' ? v.attackLine : v.idleLine;

      const vName = this.add
        .text(0, 24, v.name, {
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#13203B',
          backgroundColor: 'rgba(251,245,232,0.85)',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5);
      vc.add(vName);

      const zone = this.add.zone(0, 0, 42, 48).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.onVillagerClick(v.name, line));
      vc.add(zone);

      if (!snapshot.reducedMotion) {
        this.tweens.add({
          targets: vc,
          y: mood === 'victory' ? v.y - 10 : v.y - 3,
          duration: mood === 'victory' ? 420 : 1200,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      this.actorLayer.add(vc);
    }

    // Kratos dramatic silhouette/figure (only visible during active attacks)
    this.kratosContainer = this.add.container(875, 118);
    const kg = this.add.graphics();
    drawKratosFigure(kg, snapshot.attackOutcome === 'blocked');
    this.kratosContainer.add(kg);

    const kTag = this.add
      .text(0, 46, 'KRATOS', {
        fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FBF5E8',
        backgroundColor: '#4C1D95',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);
    this.kratosContainer.add(kTag);

    this.kratosContainer.setVisible(snapshot.attackActive);
    if (snapshot.attackActive && !snapshot.reducedMotion) {
      this.tweens.add({
        targets: this.kratosContainer,
        y: 128,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    this.actorLayer.add(this.kratosContainer);
  }

  private renderStormAndEffects(snapshot: VillageSceneSnapshot) {
    this.stormLayer.removeAll(true);

    const showStorm = Boolean(snapshot.village.hasStormAtStart && !snapshot.secured);
    if (showStorm) {
      const overlay = this.add.graphics();
      overlay.fillStyle(0x2e1065, 0.14);
      overlay.fillRect(0, 0, 1000, 600);
      this.stormLayer.add(overlay);

      // Stylized comic purple storm clouds positioned clear of the corner village badge
      const cloudPositions = [
        { x: 375, y: 56, s: 0.92 },
        { x: 830, y: 58, s: 1.08 },
      ];
      for (const cp of cloudPositions) {
        const cg = this.add.graphics();
        cg.fillStyle(0x4c1d95, 0.72);
        cg.lineStyle(3, 0x13203b, 0.55);
        cg.fillCircle(-32, 0, 26);
        cg.fillCircle(0, -10, 32);
        cg.fillCircle(34, 0, 24);
        cg.fillRoundedRect(-52, -4, 104, 24, 12);
        cg.setPosition(cp.x, cp.y);
        cg.setScale(cp.s);
        this.stormLayer.add(cg);

        if (!snapshot.reducedMotion) {
          this.tweens.add({
            targets: cg,
            x: cp.x + 18,
            duration: 2800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
    } else if (snapshot.secured) {
      // Soft golden victory glow across the village
      const glow = this.add.graphics();
      glow.fillStyle(0x0e9f8e, 0.08);
      glow.fillRect(0, 0, 1000, 600);
      this.stormLayer.add(glow);
    }
  }
}
