import React, { useState, useEffect, useRef, useMemo } from 'react';
import { API_BASE } from './config';
import { detectCategory, parseJwt } from './utils/helpers';

// Shared Components
import Sidebar from './components/layout/Sidebar';
import CreateTicketModal from './components/tickets/CreateTicketModal';

// Pages
import LoginScreen from './pages/LoginScreen';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AgentQueue from './pages/AgentQueue';
import AdminInsights from './pages/AdminInsights';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || '');
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'ROLE_EMPLOYEE');

  // App routing
  const [view, setView] = useState('employee'); // employee, agent, admin
  const [authView, setAuthView] = useState('login'); // login, register

  // Backend state
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketHistory, setTicketHistory] = useState([]);
  const [similarTickets, setSimilarTickets] = useState([]);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [agentQueueFilter, setAgentQueueFilter] = useState('all'); // all, unassigned, critical, breaching

  // Forms
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [roleSelection, setRoleSelection] = useState('ROLE_EMPLOYEE');

  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');

  // Modals & Chatbot
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: 'Hey! I am your IT Assistant. How can I help you today? Describe your problem here, and I can open a ticket for you.' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Google OAuth Intercept
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('token');
    if (oauthToken) {
      localStorage.setItem('token', oauthToken);
      setToken(oauthToken);
      const payload = parseJwt(oauthToken);
      if (payload && payload.sub) {
        localStorage.setItem('userEmail', payload.sub);
        setUserEmail(payload.sub);
        let role = 'ROLE_EMPLOYEE';
        if (payload.sub.toLowerCase().includes('admin')) {
          role = 'ROLE_ADMIN';
          setView('admin');
        } else if (payload.sub.toLowerCase().includes('agent')) {
          role = 'ROLE_AGENT';
          setView('agent');
        } else {
          setView('employee');
        }
        localStorage.setItem('userRole', role);
        setUserRole(role);
      }
      window.history.replaceState({}, document.title, window.location.pathname);
      setSuccessMessage('Logged in successfully via Google!');
    }
  }, []);

  // Set initial view based on role
  useEffect(() => {
    if (token && userRole) {
      if (userRole === 'ROLE_ADMIN') {
        setView('admin');
      } else if (userRole === 'ROLE_AGENT') {
        setView('agent');
      } else {
        setView('employee');
      }
    }
  }, [token, userRole]);

  // Sync tickets and agents on mount, token change, or view change
  useEffect(() => {
    if (token) {
      fetchTickets();
      fetchAgents();
    }
  }, [token, view]);

  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/users/agents`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch (err) {
      console.error('Error fetching agents:', err);
    }
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/tickets`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      } else if (res.status === 401 || res.status === 403) {
        handleLogout();
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName, role: roleSelection })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userRole', data.role);
        setToken(data.token);
        setUserEmail(data.email);
        setUserRole(data.role);
        setSuccessMessage('Registration successful!');
        setView(data.role === 'ROLE_ADMIN' ? 'admin' : data.role === 'ROLE_AGENT' ? 'agent' : 'employee');
      } else {
        const errorMsg = data && typeof data === 'object' ? (data.message || data.error || JSON.stringify(data)) : data;
        setErrorMessage(errorMsg || 'Registration failed');
      }
    } catch (err) {
      setErrorMessage('Network error during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userRole', data.role);
        setToken(data.token);
        setUserEmail(data.email);
        setUserRole(data.role);
        setSuccessMessage('Login successful!');
        setView(data.role === 'ROLE_ADMIN' ? 'admin' : data.role === 'ROLE_AGENT' ? 'agent' : 'employee');
      } else {
        setErrorMessage('Invalid credentials or login failed');
      }
    } catch (err) {
      setErrorMessage('Network error during login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setUserEmail('');
    setUserRole('ROLE_EMPLOYEE');
    setTickets([]);
    setAgents([]);
    setSelectedTicket(null);
    setView('employee');
    setAuthView('login');
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE}/oauth2/authorization/google`;
  };

  const handleCreateTicket = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: ticketTitle, description: ticketDescription })
      });
      if (res.ok) {
        setTicketTitle('');
        setTicketDescription('');
        setSuccessMessage('Ticket created and AI triaged successfully!');
        setShowCreateModal(false);
        fetchTickets();
      } else {
        setErrorMessage('Failed to create ticket');
      }
    } catch (err) {
      setErrorMessage('Network error creating ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicketFromChat = async (title, desc) => {
    setErrorMessage('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description: desc })
      });
      if (res.ok) {
        fetchTickets();
        return true;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
    return false;
  };

  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setTicketHistory([]);
    setSimilarTickets([]);
    
    // Fetch History / Audit Logs
    try {
      const historyRes = await fetch(`${API_BASE}/api/tickets/${ticket.id}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setTicketHistory(historyData);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    }

    // Fetch Similar Tickets
    try {
      const similarRes = await fetch(`${API_BASE}/api/tickets/${ticket.id}/similar`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (similarRes.ok) {
        const similarData = await similarRes.json();
        setSimilarTickets(similarData);
      }
    } catch (err) {
      console.error('Error fetching similar tickets:', err);
    }
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedTicket) return;
    setErrorMessage('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/tickets/${selectedTicket.id}/status?status=${status}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedTicket(updated);
        setSuccessMessage(`Status updated to ${status.replace('_', ' ')}!`);
        fetchTickets();
        
        // Refresh History
        const historyRes = await fetch(`${API_BASE}/api/tickets/${selectedTicket.id}/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setTicketHistory(historyData);
        }
      } else {
        const data = await res.json();
        setErrorMessage(data.message || 'Failed to update status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      setErrorMessage('Network error updating status');
    } finally {
      setLoading(false);
    }
  };

  // Chat message send handler
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(async () => {
      // Analyze category and mock a smart ticket action
      const cat = detectCategory(userMsg, userMsg);
      const summary = userMsg.length > 50 ? userMsg.substring(0, 50) + '...' : userMsg;
      
      let aiText = `I analyzed your issue: "${summary}". It looks like a ${cat.toUpperCase()} category issue. Would you like me to raise a support ticket for this?`;
      
      setIsTyping(false);
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        text: aiText,
        proposal: { title: `Chat: ${summary}`, desc: userMsg }
      }]);
    }, 1200);
  };

  const handleTriggerProposeTicket = async (title, desc) => {
    const success = await handleCreateTicketFromChat(title, desc);
    if (success) {
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        text: `Got it! I have raised a support ticket for you. You can see it on your ticket desk list.` 
      }]);
    } else {
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        text: `Sorry, I encountered an issue while trying to raise the ticket. Please try again.` 
      }]);
    }
  };

  // Dynamic Metrics (PostgreSQL Live list)
  const myTickets = useMemo(() => {
    if (userRole === 'ROLE_AGENT') {
      return tickets.filter(t => t.assignedTo && t.assignedTo.email === userEmail);
    }
    return tickets.filter(t => t.createdBy && t.createdBy.email === userEmail);
  }, [tickets, userEmail, userRole]);

  const openCount = useMemo(() => tickets.filter(t => t.status === 'OPEN' || t.status === 'AI_TRIAGED').length, [tickets]);
  const progressCount = useMemo(() => tickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED').length, [tickets]);
  const resolvedCount = useMemo(() => tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length, [tickets]);
  const criticalCount = useMemo(() => tickets.filter(t => t.priority === 'CRITICAL').length, [tickets]);

  // Filters for Agent queue
  const filteredQueueTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchesSearch = (t.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (t.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesMainFilters = (statusFilter === 'ALL' || t.status === statusFilter) &&
                                 (priorityFilter === 'ALL' || t.priority === priorityFilter);
      
      let matchesQueue = true;
      if (agentQueueFilter === 'unassigned') {
        matchesQueue = !t.assignedTo;
      } else if (agentQueueFilter === 'assignedToMe') {
        matchesQueue = t.assignedTo && t.assignedTo.email === userEmail;
      } else if (agentQueueFilter === 'critical') {
        matchesQueue = t.priority === 'CRITICAL';
      } else if (agentQueueFilter === 'breaching') {
        matchesQueue = t.priority === 'CRITICAL' || t.priority === 'HIGH';
      }
      
      return matchesSearch && matchesMainFilters && matchesQueue;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter, agentQueueFilter, userEmail]);

  // Categories count dynamically
  const categoriesCount = useMemo(() => {
    const counts = { network: 0, software: 0, hardware: 0, access: 0, security: 0, general: 0 };
    tickets.forEach(t => {
      const cat = detectCategory(t.title, t.description);
      if (counts[cat] !== undefined) counts[cat]++;
      else counts.general++;
    });
    return counts;
  }, [tickets]);

  const topCategory = useMemo(() => {
    let maxCat = 'general';
    let maxVal = -1;
    Object.entries(categoriesCount).forEach(([cat, val]) => {
      if (val > maxVal) {
        maxVal = val;
        maxCat = cat;
      }
    });
    return maxCat;
  }, [categoriesCount]);

  // Load calculation dynamically (counting accepted/active and resolved tickets)
  const agentLoads = useMemo(() => {
    const loads = {};
    agents.forEach(agent => {
      loads[agent.fullName] = { active: 0, resolved: 0 };
    });
    tickets.forEach(t => {
      if (t.assignedTo && loads[t.assignedTo.fullName]) {
        if (t.status === 'RESOLVED' || t.status === 'CLOSED') {
          loads[t.assignedTo.fullName].resolved++;
        } else {
          loads[t.assignedTo.fullName].active++;
        }
      }
    });
    return Object.entries(loads).map(([name, stats]) => ({ 
      name, 
      load: stats.active, 
      resolvedCount: stats.resolved 
    }));
  }, [tickets, agents]);

  // Busy/least loaded stats
  const busyAgentStats = useMemo(() => {
    const activeLoads = agentLoads.filter(a => a.name !== 'N/A');
    if (activeLoads.length === 0) return { mostBusy: 'N/A', leastBusy: 'N/A', maxLoad: 0, minLoad: 0 };
    let maxLoad = -1;
    let minLoad = Infinity;
    let mostBusy = 'N/A';
    let leastBusy = 'N/A';
    activeLoads.forEach(agent => {
      if (agent.load > maxLoad) {
        maxLoad = agent.load;
        mostBusy = agent.name;
      }
      if (agent.load < minLoad) {
        minLoad = agent.load;
        leastBusy = agent.name;
      }
    });
    return { mostBusy, leastBusy, maxLoad, minLoad };
  }, [agentLoads]);

  if (!token) {
    return (
      <LoginScreen
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        fullName={fullName}
        setFullName={setFullName}
        roleSelection={roleSelection}
        setRoleSelection={setRoleSelection}
        authView={authView}
        setAuthView={setAuthView}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleGoogleLogin={handleGoogleLogin}
        errorMessage={errorMessage}
        loading={loading}
      />
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <Sidebar 
        view={view} 
        setView={setView} 
        userEmail={userEmail} 
        userRole={userRole} 
        handleLogout={handleLogout} 
      />

      {/* Main workspace */}
      <main className="main-content">
        
        {/* Banner Alert messages */}
        {successMessage && (
          <div style={{
            position: 'absolute', top: 20, right: 28, background: 'var(--signal-healthy-soft)',
            border: '1px solid var(--signal-healthy-border)', color: 'var(--signal-healthy)',
            padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', zIndex: 100
          }} onClick={() => setSuccessMessage('')}>
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div style={{
            position: 'absolute', top: 20, right: 28, background: 'var(--signal-critical-soft)',
            border: '1px solid var(--signal-critical-border)', color: 'var(--signal-critical)',
            padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', zIndex: 100
          }} onClick={() => setErrorMessage('')}>
            {errorMessage}
          </div>
        )}

        {/* 1. Employee Dashboard Desk */}
        {view === 'employee' && (
          <EmployeeDashboard
            myTickets={myTickets}
            userRole={userRole}
            setShowCreateModal={setShowCreateModal}
            handleSelectTicket={handleSelectTicket}
            setView={setView}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleSendChatMessage={handleSendChatMessage}
            handleTriggerProposeTicket={handleTriggerProposeTicket}
            isTyping={isTyping}
            chatEndRef={chatEndRef}
          />
        )}

        {/* 2. Agent Queue Dashboard */}
        {view === 'agent' && (
          <AgentQueue
            filteredQueueTickets={filteredQueueTickets}
            selectedTicket={selectedTicket}
            handleSelectTicket={handleSelectTicket}
            agentQueueFilter={agentQueueFilter}
            setAgentQueueFilter={setAgentQueueFilter}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            userRole={userRole}
            userEmail={userEmail}
            handleUpdateStatus={handleUpdateStatus}
            similarTickets={similarTickets}
            ticketHistory={ticketHistory}
          />
        )}

        {/* 3. Admin Analytics/Insights Panel */}
        {view === 'admin' && (
          <AdminInsights
            tickets={tickets}
            fetchTickets={fetchTickets}
            openCount={openCount}
            resolvedCount={resolvedCount}
            progressCount={progressCount}
            criticalCount={criticalCount}
            categoriesCount={categoriesCount}
            topCategory={topCategory}
            busyAgentStats={busyAgentStats}
            agentLoads={agentLoads}
          />
        )}
      </main>

      {/* Ticket creation Modal Overlay popup */}
      <CreateTicketModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        ticketTitle={ticketTitle}
        setTicketTitle={setTicketTitle}
        ticketDescription={ticketDescription}
        setTicketDescription={setTicketDescription}
        onSubmit={handleCreateTicket}
        loading={loading}
      />
    </div>
  );
}
