
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Truck,
  RefreshCw,
  Search,
  Menu,
  X,
  Activity,
  CheckCircle,
  ArrowUpRight,
  UserRound,
  PhoneCall,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

import {
  getOpsMetrics,
  getConversations,
  getConversationMessages,
  handoffConversation
} from './services/opsService';

import NdrShipments from './components/NdrShipments';
import './App.css';

function App() {
  const [page, setPage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [metrics, setMetrics] = useState({});
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [handoffLoading, setHandoffLoading] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [metricsData, conversationData] = await Promise.all([
        getOpsMetrics(),
        getConversations()
      ]);

      setMetrics(metricsData);
      setConversations(conversationData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load operations data. Please refresh.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openConversation = async (conversation) => {
    setSelectedConversation(conversation);
    setMessages([]);
    setMessagesLoading(true);
    setError('');

    try {
      const data = await getConversationMessages(conversation._id);
      setMessages(data);
    } catch (err) {
      setError('Unable to load conversation messages.');
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleHandoff = async () => {
    if (!selectedConversation) return;

    if (!window.confirm('Transfer this conversation to a human agent?')) {
      return;
    }

    try {
      setHandoffLoading(true);
      setError('');

      await handoffConversation(selectedConversation._id);

      await loadData();

      setSelectedConversation((current) =>
        current ? { ...current, status: 'HANDED_OFF' } : current
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to hand off this conversation.'
      );
    } finally {
      setHandoffLoading(false);
    }
  };

  const filteredConversations = conversations.filter((conversation) => {
    const searchable = [
      conversation.awb,
      conversation.language,
      conversation.status
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchable.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ||
      conversation.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'shipments', label: 'Shipments', icon: Package },
    { id: 'conversations', label: 'Conversations', icon: MessageSquare }
  ];

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Truck size={23} />
          </div>

          <div className="brand-copy">
            <strong>Dellivery</strong>
            <span>RESCUE AI</span>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? 'active' : ''}`}
                onClick={() => {
                  setPage(item.id);
                  setSidebarOpen(false);
                  setError('');
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-indicator">
            <span className="online-indicator" />
            <div>
              <strong>Operations workspace</strong>
              <small>Connected to backend</small>
            </div>
          </div>

          <div className="sidebar-brand-footer">
            <ShieldCheck size={16} />
            Dellivery RescueAI
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button menu-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>
              {navigation.find((item) => item.id === page)?.label}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="topbar-team">Operations Team</span>
            <div className="topbar-avatar">
              <UserRound size={18} />
            </div>
          </div>
        </header>

        <div className="page-container">
          {error && (
            <div className="alert-banner">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError('')} aria-label="Dismiss error">
                <X size={16} />
              </button>
            </div>
          )}

          {page === 'overview' && (
            <Overview
              metrics={metrics}
              conversations={conversations}
              loading={loading}
              onRefresh={loadData}
              onViewAll={() => setPage('conversations')}
              onSelectConversation={openConversation}
            />
          )}

          {page === 'shipments' && <NdrShipments />}

          {page === 'conversations' && (
            <Conversations
              conversations={filteredConversations}
              search={search}
              setSearch={setSearch}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              selectedConversation={selectedConversation}
              messages={messages}
              messagesLoading={messagesLoading}
              handoffLoading={handoffLoading}
              onSelect={openConversation}
              onHandoff={handleHandoff}
              onRefresh={loadData}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, description, icon: Icon }) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span>{label}</span>
        <div className="metric-icon">
          <Icon size={19} />
        </div>
      </div>
      <strong className="metric-value">{value}</strong>
      <small>{description}</small>
    </div>
  );
}

function StatusBadge({ status }) {
  const value = (status || 'UNKNOWN').toLowerCase().replaceAll('_', '-');

  return (
    <span className={`status-badge status-${value}`}>
      {(status || 'UNKNOWN').replaceAll('_', ' ')}
    </span>
  );
}

function ConversationRows({ conversations, onSelect, selectedId }) {
  if (!conversations.length) {
    return <div className="empty-state">No conversations found.</div>;
  }

  return (
    <div className="conversation-rows">
      {conversations.map((conversation) => (
        <button
          key={conversation._id}
          className={`conversation-row ${
            selectedId === conversation._id ? 'selected' : ''
          }`}
          onClick={() => onSelect(conversation)}
        >
          <div className="conversation-avatar">
            <UserRound size={18} />
          </div>

          <div className="conversation-row-info">
            <strong>{conversation.awb || 'Unknown shipment'}</strong>
            <span>
              {conversation.language || 'Language not specified'}
            </span>
          </div>

          <StatusBadge status={conversation.status} />
        </button>
      ))}
    </div>
  );
}

function Overview({
  metrics,
  conversations,
  loading,
  onRefresh,
  onViewAll,
  onSelectConversation
}) {
  return (
    <>
      <PageHeading
        eyebrow="OPERATIONS CENTER"
        title="Overview"
        description="Monitor delivery recovery and customer support operations."
        action={
          <button className="secondary-button" onClick={onRefresh}>
            <RefreshCw size={16} />
            Refresh
          </button>
        }
      />

      {loading ? (
        <div className="loading-panel">Loading operations data...</div>
      ) : (
        <>
          <div className="metrics-grid">
            <MetricCard
              label="Total conversations"
              value={metrics.total ?? 0}
              description="All recorded conversations"
              icon={MessageSquare}
            />
            <MetricCard
              label="Active conversations"
              value={metrics.active ?? 0}
              description="Currently being handled"
              icon={Activity}
            />
            <MetricCard
              label="Successfully rescued"
              value={metrics.rescued ?? 0}
              description="Recovered shipments"
              icon={CheckCircle}
            />
            <MetricCard
              label="Rescue rate"
              value={`${metrics.rescueRate ?? 0}%`}
              description="Successful rescue percentage"
              icon={ArrowUpRight}
            />
          </div>

          <div className="secondary-stats">
            <div>
              <span>Resolved</span>
              <strong>{metrics.resolved ?? 0}</strong>
            </div>
            <div>
              <span>Handed off</span>
              <strong>{metrics.handedOff ?? 0}</strong>
            </div>
            <div>
              <span>Opted out</span>
              <strong>{metrics.optedOut ?? 0}</strong>
            </div>
          </div>

          <section className="content-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent conversations</h2>
                <p>Latest customer recovery activity</p>
              </div>
              <button className="text-button" onClick={onViewAll}>
                View all
              </button>
            </div>

            <ConversationRows
              conversations={conversations.slice(0, 5)}
              onSelect={onSelectConversation}
            />
          </section>
        </>
      )}
    </>
  );
}

function Conversations({
  conversations,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  selectedConversation,
  messages,
  messagesLoading,
  handoffLoading,
  onSelect,
  onHandoff,
  onRefresh
}) {
  return (
    <>
      <PageHeading
        eyebrow="CUSTOMER SUPPORT"
        title="Conversations"
        description="Review customer interactions and manage human handoffs."
        action={
          <button className="secondary-button" onClick={onRefresh}>
            <RefreshCw size={16} />
            Refresh
          </button>
        }
      />

      <div className="conversation-workspace">
        <section className="content-panel conversation-list-panel">
          <div className="conversation-filters">
            <div className="search-field">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search AWB or language"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter conversations by status"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="RESOLVED">Resolved</option>
              <option value="HANDED_OFF">Handed off</option>
              <option value="OPTED_OUT">Opted out</option>
            </select>
          </div>

          <ConversationRows
            conversations={conversations}
            onSelect={onSelect}
            selectedId={selectedConversation?._id}
          />
        </section>

        <section className="content-panel chat-panel">
          {!selectedConversation ? (
            <div className="empty-chat">
              <MessageSquare size={34} />
              <h3>Select a conversation</h3>
              <p>Choose a conversation to view its message history.</p>
            </div>
          ) : (
            <>
              <div className="chat-heading">
                <div>
                  <h2>{selectedConversation.awb}</h2>
                  <p>
                    {selectedConversation.language || 'Language not specified'}
                  </p>
                </div>
                <StatusBadge status={selectedConversation.status} />
              </div>

              <div className="chat-history">
                {messagesLoading ? (
                  <div className="loading-panel">Loading messages...</div>
                ) : messages.length === 0 ? (
                  <div className="empty-state">No messages available.</div>
                ) : (
                  messages.map((item, index) => (
                    <div
                      key={item._id || index}
                      className={`chat-message ${
                        item.sender === 'CUSTOMER' ? 'from-customer' : 'from-agent'
                      }`}
                    >
                      <span>
                        {item.sender === 'CUSTOMER' ? 'Customer' : 'RescueAI'}
                      </span>
                      <p>{item.text}</p>
                      <small>
                        {item.timestamp
                          ? new Date(item.timestamp).toLocaleString()
                          : ''}
                      </small>
                    </div>
                  ))
                )}
              </div>

              {selectedConversation.status === 'ACTIVE' && (
                <div className="chat-actions">
                  <button
                    className="primary-button"
                    onClick={onHandoff}
                    disabled={handoffLoading}
                  >
                    <PhoneCall size={16} />
                    {handoffLoading ? 'Transferring...' : 'Transfer to human agent'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}

export default App;
