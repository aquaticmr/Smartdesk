import React from 'react';
import TopBar from '../components/layout/TopBar';
import Icon from '../components/common/Icon';
import Avatar from '../components/common/Avatar';
import AiMark from '../components/common/AiMark';
import MetricCard from '../components/insights/MetricCard';
import InsightCard from '../components/insights/InsightCard';

export const AdminInsights = ({
  tickets = [],
  fetchTickets,
  openCount,
  resolvedCount,
  progressCount,
  criticalCount,
  categoriesCount = {},
  topCategory,
  busyAgentStats = {},
  agentLoads = []
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', paddingBottom: 30 }}>
      <TopBar 
        title="insights overview" 
        subtitle="Calculated dynamically from PostgreSQL database" 
        right={
          <button onClick={fetchTickets} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }}>
            <Icon name="refresh" size={13} /> Sync DB
          </button>
        } 
      />
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
        
        {/* Core metrics indicators */}
        <div className="admin-metrics-grid">
          <MetricCard label="open tickets" value={openCount} />
          <MetricCard label="resolved total" value={resolvedCount} />
          <MetricCard label="active progress" value={progressCount} />
          <MetricCard label="critical items" value={criticalCount} />
        </div>

        {/* Split charts column */}
        <div className="admin-dashboard-splits">
          
          {/* Category breakdown bar charts */}
          <div className="admin-section-box">
            <h3>Tickets Category Split</h3>
            {tickets.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No ticket categorization data loaded.</div>
            ) : (
              <div>
                {[
                  { label: 'network', color: 'var(--signal-info)' },
                  { label: 'software', color: 'var(--accent)' },
                  { label: 'hardware', color: 'var(--signal-healthy)' },
                  { label: 'access', color: 'var(--signal-warning)' },
                  { label: 'security', color: 'var(--signal-critical)' }
                ].map(cat => {
                  const count = categoriesCount[cat.label] || 0;
                  const percent = tickets.length > 0 ? (count / tickets.length) * 100 : 0;
                  return (
                    <div key={cat.label} className="bar-chart-row">
                      <span className="bar-chart-label">{cat.label}</span>
                      <div className="bar-chart-track">
                        <div className="bar-chart-fill" style={{ width: `${percent}%`, background: cat.color }} />
                      </div>
                      <span className="bar-chart-value">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI generated weekly metrics advice */}
          <div className="admin-section-box ai-summary-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AiMark label="AI Platform Advice" />
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Generated weekly summary</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <InsightCard 
                icon="flag" 
                label="Top Issue Pattern" 
                value={`Categorizations show that "${topCategory}" is the highest ticket category this week, with ${categoriesCount[topCategory] || 0} items.`} 
              />
              <InsightCard 
                icon="clock" 
                label="Team Performance" 
                value={`Total tickets: ${tickets.length}. Least loaded: ${busyAgentStats.leastBusy} (${busyAgentStats.minLoad} tickets). Most loaded: ${busyAgentStats.mostBusy} (${busyAgentStats.maxLoad} tickets).`} 
              />
              <InsightCard 
                icon="refresh" 
                label="Vector Embeddings Status" 
                value={`All ${tickets.length} ticket documents are synchronized with the local SQLite vector database.`} 
              />
            </div>
          </div>
        </div>

        {/* Agent workload monitor logs */}
        <div className="admin-section-box">
          <h3 style={{ marginBottom: 12 }}>Agent Queue Workload Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {agentLoads.map((agent, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={agent.name} size={24} />
                <span style={{ fontSize: 12, width: 100, flexShrink: 0, fontWeight: 500 }}>{agent.name}</span>
                <div className="bar-chart-track" style={{ flex: 1 }}>
                  <div 
                    className="bar-chart-fill" 
                    style={{ 
                      width: `${Math.min((agent.load / 8) * 100, 100)}%`, 
                      background: agent.load > 4 ? 'var(--signal-critical)' : 'var(--signal-healthy)' 
                    }} 
                  />
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', width: 120, textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {agent.load} active / {agent.resolvedCount} closed
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminInsights;
