import React from 'react';

export const Avatar = ({ name, size = 28 }) => {
  const initials = (name || '?').split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: 'var(--bg-sunken)', color: 'var(--text-secondary)',
      border: '1px solid var(--border-hairline)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      fontSize: size * 0.34, fontWeight: 600, fontFamily: 'var(--font-sans)',
    }}>{initials}</div>
  );
};

export default Avatar;
