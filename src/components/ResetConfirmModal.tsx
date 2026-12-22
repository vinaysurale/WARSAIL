import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-title">
      <div className="modal-card modal-sm">
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="danger-circle">
              <AlertTriangle size={22} />
            </span>
            <h2 id="reset-title">Reset Entire Demo?</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-icon-only"
            onClick={onCancel}
            aria-label="Cancel reset"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-text">
          This will clear your local browser save—including unlocked villages, repairs, scenario
          history, and earned badges—and return WARSAIL to Patchwork’s fresh opening state.
        </p>

        <div className="modal-footer modal-footer-balanced">
          <button type="button" className="btn btn-outline btn-modal-secondary" onClick={onCancel}>
            Keep Progress
          </button>
          <button type="button" className="btn btn-coral btn-modal-primary" onClick={onConfirm}>
            <RotateCcw size={15} />
            Yes, Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
};
