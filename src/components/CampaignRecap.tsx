import React from 'react';
import { Trophy, Award, CheckCircle2, Map, RotateCcw, BookOpen } from 'lucide-react';
import { BADGES, BADGE_ORDER } from '../data/badges';
import { KRATOS_EXIT_LINE, PASSED_DISCLAIMER } from '../data/story';
import type { SaveState, VillageDefinition, VillageId } from '../types/game';
import { BiwiPortrait, KratosPortrait } from './Characters';

interface CampaignRecapProps {
  villages: VillageDefinition[];
  save: SaveState;
  onReplayVillage: (id: VillageId) => void;
  onOpenVillageSelect: () => void;
  onOpenReset: () => void;
  onOpenHowItWorks: () => void;
}

export const CampaignRecap: React.FC<CampaignRecapProps> = ({
  villages,
  save,
  onReplayVillage,
  onOpenVillageSelect,
  onOpenReset,
  onOpenHowItWorks,
}) => {
  const totalScenarios = villages.reduce((sum, v) => sum + v.scenarios.length, 0);
  const currentlyStoppedCount = villages.reduce(
    (sum, v) => sum + save.villages[v.id].stoppedScenarioIds.length,
    0
  );
  const securedCount = villages.filter((v) => save.villages[v.id].secured).length;

  return (
    <div className="recap-screen">
      <div className="recap-container">
        <div className="recap-hero">
          <div className="recap-hero-avatars">
            <BiwiPortrait size={78} mood="friendly" />
            <Trophy size={48} className="text-amber" />
            <KratosPortrait size={78} mood="angry" />
          </div>
          <span className="pill pill-teal">Campaign Complete · All 7 Villages</span>
          <h1>WARSAIL Victory Recap</h1>
          <p className="recap-kratos-quote">
            Final word from Kratos: <strong>“{KRATOS_EXIT_LINE}”</strong>
          </p>

          <div className="recap-stats-row">
            <div className="recap-stat-tile">
              <strong>
                {securedCount}/{villages.length}
              </strong>
              <span>Villages Passed</span>
            </div>
            <div className="recap-stat-tile">
              <strong>
                {currentlyStoppedCount}/{totalScenarios}
              </strong>
              <span>Scenarios Stopped</span>
            </div>
            <div className="recap-stat-tile">
              <strong>{save.earnedBadges.length}</strong>
              <span>Badges Earned</span>
            </div>
            <div className="recap-stat-tile">
              <strong>{save.totalAttempts}</strong>
              <span>Simulations Run</span>
            </div>
          </div>
        </div>

        <section className="panel recap-section">
          <h2>
            <Award size={20} /> Earned Badges
          </h2>
          <div className="recap-badges-grid">
            {BADGE_ORDER.map((bid) => {
              const badge = BADGES[bid];
              const earned = save.earnedBadges.includes(bid);
              return (
                <div
                  key={bid}
                  className={`recap-badge-card ${earned ? 'earned' : 'locked'}`}
                  style={earned ? { borderColor: badge.color } : undefined}
                >
                  <span
                    className="badge-award-dot"
                    style={{ backgroundColor: earned ? badge.color : '#94A3B8' }}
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
        </section>

        <section className="panel recap-section">
          <h2>
            <CheckCircle2 size={20} /> Lessons Learned Across Seven Villages
          </h2>
          <div className="recap-lessons-grid">
            {villages.map((v) => (
              <div key={v.id} className="recap-lesson-card">
                <div className="recap-lesson-head">
                  <strong>
                    {v.order}. {v.name}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-xs btn-outline"
                    onClick={() => onReplayVillage(v.id)}
                  >
                    Replay
                  </button>
                </div>
                <span className="vc-topic">{v.themeTopic}</span>
                <ul>
                  {v.scenarios.map((s) => (
                    <li key={s.id}>{s.lesson}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <p className="victory-disclaimer">{PASSED_DISCLAIMER}</p>

        <div className="recap-actions">
          <button type="button" className="btn btn-primary" onClick={onOpenVillageSelect}>
            <Map size={16} />
            Explore / Replay Villages
          </button>
          <button type="button" className="btn btn-outline" onClick={onOpenHowItWorks}>
            <BookOpen size={16} />
            How This Simulation Works
          </button>
          <button type="button" className="btn btn-coral" onClick={onOpenReset}>
            <RotateCcw size={16} />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
};
