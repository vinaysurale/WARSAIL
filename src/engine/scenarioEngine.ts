import type {
  ChecklistItem,
  ReplayEvent,
  ScenarioDefinition,
  ScenarioEvaluation,
  SimulatedEvidenceItem,
  VillageDefinition,
  VillageProgress,
} from '../types/game';

/**
 * Pure, deterministic scenario evaluator.
 *
 * Given identical scenario definitions and village settings,
 * this function ALWAYS produces the exact same outcome, replay events,
 * and simulated evidence. No randomness, no network calls, no side effects.
 */
export function evaluateScenario(
  village: VillageDefinition,
  scenario: ScenarioDefinition,
  progress: VillageProgress
): ScenarioEvaluation {
  const buildingById = new Map(village.buildings.map((b) => [b.id, b]));
  const events: ReplayEvent[] = [];
  const simulatedEvidence: SimulatedEvidenceItem[] = [];
  const activeNodeIds: string[] = [];

  const firstNode = scenario.attackPath[0];
  if (firstNode) {
    activeNodeIds.push(firstNode.id);
    events.push({
      stepIndex: events.length,
      nodeId: firstNode.id,
      buildingId: firstNode.buildingId,
      label: firstNode.label,
      status: 'start',
      action: `Kratos initiates simulated probe: "${scenario.title}".`,
      reason: scenario.preconditions[0] ?? 'Checking fictional village state rules.',
    });
  }

  let failedCheck = undefined;
  let blockingCheck = undefined;
  let breachedNodeId: string | undefined;
  let blockedNodeId: string | undefined;

  // Evaluate every deterministic rule in order.
  // For multi-step defense-in-depth scenarios, EVERY check must be safe to stop Kratos.
  for (const check of scenario.checks) {
    const building = buildingById.get(check.buildingId);
    const buildingName = building?.name ?? check.buildingId;
    const rawValue = progress.settings[check.settingKey];
    const isSafe = rawValue === check.expectedSafeValue;
    const formattedValue = formatSettingValue(rawValue);

    simulatedEvidence.push({
      key: check.settingKey,
      label: check.evidenceLabel,
      value: formattedValue,
      status: isSafe ? 'safe' : 'weak',
      buildingName,
    });

    if (!activeNodeIds.includes(check.nodeId)) {
      activeNodeIds.push(check.nodeId);
    }

    if (isSafe) {
      // Defense holds!
      blockingCheck = blockingCheck ?? check;
      blockedNodeId = blockedNodeId ?? check.nodeId;
      events.push({
        stepIndex: events.length,
        nodeId: check.nodeId,
        buildingId: check.buildingId,
        label: check.ruleLabel,
        status: 'blocked',
        action: check.passAction,
        reason: check.passReason,
        evidenceKey: check.evidenceLabel,
        evidenceValue: formattedValue,
        ruleLabel: check.ruleLabel,
      });

      // If this check is passed, Kratos stops at this defense barrier.
      // For multi-step scenarios, continue noting later layers only if they're unchecked,
      // OR stop immediately so players see the exact defense that halted him.
      break;
    } else {
      // Weakness remains open!
      failedCheck = failedCheck ?? check;
      breachedNodeId = breachedNodeId ?? check.nodeId;
      events.push({
        stepIndex: events.length,
        nodeId: check.nodeId,
        buildingId: check.buildingId,
        label: check.ruleLabel,
        status: 'breached',
        action: check.failAction,
        reason: check.failReason,
        evidenceKey: check.evidenceLabel,
        evidenceValue: formattedValue,
        ruleLabel: check.ruleLabel,
      });
    }
  }

  // Determine overall result:
  // A scenario is BLOCKED only when at least one defense in the scenario chain blocks Kratos.
  // For multi-layer scenarios, wait: what if a scenario has 2 checks where BOTH are weaknesses?
  // In a defense-in-depth scenario, blocking check #1 stops Kratos right away — OR if the player
  // wants every rule fixed, let's check both clearly!
  // Let's handle single-check and multi-check cleanly:
  // - Single-check scenarios: pass check 1 -> blocked, fail check 1 -> breached.
  // - Multi-check scenarios (isMultiStep): ALL checks in `scenario.checks` MUST be safe to stop the chained attack!
  // Wait — let's make that super intuitive! Let's re-run cleanly for `isMultiStep`:
  if (scenario.isMultiStep && scenario.checks.length > 1) {
    return evaluateMultiStepScenario(village, scenario, progress);
  }

  const lastNode = scenario.attackPath[scenario.attackPath.length - 1];
  const outcome: 'blocked' | 'breached' = blockingCheck ? 'blocked' : 'breached';

  if (outcome === 'breached' && lastNode) {
    if (!activeNodeIds.includes(lastNode.id)) {
      activeNodeIds.push(lastNode.id);
    }
    events.push({
      stepIndex: events.length,
      nodeId: lastNode.id,
      buildingId: lastNode.buildingId,
      label: lastNode.label,
      status: 'impact',
      action: scenario.breachOutcomeTitle,
      reason: scenario.breachOutcomeText,
    });
  } else if (outcome === 'blocked' && lastNode) {
    events.push({
      stepIndex: events.length,
      nodeId: blockedNodeId ?? lastNode.id,
      buildingId: blockingCheck?.buildingId,
      label: 'Simulation Ended — Blocked',
      status: 'stopped',
      action: scenario.blockedOutcomeTitle,
      reason: scenario.blockedOutcomeText,
    });
  }

  const repairsApplied = progress.purchasedRepairs.filter((id) =>
    scenario.keyRepairIds.includes(id)
  );

  return {
    scenarioId: scenario.id,
    villageId: village.id,
    outcome,
    events,
    simulatedEvidence,
    activeNodeIds,
    breachedNodeId,
    blockedNodeId,
    failedCheck,
    blockingCheck,
    repairsApplied,
    lesson: scenario.lesson,
    kratosLine: outcome === 'blocked' ? scenario.kratosBlocked : scenario.kratosBreach,
    biwiNote: outcome === 'blocked' ? scenario.biwiDebriefBlocked : scenario.biwiDebriefBreach,
    summaryTitle:
      outcome === 'blocked' ? scenario.blockedOutcomeTitle : scenario.breachOutcomeTitle,
    summaryText:
      outcome === 'blocked' ? scenario.blockedOutcomeText : scenario.breachOutcomeText,
  };
}

/**
 * Multi-step scenario evaluator for chained attacks (e.g., Ironroot/Lastlight finale).
 * Every weak check allows Kratos to advance or slip through a bypass path;
 * ALL checks must be safe for the village to block the full multi-step attempt.
 */
function evaluateMultiStepScenario(
  village: VillageDefinition,
  scenario: ScenarioDefinition,
  progress: VillageProgress
): ScenarioEvaluation {
  const buildingById = new Map(village.buildings.map((b) => [b.id, b]));
  const events: ReplayEvent[] = [];
  const simulatedEvidence: SimulatedEvidenceItem[] = [];
  const activeNodeIds: string[] = [];

  const firstNode = scenario.attackPath[0];
  if (firstNode) {
    activeNodeIds.push(firstNode.id);
    events.push({
      stepIndex: events.length,
      nodeId: firstNode.id,
      buildingId: firstNode.buildingId,
      label: firstNode.label,
      status: 'start',
      action: `Kratos launches a multi-step test across ${scenario.checks.length} village defenses.`,
      reason: scenario.preconditions[0] ?? 'Every defense layer is checked in sequence.',
    });
  }

  let firstFailedCheck = undefined;
  let lastBlockingCheck = undefined;
  let failedCount = 0;

  for (const check of scenario.checks) {
    const building = buildingById.get(check.buildingId);
    const buildingName = building?.name ?? check.buildingId;
    const rawValue = progress.settings[check.settingKey];
    const isSafe = rawValue === check.expectedSafeValue;
    const formattedValue = formatSettingValue(rawValue);

    simulatedEvidence.push({
      key: check.settingKey,
      label: check.evidenceLabel,
      value: formattedValue,
      status: isSafe ? 'safe' : 'weak',
      buildingName,
    });

    if (!activeNodeIds.includes(check.nodeId)) {
      activeNodeIds.push(check.nodeId);
    }

    if (isSafe) {
      lastBlockingCheck = check;
      events.push({
        stepIndex: events.length,
        nodeId: check.nodeId,
        buildingId: check.buildingId,
        label: check.ruleLabel,
        status: 'blocked',
        action: check.passAction,
        reason: check.passReason,
        evidenceKey: check.evidenceLabel,
        evidenceValue: formattedValue,
        ruleLabel: check.ruleLabel,
      });
    } else {
      failedCount += 1;
      if (!firstFailedCheck) {
        firstFailedCheck = check;
      }
      events.push({
        stepIndex: events.length,
        nodeId: check.nodeId,
        buildingId: check.buildingId,
        label: check.ruleLabel,
        status: 'breached',
        action: check.failAction,
        reason: check.failReason,
        evidenceKey: check.evidenceLabel,
        evidenceValue: formattedValue,
        ruleLabel: check.ruleLabel,
      });
    }
  }

  const outcome: 'blocked' | 'breached' = failedCount === 0 ? 'blocked' : 'breached';
  const lastNode = scenario.attackPath[scenario.attackPath.length - 1];

  if (lastNode && !activeNodeIds.includes(lastNode.id)) {
    activeNodeIds.push(lastNode.id);
  }

  events.push({
    stepIndex: events.length,
    nodeId:
      outcome === 'breached'
        ? firstFailedCheck?.nodeId ?? lastNode?.id ?? 'impact'
        : lastNode?.id ?? 'blocked',
    buildingId:
      outcome === 'breached' ? firstFailedCheck?.buildingId : lastBlockingCheck?.buildingId,
    label: outcome === 'blocked' ? 'All Layers Held' : `${failedCount} Weakness(es) Found`,
    status: outcome === 'blocked' ? 'stopped' : 'impact',
    action:
      outcome === 'blocked'
        ? scenario.blockedOutcomeTitle
        : `Kratos slipped through ${failedCount} of ${scenario.checks.length} layers.`,
    reason:
      outcome === 'blocked'
        ? scenario.blockedOutcomeText
        : `${scenario.breachOutcomeText} Fix every flagged layer and run the test again.`,
  });

  const repairsApplied = progress.purchasedRepairs.filter((id) =>
    scenario.keyRepairIds.includes(id)
  );

  return {
    scenarioId: scenario.id,
    villageId: village.id,
    outcome,
    events,
    simulatedEvidence,
    activeNodeIds,
    breachedNodeId: firstFailedCheck?.nodeId,
    blockedNodeId: outcome === 'blocked' ? lastBlockingCheck?.nodeId : undefined,
    failedCheck: firstFailedCheck,
    blockingCheck: outcome === 'blocked' ? lastBlockingCheck : undefined,
    repairsApplied,
    lesson: scenario.lesson,
    kratosLine: outcome === 'blocked' ? scenario.kratosBlocked : scenario.kratosBreach,
    biwiNote: outcome === 'blocked' ? scenario.biwiDebriefBlocked : scenario.biwiDebriefBreach,
    summaryTitle:
      outcome === 'blocked' ? scenario.blockedOutcomeTitle : scenario.breachOutcomeTitle,
    summaryText:
      outcome === 'blocked' ? scenario.blockedOutcomeText : scenario.breachOutcomeText,
  };
}

export function formatSettingValue(value: boolean | string | undefined): string {
  if (value === undefined) return 'Unknown';
  if (typeof value === 'boolean') return value ? 'Enabled' : 'Disabled';
  return value;
}

/**
 * Computes the live Security Checklist items shown beside the village map.
 * Uninspected buildings show as "Unknown" until the player inspects them,
 * rewarding exploration before launching an attack!
 */
export function buildVillageChecklist(
  village: VillageDefinition,
  progress: VillageProgress
): ChecklistItem[] {
  const items: ChecklistItem[] = [];

  for (const building of village.buildings) {
    const inspected = progress.inspectedBuildingIds.includes(building.id);
    for (const meta of building.settingsMeta) {
      const val = progress.settings[meta.key];
      const isSafe = val === meta.safeValue;
      items.push({
        id: `${building.id}:${meta.key}`,
        buildingId: building.id,
        buildingName: building.name,
        settingKey: meta.key,
        label: meta.label,
        status: !inspected ? 'unknown' : isSafe ? 'protected' : 'attention',
        currentValueLabel: inspected ? formatSettingValue(val) : 'Not inspected',
        description: meta.description,
      });
    }
  }

  return items;
}

/**
 * Picks the next scenario in the village that has not yet been stopped.
 */
export function getNextPendingScenario(
  village: VillageDefinition,
  progress: VillageProgress
): ScenarioDefinition {
  const unstopped = village.scenarios.find((s) => !progress.stoppedScenarioIds.includes(s.id));
  return unstopped ?? village.scenarios[village.scenarios.length - 1];
}

/**
 * Summarizes overall readiness counts for a village.
 */
export function getVillageReadiness(
  village: VillageDefinition,
  progress: VillageProgress
): {
  protectedCount: number;
  attentionCount: number;
  unknownCount: number;
  totalChecks: number;
  inspectedBuildings: number;
  totalBuildings: number;
  readinessLabel: string;
} {
  const checklist = buildVillageChecklist(village, progress);
  const protectedCount = checklist.filter((c) => c.status === 'protected').length;
  const attentionCount = checklist.filter((c) => c.status === 'attention').length;
  const unknownCount = checklist.filter((c) => c.status === 'unknown').length;
  const totalChecks = checklist.length;

  let readinessLabel = 'Needs Inspection';
  if (progress.secured) {
    readinessLabel = 'Scenarios Passed';
  } else if (unknownCount === 0 && attentionCount === 0) {
    readinessLabel = 'Ready to Test';
  } else if (attentionCount > 0) {
    readinessLabel = 'Weaknesses Open';
  } else if (protectedCount > 0) {
    readinessLabel = 'Partially Checked';
  }

  return {
    protectedCount,
    attentionCount,
    unknownCount,
    totalChecks,
    inspectedBuildings: progress.inspectedBuildingIds.length,
    totalBuildings: village.buildings.length,
    readinessLabel,
  };
}
