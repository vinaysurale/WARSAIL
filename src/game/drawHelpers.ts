import Phaser from 'phaser';
import type { BuildingRole } from '../types/game';

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

/**
 * Draws chunky, toy-like, original 2D top-down buildings onto a Phaser Graphics object.
 * Each of the 7 WARSAIL roles has a distinct silhouette so players recognize them at a glance.
 */
export function drawBuildingShape(
  g: Phaser.GameObjects.Graphics,
  role: BuildingRole,
  status: 'protected' | 'attention' | 'unknown',
  selected: boolean
): void {
  const navy = 0x13203b;
  const cream = 0xfbf5e8;
  const safeGlow = 0x0e9f8e;
  const warnGlow = 0xe14d43;
  const unknownGlow = 0xd97706;

  // Ground shadow
  g.fillStyle(0x13203b, 0.2);
  g.fillEllipse(0, 26, 98, 36);

  // Selection or status halo
  const haloColor =
    status === 'protected' ? safeGlow : status === 'attention' ? warnGlow : unknownGlow;
  if (selected) {
    g.lineStyle(5, 0x13203b, 1);
    g.strokeEllipse(0, 12, 108, 66);
    g.lineStyle(4, 0xf59e0b, 1);
    g.strokeEllipse(0, 12, 118, 74);
  } else {
    g.lineStyle(3, haloColor, status === 'protected' ? 0.55 : 0.78);
    g.strokeEllipse(0, 18, 96, 46);
  }

  // Distinct building architecture per role
  switch (role) {
    case 'loginGate': {
      // Twin chunky gate towers + arched doorway
      g.fillStyle(0x4b7bb5, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-40, -18, 26, 46, 8);
      g.strokeRoundedRect(-40, -18, 26, 46, 8);
      g.fillRoundedRect(14, -18, 26, 46, 8);
      g.strokeRoundedRect(14, -18, 26, 46, 8);
      // Connecting arch bridge
      g.fillStyle(0x6b95c9, 1);
      g.fillRoundedRect(-22, -10, 44, 24, 6);
      g.strokeRoundedRect(-22, -10, 44, 24, 6);
      // Dark archway opening
      g.fillStyle(navy, 1);
      g.fillRoundedRect(-12, 2, 24, 26, { tl: 12, tr: 12, bl: 0, br: 0 });
      // Roof caps
      g.fillStyle(0x1e3a5f, 1);
      g.fillTriangle(-44, -18, -27, -40, -10, -18);
      g.strokeTriangle(-44, -18, -27, -40, -10, -18);
      g.fillTriangle(10, -18, 27, -40, 44, -18);
      g.strokeTriangle(10, -18, 27, -40, 44, -18);
      // Key emblem
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(0, -1, 6);
      g.lineStyle(2, navy, 1);
      g.strokeCircle(0, -1, 6);
      break;
    }

    case 'firewallTower': {
      // Hex-feel crenellated turret with shield crest
      g.fillStyle(0x0e9f8e, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-28, -28, 56, 56, 12);
      g.strokeRoundedRect(-28, -28, 56, 56, 12);
      // Crenellations
      g.fillStyle(0x0b7568, 1);
      for (const bx of [-24, -6, 12]) {
        g.fillRoundedRect(bx, -38, 12, 14, 3);
        g.strokeRoundedRect(bx, -38, 12, 14, 3);
      }
      // Cream shield emblem
      g.fillStyle(cream, 1);
      g.fillTriangle(-14, -4, 14, -4, 0, 18);
      g.fillRoundedRect(-14, -14, 28, 12, 4);
      g.strokeRoundedRect(-14, -14, 28, 14, 4);
      // Flame/diamond pip
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(0, -2, 6);
      break;
    }

    case 'webShop': {
      // Cozy market storefront with striped awning & glowing window
      g.fillStyle(cream, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-36, -12, 72, 40, 8);
      g.strokeRoundedRect(-36, -12, 72, 40, 8);
      // Window
      g.fillStyle(status === 'protected' ? 0x7dd3fc : 0xfde68a, 1);
      g.fillRoundedRect(-24, 2, 24, 16, 4);
      g.strokeRoundedRect(-24, 2, 24, 16, 4);
      // Door
      g.fillStyle(0x92400e, 1);
      g.fillRoundedRect(10, 4, 18, 24, 4);
      g.strokeRoundedRect(10, 4, 18, 24, 4);
      // Sloped awning stripes
      for (let i = 0; i < 4; i++) {
        g.fillStyle(i % 2 === 0 ? 0xd97706 : 0xfbf5e8, 1);
        g.fillRoundedRect(-40 + i * 20, -24, 20, 18, 4);
        g.strokeRoundedRect(-40 + i * 20, -24, 20, 18, 4);
      }
      // Roof cap
      g.fillStyle(0x92400e, 1);
      g.fillRoundedRect(-38, -32, 76, 12, 6);
      g.strokeRoundedRect(-38, -32, 76, 12, 6);
      break;
    }

    case 'permissionWorkshop': {
      // Stepped archive hall with padlock roof finial
      g.fillStyle(0x7c3aed, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-36, -10, 72, 38, 10);
      g.strokeRoundedRect(-36, -10, 72, 38, 10);
      g.fillStyle(0xede9fe, 1);
      g.fillRoundedRect(-26, -24, 52, 20, 8);
      g.strokeRoundedRect(-26, -24, 52, 20, 8);
      // Scroll door
      g.fillStyle(cream, 1);
      g.fillRoundedRect(-12, 2, 24, 26, 5);
      g.strokeRoundedRect(-12, 2, 24, 26, 5);
      // Tiny horizontal scroll lines
      g.lineStyle(2.5, 0x4c1d95, 1);
      g.lineBetween(-6, 10, 6, 10);
      g.lineBetween(-6, 16, 6, 16);
      // Padlock badge on upper tier
      g.lineStyle(3, navy, 1);
      g.strokeCircle(0, -29, 7);
      g.fillStyle(0xf59e0b, 1);
      g.fillRoundedRect(-8, -26, 16, 12, 3);
      g.strokeRoundedRect(-8, -26, 16, 12, 3);
      break;
    }

    case 'serviceFactory': {
      // Chunky workshop with twin smokestacks and gear wheel
      g.fillStyle(0x64748b, 1);
      g.lineStyle(3.5, navy, 1);
      // Chimneys
      g.fillRoundedRect(-30, -40, 12, 26, 4);
      g.strokeRoundedRect(-30, -40, 12, 26, 4);
      g.fillRoundedRect(-12, -34, 12, 20, 4);
      g.strokeRoundedRect(-12, -34, 12, 20, 4);
      // Main body
      g.fillStyle(0x475569, 1);
      g.fillRoundedRect(-38, -16, 76, 44, 8);
      g.strokeRoundedRect(-38, -16, 76, 44, 8);
      // Glowing gear emblem
      g.fillStyle(0x38bdf8, 1);
      g.fillCircle(12, 6, 13);
      g.strokeCircle(12, 6, 13);
      g.fillStyle(navy, 1);
      g.fillCircle(12, 6, 5);
      // Small door
      g.fillStyle(0xf59e0b, 1);
      g.fillRoundedRect(-26, 6, 18, 22, 4);
      g.strokeRoundedRect(-26, 6, 18, 22, 4);
      break;
    }

    case 'updateForge': {
      // Warm anvil forge hall with peaked roof & upward arrow crest
      g.fillStyle(0xc2410c, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-34, -12, 68, 40, 8);
      g.strokeRoundedRect(-34, -12, 68, 40, 8);
      // Steep forged roof
      g.fillStyle(0x7c2d12, 1);
      g.fillTriangle(-42, -10, 0, -40, 42, -10);
      g.strokeTriangle(-42, -10, 0, -40, 42, -10);
      // Hearth glow
      g.fillStyle(0xfdba74, 1);
      g.fillRoundedRect(-16, 4, 32, 24, { tl: 14, tr: 14, bl: 2, br: 2 });
      g.strokeRoundedRect(-16, 4, 32, 24, { tl: 14, tr: 14, bl: 2, br: 2 });
      // Upward patch arrow
      g.fillStyle(cream, 1);
      g.fillTriangle(0, -28, -9, -17, 9, -17);
      g.fillRect(-3.5, -18, 7, 7);
      break;
    }

    case 'watchtower': {
      // Tall round lantern lookout with glowing bell dome
      g.fillStyle(0x15803d, 1);
      g.lineStyle(3.5, navy, 1);
      g.fillRoundedRect(-22, -22, 44, 50, 10);
      g.strokeRoundedRect(-22, -22, 44, 50, 10);
      // Balcony platform
      g.fillStyle(0x14532d, 1);
      g.fillRoundedRect(-30, -26, 60, 10, 4);
      g.strokeRoundedRect(-30, -26, 60, 10, 4);
      // Lantern beacon dome
      g.fillStyle(status === 'protected' ? 0xfde047 : 0xfca5a5, 1);
      g.fillCircle(0, -34, 13);
      g.strokeCircle(0, -34, 13);
      // Roof cap
      g.fillStyle(0x14532d, 1);
      g.fillTriangle(-18, -42, 0, -56, 18, -42);
      g.strokeTriangle(-18, -42, 0, -56, 18, -42);
      // Eye/window slot
      g.fillStyle(cream, 1);
      g.fillEllipse(0, 0, 18, 12);
      g.strokeEllipse(0, 0, 18, 12);
      g.fillStyle(navy, 1);
      g.fillCircle(0, 0, 4);
      break;
    }
  }
}

export function drawPropShape(
  g: Phaser.GameObjects.Graphics,
  kind: 'tree' | 'pine' | 'rock' | 'lamp' | 'pond' | 'crate' | 'banner' | 'bridge',
  treePrimary: number,
  treeSecondary: number,
  waterColor: number
): void {
  const navy = 0x13203b;
  switch (kind) {
    case 'tree':
      g.fillStyle(navy, 0.16);
      g.fillEllipse(0, 18, 42, 16);
      g.fillStyle(0x7c5333, 1);
      g.lineStyle(2.5, navy, 1);
      g.fillRoundedRect(-6, 0, 12, 20, 3);
      g.strokeRoundedRect(-6, 0, 12, 20, 3);
      g.fillStyle(treeSecondary, 1);
      g.fillCircle(-10, -8, 16);
      g.fillCircle(10, -8, 16);
      g.fillStyle(treePrimary, 1);
      g.fillCircle(0, -18, 20);
      g.strokeCircle(0, -18, 20);
      break;
    case 'pine':
      g.fillStyle(navy, 0.16);
      g.fillEllipse(0, 20, 36, 14);
      g.fillStyle(0x6b4423, 1);
      g.lineStyle(2.5, navy, 1);
      g.fillRect(-5, 4, 10, 16);
      g.strokeRect(-5, 4, 10, 16);
      g.fillStyle(treeSecondary, 1);
      g.fillTriangle(-24, 8, 0, -24, 24, 8);
      g.strokeTriangle(-24, 8, 0, -24, 24, 8);
      g.fillStyle(treePrimary, 1);
      g.fillTriangle(-18, -8, 0, -38, 18, -8);
      g.strokeTriangle(-18, -8, 0, -38, 18, -8);
      break;
    case 'rock':
      g.fillStyle(navy, 0.15);
      g.fillEllipse(0, 10, 44, 14);
      g.fillStyle(0x9ca3af, 1);
      g.lineStyle(2.5, navy, 1);
      g.fillEllipse(-4, 0, 34, 22);
      g.strokeEllipse(-4, 0, 34, 22);
      g.fillStyle(0xcbd5e1, 1);
      g.fillEllipse(8, 3, 20, 14);
      g.strokeEllipse(8, 3, 20, 14);
      break;
    case 'pond':
      g.fillStyle(waterColor, 0.9);
      g.lineStyle(3, 0xffffff, 0.55);
      g.fillEllipse(0, 0, 86, 46);
      g.strokeEllipse(0, 0, 86, 46);
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(-16, -6, 22, 8);
      break;
    case 'crate':
      g.fillStyle(0xb45309, 1);
      g.lineStyle(2.5, navy, 1);
      g.fillRoundedRect(-12, -10, 24, 22, 4);
      g.strokeRoundedRect(-12, -10, 24, 22, 4);
      g.lineBetween(-10, -8, 10, 10);
      g.lineBetween(10, -8, -10, 10);
      break;
    case 'lamp':
      g.fillStyle(navy, 1);
      g.fillRect(-3, -18, 6, 26);
      g.fillStyle(0xfde047, 1);
      g.lineStyle(2, navy, 1);
      g.fillCircle(0, -21, 7);
      g.strokeCircle(0, -21, 7);
      g.fillStyle(0xfde047, 0.25);
      g.fillCircle(0, -21, 16);
      break;
    default:
      break;
  }
}

export function drawVillager(
  g: Phaser.GameObjects.Graphics,
  shirtHex: string,
  hairHex: string,
  mood: 'idle' | 'attack' | 'victory'
): void {
  const navy = 0x13203b;
  g.fillStyle(navy, 0.2);
  g.fillEllipse(0, 16, 26, 10);

  // Body
  g.fillStyle(hexToNumber(shirtHex), 1);
  g.lineStyle(2.5, navy, 1);
  g.fillRoundedRect(-10, -2, 20, 18, 6);
  g.strokeRoundedRect(-10, -2, 20, 18, 6);

  // Head
  g.fillStyle(0xfde2c4, 1);
  g.fillCircle(0, -10, 10);
  g.strokeCircle(0, -10, 10);

  // Hair cap
  g.fillStyle(hexToNumber(hairHex), 1);
  g.fillEllipse(0, -16, 18, 10);

  // Eyes
  g.fillStyle(navy, 1);
  g.fillCircle(-3.5, -9, 1.5);
  g.fillCircle(3.5, -9, 1.5);

  // Mouth based on mood
  g.lineStyle(2, navy, 1);
  if (mood === 'victory') {
    g.strokeEllipse(0, -5, 6, 4);
  } else if (mood === 'attack') {
    g.fillStyle(navy, 1);
    g.fillCircle(0, -4.5, 2.3);
  } else {
    g.lineBetween(-3, -5, 3, -5);
  }
}

/**
 * Original WARSAIL villain: Kratos, a theatrical storm-forged warlord.
 */
export function drawKratosFigure(g: Phaser.GameObjects.Graphics, angry: boolean): void {
  const ink = 0x11131d;
  const armor = 0x292735;
  const violet = 0x7552ad;
  const glow = angry ? 0xff877b : 0xc5a6ff;
  g.fillStyle(ink, 0.35); g.fillEllipse(0, 38, 70, 20);
  // Split storm mantle and squared, forged breastplate
  g.fillStyle(0x38264f, 1); g.lineStyle(3.5, ink, 1);
  g.fillTriangle(-42, 30, -22, -17, -2, 26); g.strokeTriangle(-42, 30, -22, -17, -2, 26);
  g.fillTriangle(42, 30, 22, -17, 2, 26); g.strokeTriangle(42, 30, 22, -17, 2, 26);
  g.fillStyle(armor, 1); g.fillRoundedRect(-23, -18, 46, 49, 8); g.strokeRoundedRect(-23, -18, 46, 49, 8);
  g.fillStyle(0x494452, 1); g.fillTriangle(-24, -14, 0, -28, 24, -14); g.strokeTriangle(-24, -14, 0, -28, 24, -14);
  g.fillStyle(violet, 1); g.fillTriangle(0, -7, 10, 8, 0, 21); g.fillTriangle(0, -7, -10, 8, 0, 21);
  // Helm with angular brow and a narrow violet storm slit
  g.fillStyle(0x20202b, 1); g.fillRoundedRect(-22, -43, 44, 32, 8); g.strokeRoundedRect(-22, -43, 44, 32, 8);
  g.fillStyle(0x494452, 1); g.fillTriangle(-25, -39, -11, -55, -9, -34); g.fillTriangle(25, -39, 11, -55, 9, -34);
  g.fillStyle(ink, 1); g.fillRoundedRect(-18, -31, 36, 11, 4);
  g.lineStyle(4, glow, 1); g.lineBetween(-12, -25, 12, -25);
  // Uneven storm mantle and a rune ring replaces a familiar weapon silhouette
  g.lineStyle(5, 0x8f79bd, 1); g.lineBetween(28, 28, 34, -13);
  g.lineStyle(3, glow, 1); g.strokeCircle(34, -21, 10); g.lineBetween(28, -21, 40, -21); g.lineBetween(34, -27, 34, -15);
}
