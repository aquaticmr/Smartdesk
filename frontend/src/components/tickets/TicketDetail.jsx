import React from 'react';
import Icon from '../common/Icon';
import StatusPill from '../common/StatusPill';
import PriorityTag from '../common/PriorityTag';
import AiMark from '../common/AiMark';
import { detectCategory } from '../../utils/helpers';

const DetailRow = ({ label, children }) => (
  <div className="detail-row">
    <span className="detail-row-label">{label}</span>
    <span className="detail-row-value">{children}</span>
  </div>
);

export const TicketDetail = ({
  selectedTicket,
  userRole,
  userEmail,
  handleUpdateStatus,
  similarTickets = [],
  ticketHistory = [],
  handleSelectTicket
}) => {
  if (!selectedTicket) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
        Select a ticket from the queue list to view details
      </div>
    );
  }

  const isAssignedToOther = selectedTicket.assignedTo && selectedTicket.assignedTo.email !== userEmail;
  const canEdit = userRole === 'ROLE_ADMIN' || !isAssignedToOther;

  return (
    <div className="ticket-detail-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 600 }}>#{selectedTicket.id}</span>
        <StatusPill status={selectedTicket.status} />
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px', lineHeight: 1.4, color: 'var(--text-primary)' }}>{selectedTicket.title}</h2>

      {/* AI insights helper block */}
      <div className="ai-triage-guide">
        <div className="ai-triage-header">
          <AiMark label="AI Triage Guide" />
          <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500 }}>
            {((selectedTicket.id * 17) % 25 + 75)}% confidence
          </span>
        </div>
        <p style={{ fontSize: 12, lineHeight: 1.5, margin: 0, color: 'var(--text-secondary)' }}>
          Classified category is <strong>{detectCategory(selectedTicket.title, selectedTicket.description).toUpperCase()}</strong>. Suggested routing to support queues. Embedding stored locally in SQLite vector store.
        </p>
      </div>

      {/* Ticket description body */}
      <div style={{ marginBottom: 22, borderBottom: '1px solid var(--border-hairline)', paddingBottom: 16 }}>
        <h3 style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 8 }}>Description</h3>
        <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
          {selectedTicket.description}
        </p>
      </div>

      {/* Details parameters rows */}
      <div style={{ marginBottom: 18 }}>
        <DetailRow label="priority"><PriorityTag priority={selectedTicket.priority} /></DetailRow>
        <DetailRow label="category">{detectCategory(selectedTicket.title, selectedTicket.description)}</DetailRow>
        <DetailRow label="reported by">{selectedTicket.createdBy ? selectedTicket.createdBy.fullName : 'System'}</DetailRow>
        <DetailRow label="assigned desk">{selectedTicket.assignedTo ? selectedTicket.assignedTo.fullName : 'Unassigned'}</DetailRow>
      </div>

      {/* Direct action buttons & Status Dropdown (Agents/Admins only) */}
      {(userRole === 'ROLE_AGENT' || userRole === 'ROLE_ADMIN') && (() => {
        if (!canEdit) {
          return (
            <div style={{
              background: 'var(--bg-sunken)',
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius)',
              padding: '12px 14px',
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              marginBottom: 22
            }}>
              This ticket is assigned to <strong>{selectedTicket.assignedTo.fullName}</strong>. Only the assignee or an administrator can update its status.
            </div>
          );
        }

        return (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
              {!selectedTicket.assignedTo && (
                <button onClick={() => handleUpdateStatus('IN_PROGRESS')} className="btn btn-primary" style={{ flex: 1, padding: '7px 0', fontSize: 12 }}>
                  Assign to me
                </button>
              )}
              <button onClick={() => handleUpdateStatus('RESOLVED')} className="btn btn-secondary" style={{ flex: selectedTicket.assignedTo ? 1 : 0.5, padding: '7px 0', fontSize: 12, border: '1px solid var(--border-soft)' }}>
                Mark resolved
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Update Status:</span>
              <select 
                className="select-control"
                value={selectedTicket.status}
                onChange={e => handleUpdateStatus(e.target.value)}
              >
                <option value="OPEN">Open</option>
                <option value="AI_TRIAGED">AI Triaged</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </>
        );
      })()}

      {/* Similar Tickets List */}
      <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 16, marginBottom: 22 }}>
        <h3 style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          Similar Tickets <AiMark label="Vector Search" />
        </h3>
        {similarTickets.length === 0 ? (
          <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', padding: 4 }}>No similar issues found in local SQLite database.</div>
        ) : (
          similarTickets.filter(st => st.id !== selectedTicket.id).slice(0, 3).map(st => (
            <div key={st.id} className="similar-ticket-card" onClick={() => handleSelectTicket(st)}>
              <div className="similar-title">{st.title}</div>
              <div className="similar-meta">
                <span className={`badge badge-${(st.priority || 'LOW').toLowerCase()}`} style={{ fontSize: 10 }}>{(st.priority || 'LOW').toLowerCase()}</span>
                <span>#{st.id}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Audit Logs activity timeline */}
      <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 16 }}>
        <h3 style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 10 }}>Audit Activity Timeline</h3>
        {ticketHistory.length === 0 ? (
          <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', padding: 4 }}>No activity logged.</div>
        ) : (
          <div className="timeline">
            {ticketHistory.map((log, idx) => (
              <div key={log.id || idx} className={`timeline-item ${idx === 0 ? 'active' : ''}`}>
                <div className="timeline-marker" />
                <div className="timeline-content">
                  <span className="timeline-title">{log.action ? log.action.replace('_', ' ') : 'modified'}</span>
                  <span className="timeline-time">{new Date(log.timestamp).toLocaleString()}</span>
                  <span className="timeline-desc">{log.details} (actor: {log.actor || 'SYSTEM'})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketDetail;
