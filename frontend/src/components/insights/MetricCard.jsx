import React from 'react';

export const MetricCard = ({ label, value, delta, good }) => (
  <div className="admin-metric-card">
    <h4>{label}</h4>
    <div className="admin-metric-value-row">
      <span className="admin-metric-value">{value}</span>
      {delta && (
        <span 
          className="admin-metric-delta" 
          style={{ color: good ? 'var(--signal-healthy)' : 'var(--signal-critical)' }}
        >
          {delta}
        </span>
      )}
    </div>
  </div>
);

export default MetricCard;
