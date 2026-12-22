import assert from 'node:assert/strict';
import { VILLAGES, getNextVillageId } from '../src/data/villages/index.ts';
import {
  evaluateScenario,
  getVillageReadiness,
  buildVillageChecklist,
} from '../src/engine/scenarioEngine.ts';
import {
  createFreshSave,
  createInitialVillageProgress,
  loadSaveState,
  persistSaveState,
  SAVE_STORAGE_KEY,
} from '../src/engine/storage.ts';

console.log('Verifying WARSAIL deterministic scenario engine across all 7 villages...\n');

assert.equal(VILLAGES.length, 7, 'Must contain exactly 7 villages');

for (const village of VILLAGES) {
  const initialProg = createInitialVillageProgress(village);
  assert.ok(village.scenarios.length >= 2, `${village.name} must have >= 2 scenarios`);

  // Ensure initial checklist has at least 1 uninspected building
  const initialChecklist = buildVillageChecklist(village, initialProg);
  assert.ok(
    initialChecklist.every((c) => c.status === 'unknown'),
    `${village.name} starts with all uninspected items marked unknown`
  );

  // Verify every scenario starts BREACHED and is deterministic
  for (const scenario of village.scenarios) {
    const r1 = evaluateScenario(village, scenario, initialProg);
    const r2 = evaluateScenario(village, scenario, initialProg);
    assert.deepEqual(r1, r2, `${scenario.id} must be deterministic`);
    assert.equal(
      r1.outcome,
      'breached',
      `${village.name} / ${scenario.id} should start breached before repairs`
    );
    assert.equal(scenario.hints.length, 3, `${scenario.id} must have 3 Biwi hints`);
  }

  // Verify cosmetic upgrades NEVER block scenarios
  const cosmeticProg = createInitialVillageProgress(village);
  for (const b of village.buildings) {
    for (const r of b.repairs.filter((rep) => rep.kind === 'cosmetic')) {
      Object.assign(cosmeticProg.settings, r.changes);
      cosmeticProg.purchasedRepairs.push(r.id);
    }
  }
  for (const scenario of village.scenarios) {
    const rc = evaluateScenario(village, scenario, cosmeticProg);
    assert.equal(
      rc.outcome,
      'breached',
      `Cosmetic upgrades alone must NOT block ${scenario.id}`
    );
  }

  // Verify budget covers all security repairs (including scenario bonuses)
  const securityRepairs = village.buildings.flatMap((b) =>
    b.repairs.filter((r) => r.kind === 'security')
  );
  const totalSecurityCost = securityRepairs.reduce((sum, r) => sum + r.cost, 0);
  assert.ok(
    village.startingResources >= totalSecurityCost,
    `${village.name} startingResources (${village.startingResources}) must cover all security repairs (${totalSecurityCost})`
  );

  // Apply all real security repairs and confirm every scenario is BLOCKED and deterministic
  const fixedProg = createInitialVillageProgress(village);
  fixedProg.inspectedBuildingIds = village.buildings.map((b) => b.id);
  for (const r of securityRepairs) {
    Object.assign(fixedProg.settings, r.changes);
    fixedProg.purchasedRepairs.push(r.id);
    fixedProg.resources -= r.cost;
  }

  const readiness = getVillageReadiness(village, fixedProg);
  assert.equal(
    readiness.attentionCount,
    0,
    `${village.name} should have 0 Needs Attention items after all security repairs`
  );
  assert.equal(readiness.unknownCount, 0, `${village.name} should have 0 Unknown items after inspection`);

  for (const scenario of village.scenarios) {
    const f1 = evaluateScenario(village, scenario, fixedProg);
    const f2 = evaluateScenario(village, scenario, fixedProg);
    assert.deepEqual(f1, f2, `${scenario.id} fixed evaluation must be deterministic`);
    assert.equal(
      f1.outcome,
      'blocked',
      `${village.name} / ${scenario.id} must be blocked after applying real repairs`
    );
  }

  console.log(
    `  ✓ ${village.order}. ${village.name} (${village.scenarios.length} scenarios, security cost ${totalSecurityCost}/${village.startingResources})`
  );
}

// Specifically verify Lastlight Scenario 3 multi-step requires ALL 4 layers!
const lastlight = VILLAGES.find((v) => v.id === 'lastlight');
const finale = lastlight.scenarios.find((s) => s.id === 'll-s3');
const partialProg = createInitialVillageProgress(lastlight);
const finaleRepairs = lastlight.buildings
  .flatMap((b) => b.repairs)
  .filter((r) => finale.keyRepairIds.includes(r.id));

// Apply only first 3 of 4 layers — MUST still breach!
for (const r of finaleRepairs.slice(0, 3)) {
  Object.assign(partialProg.settings, r.changes);
}
const partialRes = evaluateScenario(lastlight, finale, partialProg);
assert.equal(
  partialRes.outcome,
  'breached',
  'Lastlight multi-step finale must still breach when 1 of 4 layers is missing!'
);

// Apply the 4th layer — MUST now block!
Object.assign(partialProg.settings, finaleRepairs[3].changes);
const fullRes = evaluateScenario(lastlight, finale, partialProg);
assert.equal(
  fullRes.outcome,
  'blocked',
  'Lastlight multi-step finale must block once all 4 layers are secured!'
);

console.log('\n  ✓ Lastlight multi-step finale: breached at 3/4 layers, blocked at 4/4 layers');

// Verify storage persistence, theme persistence, malformed save recovery, and full 7-village unlock chain
const memStore = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => (memStore.has(k) ? memStore.get(k)! : null),
    setItem: (k: string, v: string) => {
      memStore.set(k, v);
    },
    removeItem: (k: string) => {
      memStore.delete(k);
    },
  },
};

const emptyLoad = loadSaveState(VILLAGES);
assert.equal(emptyLoad.recoveredFromError, false);
assert.equal(emptyLoad.save.settings.theme, 'light');
assert.deepEqual(emptyLoad.save.unlockedVillageIds, ['patchwork']);

memStore.set(SAVE_STORAGE_KEY, '{corrupted json!!!');
const badLoad = loadSaveState(VILLAGES);
assert.equal(badLoad.recoveredFromError, true);
assert.equal(badLoad.save.currentVillageId, 'patchwork');

// Browser saves are user-editable data: forged flags must not skip campaign checks.
const forgedSave = createFreshSave(VILLAGES);
forgedSave.currentVillageId = VILLAGES[VILLAGES.length - 1].id;
forgedSave.unlockedVillageIds = VILLAGES.map((village) => village.id);
for (const village of VILLAGES) forgedSave.villages[village.id].secured = true;
forgedSave.campaignCompleted = true;
forgedSave.villages.patchwork.settings.pw_gate_default_pass = 'true';
memStore.set(SAVE_STORAGE_KEY, JSON.stringify(forgedSave));
const clampedLoad = loadSaveState(VILLAGES);
assert.deepEqual(clampedLoad.save.unlockedVillageIds, ['patchwork']);
assert.equal(clampedLoad.save.currentVillageId, 'patchwork');
assert.equal(clampedLoad.save.campaignCompleted, false);
assert.equal(clampedLoad.save.villages.patchwork.secured, false);
assert.equal(clampedLoad.save.villages.patchwork.settings.pw_gate_default_pass, false);

const fullSave = createFreshSave(VILLAGES);
fullSave.settings.theme = 'dark';
for (const village of VILLAGES) {
  assert.ok(
    fullSave.unlockedVillageIds.includes(village.id),
    `${village.name} must unlock sequentially`
  );
  const vp = fullSave.villages[village.id];
  for (const b of village.buildings) {
    vp.inspectedBuildingIds.push(b.id);
    for (const r of b.repairs.filter((x) => x.kind === 'security')) {
      Object.assign(vp.settings, r.changes);
      vp.purchasedRepairs.push(r.id);
      vp.resources -= r.cost;
    }
  }
  for (const sc of village.scenarios) {
    const res = evaluateScenario(village, sc, vp);
    assert.equal(res.outcome, 'blocked', `${village.name}/${sc.id} must block`);
    vp.stoppedScenarioIds.push(sc.id);
    vp.lastResultByScenario[sc.id] = res;
  }
  vp.secured = true;
  const next = getNextVillageId(village.id);
  if (next) fullSave.unlockedVillageIds.push(next);
}
fullSave.campaignCompleted = VILLAGES.every((v) => fullSave.villages[v.id].secured);
persistSaveState(fullSave);

const reloaded = loadSaveState(VILLAGES);
assert.equal(reloaded.recoveredFromError, false);
assert.equal(reloaded.save.settings.theme, 'dark');
assert.equal(reloaded.save.campaignCompleted, true);
assert.equal(reloaded.save.unlockedVillageIds.length, 7);

console.log('  ✓ Save recovery, tamper-resistant unlocks, theme persistence & sequential 7-village unlock chain');
console.log('\nAll WARSAIL scenario & persistence checks PASSED!');
