import React, { useEffect, useState } from 'react';
import {
  Play,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Info,
  Wrench,
  BookOpen,
} from 'lucide-react';
import type { ScenarioDefinition, ScenarioEvaluation, VillageDefinition } from '../types/game';
import { KratosPortrait } from './Characters';

interface AttackPathPanelProps {
  village: VillageDefinition;
  scenario: ScenarioDefinition;
  evaluation: ScenarioEvaluation | null;
  isLiveAttack: boolean;
  liveStepIndex: number;
  reducedMotion: boolean;
  onSelectBuilding: (buildingId: string) => void;
  onRetestAttack: () => void;
  canRetest: boolean;
}

/**
 * Signature CS Showcase Component:
 * Visualizes the deterministic game-state chain (e.g. Account setting → Login Gate → Village service),
 * animates through nodes during live attacks and manual replays, and displays labeled
 * in-game simulated evidence + exact repair impact + plain-language lesson.
 */
export const AttackPathPanel: React.FC<AttackPathPanelProps> = ({
  village,
  scenario,
  evaluation,
  isLiveAttack,
  liveStepIndex,
  reducedMotion,
  onSelectBuilding,
  onRetestAttack,
  canRetest,
}) => {
  const [replayIndex, setReplayIndex] = useState<number>(-1);
  const [isReplaying, setIsReplaying] = useState(false);

  // Reset manual replay when scenario or result updates
  useEffect(() => {
    setIsReplaying(false);
    setReplayIndex(-1);
  }, [scenario.id, evaluation?.outcome, evaluation?.repairsApplied.join(',')]);

  // Step-through replay timer
  useEffect(() => {
    if (!isReplaying || !evaluation) return;
    if (replayIndex >= evaluation.events.length - 1) {
      setIsReplaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => {
        setReplayIndex((idx) => idx + 1);
      },
      reducedMotion ? 180 : 620
    );
    return () => window.clearTimeout(timer);
  }, [isReplaying, replayIndex, evaluation, reducedMotion]);

  const startReplay = () => {
    if (!evaluation) return;
    setReplayIndex(0);
    setIsReplaying(true);
  };

  const activeStepIdx = isLiveAttack
    ? liveStepIndex
    : replayIndex >= 0
    ? replayIndex
    : evaluation
    ? evaluation.events.length - 1
    : -1;

  const getNodeStatus = (
    nodeId: string,
    nodeIdx: number
  ): 'idle' | 'active' | 'launched' | 'breached' | 'blocked' | 'shielded' | 'impact' => {
    if (!evaluation || activeStepIdx < 0) return 'idle';
    const isFinished = !isLiveAttack && replayIndex < 0;
    const seen = evaluation.events.slice(0, activeStepIdx + 1).filter((e) => e.nodeId === nodeId);
    if (seen.length > 0) {
      const latest = seen[seen.length - 1];
      if (latest.status === 'blocked' || latest.status === 'stopped') return 'blocked';
      if (latest.status === 'breached') return 'breached';
      if (latest.status === 'impact') return 'impact';
      if (latest.status === 'start') return isFinished || activeStepIdx > 0 ? 'launched' : 'active';
      return 'active';
    }

    // For completed evaluations, give downstream nodes crystal-clear causal labels
    if (isFinished) {
      const node = scenario.attackPath[nodeIdx];
      if (node?.buildingId) {
        const sameBuildingEv = evaluation.events.find(
          (e) =>
            e.buildingId === node.buildingId &&
            (e.status === 'blocked' || e.status === 'breached')
        );
        if (sameBuildingEv?.status === 'blocked') return 'blocked';
        if (sameBuildingEv?.status === 'breached') return 'breached';
      }
      if (evaluation.outcome === 'blocked') return 'shielded';
      if (evaluation.outcome === 'breached') return 'breached';
    }

    return 'idle';
  };

  const repairTitlesApplied = evaluation
    ? evaluation.repairsApplied
        .map((rid) =>
          village.buildings
            .flatMap((b) => b.repairs)
            .find((r) => r.id === rid)?.title
        )
        .filter((t): t is string => Boolean(t))
    : [];

  return (
    <section className="panel attack-path-panel" aria-label="Attack Path and Replay">
      <div className="ap-header">
        <div>
          <div className="ap-title-row">
            <h2 className="panel-title">Attack Path &amp; Replay</h2>
            <span className="pill pill-navy">In-Game Simulated Evidence</span>
            {scenario.isMultiStep && (
              <span className="pill pill-purple">Multi-Step Finale</span>
            )}
          </div>
          <p className="panel-subtitle">
            Scenario: <strong>{scenario.title}</strong> — {scenario.summary}
          </p>
        </div>

        <div className="ap-controls">
          {evaluation && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={startReplay}
              disabled={isLiveAttack}
            >
              <Play size={14} />
              {isReplaying ? 'Replaying...' : 'Replay Timeline'}
            </button>
          )}
          {canRetest && evaluation && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onRetestAttack}
              disabled={isLiveAttack}
            >
              <RotateCcw size={14} />
              Retest Scenario
            </button>
          )}
        </div>
      </div>

      {/* Node Chain Visualization */}
      <div className="ap-chain-scroll" role="list" aria-label="Simulated attack path chain">
        {scenario.attackPath.map((node, idx) => {
          const status = getNodeStatus(node.id, idx);
          const clickable = Boolean(node.buildingId);
          return (
            <React.Fragment key={node.id}>
              <button
                type="button"
                role="listitem"
                disabled={!clickable}
                onClick={() => node.buildingId && onSelectBuilding(node.buildingId)}
                className={`ap-node ap-node-${status} ${clickable ? 'ap-node-clickable' : ''}`}
                title={node.detail}
              >
                <span className="ap-node-kind">{node.kind.toUpperCase()}</span>
                <strong className="ap-node-label">{node.label}</strong>
                <span className="ap-node-state">
                  {status === 'blocked'
                    ? 'BLOCKED'
                    : status === 'shielded'
                    ? 'UNREACHED · SAFE'
                    : status === 'breached'
                    ? 'PASSED / WEAK'
                    : status === 'impact'
                    ? 'IMPACTED'
                    : status === 'launched'
                    ? 'TEST SENT'
                    : status === 'active'
                    ? 'CHECKING'
                    : 'PENDING'}
                </span>
              </button>
              {idx < scenario.attackPath.length - 1 && (
                <ArrowRight
                  size={18}
                  className={`ap-arrow ap-arrow-${status}`}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {!evaluation ? (
        <div className="ap-empty">
          <Info size={18} />
          <span>
            Investigate the map, complete the field work orders, and trace the route. Press{' '}
            <strong>Ready for Attack</strong> only when you want Kratos to run this simulated test.
            The attack never starts automatically.
          </span>
        </div>
      ) : (
        <div className="ap-details-grid">
          {/* Outcome & Kratos Reaction */}
          <div
            className={`ap-outcome-card ${
              evaluation.outcome === 'blocked' ? 'outcome-blocked' : 'outcome-breached'
            }`}
          >
            <div className="ap-outcome-head">
              {evaluation.outcome === 'blocked' ? (
                <ShieldCheck size={24} className="status-text-protected" />
              ) : (
                <ShieldAlert size={24} className="status-text-attention" />
              )}
              <div>
                <div className="ap-outcome-kicker">
                  {evaluation.outcome === 'blocked'
                    ? 'DEFENSE HELD · DETERMINISTIC PASS'
                    : 'WEAKNESS OPEN · DETERMINISTIC BREACH'}
                </div>
                <h3>{evaluation.summaryTitle}</h3>
              </div>
            </div>
            <p className="ap-outcome-text">{evaluation.summaryText}</p>

            <div className="kratos-inline-quote">
              <KratosPortrait
                size={46}
                mood={evaluation.outcome === 'blocked' ? 'angry' : 'smug'}
              />
              <div>
                <span className="quote-speaker">Kratos says:</span>
                <p>“{evaluation.kratosLine}”</p>
              </div>
            </div>
          </div>

          {/* Simulated Evidence & Repair Impact */}
          <div className="ap-evidence-card">
            <h3 className="section-mini-title">In-Game Simulated Evidence</h3>
            <ul className="evidence-list">
              {evaluation.simulatedEvidence.map((ev) => (
                <li key={ev.key} className={`evidence-row ev-${ev.status}`}>
                  <div>
                    <code>{ev.label}</code>
                    <span className="ev-building">{ev.buildingName}</span>
                  </div>
                  <span className={`setting-pill ${ev.status === 'safe' ? 'pill-teal' : 'pill-coral'}`}>
                    {ev.value}
                  </span>
                </li>
              ))}
            </ul>

            <div className="repair-impact-box">
              <Wrench size={15} />
              <div>
                <strong>Repair Impact:</strong>{' '}
                {repairTitlesApplied.length > 0
                  ? `${repairTitlesApplied.join(', ')} changed the scenario state.`
                  : 'No security repair for this scenario has been applied yet.'}
              </div>
            </div>

            <div className="lesson-box">
              <BookOpen size={15} />
              <div>
                <strong>Plain-Language Lesson:</strong> {evaluation.lesson}
              </div>
            </div>
          </div>

          {/* Replay Timeline */}
          <div className="ap-timeline-card">
            <h3 className="section-mini-title">Replay Timeline</h3>
            <ol className="timeline-list">
              {evaluation.events.map((ev, idx) => {
                const visible = idx <= activeStepIdx;
                return (
                  <li
                    key={ev.stepIndex}
                    className={`timeline-item tl-${ev.status} ${
                      visible ? 'tl-visible' : 'tl-dimmed'
                    }`}
                  >
                    <span className="tl-step-num">{idx + 1}</span>
                    <div className="tl-body">
                      <div className="tl-head">
                        <strong>{ev.label}</strong>
                        <span className="tl-status-badge">{ev.status.toUpperCase()}</span>
                      </div>
                      <p>{ev.action}</p>
                      <small>{ev.reason}</small>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
};
