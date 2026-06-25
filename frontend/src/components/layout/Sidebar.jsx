import React from 'react';
import Icon from '../common/Icon';
import Avatar from '../common/Avatar';

export const Sidebar = ({ view, setView, userEmail, userRole, handleLogout }) => (
  <aside className="sidebar">
    <div className="brand-section">
      <div className="brand-logo-container">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 2 21 12 12 22 3 12Z"/></svg>
      </div>
      <h1>smartdesk</h1>
    </div>

    <div className="nav-links">
      <button onClick={() => setView('employee')} className={`nav-item ${view === 'employee' ? 'active' : ''}`}>
        <Icon name="chat" size={14} /> my desk
      </button>
      <button onClick={() => setView('agent')} className={`nav-item ${view === 'agent' ? 'active' : ''}`}>
        <Icon name="ticket" size={14} /> queue
      </button>
      <button onClick={() => setView('admin')} className={`nav-item ${view === 'admin' ? 'active' : ''}`}>
        <Icon name="chart" size={14} /> insights
      </button>
    </div>

    <div className="user-profile-section">
      <Avatar name={userEmail} size={28} />
      <div className="user-info">
        <div className="user-name" title={userEmail}>{userEmail}</div>
        <div className="user-role">{userRole.replace('ROLE_', '').toLowerCase()}</div>
      </div>
      <button className="logout-icon" onClick={handleLogout} title="Log Out">
        <Icon name="dots" size={14} />
      </button>
    </div>
  </aside>
);

export default Sidebar;
