import React from 'react';
import {
  Map,
  Shield,
  Coins,
  BookOpen,
  Settings,
  Swords,
  Volume2,
  VolumeX,
  Trophy,
  Sun,
  Moon,
} from 'lucide-react';
import type { ThemeMode, VillageDefinition, VillageProgress } from '../types/game';

interface TopHudProps {
  village: VillageDefinition;
  progress: VillageProgress;
  readinessLabel: string;
  securedVillagesCount: number;
  totalVillages: number;
  badgeCount: number;
  soundEnabled: boolean;
  theme: ThemeMode;
  onReadyForAttack: () => void;
  onOpenVillageSelect: () => void;
  onOpenHowItWorks: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
  onViewVictory: () => void;
  attackRunning: boolean;
}

export const TopHud: React.FC<TopHudProps> = ({
  village,
  progress,
  readinessLabel,
  securedVillagesCount,
  totalVillages,
  badgeCount,
  soundEnabled,
  theme,
  onReadyForAttack,
  onOpenVillageSelect,
  onOpenHowItWorks,
  onOpenSettings,
  onToggleSound,
  onToggleTheme,
  onGoHome,
  onViewVictory,
  attackRunning,
}) => {
  const stoppedCount = progress.stoppedScenarioIds.length;
  const totalScenarios = village.scenarios.length;

  return (
    <header className="top-hud">
      <div className="hud-left">
        <button
          type="button"
          className="hud-logo-btn"
          onClick={onGoHome}
          title="Return to Title Screen"
        >
          <Shield size={17} />
          <span>WARSAIL</span>
        </button>

        <div className="hud-village-meta">
          <div className="hud-village-name">
            <span className="hud-order-badge">{village.order}/7</span>
            <strong>{village.name}</strong>
            <span className="hud-difficulty-tag">{village.difficultyLabel}</span>
          </div>
          <div className="hud-sub-stats">
            <span className="stat-chip" title="Scenarios stopped in this village">
              Scenarios: <strong>{stoppedCount}/{totalScenarios}</strong>
            </span>
            <span className="stat-chip stat-chip-amber" title="Fictional village repair budget">
              <Coins size={12} />
              <strong>{progress.resources}</strong> pts
            </span>
            <span
              className={`stat-chip ${
                progress.secured || readinessLabel === 'Ready to Test'
                  ? 'stat-chip-teal'
                  : 'stat-chip-coral'
              }`}
            >
              {readinessLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="hud-right">
        <div className="hud-nav-group">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onOpenVillageSelect}
            title={`Unlocked villages (${securedVillagesCount}/${totalVillages} secured)`}
          >
            <Map size={14} />
            <span>Villages {securedVillagesCount}/{totalVillages}</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onOpenHowItWorks}
            title="How this simulation works"
          >
            <BookOpen size={14} />
            <span>Guide</span>
          </button>
          <span className="hud-badge-pill" title="Badges earned">
            <Trophy size={13} />
            {badgeCount}
          </span>
        </div>

        <span className="hud-divider" aria-hidden="true" />

        <div className="hud-utility-group">
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onOpenSettings}
            aria-label="Settings and Reset Demo"
            title="Settings & Reset Demo"
          >
            <Settings size={15} />
          </button>
        </div>

        <span className="hud-divider" aria-hidden="true" />

        {progress.secured ? (
          <button type="button" className="btn btn-primary btn-sm hud-cta-btn" onClick={onViewVictory}>
            <Trophy size={15} />
            <span>Village Summary</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-coral btn-sm hud-cta-btn"
            onClick={onReadyForAttack}
            disabled={attackRunning}
          >
            <Swords size={15} />
            <span>Ready for Attack</span>
          </button>
        )}
      </div>
    </header>
  );
};
