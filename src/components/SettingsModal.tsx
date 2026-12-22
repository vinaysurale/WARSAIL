import React from 'react';
import { Volume2, VolumeX, Sparkles, RotateCcw, X, Sun, Moon } from 'lucide-react';
import type { GameSettings } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onToggleTheme: () => void;
  onRequestReset: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onToggleSound,
  onToggleReducedMotion,
  onToggleTheme,
  onRequestReset,
  onClose,
}) => {
  const isDark = settings.theme === 'dark';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-card modal-sm">
        <div className="modal-header">
          <h2 id="settings-title">Settings</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="settings-toggle-list">
          <button
            type="button"
            className={`setting-toggle-row ${isDark ? 'active' : ''}`}
            onClick={onToggleTheme}
            role="switch"
            aria-checked={isDark}
          >
            <span className="st-left">
              {isDark ? <Moon size={18} /> : <Sun size={18} />}
              <span>
                <strong>Appearance</strong>
                <small>{isDark ? 'Kingdom at Dusk (Dark)' : 'Kingdom in Daylight (Light)'}</small>
              </span>
            </span>
            <span className="st-pill">{isDark ? 'DARK' : 'LIGHT'}</span>
          </button>

          <button
            type="button"
            className={`setting-toggle-row ${settings.soundEnabled ? 'active' : ''}`}
            onClick={onToggleSound}
            role="switch"
            aria-checked={settings.soundEnabled}
          >
            <span className="st-left">
              {settings.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              <span>
                <strong>Sound Effects</strong>
                <small>Subtle built-in Web Audio chimes (no external files)</small>
              </span>
            </span>
            <span className="st-pill">{settings.soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            className={`setting-toggle-row ${settings.reducedMotion ? 'active' : ''}`}
            onClick={onToggleReducedMotion}
            role="switch"
            aria-checked={settings.reducedMotion}
          >
            <span className="st-left">
              <Sparkles size={18} />
              <span>
                <strong>Reduced Motion</strong>
                <small>Shortens attack animations and stops idle bobbing</small>
              </span>
            </span>
            <span className="st-pill">{settings.reducedMotion ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="settings-danger-zone">
          <h3>Reset Demo</h3>
          <p>
            Clears all saved village progress, repairs, badges, and replays in this browser so you
            can start a fresh presentation run.
          </p>
          <div className="settings-danger-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Done
            </button>
            <button type="button" className="btn btn-coral btn-sm" onClick={onRequestReset}>
              <RotateCcw size={15} />
              Reset Demo…
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
