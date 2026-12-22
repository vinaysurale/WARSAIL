import React from 'react';
import { Swords, X, ShieldCheck, AlertTriangle, HelpCircle } from 'lucide-react';
import type { ScenarioDefinition, VillageDefinition } from '../types/game';
import { KratosPortrait } from './Characters';

interface ReadyConfirmModalProps {
  village: VillageDefinition;
  scenario: ScenarioDefinition;
  protectedCount: number;
  attentionCount: number;
  unknownCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ReadyConfirmModal: React.FC<ReadyConfirmModalProps> = ({
  village,
  scenario,
  protectedCount,
  attentionCount,
  unknownCount,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ready-modal-title">
      <div className="modal-card modal-md">
        <div className="modal-header">
          <div className="modal-title-group">
            <KratosPortrait size={52} mood="smug" />
            <div>
              <span className="pill pill-purple">Simulated Attack Confirmation</span>
              <h2 id="ready-modal-title">Ready for Kratos’s Test?</h2>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onCancel}
            aria-label="Cancel"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-text">
          <strong>{village.name}</strong> — Scenario {scenario.order} of {village.scenarios.length}:{' '}
          <strong>{scenario.title}</strong>
        </p>

        <blockquote className="kratos-quote-box">“{scenario.kratosIntro}”</blockquote>

        <div className="confirm-readiness-grid">
          <div className="readiness-box rb-teal">
            <ShieldCheck size={18} />
            <strong>{protectedCount}</strong>
            <span>Protected</span>
          </div>
          <div className="readiness-box rb-coral">
            <AlertTriangle size={18} />
            <strong>{attentionCount}</strong>
            <span>Needs Attention</span>
          </div>
          <div className="readiness-box rb-amber">
            <HelpCircle size={18} />
            <strong>{unknownCount}</strong>
            <span>Unknown</span>
          </div>
        </div>

        <p className="modal-subnote">
          You can still test now to see what Kratos tries in this safe simulation—or go back to
          inspect and repair first. Attacks never start until you press launch.
        </p>

        <div className="modal-footer modal-footer-balanced">
          <button type="button" className="btn btn-outline btn-modal-secondary" onClick={onCancel}>
            Keep Preparing
          </button>
          <button type="button" className="btn btn-coral btn-modal-primary" onClick={onConfirm}>
            <Swords size={16} />
            Launch Attack
          </button>
        </div>
      </div>
    </div>
  );
};
