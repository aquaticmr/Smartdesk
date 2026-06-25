import React from 'react';

export const CreateTicketModal = ({
  isOpen,
  onClose,
  ticketTitle,
  setTicketTitle,
  ticketDescription,
  setTicketDescription,
  onSubmit,
  loading
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>raise support ticket</h3>
          <button onClick={onClose} className="modal-close-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>summary / title</label>
            <input 
              type="text" 
              className="form-control" 
              value={ticketTitle} 
              onChange={e => setTicketTitle(e.target.value)} 
              required 
              placeholder="e.g. VPN login authentication keeps failing" 
            />
          </div>
          <div className="form-group">
            <label>detailed issue description</label>
            <textarea 
              className="form-control" 
              rows="4" 
              value={ticketDescription} 
              onChange={e => setTicketDescription(e.target.value)} 
              required 
              placeholder="Provide all relevant details. The AI model will classify the issue and identify similar tickets based on this text." 
            />
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'AI Triaging...' : 'Submit Ticket'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicketModal;
