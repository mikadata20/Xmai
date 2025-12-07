import { useState } from 'react';
import { useCampaigns } from '../hooks/useCampaigns';
import CampaignWizard from '../components/campaign/CampaignWizard';

const Campaigns = () => {
    const { campaigns, loading, deleteCampaign } = useCampaigns();
    const [showWizard, setShowWizard] = useState(false);

    const handleDelete = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus campaign ini?')) {
            await deleteCampaign(id);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            draft: 'badge-secondary',
            scheduled: 'badge-warning',
            running: 'badge-success',
            completed: 'badge-primary'
        };
        return badges[status] || 'badge-secondary';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading campaigns...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Campaigns</h1>
                <p className="page-description">
                    Manage and monitor your phishing simulation campaigns
                </p>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => setShowWizard(true)}>
                        🚀 New Campaign
                    </button>
                </div>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Campaign Name</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Scheduled</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {campaigns.map(campaign => (
                            <tr key={campaign.id}>
                                <td>
                                    <div style={{ fontWeight: 500 }}>{campaign.name}</div>
                                    {campaign.description && (
                                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                            {campaign.description}
                                        </div>
                                    )}
                                </td>
                                <td>
                                    <span className={`badge ${getStatusBadge(campaign.status)}`}>
                                        {campaign.status}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                                    {new Date(campaign.created_at).toLocaleDateString()}
                                </td>
                                <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                                    {campaign.scheduled_at ? new Date(campaign.scheduled_at).toLocaleString() : 'N/A'}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                        <button
                                            className="btn btn-sm btn-ghost"
                                            onClick={() => window.location.href = `/campaigns/${campaign.id}`}
                                        >
                                            📊 View
                                        </button>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(campaign.id)}>
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {campaigns.length === 0 && (
                            <tr>
                                <td colSpan="5">
                                    <div className="empty-state">
                                        <div className="empty-state-icon">🎯</div>
                                        <div className="empty-state-title">No campaigns yet</div>
                                        <p>Create your first campaign to start phishing simulations</p>
                                        <button className="btn btn-primary" onClick={() => setShowWizard(true)} style={{ marginTop: 'var(--spacing-md)' }}>
                                            🚀 Create Campaign
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <CampaignWizard isOpen={showWizard} onClose={() => setShowWizard(false)} />
        </div>
    );
};

export default Campaigns;
