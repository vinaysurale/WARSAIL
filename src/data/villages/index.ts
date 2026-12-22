import type { VillageDefinition, VillageId } from '../../types/game';
import { patchworkVillage } from './patchwork';
import { gatefallVillage } from './gatefall';
import { webhavenVillage } from './webhaven';
import { keyrockVillage } from './keyrock';
import { signalwoodVillage } from './signalwood';
import { ironrootVillage } from './ironroot';
import { lastlightVillage } from './lastlight';

export const VILLAGES: VillageDefinition[] = [
  patchworkVillage,
  gatefallVillage,
  webhavenVillage,
  keyrockVillage,
  signalwoodVillage,
  ironrootVillage,
  lastlightVillage,
];

export const VILLAGE_BY_ID: Record<VillageId, VillageDefinition> = {
  patchwork: patchworkVillage,
  gatefall: gatefallVillage,
  webhaven: webhavenVillage,
  keyrock: keyrockVillage,
  signalwood: signalwoodVillage,
  ironroot: ironrootVillage,
  lastlight: lastlightVillage,
};

export function getNextVillageId(currentId: VillageId): VillageId | null {
  const idx = VILLAGES.findIndex((v) => v.id === currentId);
  if (idx === -1 || idx >= VILLAGES.length - 1) return null;
  return VILLAGES[idx + 1].id;
}
