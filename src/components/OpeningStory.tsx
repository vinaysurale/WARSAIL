import React, { useState } from 'react';
import { ChevronRight, SkipForward, Zap, Sparkles } from 'lucide-react';
import { OPENING_STORY_BEATS } from '../data/story';
import { BiwiPortrait, KratosPortrait } from './Characters';

interface OpeningStoryProps {
  onFinish: () => void;
}

export const OpeningStory: React.FC<OpeningStoryProps> = ({ onFinish }) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const beat = OPENING_STORY_BEATS[beatIndex];
  const isLast = beatIndex === OPENING_STORY_BEATS.length - 1;

  const isStorm = beat.mood === 'storm' || beat.mood === 'dramatic' || beat.mood === 'comic';

  return (
    <div className={`opening-screen ${isStorm ? 'opening-storm' : 'opening-calm'}`}>
      {/* Original SVG dramatic Patchwork silhouette backdrop */}
      <div className="opening-backdrop" aria-hidden="true">
        <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" className="opening-svg">
          {/* Storm clouds */}
          <g fill={isStorm ? '#4C1D95' : '#0E9F8E'} opacity={isStorm ? '0.6' : '0.2'}>
            <circle cx="200" cy="95" r="72" />
            <circle cx="285" cy="85" r="85" />
            <circle cx="385" cy="100" r="65" />
            <circle cx="840" cy="90" r="78" />
            <circle cx="945" cy="80" r="90" />
            <circle cx="1040" cy="105" r="62" />
          </g>
          {/* Hills */}
          <path d="M0 360 Q280 280 600 350 T1200 330 L1200 520 L0 520 Z" fill="#1D2F54" opacity="0.45" />
          {/* Damaged Patchwork cottages silhouette */}
          <g fill="#13203B">
            <rect x="140" y="340" width="90" height="85" rx="8" />
            <polygon points="125,345 185,295 245,345" />
            <rect x="172" y="382" width="26" height="43" rx="6" fill={isStorm ? '#F59E0B' : '#0E9F8E'} opacity="0.65" />
            {/* Leaning Login Gate */}
            <g transform="translate(530, 315) rotate(-3)">
              <rect x="0" y="15" width="38" height="90" rx="6" />
              <rect x="102" y="15" width="38" height="90" rx="6" />
              <rect x="28" y="35" width="84" height="32" rx="6" />
              <polygon points="-8,18 19,-18 46,18" />
              <polygon points="94,18 121,-18 148,18" />
            </g>
            {/* Watchtower */}
            <rect x="930" y="265" width="58" height="150" rx="8" />
            <polygon points="915,270 959,220 1003,270" />
            <circle cx="959" cy="298" r="10" fill={isStorm ? '#E14D43' : '#FDE047'} />
          </g>
          {/* Ground */}
          <rect x="0" y="420" width="1200" height="100" fill="#13203B" />
          {/* Flickering lanterns */}
          <circle cx="310" cy="400" r="8" fill={isStorm ? '#E14D43' : '#FDE047'} opacity="0.8" />
          <circle cx="470" cy="402" r="8" fill="#FDE047" opacity={isStorm ? '0.25' : '0.9'} />
          <circle cx="770" cy="398" r="8" fill={isStorm ? '#F59E0B' : '#FDE047'} opacity="0.85" />
          {isStorm && (
            <path
              d="M610 110 L585 180 L618 180 L590 250"
              stroke="#DDD6FE"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.7"
            />
          )}
        </svg>
      </div>

      <div className="opening-header">
        <span className="pill pill-purple">
          {isStorm ? <Zap size={14} /> : <Sparkles size={14} />}
          Prologue · Patchwork Village
        </span>
        <button type="button" className="btn btn-outline btn-sm opening-skip" onClick={onFinish}>
          <SkipForward size={15} />
          Skip to Village
        </button>
      </div>

      <div className="opening-dialog-shell">
        <div className={`comic-dialog-card speaker-${beat.speaker}`}>
          <div className="comic-dialog-avatar">
            {beat.speaker === 'kratos' ? (
              <KratosPortrait size={92} mood={beat.mood === 'comic' ? 'smug' : 'angry'} />
            ) : beat.speaker === 'biwi' ? (
              <BiwiPortrait size={92} mood="friendly" />
            ) : (
              <div className="narrator-emblem" aria-hidden="true">
                {isStorm ? <Zap size={38} /> : <Sparkles size={38} />}
              </div>
            )}
          </div>

          <div className="comic-dialog-body">
            <div className="comic-speaker-name">{beat.speakerName}</div>
            <p className="comic-speaker-text">{beat.text}</p>

            <div className="comic-dialog-footer">
              <div className="beat-dots" aria-label={`Story step ${beatIndex + 1} of ${OPENING_STORY_BEATS.length}`}>
                {OPENING_STORY_BEATS.map((b, idx) => (
                  <span
                    key={b.id}
                    className={`beat-dot ${idx === beatIndex ? 'active' : idx < beatIndex ? 'done' : ''}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => (isLast ? onFinish() : setBeatIndex((i) => i + 1))}
              >
                {isLast ? 'Enter Patchwork' : 'Next'}
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
