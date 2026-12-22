import React from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle, ChevronRight } from 'lucide-react';
import type { ChecklistItem } from '../types/game';

interface ChecklistPanelProps {
  items: ChecklistItem[];
  introText: string;
  selectedBuildingId: string | null;
  onSelectBuilding: (buildingId: string) => void;
}

export const ChecklistPanel: React.FC<ChecklistPanelProps> = ({
  items,
  introText,
  selectedBuildingId,
  onSelectBuilding,
}) => {
  const protectedCount = items.filter((i) => i.status === 'protected').length;
  const attentionCount = items.filter((i) => i.status === 'attention').length;
  const unknownCount = items.filter((i) => i.status === 'unknown').length;

  return (
    <section className="panel checklist-panel" aria-label="Security Checklist">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Security Checklist</h2>
          <p className="panel-subtitle">{introText}</p>
        </div>
      </div>

      <div className="checklist-summary-bar">
        <span className="status-count status-protected">
          <CheckCircle2 size={14} /> {protectedCount} Protected
        </span>
        <span className="status-count status-attention">
          <AlertTriangle size={14} /> {attentionCount} Needs Attention
        </span>
        <span className="status-count status-unknown">
          <HelpCircle size={14} /> {unknownCount} Unknown
        </span>
      </div>

      <ul className="checklist-list">
        {items.map((item) => {
          const isSelected = selectedBuildingId === item.buildingId;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`checklist-row status-border-${item.status} ${
                  isSelected ? 'selected' : ''
                }`}
                onClick={() => onSelectBuilding(item.buildingId)}
              >
                <span className={`checklist-icon status-text-${item.status}`}>
                  {item.status === 'protected' ? (
                    <CheckCircle2 size={17} />
                  ) : item.status === 'attention' ? (
                    <AlertTriangle size={17} />
                  ) : (
                    <HelpCircle size={17} />
                  )}
                </span>
                <span className="checklist-body">
                  <span className="checklist-label">{item.label}</span>
                  <span className="checklist-meta">
                    {item.buildingName} ·{' '}
                    <strong className={`status-text-${item.status}`}>
                      {item.status === 'protected'
                        ? 'Protected'
                        : item.status === 'attention'
                        ? 'Needs Attention'
                        : 'Unknown (click to inspect)'}
                    </strong>
                  </span>
                </span>
                <ChevronRight size={15} className="checklist-arrow" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
