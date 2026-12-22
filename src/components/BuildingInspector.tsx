import React, { useState } from 'react';
import {
  Wrench,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Coins,
  Undo2,
  X,
} from 'lucide-react';
import { BUILDING_ROLES } from '../data/buildings';
import type {
  RepairOption,
  ScenarioDefinition,
  VillageBuildingPlacement,
  VillageProgress,
} from '../types/game';
import { formatSettingValue } from '../engine/scenarioEngine';

function parseWorkOrderValue(value: string): boolean | string {
  const normalized = value.trim().toLowerCase();
  if (['enabled', 'true', 'yes', 'on'].includes(normalized)) return true;
  if (['disabled', 'false', 'no', 'off'].includes(normalized)) return false;
  return value.trim();
}

interface BuildingInspectorProps {
  building: VillageBuildingPlacement | null;
  progress: VillageProgress;
  scenarios: ScenarioDefinition[];
  onClose: () => void;
  onApplyRepair: (repair: RepairOption) => void;
  onRefundCosmetic: (repair: RepairOption) => void;
}

export const BuildingInspector: React.FC<BuildingInspectorProps> = ({
  building,
  progress,
  scenarios,
  onClose,
  onApplyRepair,
  onRefundCosmetic,
}) => {
  const [workbenchId, setWorkbenchId] = useState<string | null>(null);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [draftRule, setDraftRule] = useState<string>('');
  const [workbenchMessage, setWorkbenchMessage] = useState<string | null>(null);

  if (!building) {
    return (
      <section className="panel inspector-empty" aria-label="Building Inspector">
        <div className="empty-icon-ring">
          <Shield size={28} />
        </div>
        <h3>Select a Building to Inspect</h3>
        <p>
          Click any chunky building on the 2D village map—or choose a row in the Security Checklist—to
          inspect its role, current settings, scenario impact, and available repairs.
        </p>
      </section>
    );
  }

  const roleDef = BUILDING_ROLES[building.role];
  const affectedScenarios = scenarios.filter(
    (s) =>
      s.targetBuildingId === building.id ||
      s.checks.some((c) => c.buildingId === building.id)
  );
  const ruleChoices = [...new Set(scenarios.flatMap((scenario) => scenario.checks.map((check) => check.ruleLabel)))];

  const beginWorkOrder = (repair: RepairOption) => {
    setWorkbenchId(repair.id);
    setDraftValues({});
    setDraftRule('');
    setWorkbenchMessage(Object.keys(repair.changes).length ? null : 'This work order has no configurable security rule.');
  };

  const submitWorkOrder = (repair: RepairOption) => {
    const entries = Object.entries(repair.changes);
    const matchingChecks = scenarios
      .flatMap((scenario) => scenario.checks)
      .filter((check) => Object.hasOwn(repair.changes, check.settingKey));
    const settingConfigured = entries.every(([key, value]) => parseWorkOrderValue(draftValues[key] ?? '') === value);
    const ruleConfigured = matchingChecks.length === 0 || matchingChecks.some((check) => draftRule === check.ruleLabel);

    if (!entries.length || entries.some(([key]) => !draftValues[key]) || !draftRule) {
      setWorkbenchMessage('Complete both investigation steps before submitting the work order.');
      return;
    }
    if (!settingConfigured || !ruleConfigured) {
      setWorkbenchMessage('That configuration does not close this route yet. Recheck the setting and attack path, then revise your work order.');
      return;
    }

    setWorkbenchMessage(null);
    setWorkbenchId(null);
    onApplyRepair(repair);
  };

  return (
    <section className="panel inspector-panel" aria-label={`Inspecting ${building.name}`}>
      <div className="inspector-header">
        <div>
          <span
            className="role-pill"
            style={{ backgroundColor: roleDef.color, color: '#FFFFFF' }}
          >
            {roleDef.name} · {roleDef.concept}
          </span>
          <h2 className="inspector-title">{building.name}</h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-icon-only"
          onClick={onClose}
          aria-label="Close inspector"
        >
          <X size={16} />
        </button>
      </div>

      <p className="inspector-purpose">{building.localPurpose}</p>

      <div className="inspector-section">
        <h3 className="section-mini-title">Current Fictional Settings</h3>
        <div className="settings-list">
          {building.settingsMeta.map((meta) => {
            const val = progress.settings[meta.key];
            const isSafe = val === meta.safeValue;
            return (
              <div
                key={meta.key}
                className={`setting-card ${isSafe ? 'setting-safe' : 'setting-weak'}`}
              >
                <div className="setting-card-head">
                  {isSafe ? (
                    <CheckCircle2 size={16} className="status-text-protected" />
                  ) : (
                    <AlertTriangle size={16} className="status-text-attention" />
                  )}
                  <strong>{meta.label}</strong>
                  <span className={`setting-pill ${isSafe ? 'pill-teal' : 'pill-coral'}`}>
                    {isSafe ? 'Protected' : 'Needs Attention'} · {formatSettingValue(val)}
                  </span>
                </div>
                <p className="setting-desc">{meta.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {affectedScenarios.length > 0 && (
        <div className="inspector-section">
          <h3 className="section-mini-title">How This Building Affects Scenarios</h3>
          <div className="scenario-impact-list">
            {affectedScenarios.map((sc) => {
              const stopped = progress.stoppedScenarioIds.includes(sc.id);
              return (
                <div key={sc.id} className="scenario-impact-chip">
                  <span className={`dot ${stopped ? 'dot-teal' : 'dot-coral'}`} />
                  <span>
                    <strong>{sc.title}</strong> — {stopped ? 'Stopped' : 'Active Check'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="inspector-section">
        <div className="repairs-header-row">
          <h3 className="section-mini-title">Repairs &amp; Upgrades</h3>
          <span className="budget-pill">
            <Coins size={13} /> {progress.resources} pts left
          </span>
        </div>

        {building.repairs.length === 0 ? (
          <div className="no-repairs-note">
            This building is already configured cleanly for this village’s scenarios. No repairs needed here!
          </div>
        ) : (
          <div className="repair-list">
            {[...building.repairs]
              .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'security' ? -1 : 1))
              .map((repair) => {
                const purchased = progress.purchasedRepairs.includes(repair.id);
                const canAfford = progress.resources >= repair.cost;
                const isCosmetic = repair.kind === 'cosmetic';

                return (
                  <div
                    key={repair.id}
                    className={`repair-card ${
                      purchased ? 'repair-done' : isCosmetic ? 'repair-cosmetic' : 'repair-security'
                    }`}
                  >
                    <div className="repair-top">
                      <div className="repair-title-row">
                        {isCosmetic ? (
                          <Sparkles size={16} className="text-amber" />
                        ) : (
                          <Wrench size={16} className="text-teal" />
                        )}
                        <strong>{repair.title}</strong>
                      </div>
                      <span className="repair-cost-tag">
                        {purchased ? 'Applied' : `${repair.cost} pts`}
                      </span>
                    </div>

                    <p className="repair-desc">{repair.description}</p>
                    <div className="repair-bottom">
                      <span
                        className={`impact-tag ${
                          isCosmetic ? 'impact-cosmetic' : 'impact-security'
                        }`}
                      >
                        {repair.impactTag}
                      </span>

                      {purchased ? (
                        isCosmetic ? (
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost btn-repair-action"
                            onClick={() => onRefundCosmetic(repair)}
                            title="Reclaim cosmetic upgrade points"
                          >
                            <Undo2 size={13} /> Reclaim {repair.cost} pts
                          </button>
                        ) : (
                          <span className="applied-badge">
                            <CheckCircle2 size={14} /> Active Fix
                          </span>
                        )
                      ) : (
                        isCosmetic ? (
                          <button
                            type="button"
                            className="btn btn-xs btn-repair-action btn-outline"
                            disabled={!canAfford}
                            onClick={() => onApplyRepair(repair)}
                          >
                            {canAfford ? 'Add Decoration' : 'Need More Pts'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-xs btn-repair-action btn-primary"
                            disabled={!canAfford}
                            onClick={() => beginWorkOrder(repair)}
                          >
                            {canAfford ? 'Open Workbench' : 'Need More Pts'}
                          </button>
                        )
                      )}
                    </div>
                    {!purchased && !isCosmetic && workbenchId === repair.id && (
                      <div className="repair-workbench" aria-label={`Configure ${repair.title}`}>
                        <div className="workbench-heading">
                          <span className="workbench-step">FIELD WORK ORDER · 3 TASKS</span>
                          <strong>Read evidence. Trace the rule. Configure defense.</strong>
                          <div className="workbench-task-rail" aria-label="Work order steps">
                            <span><b>01</b> Read evidence</span><i />
                            <span><b>02</b> Trace rule</span><i />
                            <span><b>03</b> Set value</span>
                          </div>
                        </div>
                        {Object.entries(repair.changes).map(([key]) => {
                          const currentValue = progress.settings[key];
                          const matchingCheck = scenarios.flatMap((scenario) => scenario.checks).find((check) => check.settingKey === key);
                          const owningScenario = scenarios.find((scenario) => scenario.checks.some((check) => check.settingKey === key));
                          return (
                            <div className="workbench-evidence" key={key}>
                              <span className="workbench-evidence-label">SIMULATED CASE FILE · {owningScenario?.title ?? 'Village security review'}</span>
                              <code>{matchingCheck?.evidenceLabel ?? key} = {formatSettingValue(currentValue)}</code>
                              <p>{matchingCheck?.failReason ?? 'Review the setting and the attack path before choosing a repair.'}</p>
                            </div>
                          );
                        })}
                        <label className="workbench-field">
                          <span>Task 2 · Which simulated rule does this work order address?</span>
                          <small>Trace the path from Kratos to the village asset, then identify its gate.</small>
                          <select value={draftRule} onChange={(event) => { setDraftRule(event.target.value); setWorkbenchMessage(null); }}>
                            <option value="">Choose the rule…</option>
                            {ruleChoices.map((rule) => <option key={rule} value={rule}>{rule}</option>)}
                          </select>
                        </label>
                        {Object.entries(repair.changes).map(([key]) => {
                          const meta = building.settingsMeta.find((item) => item.key === key);
                          return (
                            <label className="workbench-field" key={`setting-${key}`}>
                              <span>Task 3 · Enter the proposed state for “{meta?.label ?? 'Security setting'}”</span>
                              <small>{meta?.description ?? 'Choose the safer configuration for this village.'} Type ENABLED or DISABLED; use the case file to decide.</small>
                              <input
                                type="text"
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="Type ENABLED or DISABLED"
                                value={draftValues[key] ?? ''}
                                onChange={(event) => {
                                  setDraftValues((current) => ({ ...current, [key]: event.target.value }));
                                  setWorkbenchMessage(null);
                                }}
                              />
                            </label>
                          );
                        })}
                        {workbenchMessage && <p className="workbench-feedback" role="status">{workbenchMessage}</p>}
                        <div className="workbench-actions">
                          <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setWorkbenchId(null); setWorkbenchMessage(null); }}>Cancel</button>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => submitWorkOrder(repair)}>Verify Work Order · {repair.cost} pts</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
};


