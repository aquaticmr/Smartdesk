import React from 'react';

export const STATUS_CONFIG = {
  OPEN:             { label: 'open',         color: 'var(--text-secondary)', bg: 'transparent', border: 'var(--border-soft)' },
  AI_TRIAGED:       { label: 'ai triaged',   color: 'var(--accent)',         bg: 'var(--accent-soft)', border: 'var(--accent-border)' },
  ASSIGNED:         { label: 'assigned',     color: 'var(--signal-info)',    bg: 'var(--signal-info-soft)', border: 'var(--signal-info-border)' },
  IN_PROGRESS:      { label: 'in progress',  color: 'var(--signal-warning)', bg: 'var(--signal-warning-soft)', border: 'var(--signal-warning-border)' },
  PENDING_APPROVAL: { label: 'pending appr', color: 'var(--signal-warning)', bg: 'var(--signal-warning-soft)', border: 'var(--signal-warning-border)' },
  RESOLVED:         { label: 'resolved',     color: 'var(--signal-healthy)', bg: 'var(--signal-healthy-soft)', border: 'var(--signal-healthy-border)' },
  CLOSED:           { label: 'closed',       color: 'var(--text-tertiary)',  bg: 'transparent', border: 'var(--border-hairline)' },
};

export const StatusPill = ({ status }) => {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.OPEN;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 500,
      color: c.color, background: c.bg, border: `1px solid ${c.border}`,
      padding: '2px 8px', borderRadius: 12, whiteSpace: 'nowrap', textTransform: 'lowercase'
    }}>{c.label}</span>
  );
};

export default StatusPill;
