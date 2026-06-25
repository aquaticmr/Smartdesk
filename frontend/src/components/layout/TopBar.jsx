import React from 'react';

export const TopBar = ({ title, subtitle, right }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 28px', borderBottom: '1px solid var(--border-hairline)' }}>
    <div>
      <h1 style={{ fontSize: 15, fontWeight: 600, margin: 0, fontFamily: 'var(--font-sans)', color: 'var(--text-primary)' }}>{title}</h1>
      {subtitle && <p style={{ fontSize: 11.5, color: 'var(--text-tertiary)', margin: '2px 0 0' }}>{subtitle}</p>}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{right}</div>
  </div>
);

export default TopBar;
