export type BuildingRole =
  | 'loginGate'
  | 'firewallTower'
  | 'webShop'
  | 'permissionWorkshop'
  | 'serviceFactory'
  | 'updateForge'
  | 'watchtower';

export type VillageId =
  | 'patchwork'
  | 'gatefall'
  | 'webhaven'
  | 'keyrock'
  | 'signalwood'
  | 'ironroot'
  | 'lastlight';

export type SettingValue = boolean | string;

export type SecurityStatus = 'protected' | 'attention' | 'unknown';

export type BadgeId =
  | 'patchworkPioneer'
  | 'gatekeeper'
  | 'lanternLocksmith'
  | 'keystoneKeeper'
  | 'signalWarden'
  | 'ironrootChief'
  | 'eagleEye'
  | 'firstTryShield'
  | 'substanceOverSparkle'
  | 'villageGuardian';

export type AppScreen =
  | 'title'
  | 'opening'
  | 'village'
  | 'recap'
  | 'howItWorks';

export interface BuildingRoleDefinition {
  role: BuildingRole;
  name: string;
  shortName: string;
  concept: string;
  purpose: string;
  color: string;
  roofColor: string;
  accentColor: string;
}

export interface SettingDescriptor {
  key: string;
  label: string;
  safeValue: SettingValue;
  description: string;
}

export interface RepairOption {
  id: string;
  buildingId: string;
  title: string;
  description: string;
  cost: number;
  kind: 'security' | 'cosmetic';
  /** Game-state changes applied when this repair is purchased. */
  changes: Record<string, SettingValue>;
  /** Optional prerequisite repair id */
  requiresRepairId?: string;
  /** Short badge text explaining the security effect or cosmetic note */
  impactTag: string;
  /** Reaction from Kratos when this repair is applied before a rematch */
  kratosReaction?: string;
  /** Short explanation shown after buying */
  biwiNote: string;
}

export interface VillageBuildingPlacement {
  id: string;
  role: BuildingRole;
  name: string;
  /** Normalized stage coordinates (0..1000 width, 0..600 height) */
  x: number;
  y: number;
  /** Initial damaged/weak fictional state */
  initialSettings: Record<string, SettingValue>;
  /** What this building controls in the current village */
  localPurpose: string;
  /** Key settings inspected by the security checklist */
  settingsMeta: SettingDescriptor[];
  /** Repairs & optional cosmetic upgrades available at this building */
  repairs: RepairOption[];
  /** Optional visual flags */
  damagedAtStart?: boolean;
}

export interface VillagerDefinition {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  shirtColor: string;
  hairColor: string;
  idleLine: string;
  attackLine: string;
  victoryLine: string;
}

export interface AttackPathNodeDef {
  id: string;
  label: string;
  kind: 'source' | 'setting' | 'building' | 'asset';
  buildingId?: string;
  detail: string;
}

export interface ScenarioCheckDef {
  id: string;
  nodeId: string;
  settingKey: string;
  buildingId: string;
  expectedSafeValue: SettingValue;
  /** Human-readable condition checked by the deterministic rule engine */
  ruleLabel: string;
  /** Simulated evidence value shown in the Attack Path and Replay panel */
  evidenceLabel: string;
  /** Message when this check FAILS (weakness remains open) */
  failAction: string;
  failReason: string;
  /** Message when this check PASSES (defense blocks Kratos) */
  passAction: string;
  passReason: string;
  /** What repair resolves this check */
  suggestedRepairTitle: string;
}

export interface ScenarioDefinition {
  id: string;
  villageId: VillageId;
  order: number;
  title: string;
  targetBuildingId: string;
  summary: string;
  weaknessName: string;
  /** Preconditions displayed in the educational spec */
  preconditions: string[];
  /** Ordered attack-path nodes shown in the visual chain */
  attackPath: AttackPathNodeDef[];
  /** Deterministic checks evaluated in sequence */
  checks: ScenarioCheckDef[];
  /** Whether the scenario is multi-step (chains multiple buildings) */
  isMultiStep?: boolean;
  /** Exact repair ids that matter for this scenario (used for teaching/reporting) */
  keyRepairIds: string[];
  /** Dramatic lines */
  kratosIntro: string;
  kratosBreach: string;
  kratosBlocked: string;
  biwiDebriefBreach: string;
  biwiDebriefBlocked: string;
  /** Three progressive Biwi hints */
  hints: [string, string, string];
  /** Concise plain-language cybersecurity lesson */
  lesson: string;
  /** Label shown on breach/defense outcome cards */
  breachOutcomeTitle: string;
  breachOutcomeText: string;
  blockedOutcomeTitle: string;
  blockedOutcomeText: string;
  /** Resource bonus granted on first stop of this scenario (helps pace multi-round villages) */
  defenseBonus?: number;
}

export interface VillagePalette {
  ground: string;
  groundAlt: string;
  path: string;
  treePrimary: string;
  treeSecondary: string;
  accent: string;
  water?: string;
}

export interface VillageDefinition {
  id: VillageId;
  order: number;
  name: string;
  tagline: string;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  difficultyLabel: string;
  themeTopic: string;
  startingResources: number;
  palette: VillagePalette;
  hasStormAtStart?: boolean;
  /** Short intro dialogue on arriving at this village */
  introBeats: StoryBeat[];
  /** Checklist summary items shown beside the village map */
  checklistIntro: string;
  buildings: VillageBuildingPlacement[];
  villagers: VillagerDefinition[];
  scenarios: ScenarioDefinition[];
  /** Reward badge granted when village is secured */
  badgeId: BadgeId;
  /** Short celebration text */
  victoryTitle: string;
  victoryMessage: string;
  villageThankYou: string;
  /** Decorative map props */
  props: Array<{
    kind: 'tree' | 'pine' | 'rock' | 'lamp' | 'pond' | 'crate' | 'banner' | 'bridge';
    x: number;
    y: number;
    scale?: number;
  }>;
  /** Polyline road segments connecting buildings (in 1000x600 space) */
  roads: Array<Array<[number, number]>>;
}

export interface StoryBeat {
  id: string;
  speaker: 'narrator' | 'kratos' | 'biwi' | 'villager';
  speakerName: string;
  text: string;
  mood?: 'storm' | 'dramatic' | 'friendly' | 'hopeful' | 'comic';
}

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  color: string;
  icon: 'shield' | 'key' | 'lock' | 'eye' | 'flame' | 'star' | 'sparkles' | 'compass' | 'radar' | 'crown';
}

export interface ReplayEvent {
  stepIndex: number;
  nodeId: string;
  buildingId?: string;
  label: string;
  status: 'start' | 'passed' | 'breached' | 'blocked' | 'impact' | 'stopped';
  action: string;
  reason: string;
  evidenceKey?: string;
  evidenceValue?: string;
  ruleLabel?: string;
}

export interface SimulatedEvidenceItem {
  key: string;
  label: string;
  value: string;
  status: 'safe' | 'weak' | 'info';
  buildingName: string;
}

export interface ScenarioEvaluation {
  scenarioId: string;
  villageId: VillageId;
  outcome: 'blocked' | 'breached';
  events: ReplayEvent[];
  simulatedEvidence: SimulatedEvidenceItem[];
  activeNodeIds: string[];
  breachedNodeId?: string;
  blockedNodeId?: string;
  failedCheck?: ScenarioCheckDef;
  blockingCheck?: ScenarioCheckDef;
  repairsApplied: string[];
  lesson: string;
  kratosLine: string;
  biwiNote: string;
  summaryTitle: string;
  summaryText: string;
}

export interface VillageProgress {
  settings: Record<string, SettingValue>;
  purchasedRepairs: string[];
  resources: number;
  inspectedBuildingIds: string[];
  stoppedScenarioIds: string[];
  attemptsByScenario: Record<string, number>;
  lastResultByScenario: Record<string, ScenarioEvaluation>;
  /** Tracks which scenario stage Kratos is currently queued to test next */
  activeScenarioIndex: number;
  /** Hints revealed (0..3) per scenarioId */
  hintLevelByScenario: Record<string, number>;
  /** Pending Kratos reaction to the latest repair */
  latestKratosReaction: string | null;
  secured: boolean;
  /** Tracks whether player ever bought a cosmetic upgrade here */
  usedCosmeticUpgrade: boolean;
  /** Badges earned while playing through this village (shown on Victory summary) */
  earnedBadgesInVillage: BadgeId[];
  /** Whether the village arrival story has been viewed */
  introSeen: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface GameSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  theme: ThemeMode;
}

export interface SaveState {
  version: number;
  currentVillageId: VillageId;
  unlockedVillageIds: VillageId[];
  villages: Record<VillageId, VillageProgress>;
  earnedBadges: BadgeId[];
  totalScenariosStopped: number;
  totalAttempts: number;
  campaignCompleted: boolean;
  openingSeen: boolean;
  settings: GameSettings;
}

export interface ChecklistItem {
  id: string;
  buildingId: string;
  buildingName: string;
  settingKey: string;
  label: string;
  status: SecurityStatus;
  currentValueLabel: string;
  description: string;
}
