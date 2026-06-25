import React from 'react';
import { PriorityTag, PRIORITY_COLOR } from '../common/PriorityTag';
import AiMark from '../common/AiMark';
import StatusPill from '../common/StatusPill';

export const TicketRow = ({ ticket, onClick, isSelected }) => {
  return (
    <div 
      className="ticket-row" 
      style={isSelected ? { background: 'var(--bg-hover)' } : {}} 
      onClick={() => onClick(ticket)}
    >
      <div className="ticket-indicator" style={{ background: PRIORITY_COLOR[ticket.priority] || 'var(--text-tertiary)' }} />
      <div className="ticket-row-body">
        <div className="ticket-row-header">
          <span className="ticket-row-number">#{ticket.id}</span>
          <span className="ticket-row-title" style={isSelected ? { fontWeight: 600 } : {}}>{ticket.title}</span>
        </div>
        <div className="ticket-row-meta">
          <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
          <PriorityTag priority={ticket.priority} />
          {ticket.status === 'AI_TRIAGED' && <AiMark tooltip="Auto classified by AI" />}
        </div>
      </div>
      <StatusPill status={ticket.status} />
    </div>
  );
};

export default TicketRow;
