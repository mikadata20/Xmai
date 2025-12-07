import { useParams, useNavigate } from 'react-router-dom';
import { useCampaignAnalytics } from '../hooks/useCampaignAnalytics';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './CampaignDetail.css';

const CampaignDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { campaign, targets, events, stats, loading } = useCampaignAnalytics(id);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading campaign analytics...</p>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">❌</div>
                <div className="empty-state-title">Campaign not found</div>
                <button className="btn btn-primary" onClick={() => navigate('/campaigns')}>
                    ← Back to Campaigns
                </button>
            </div>
        );
    }

    const calculateRate = (count, total) => {
        return total > 0 ? ((count / total) * 100).toFixed(1) : 0;
    };

    // Prepare timeline data
    const timelineData = events.reduce((acc, event) => {
        const date = new Date(event.created_at).toLocaleDateString();
        const existing = acc.find(item => item.date === date);

        if (existing) {
            existing[event.event_type] = (existing[event.event_type] || 0) + 1;
        } else {
            acc.push({
                date,
                [event.event_type]: 1
            });
        }

        return acc;
    }, []);

    const exportToCSV = () => {
        const headers = ['Email', 'Name', 'Sent', 'Opened', 'Clicked', 'Submitted'];
        const rows = targets.map(t => [
            t.target.email,
            `${t.target.first_name} ${t.target.last_name}`,
            t.email_sent ? 'Yes' : 'No',
            t.email_opened ? 'Yes' : 'No',
            t.link_clicked ? 'Yes' : 'No',
            t.credentials_submitted ? 'Yes' : 'No'
        ]);

        const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `campaign-${campaign.name}-${Date.now()}.csv`;
        a.click();
    };

    return (
        <div className="campaign-detail">
            <div className="page-header">
                <div>
                    <button className="btn btn-ghost" onClick={() => navigate('/campaigns')} style={{ marginBottom: 'var(--spacing-sm)' }}>
                        ← Back to Campaigns
                    </button>
                    <h1 className="page-title">{campaign.name}</h1>
                    <p className="page-description">{campaign.description}</p>
                </div>
                <div className="page-actions">
                    <button className="btn btn-secondary" onClick={exportToCSV}>
                        📥 Export CSV
                    </button>
                    <span className={`badge ${campaign.status === 'running' ? 'badge-success' : 'badge-secondary'}`}>
                        {campaign.status}
                    </span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">📧</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.sent}/{stats.total}</div>
                        <div className="stat-label">Emails Sent</div>
                        <div className="stat-percentage">{calculateRate(stats.sent, stats.total)}%</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">👁️</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.opened}</div>
                        <div className="stat-label">Opened</div>
                        <div className="stat-percentage">{calculateRate(stats.opened, stats.sent)}%</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🖱️</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.clicked}</div>
                        <div className="stat-label">Clicked</div>
                        <div className="stat-percentage">{calculateRate(stats.clicked, stats.sent)}%</div>
                    </div>
                </div>

                <div className="stat-card highlight">
                    <div className="stat-icon">🎯</div>
                    <div className="stat-content">
                        <div className="stat-value">{stats.submitted}</div>
                        <div className="stat-label">Submitted Credentials</div>
                        <div className="stat-percentage">{calculateRate(stats.submitted, stats.sent)}%</div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="card">
                    <h3 className="card-title">Campaign Timeline</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={timelineData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="date" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    background: '#1f2937',
                                    border: '1px solid #374151',
                                    borderRadius: '8px'
                                }}
                            />
                            <Line type="monotone" dataKey="email_sent" stroke="#6366f1" name="Sent" />
                            <Line type="monotone" dataKey="email_opened" stroke="#10b981" name="Opened" />
                            <Line type="monotone" dataKey="link_clicked" stroke="#f59e0b" name="Clicked" />
                            <Line type="monotone" dataKey="credentials_submitted" stroke="#ef4444" name="Submitted" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <h3 className="card-title">Conversion Funnel</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={[
                            { name: 'Sent', value: stats.sent },
                            { name: 'Opened', value: stats.opened },
                            { name: 'Clicked', value: stats.clicked },
                            { name: 'Submitted', value: stats.submitted }
                        ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    background: '#1f2937',
                                    border: '1px solid #374151',
                                    borderRadius: '8px'
                                }}
                            />
                            <Bar dataKey="value" fill="url(#colorGradient)" />
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" />
                                    <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Campaign Info */}
            <div className="card">
                <h3 className="card-title">Campaign Information</h3>
                <div className="info-grid">
                    <div className="info-item">
                        <strong>Email Template:</strong>
                        <span>{campaign.email_template?.name}</span>
                    </div>
                    <div className="info-item">
                        <strong>Landing Page:</strong>
                        <span>{campaign.landing_page?.name}</span>
                    </div>
                    <div className="info-item">
                        <strong>Sending Profile:</strong>
                        <span>{campaign.sending_profile?.name}</span>
                    </div>
                    <div className="info-item">
                        <strong>Created:</strong>
                        <span>{new Date(campaign.created_at).toLocaleString()}</span>
                    </div>
                    {campaign.scheduled_at && (
                        <div className="info-item">
                            <strong>Scheduled:</strong>
                            <span>{new Date(campaign.scheduled_at).toLocaleString()}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Targets Table */}
            <div className="card">
                <h3 className="card-title">Target Details ({targets.length})</h3>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Position</th>
                                <th>Sent</th>
                                <th>Opened</th>
                                <th>Clicked</th>
                                <th>Submitted</th>
                            </tr>
                        </thead>
                        <tbody>
                            {targets.map(target => (
                                <tr key={target.id}>
                                    <td style={{ fontWeight: 500 }}>
                                        {target.target.first_name} {target.target.last_name}
                                    </td>
                                    <td>{target.target.email}</td>
                                    <td style={{ color: 'var(--color-text-muted)' }}>
                                        {target.target.position || 'N/A'}
                                    </td>
                                    <td>
                                        {target.email_sent ? <span className="status-icon success">✓</span> : <span className="status-icon">—</span>}
                                    </td>
                                    <td>
                                        {target.email_opened ? <span className="status-icon success">✓</span> : <span className="status-icon">—</span>}
                                    </td>
                                    <td>
                                        {target.link_clicked ? <span className="status-icon warning">✓</span> : <span className="status-icon">—</span>}
                                    </td>
                                    <td>
                                        {target.credentials_submitted ? <span className="status-icon danger">✓</span> : <span className="status-icon">—</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CampaignDetail;
