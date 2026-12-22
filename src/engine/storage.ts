import type { SaveState, VillageDefinition, VillageId, VillageProgress } from '../types/game';
import { BADGES } from '../data/badges';

export const SAVE_STORAGE_KEY = 'warsail_save_v1';
export const SAVE_VERSION = 1;

export interface LoadSaveResult {
  save: SaveState;
  recoveredFromError: boolean;
  message?: string;
}

export function createInitialVillageProgress(village: VillageDefinition): VillageProgress {
  const settings: Record<string, boolean | string> = {};
  for (const building of village.buildings) {
    Object.assign(settings, building.initialSettings);
  }
  return {
    settings,
    purchasedRepairs: [],
    resources: village.startingResources,
    inspectedBuildingIds: [],
    stoppedScenarioIds: [],
    attemptsByScenario: {},
    lastResultByScenario: {},
    activeScenarioIndex: 0,
    hintLevelByScenario: {},
    latestKratosReaction: null,
    secured: false,
    usedCosmeticUpgrade: false,
    earnedBadgesInVillage: [],
    introSeen: false,
  };
}

export function createFreshSave(villages: VillageDefinition[]): SaveState {
  const villageRecord = {} as Record<VillageId, VillageProgress>;
  for (const v of villages) {
    villageRecord[v.id] = createInitialVillageProgress(v);
  }
  const firstId = villages[0]?.id ?? 'patchwork';
  return {
    version: SAVE_VERSION,
    currentVillageId: firstId,
    unlockedVillageIds: [firstId],
    villages: villageRecord,
    earnedBadges: [],
    totalScenariosStopped: 0,
    totalAttempts: 0,
    campaignCompleted: false,
    openingSeen: false,
    settings: {
      soundEnabled: true,
      reducedMotion: false,
      theme: 'light',
    },
  };
}

function isValidVillageId(id: unknown, validIds: Set<string>): id is VillageId {
  return typeof id === 'string' && validIds.has(id);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidStoredEvaluation(value: unknown, scenarioId: string, villageId: VillageId): boolean {
  if (!isRecord(value) || value.scenarioId !== scenarioId || value.villageId !== villageId) return false;
  if (value.outcome !== 'blocked' && value.outcome !== 'breached') return false;
  if (!Array.isArray(value.events) || !Array.isArray(value.simulatedEvidence)) return false;
  if (!Array.isArray(value.activeNodeIds) || !value.activeNodeIds.every((id) => typeof id === 'string')) return false;
  if (!Array.isArray(value.repairsApplied) || !value.repairsApplied.every((id) => typeof id === 'string')) return false;
  if (![value.lesson, value.kratosLine, value.biwiNote, value.summaryTitle, value.summaryText].every((text) => typeof text === 'string')) return false;
  return value.events.every((event) =>
    isRecord(event) &&
    typeof event.stepIndex === 'number' && Number.isFinite(event.stepIndex) &&
    typeof event.nodeId === 'string' && typeof event.label === 'string' &&
    typeof event.action === 'string' && typeof event.reason === 'string' &&
    ['start', 'breached', 'blocked', 'impact', 'stopped'].includes(String(event.status))
  ) && value.simulatedEvidence.every((item) =>
    isRecord(item) && typeof item.key === 'string' && typeof item.label === 'string' &&
    typeof item.value === 'string' && typeof item.buildingName === 'string' &&
    (item.status === 'safe' || item.status === 'weak')
  );
}

/**
 * Loads and validates saved progress from localStorage.
 * Handles missing, malformed, or outdated save data gracefully by returning a clean save.
 */
export function loadSaveState(villages: VillageDefinition[]): LoadSaveResult {
  const validIds = new Set(villages.map((v) => v.id));

  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return { save: createFreshSave(villages), recoveredFromError: false };
    }

    const parsed = JSON.parse(raw) as Partial<SaveState> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== SAVE_VERSION ||
      !isValidVillageId(parsed.currentVillageId, validIds) ||
      !Array.isArray(parsed.unlockedVillageIds) ||
      !parsed.villages ||
      typeof parsed.villages !== 'object'
    ) {
      return {
        save: createFreshSave(villages),
        recoveredFromError: true,
        message: 'Saved progress looked damaged or outdated, so WARSAIL started a fresh demo save.',
      };
    }

    const fresh = createFreshSave(villages);

    // Reconstruct village states carefully, merging defaults for any missing fields
    for (const village of villages) {
      const incoming = parsed.villages[village.id];
      if (!incoming || typeof incoming !== 'object') continue;

      const base = createInitialVillageProgress(village);
      const validBuildingIds = new Set(village.buildings.map((b) => b.id));
      const validScenarioIds = new Set(village.scenarios.map((s) => s.id));
      const validRepairIds = new Set(
        village.buildings.flatMap((b) => b.repairs.map((r) => r.id))
      );

      const safeSettings = { ...base.settings };
      if (incoming.settings && typeof incoming.settings === 'object') {
        for (const [k, v] of Object.entries(incoming.settings)) {
          if (
            Object.hasOwn(safeSettings, k) &&
            (typeof v === 'boolean' || typeof v === 'string') &&
            typeof v === typeof safeSettings[k]
          ) {
            safeSettings[k] = v;
          }
        }
      }

      const purchasedRepairs = Array.isArray(incoming.purchasedRepairs)
        ? incoming.purchasedRepairs.filter((id): id is string => typeof id === 'string' && validRepairIds.has(id))
        : [];

      const inspectedBuildingIds = Array.isArray(incoming.inspectedBuildingIds)
        ? incoming.inspectedBuildingIds.filter((id): id is string => typeof id === 'string' && validBuildingIds.has(id))
        : [];

      const attemptsByScenario: Record<string, number> = {};
      if (incoming.attemptsByScenario && typeof incoming.attemptsByScenario === 'object') {
        for (const [k, v] of Object.entries(incoming.attemptsByScenario)) {
          if (validScenarioIds.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
            attemptsByScenario[k] = Math.floor(v);
          }
        }
      }

      const hintLevelByScenario: Record<string, number> = {};
      if (incoming.hintLevelByScenario && typeof incoming.hintLevelByScenario === 'object') {
        for (const [k, v] of Object.entries(incoming.hintLevelByScenario)) {
          if (validScenarioIds.has(k) && typeof v === 'number' && v >= 0 && v <= 3) {
            hintLevelByScenario[k] = Math.floor(v);
          }
        }
      }

      const lastResultByScenario: VillageProgress['lastResultByScenario'] = {};
      if (isRecord(incoming.lastResultByScenario)) {
        for (const [scenarioId, result] of Object.entries(incoming.lastResultByScenario)) {
          if (validScenarioIds.has(scenarioId) && isValidStoredEvaluation(result, scenarioId, village.id)) {
            lastResultByScenario[scenarioId] = result as VillageProgress['lastResultByScenario'][string];
          }
        }
      }
      // Stored progress is user-editable local data. Only retain a "stopped" result
      // when its validated scenario record says the defense actually held.
      const stoppedScenarioIds = Array.isArray(incoming.stoppedScenarioIds)
        ? incoming.stoppedScenarioIds.filter((id): id is string =>
            typeof id === 'string' && validScenarioIds.has(id) && lastResultByScenario[id]?.outcome === 'blocked'
          )
        : [];

      fresh.villages[village.id] = {
        settings: safeSettings,
        purchasedRepairs,
        resources:
          typeof incoming.resources === 'number' && Number.isFinite(incoming.resources) && incoming.resources >= 0
            ? Math.floor(incoming.resources)
            : base.resources,
        inspectedBuildingIds,
        stoppedScenarioIds,
        attemptsByScenario,
        lastResultByScenario,
        activeScenarioIndex:
          typeof incoming.activeScenarioIndex === 'number' && Number.isFinite(incoming.activeScenarioIndex)
            ? Math.max(0, Math.min(village.scenarios.length - 1, Math.floor(incoming.activeScenarioIndex)))
            : 0,
        hintLevelByScenario,
        latestKratosReaction:
          typeof incoming.latestKratosReaction === 'string' ? incoming.latestKratosReaction : null,
        secured: validScenarioIds.size > 0 && [...validScenarioIds].every((id) => stoppedScenarioIds.includes(id)),
        usedCosmeticUpgrade: Boolean(incoming.usedCosmeticUpgrade),
        earnedBadgesInVillage: Array.isArray(incoming.earnedBadgesInVillage)
          ? incoming.earnedBadgesInVillage.filter(
              (b): b is SaveState['earnedBadges'][number] => typeof b === 'string' && Object.hasOwn(BADGES, b)
            )
          : [],
        introSeen: Boolean(incoming.introSeen),
      };
    }

    const claimedUnlocked = new Set(parsed.unlockedVillageIds.filter((id): id is VillageId => isValidVillageId(id, validIds)));
    const unlocked: VillageId[] = [fresh.unlockedVillageIds[0]];
    for (let index = 0; index < villages.length - 1; index++) {
      const currentId = villages[index].id;
      const nextId = villages[index + 1].id;
      if (!claimedUnlocked.has(nextId) || !fresh.villages[currentId].secured) break;
      unlocked.push(nextId);
    }

    fresh.currentVillageId = unlocked.includes(parsed.currentVillageId)
      ? parsed.currentVillageId
      : unlocked[unlocked.length - 1];
    fresh.unlockedVillageIds = unlocked;
    fresh.earnedBadges = Array.isArray(parsed.earnedBadges)
      ? parsed.earnedBadges.filter((b): b is SaveState['earnedBadges'][number] => typeof b === 'string' && Object.hasOwn(BADGES, b))
      : [];
    fresh.totalScenariosStopped =
      typeof parsed.totalScenariosStopped === 'number' && Number.isFinite(parsed.totalScenariosStopped)
        ? Math.max(0, Math.floor(parsed.totalScenariosStopped))
        : 0;
    fresh.totalAttempts =
      typeof parsed.totalAttempts === 'number' && Number.isFinite(parsed.totalAttempts)
        ? Math.max(0, Math.floor(parsed.totalAttempts))
        : 0;
    fresh.campaignCompleted = villages.every((village) => fresh.villages[village.id].secured);
    fresh.openingSeen = Boolean(parsed.openingSeen);
    fresh.settings = {
      soundEnabled:
        parsed.settings && typeof parsed.settings.soundEnabled === 'boolean'
          ? parsed.settings.soundEnabled
          : true,
      reducedMotion:
        parsed.settings && typeof parsed.settings.reducedMotion === 'boolean'
          ? parsed.settings.reducedMotion
          : false,
      theme:
        parsed.settings && (parsed.settings.theme === 'dark' || parsed.settings.theme === 'light')
          ? parsed.settings.theme
          : 'light',
    };

    return { save: fresh, recoveredFromError: false };
  } catch {
    return {
      save: createFreshSave(villages),
      recoveredFromError: true,
      message: 'Could not read saved browser data, so WARSAIL started a clean save.',
    };
  }
}

export function persistSaveState(save: SaveState): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

export function clearSaveState(): void {
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
