import React from 'react';
import { Lock, CheckCircle2, Play, X, Trophy } from 'lucide-react';
import type { SaveState, VillageDefinition, VillageId } from '../types/game';

interface VillageSelectModalProps {
  villages: VillageDefinition[];
  save: SaveState;
  onSelectVillage: (id: VillageId) => void;
  onOpenRecap: () => void;
  onClose: () => void;
}

export const VillageSelectModal: React.FC<VillageSelectModalProps> = ({
  villages,
  save,
  onSelectVillage,
  onOpenRecap,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="village-map-title">
      <div className="modal-card modal-xl">
        <div className="modal-header">
          <div>
            <span className="pill pill-teal">Campaign Map · 7 Villages</span>
            <h2 id="village-map-title">Choose a Village</h2>
          </div>
          <div className="modal-header-actions">
            {save.campaignCompleted && (
              <button type="button" className="btn btn-amber btn-sm" onClick={onOpenRecap}>
                <Trophy size={15} />
                Campaign Recap
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-icon-only"
              onClick={onClose}
              aria-label="Close village map"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="village-select-grid">
          {villages.map((v) => {
            const unlocked = save.unlockedVillageIds.includes(v.id);
            const prog = save.villages[v.id];
            const isCurrent = save.currentVillageId === v.id;
            const secured = prog.secured;

            return (
              <button
                key={v.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectVillage(v.id)}
                className={`village-card ${unlocked ? 'unlocked' : 'locked'} ${
                  isCurrent ? 'current' : ''
                } ${secured ? 'secured' : ''}`}
              >
                <div className="village-card-swatch" style={{ backgroundColor: v.palette.accent }} />
                <div className="village-card-body">
                  <div className="village-card-head">
                    <span className="village-order">Village {v.order}</span>
                    {secured ? (
                      <span className="vc-status vc-secured">
                        <CheckCircle2 size={14} /> Passed
                      </span>
                    ) : unlocked ? (
                      <span className="vc-status vc-open">
                        <Play size={12} /> {isCurrent ? 'Current' : 'Play'}
                      </span>
                    ) : (
                      <span className="vc-status vc-locked">
                        <Lock size={13} /> Locked
                      </span>
                    )}
                  </div>
                  <h3>{v.name}</h3>
                  <p className="vc-topic">{v.themeTopic}</p>
                  <div className="vc-meta">
                    <span>{v.difficultyLabel}</span>
                    <span>
                      {prog.stoppedScenarioIds.length}/{v.scenarios.length} stopped
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="modal-subnote">
          Secure each village by stopping every scenario assigned to it in order to unlock the next
          village. Unlocked villages can always be revisited and replayed.
        </p>
      </div>
    </div>
  );
};
