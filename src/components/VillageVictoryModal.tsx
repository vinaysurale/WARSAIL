import React from 'react';
import { Award, ArrowRight, RotateCcw, Trophy, ShieldCheck } from 'lucide-react';
import { BADGES } from '../data/badges';
import { KRATOS_EXIT_LINE, PASSED_DISCLAIMER } from '../data/story';
import type { BadgeId, VillageDefinition } from '../types/game';
import { BiwiPortrait, KratosPortrait } from './Characters';

interface VillageVictoryModalProps {
  village: VillageDefinition;
  nextVillageName: string | null;
  newlyEarnedBadges: BadgeId[];
  isCampaignComplete: boolean;
  onContinueNext: () => void;
  onReplayVillage: () => void;
  onOpenRecap: () => void;
  onClose: () => void;
}

export const VillageVictoryModal: React.FC<VillageVictoryModalProps> = ({
  village,
  nextVillageName,
  newlyEarnedBadges,
  isCampaignComplete,
  onContinueNext,
  onReplayVillage,
  onOpenRecap,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="victory-title">
      <div className="modal-card modal-lg victory-modal">
        <div className="victory-banner">
          <span className="pill pill-teal">
            <ShieldCheck size={14} /> All {village.scenarios.length} Scenarios Stopped
          </span>
          <h2 id="victory-title">{village.victoryTitle}</h2>
          <p>{village.victoryMessage}</p>
        </div>

        {/* Dramatic comic Kratos exit */}
        <div className="kratos-exit-card">
          <KratosPortrait size={74} mood="angry" className="shake-pop" />
          <div>
            <span className="quote-speaker text-purple">Kratos retreats in a puff of violet sparks:</span>
            <p className="kratos-exit-line">“{KRATOS_EXIT_LINE}”</p>
          </div>
        </div>

        <div className="victory-thanks-row">
          <BiwiPortrait size={58} mood="friendly" />
          <div>
            <strong>{village.name} thanks you!</strong>
            <p>{village.villageThankYou}</p>
          </div>
        </div>

        {newlyEarnedBadges.length > 0 && (
          <div className="victory-badges">
            <h3 className="section-mini-title">
              <Award size={15} /> Badges Awarded
            </h3>
            <div className="badge-chip-grid">
              {newlyEarnedBadges.map((bid) => {
                const badge = BADGES[bid];
                return (
                  <div
                    key={bid}
                    className="badge-award-card"
                    style={{ borderColor: badge.color }}
                  >
                    <span
                      className="badge-award-dot"
                      style={{ backgroundColor: badge.color }}
                    >
                      <Trophy size={16} color="#FFFFFF" />
                    </span>
                    <div>
                      <strong>{badge.title}</strong>
                      <small>{badge.description}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <p className="victory-disclaimer">{PASSED_DISCLAIMER}</p>

        <div className="modal-footer modal-footer-balanced">
          <button type="button" className="btn btn-ghost btn-modal-secondary" onClick={onClose}>
            Stay Here
          </button>
          <div className="modal-footer-right">
            <button type="button" className="btn btn-outline btn-modal-secondary" onClick={onReplayVillage}>
              <RotateCcw size={15} />
              Replay
            </button>
            {isCampaignComplete && !nextVillageName ? (
              <button type="button" className="btn btn-primary btn-modal-primary" onClick={onOpenRecap}>
                <Trophy size={16} />
                Campaign Recap
              </button>
            ) : nextVillageName ? (
              <button type="button" className="btn btn-primary btn-modal-primary" onClick={onContinueNext}>
                Next: {nextVillageName}
                <ArrowRight size={16} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
