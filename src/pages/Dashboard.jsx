import { useState, useEffect } from 'react';
import { useCampaigns } from '../hooks/useCampaigns';
import { supabase } from '../lib/supabase';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
    const { campaigns, loading } = useCampaigns();
    const [stats, setStats] = useState({
        totalCampaigns: 0,
        activeCampaigns: 0,
        totalTargets: 0,
        successRate: 0
    });
    const [chartData, setChartData] = useState({
        timeline: [],
        statusDistribution: [],
        eventTypes: []
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch campaign targets for statistics
                const { data: targets } = await supabase
                    .from('campaign_targets')
                    .select('*');

                // Fetch events for timeline
                const { data: events } = await supabase
                    .from('campaign_events')
                    .select('*')
                    .order('created_at', { ascending: true });

                // Calculate stats
                const activeCampaigns = campaigns.filter(c => c.status === 'running').length;
                const totalTargets = targets?.length || 0;
                const clickedTargets = targets?.filter(t => t.link_clicked).length || 0;
                const successRate = totalTargets > 0
                    ? ((clickedTargets / totalTargets) * 100).toFixed(1)
                    : 0;

                setStats({
                    totalCampaigns: campaigns.length,
                    activeCampaigns,
                    totalTargets,
                    successRate
                });

                // Process timeline data (group by date)
                const timelineMap = {};
                events?.forEach(event => {
                    const date = new Date(event.created_at).toLocaleDateString();
                    if (!timelineMap[date]) {
                        timelineMap[date] = { date, sent: 0, opened: 0, clicked: 0, submitted: 0 };
                    }
                    timelineMap[date][event.event_type]++;
                });
                const timelineData = Object.values(timelineMap).slice(-7); // Last 7 days

                // Status distribution
                const statusMap = {};
                campaigns.forEach(campaign => {
                    statusMap[campaign.status] = (statusMap[campaign.status] || 0) + 1;
                });
                const statusData = Object.entries(statusMap).map(([name, value]) => ({
                    name: name.charAt(0).toUpperCase() + name.slice(1),
                    value
                }));

                // Event types distribution
                const eventMap = { sent: 0, opened: 0, clicked: 0, submitted: 0 };
                events?.forEach(event => {
                    eventMap[event.event_type]++;
                });
                const eventData = Object.entries(eventMap).map(([name, value]) => ({
                    name: name.charAt(0).toUpperCase() + name.slice(1),
                    value
                }));

                setChartData({
                    timeline: timelineData,
                    statusDistribution: statusData,
                    eventTypes: eventData
                });

            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        if (campaigns.length > 0) {
            fetchDashboardData();
        }
    }, [campaigns]);

    const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b'];

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-description">
                    Overview of all phishing simulation campaigns and their performance metrics
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4">
                <div className="stat-card">
                    <div className="stat-value">{stats.totalCampaigns}</div>
                    <div className="stat-label">Total Campaigns</div>
                    <div className="stat-icon">🎯</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.activeCampaigns}</div>
                    <div className="stat-label">Active Campaigns</div>
                    <div className="stat-icon">⚡</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.totalTargets}</div>
                    <div className="stat-label">Total Targets</div>
                    <div className="stat-icon">👥</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{stats.successRate}%</div>
                    <div className="stat-label">Click Rate</div>
                    <div className="stat-icon">📊</div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2" style={{ marginTop: 'var(--spacing-xl)' }}>
                {/* Timeline Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Campaign Activity Timeline</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.timeline}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="date" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    background: '#1a2332',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="sent" stroke="#6366f1" strokeWidth={2} />
                            <Line type="monotone" dataKey="opened" stroke="#10b981" strokeWidth={2} />
                            <Line type="monotone" dataKey="clicked" stroke="#f59e0b" strokeWidth={2} />
                            <Line type="monotone" dataKey="submitted" stroke="#ef4444" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Event Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Event Distribution</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData.eventTypes}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    background: '#1a2332',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Campaign Status Distribution */}
            <div className="grid grid-cols-2" style={{ marginTop: 'var(--spacing-xl)' }}>
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Campaign Status Distribution</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={chartData.statusDistribution}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {chartData.statusDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: '#1a2332',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Recent Campaigns */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Recent Campaigns</h3>
                    </div>
                    <div className="campaign-list">
                        {campaigns.slice(0, 5).map(campaign => (
                            <div key={campaign.id} className="campaign-item">
                                <div className="campaign-info">
                                    <div className="campaign-name">{campaign.name}</div>
                                    <div className="campaign-date">
                                        {new Date(campaign.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <span className={`badge badge-${campaign.status === 'running' ? 'success' : campaign.status === 'completed' ? 'info' : 'warning'}`}>
                                    {campaign.status}
                                </span>
                            </div>
                        ))}
                        {campaigns.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-state-icon">📭</div>
                                <div className="empty-state-title">No campaigns yet</div>
                                <p>Create your first campaign to get started</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
