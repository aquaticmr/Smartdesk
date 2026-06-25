import React from 'react';

export const AiMark = ({ tooltip, label = 'ai' }) => (
  <span title={tooltip || 'AI suggested this'} style={{
    display: 'inline-flex', alignItems: 'center', gap: 3,
    fontSize: 10, fontWeight: 600, color: 'var(--accent)',
    background: 'var(--accent-soft)', border: '1px solid var(--accent-border)',
    borderRadius: 4, padding: '1px 6px 1px 5px', letterSpacing: '0.01em', verticalAlign: 1, whiteSpace: 'nowrap',
  }}>
    <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 21 12 12 22 3 12Z"/></svg>
    {label}
  </span>
);

export default AiMark;
