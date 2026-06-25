import React from 'react';
import TopBar from '../components/layout/TopBar';
import TicketRow from '../components/tickets/TicketRow';
import TicketDetail from '../components/tickets/TicketDetail';

export const AgentQueue = ({
  filteredQueueTickets,
  selectedTicket,
  handleSelectTicket,
  agentQueueFilter,
  setAgentQueueFilter,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  userRole,
  userEmail,
  handleUpdateStatus,
  similarTickets,
  ticketHistory
}) => {
  return (
    <div className="split-view">
      <div className="split-left-pane">
        <TopBar title="tickets queue" subtitle={`${filteredQueueTickets.length} tickets match filter`} />
        
        {/* Queue Filters */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 16px', borderBottom: '1px solid var(--border-hairline)', overflowX: 'auto' }}>
          {[
            { key: 'all', label: 'all queue' },
            { key: 'unassigned', label: 'unassigned' },
            { key: 'assignedToMe', label: 'assigned to me' },
            { key: 'critical', label: 'critical' },
            { key: 'breaching', label: 'high priority' }
          ].map(item => (
            <button 
              key={item.key} 
              onClick={() => setAgentQueueFilter(item.key)} 
              style={{
                padding: '4px 10px', fontSize: 11, whiteSpace: 'nowrap',
                background: agentQueueFilter === item.key ? 'var(--bg-hover)' : 'transparent',
                color: agentQueueFilter === item.key ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: `1px solid ${agentQueueFilter === item.key ? 'var(--border-soft)' : 'var(--border-hairline)'}`,
                borderRadius: 'var(--radius)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Keyword & status filters */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 16px', borderBottom: '1px solid var(--border-hairline)' }}>
          <input 
            type="text" 
            placeholder="filter text..." 
            className="form-control" 
            style={{ flex: 2, padding: '4px 8px', fontSize: 11.5 }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select 
            className="select-control" 
            style={{ flex: 1 }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="ALL">all statuses</option>
            <option value="OPEN">open</option>
            <option value="AI_TRIAGED">ai triaged</option>
            <option value="ASSIGNED">assigned</option>
            <option value="IN_PROGRESS">in progress</option>
            <option value="RESOLVED">resolved</option>
            <option value="CLOSED">closed</option>
          </select>
        </div>

        {/* Scrollable list */}
        <div className="pane-content" style={{ padding: 0 }}>
          {filteredQueueTickets.map(t => (
            <TicketRow
              key={t.id}
              ticket={t}
              onClick={handleSelectTicket}
              isSelected={selectedTicket?.id === t.id}
            />
          ))}
        </div>
      </div>

      {/* Ticket details right pane */}
      <div className="split-right-pane">
        <TicketDetail 
          selectedTicket={selectedTicket}
          userRole={userRole}
          userEmail={userEmail}
          handleUpdateStatus={handleUpdateStatus}
          similarTickets={similarTickets}
          ticketHistory={ticketHistory}
          handleSelectTicket={handleSelectTicket}
        />
      </div>
    </div>
  );
};

export default AgentQueue;
