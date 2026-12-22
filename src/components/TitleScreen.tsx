import React from 'react';
import {
  Play,
  RotateCcw,
  Map,
  BookOpen,
  Volume2,
  VolumeX,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { BiwiPortrait, KratosPortrait } from './Characters';
import { SIMULATION_SAFETY_NOTE } from '../data/story';
import type { ThemeMode } from '../types/game';

interface TitleScreenProps {
  hasSavedProgress: boolean;
  securedCount: number;
  totalVillages: number;
  soundEnabled: boolean;
  theme: ThemeMode;
  recoveredMessage?: string | null;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenVillageSelect: () => void;
  onOpenHowItWorks: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onDismissRecovered: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedProgress,
  securedCount,
  totalVillages,
  soundEnabled,
  theme,
  recoveredMessage,
  onStartNew,
  onContinue,
  onOpenVillageSelect,
  onOpenHowItWorks,
  onToggleSound,
  onToggleTheme,
  onDismissRecovered,
}) => {
  return (
    <div className="title-screen">
      <div className="title-top-bar">
        <div className="brand-pill">
          <ShieldCheck size={16} />
          <span>The Lost Cyber Kingdom · Safe Defense Campaign</span>
        </div>
        <div className="title-top-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onOpenHowItWorks}
          >
            <BookOpen size={15} />
            How It Works
          </button>
          <span className="toolbar-divider" aria-hidden="true" />
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>

      {recoveredMessage && (
        <div className="banner banner-amber" role="status">
          <span>{recoveredMessage}</span>
          <button type="button" className="btn btn-xs btn-outline" onClick={onDismissRecovered}>
            Got it
          </button>
        </div>
      )}

      <main className="title-hero">
        <div className="title-stage-card">
          <div className="title-characters-row">
            <div className="char-float char-float-left">
              <BiwiPortrait size={88} mood="friendly" />
              <span className="char-chip chip-teal">Biwi · Guide</span>
            </div>

            <div className="title-logo-block">
              <div className="title-kicker">STORMFORGE · THE LOST CYBER KINGDOM</div>
              <h1 className="warsail-wordmark">WARSAIL</h1>
              <p className="title-subtitle">
                Inspect seven fictional villages, repair real security rules, outsmart{' '}
                <strong className="text-purple">Kratos</strong>, and watch every deterministic
                defense unfold in the Attack Path &amp; Replay showcase.
              </p>
            </div>

            <div className="char-float char-float-right">
              <KratosPortrait size={88} mood="smug" />
              <span className="char-chip chip-purple">Kratos · Rival</span>
            </div>
          </div>

          <div className="title-cta-row">
            {hasSavedProgress ? (
              <>
                <button type="button" className="btn btn-primary btn-lg btn-hero-primary" onClick={onContinue}>
                  <Play size={19} />
                  Continue ({securedCount}/{totalVillages})
                </button>
                <button type="button" className="btn btn-outline btn-lg btn-hero-secondary" onClick={onOpenVillageSelect}>
                  <Map size={18} />
                  Village Map
                </button>
                <button type="button" className="btn btn-ghost btn-lg btn-hero-tertiary" onClick={onStartNew}>
                  <RotateCcw size={17} />
                  New Demo
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-primary btn-lg btn-hero-primary" onClick={onStartNew}>
                  <Play size={19} />
                  Start Game
                </button>
                <button type="button" className="btn btn-outline btn-lg btn-hero-secondary" onClick={onOpenHowItWorks}>
                  <BookOpen size={18} />
                  How It Works
                </button>
              </>
            )}
          </div>

          <div className="title-feature-strip">
            <div className="feature-tile">
              <strong>7 Villages</strong>
              <span>Patchwork → Lastlight</span>
            </div>
            <div className="feature-tile">
              <strong>7 Building Roles</strong>
              <span>Interactive 2D Phaser Map</span>
            </div>
            <div className="feature-tile">
              <strong>Attack Path &amp; Replay</strong>
              <span>Deterministic Rule Trace</span>
            </div>
            <div className="feature-tile">
              <strong>100% Local &amp; Safe</strong>
              <span>No Backend · No Real Scans</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="title-footer">
        <p>{SIMULATION_SAFETY_NOTE}</p>
      </footer>
    </div>
  );
};
