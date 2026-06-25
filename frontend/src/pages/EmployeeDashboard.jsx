import React from 'react';
import TopBar from '../components/layout/TopBar';
import Icon from '../components/common/Icon';
import TicketRow from '../components/tickets/TicketRow';
import ChatAssistant from '../components/chat/ChatAssistant';

export const EmployeeDashboard = ({
  myTickets,
  userRole,
  setShowCreateModal,
  handleSelectTicket,
  setView,
  chatMessages,
  chatInput,
  setChatInput,
  handleSendChatMessage,
  handleTriggerProposeTicket,
  isTyping,
  chatEndRef
}) => {
  const activeCount = myTickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED').length;
  const subtitleText = userRole === 'ROLE_AGENT'
    ? `${myTickets.length} tickets assigned, ${activeCount} active`
    : `${myTickets.length} tickets created, ${activeCount} active`;

  return (
    <div className="split-view">
      <div className="split-left-pane">
        <TopBar 
          title="my desk" 
          subtitle={subtitleText} 
          right={
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
              <Icon name="plus" size={14} /> new ticket
            </button>
          }
        />
        <div className="pane-content">
          {myTickets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-tertiary)' }}>
              <Icon name="ticket" size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p style={{ fontSize: 13 }}>No tickets raised yet. Use the Chat Assistant or click "New Ticket" to create one.</p>
            </div>
          ) : (
            myTickets.map(t => (
              <TicketRow 
                key={t.id} 
                ticket={t} 
                onClick={(ticket) => { 
                  handleSelectTicket(ticket); 
                  setView('agent'); 
                }} 
              />
            ))
          )}
        </div>
      </div>

      <ChatAssistant 
        chatMessages={chatMessages}
        chatInput={chatInput}
        setChatInput={setChatInput}
        handleSendChatMessage={handleSendChatMessage}
        handleTriggerProposeTicket={handleTriggerProposeTicket}
        isTyping={isTyping}
        chatEndRef={chatEndRef}
      />
    </div>
  );
};

export default EmployeeDashboard;
