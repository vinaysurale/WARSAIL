import React from 'react';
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
                        <button
                          type="button"
                          className={`btn btn-xs btn-repair-action ${
                            isCosmetic ? 'btn-outline' : 'btn-primary'
                          }`}
                          disabled={!canAfford}
                          onClick={() => onApplyRepair(repair)}
                        >
                          {canAfford
                            ? isCosmetic
                              ? 'Add Decoration'
                              : 'Apply Security Fix'
                            : 'Need More Pts'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
};
