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
  const [draftCommand, setDraftCommand] = useState('');
  const [draftReason, setDraftReason] = useState('');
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

  const beginWorkOrder = (repair: RepairOption) => {
    setWorkbenchId(repair.id);
    setDraftValues({});
    setDraftRule('');
    setDraftCommand('');
    setDraftReason('');
    setWorkbenchMessage(Object.keys(repair.changes).length ? null : 'This work order has no configurable security rule.');
  };

  const submitWorkOrder = (repair: RepairOption) => {
    const entries = Object.entries(repair.changes);
    const matchingChecks = scenarios
      .flatMap((scenario) => scenario.checks)
      .filter((check) => Object.hasOwn(repair.changes, check.settingKey));
    const clean = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const settingConfigured = entries.every(([key, value]) => {
      const answer = clean(draftValues[key] ?? '');
      if (typeof value === 'boolean') return answer === (value ? 'enabled' : 'disabled') || answer === String(value);
      return answer === clean(String(value));
    });
    const ruleConfigured = matchingChecks.length === 0 || matchingChecks.some((check) => {
      const routeLabel = scenarios.flatMap((scenario) => scenario.attackPath).find((node) => node.id === check.nodeId)?.label;
      return clean(draftRule) === clean(check.ruleLabel) || (routeLabel ? clean(draftRule) === clean(routeLabel) : false);
    });
    const expectedCommand = entries.map(([key, value]) => `warsailctl config set ${key} ${typeof value === 'boolean' ? (value ? 'enabled' : 'disabled') : String(value)}`).join('\n');
    const commandConfigured = clean(draftCommand) === clean(expectedCommand);
    const reasonHasDetail = draftReason.trim().split(/\s+/).filter(Boolean).length >= 5;

    if (!entries.length || entries.some(([key]) => !draftValues[key]?.trim()) || !draftRule.trim() || !draftCommand.trim() || !draftReason.trim()) {
      setWorkbenchMessage('Finish each task: identify the rule, enter a setting, write the command, and explain your reasoning.');
      return;
    }
    if (!ruleConfigured || !settingConfigured || !commandConfigured || !reasonHasDetail) {
      setWorkbenchMessage(!ruleConfigured ? 'That rule does not match the evidence path. Trace the setting check again.' : !settingConfigured ? 'That setting would leave the weakness open. Recheck the evidence before changing it.' : !commandConfigured ? 'The simulated command does not match your proposed setting. Check its key and value.' : 'Add at least five words explaining why your change closes this route.');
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
                          <span className="workbench-step">FIELD ENGINEER · LIVE CONFIGURATION</span>
                          <strong>Read the evidence. Make the change. Prove it.</strong>
                          <p>This is a fictional lab. Nothing is sent to a real machine. The village only updates after your written work order passes verification.</p>
                        </div>
                        {Object.keys(repair.changes).map((key) => {
                          const meta = building.settingsMeta.find((item) => item.key === key);
                          return (
                            <label className="workbench-field" key={key}>
                              <span>Task 2 · Set {meta?.label ?? 'the security setting'}</span>
                              <small>{meta?.description ?? 'Choose the safer configuration for this village.'}</small>
                              <input
                                type="text"
                                value={draftValues[key] ?? ''}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="Type ENABLED or DISABLED"
                                onChange={(event) => {
                                  setDraftValues((current) => ({ ...current, [key]: event.target.value }));
                                  setWorkbenchMessage(null);
                                }}
                              />
                            </label>
                          );
                        })}
                        <label className="workbench-field">
                          <span>Task 1 · Name the rule this evidence points to</span>
                          <small>Read the attack path and type the rule label exactly as it appears there.</small>
                          <input type="text" autoComplete="off" spellCheck={false} placeholder="Type the rule label" value={draftRule} onChange={(event) => { setDraftRule(event.target.value); setWorkbenchMessage(null); }} />
                        </label>
                        <label className="workbench-field">
                          <span>Task 3 · Write the simulated config command</span>
                          <small>Use: warsailctl config set &lt;setting-key&gt; &lt;value&gt;. This command only runs in the game simulation.</small>
                          <input type="text" autoComplete="off" spellCheck={false} placeholder="warsailctl config set …" value={draftCommand} onChange={(event) => { setDraftCommand(event.target.value); setWorkbenchMessage(null); }} />
                        </label>
                        <label className="workbench-field">
                          <span>Task 4 · Explain why this closes the route</span>
                          <small>Use the evidence. Write at least five words in your own words.</small>
                          <textarea rows={3} value={draftReason} placeholder="The attacker cannot … because …" onChange={(event) => { setDraftReason(event.target.value); setWorkbenchMessage(null); }} />
                        </label>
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

