import React from 'react';
import Icon from '../common/Icon';

export const ChatAssistant = ({
  chatMessages,
  chatInput,
  setChatInput,
  handleSendChatMessage,
  handleTriggerProposeTicket,
  isTyping,
  chatEndRef
}) => {
  return (
    <div className="split-right-pane">
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>desk assistant</h2>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--signal-healthy)' }} />
        </div>
        <p style={{ fontSize: 11, color: 'var(--text-tertiary)', margin: '2px 0 0' }}>powered by Gemini NLP triage</p>
      </div>

      <div className="chat-messages-container">
        {chatMessages.map((msg, i) => (
          <div key={i} className="chat-bubble-row" style={{ justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={`chat-bubble ${msg.role}`}>{msg.text}</div>
              {msg.proposal && (
                <button 
                  onClick={() => handleTriggerProposeTicket(msg.proposal.title, msg.proposal.desc)}
                  className="chat-action-btn"
                >
                  <Icon name="plus" size={11} /> log ticket: {msg.proposal.title}
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="chat-bubble-row" style={{ justifyContent: 'flex-start' }}>
            <div className="chat-bubble ai" style={{ opacity: 0.6 }}>typing...</div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input-container">
        <div className="chat-input-wrapper">
          <input 
            value={chatInput} 
            onChange={e => setChatInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSendChatMessage()} 
            placeholder="Describe what is broken..." 
          />
          <button onClick={handleSendChatMessage} className="chat-send-btn">
            <Icon name="send" size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;
