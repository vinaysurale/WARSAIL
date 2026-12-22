import React from 'react';
import { Lightbulb, ChevronDown } from 'lucide-react';
import { BiwiPortrait } from './Characters';
import type { ScenarioDefinition } from '../types/game';

interface BiwiHintDrawerProps {
  scenario: ScenarioDefinition;
  hintLevel: number;
  latestNote: string | null;
  onRevealNextHint: () => void;
  secured: boolean;
}

const HINT_STAGE_LABELS = [
  'Stage 1 · Broad Clue',
  'Stage 2 · Building / Setting',
  'Stage 3 · Exact Fix',
];

export const BiwiHintDrawer: React.FC<BiwiHintDrawerProps> = ({
  scenario,
  hintLevel,
  latestNote,
  onRevealNextHint,
  secured,
}) => {
  return (
    <section className="panel biwi-panel" aria-label="Biwi Guide and Hints">
      <div className="biwi-head">
        <BiwiPortrait size={52} mood={hintLevel > 0 ? 'hint' : 'friendly'} />
        <div className="biwi-head-text">
          <div className="biwi-name-row">
            <strong>Biwi’s Guidance</strong>
            <span className="pill pill-teal">
              {secured ? 'Village Secured' : `Next: ${scenario.title}`}
            </span>
          </div>
          <p className="biwi-latest-note">
            {latestNote ||
              (secured
                ? 'Every scenario in this village passed! Check the Village Summary or replay any village.'
                : 'Need a nudge? Reveal optional clues one stage at a time without spoiling everything at once.')}
          </p>
        </div>
      </div>

      {!secured && (
        <div className="biwi-hints-body">
          {hintLevel > 0 && (
            <div className="hint-cards">
              {scenario.hints.slice(0, hintLevel).map((hint, idx) => (
                <div key={idx} className="hint-card">
                  <span className="hint-stage-label">{HINT_STAGE_LABELS[idx]}</span>
                  <p>{hint}</p>
                </div>
              ))}
            </div>
          )}

          <div className="biwi-actions">
            <button
              type="button"
              className="btn btn-amber btn-sm"
              onClick={onRevealNextHint}
              disabled={hintLevel >= 3}
            >
              <Lightbulb size={15} />
              {hintLevel === 0
                ? 'Ask Biwi for Clue 1/3'
                : hintLevel < 3
                ? `Reveal Clue ${hintLevel + 1}/3`
                : 'All 3 Clues Shown'}
              {hintLevel < 3 && <ChevronDown size={14} />}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
