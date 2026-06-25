import React from 'react';
import Icon from './Icon';

export const PRIORITY_COLOR = { 
  LOW: 'var(--text-tertiary)', 
  MEDIUM: 'var(--signal-info)', 
  HIGH: 'var(--signal-warning)', 
  CRITICAL: 'var(--signal-critical)' 
};

export const PriorityTag = ({ priority }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: PRIORITY_COLOR[priority] || 'var(--text-tertiary)', fontWeight: 500 }}>
    <Icon name="flag" size={11} />{(priority || 'LOW').toLowerCase()}
  </span>
);

export default PriorityTag;
