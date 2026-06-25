import React from 'react';
import Icon from '../common/Icon';

export const InsightCard = ({ icon, label, value }) => (
  <div className="ai-insight-item">
    <div className="ai-insight-icon-box">
      <Icon name={icon} size={12} style={{ color: 'var(--accent)' }} />
    </div>
    <div className="ai-insight-text-box">
      <h5>{label}</h5>
      <p>{value}</p>
    </div>
  </div>
);

export default InsightCard;
