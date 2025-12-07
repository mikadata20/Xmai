import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useTemplates } from '../../hooks/useTemplates';
import { useSendingProfiles } from '../../hooks/useSendingProfiles';
import { useLandingPages } from '../../hooks/useLandingPages';
import { useTargets } from '../../hooks/useTargets';
import Modal from '../common/Modal';
import StepIndicator from '../common/StepIndicator';
import './CampaignWizard.css';

const CampaignWizard = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { templates } = useTemplates();
    const { profiles } = useSendingProfiles();
    const { pages } = useLandingPages();
    const { groups, targets } = useTargets();

    const [currentStep, setCurrentStep] = useState(0);
    const [campaignData, setCampaignData] = useState({
        name: '',
        description: '',
        launch_type: 'immediate',
        scheduled_at: '',
        email_template_id: null,
        landing_page_id: null,
        sending_profile_id: null,
        target_groups: [],
        target_users: []
    });

    const steps = [
        'Campaign Details',
        'Email Template',
        'Landing Page',
        'Sending Profile',
        'Select Targets',
        'Review & Launch'
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleLaunch = async () => {
        try {
            // Create campaign
            const { data: campaign, error: campaignError } = await supabase
                .from('campaigns')
                .insert([{
                    name: campaignData.name,
                    description: campaignData.description,
                    status: campaignData.launch_type === 'immediate' ? 'running' : 'scheduled',
                    email_template_id: campaignData.email_template_id,
                    landing_page_id: campaignData.landing_page_id,
                    sending_profile_id: campaignData.sending_profile_id,
                    scheduled_at: campaignData.launch_type === 'scheduled' ? campaignData.scheduled_at : null
                }])
                .select()
                .single();

            if (campaignError) throw campaignError;

            // Add campaign targets
            const selectedTargets = targets.filter(t =>
                campaignData.target_users.includes(t.id) ||
                campaignData.target_groups.includes(t.group_id)
            );

            const campaignTargets = selectedTargets.map(target => ({
                campaign_id: campaign.id,
                target_id: target.id,
                tracking_token: `${campaign.id}-${target.id}-${Date.now()}`
            }));

            const { error: targetsError } = await supabase
                .from('campaign_targets')
                .insert(campaignTargets);

            if (targetsError) throw targetsError;

            alert(`Campaign "${campaign.name}" created successfully!`);
            onClose();
            navigate('/campaigns');
        } catch (error) {
            console.error('Error creating campaign:', error);
            alert('Failed to create campaign: ' + error.message);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 0:
                return (
                    <div className="wizard-step">
                        <h3>Campaign Details</h3>
                        <div className="input-group">
                            <label className="input-label">Campaign Name *</label>
                            <input
                                type="text"
                                className="input"
                                value={campaignData.name}
                                onChange={(e) => setCampaignData({ ...campaignData, name: e.target.value })}
                                placeholder="e.g., Q4 Security Awareness Training"
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Description</label>
                            <textarea
                                className="input"
                                value={campaignData.description}
                                onChange={(e) => setCampaignData({ ...campaignData, description: e.target.value })}
                                placeholder="Brief description of this campaign"
                                rows="3"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Launch Type</label>
                            <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                    <input
                                        type="radio"
                                        name="launch_type"
                                        value="immediate"
                                        checked={campaignData.launch_type === 'immediate'}
                                        onChange={(e) => setCampaignData({ ...campaignData, launch_type: e.target.value })}
                                    />
                                    <span>Launch Immediately</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                                    <input
                                        type="radio"
                                        name="launch_type"
                                        value="scheduled"
                                        checked={campaignData.launch_type === 'scheduled'}
                                        onChange={(e) => setCampaignData({ ...campaignData, launch_type: e.target.value })}
                                    />
                                    <span>Schedule for Later</span>
                                </label>
                            </div>
                        </div>
                        {campaignData.launch_type === 'scheduled' && (
                            <div className="input-group">
                                <label className="input-label">Schedule Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="input"
                                    value={campaignData.scheduled_at}
                                    onChange={(e) => setCampaignData({ ...campaignData, scheduled_at: e.target.value })}
                                />
                            </div>
                        )}
                    </div>
                );

            case 1:
                return (
                    <div className="wizard-step">
                        <h3>Select Email Template</h3>
                        <div className="selection-grid">
                            {templates.map(template => (
                                <div
                                    key={template.id}
                                    className={`selection-card ${campaignData.email_template_id === template.id ? 'selected' : ''}`}
                                    onClick={() => setCampaignData({ ...campaignData, email_template_id: template.id })}
                                >
                                    <div className="selection-card-header">
                                        <h4>{template.name}</h4>
                                        {campaignData.email_template_id === template.id && <span className="check-icon">✓</span>}
                                    </div>
                                    <p className="selection-card-description">
                                        <strong>Subject:</strong> {template.subject}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="wizard-step">
                        <h3>Select Landing Page</h3>
                        <div className="selection-grid">
                            {pages.map(page => (
                                <div
                                    key={page.id}
                                    className={`selection-card ${campaignData.landing_page_id === page.id ? 'selected' : ''}`}
                                    onClick={() => setCampaignData({ ...campaignData, landing_page_id: page.id })}
                                >
                                    <div className="selection-card-header">
                                        <h4>{page.name}</h4>
                                        {campaignData.landing_page_id === page.id && <span className="check-icon">✓</span>}
                                    </div>
                                    <div style={{ marginTop: 'var(--spacing-sm)' }}>
                                        {page.capture_credentials && <span className="badge badge-success" style={{ marginRight: 'var(--spacing-xs)' }}>Captures Credentials</span>}
                                        {page.capture_passwords && <span className="badge badge-warning">Captures Passwords</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="wizard-step">
                        <h3>Select Sending Profile</h3>
                        <div className="selection-grid">
                            {profiles.map(profile => (
                                <div
                                    key={profile.id}
                                    className={`selection-card ${campaignData.sending_profile_id === profile.id ? 'selected' : ''}`}
                                    onClick={() => setCampaignData({ ...campaignData, sending_profile_id: profile.id })}
                                >
                                    <div className="selection-card-header">
                                        <h4>{profile.name}</h4>
                                        {campaignData.sending_profile_id === profile.id && <span className="check-icon">✓</span>}
                                    </div>
                                    <p className="selection-card-description">
                                        {profile.smtp_host}:{profile.smtp_port}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 4:
                return (
                    <div className="wizard-step">
                        <h3>Select Targets</h3>
                        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                            <h4>Target Groups</h4>
                            <div className="selection-list">
                                {groups.map(group => {
                                    const memberCount = targets.filter(t => t.group_id === group.id).length;
                                    return (
                                        <label key={group.id} className="selection-item">
                                            <input
                                                type="checkbox"
                                                checked={campaignData.target_groups.includes(group.id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setCampaignData({
                                                            ...campaignData,
                                                            target_groups: [...campaignData.target_groups, group.id]
                                                        });
                                                    } else {
                                                        setCampaignData({
                                                            ...campaignData,
                                                            target_groups: campaignData.target_groups.filter(id => id !== group.id)
                                                        });
                                                    }
                                                }}
                                            />
                                            <div>
                                                <div className="selection-item-title">{group.name}</div>
                                                <div className="selection-item-description">{memberCount} members</div>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                        <div>
                            <h4>Individual Targets</h4>
                            <div className="selection-list">
                                {targets.map(target => (
                                    <label key={target.id} className="selection-item">
                                        <input
                                            type="checkbox"
                                            checked={campaignData.target_users.includes(target.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setCampaignData({
                                                        ...campaignData,
                                                        target_users: [...campaignData.target_users, target.id]
                                                    });
                                                } else {
                                                    setCampaignData({
                                                        ...campaignData,
                                                        target_users: campaignData.target_users.filter(id => id !== target.id)
                                                    });
                                                }
                                            }}
                                        />
                                        <div>
                                            <div className="selection-item-title">{target.first_name} {target.last_name}</div>
                                            <div className="selection-item-description">{target.email}</div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 5:
                const selectedTemplate = templates.find(t => t.id === campaignData.email_template_id);
                const selectedPage = pages.find(p => p.id === campaignData.landing_page_id);
                const selectedProfile = profiles.find(p => p.id === campaignData.sending_profile_id);
                const selectedTargets = targets.filter(t =>
                    campaignData.target_users.includes(t.id) ||
                    campaignData.target_groups.includes(t.group_id)
                );

                return (
                    <div className="wizard-step">
                        <h3>Review & Launch</h3>
                        <div className="review-section">
                            <div className="review-item">
                                <strong>Campaign Name:</strong>
                                <span>{campaignData.name}</span>
                            </div>
                            <div className="review-item">
                                <strong>Description:</strong>
                                <span>{campaignData.description || 'N/A'}</span>
                            </div>
                            <div className="review-item">
                                <strong>Launch Type:</strong>
                                <span>{campaignData.launch_type === 'immediate' ? 'Immediate' : `Scheduled for ${new Date(campaignData.scheduled_at).toLocaleString()}`}</span>
                            </div>
                            <div className="review-item">
                                <strong>Email Template:</strong>
                                <span>{selectedTemplate?.name}</span>
                            </div>
                            <div className="review-item">
                                <strong>Landing Page:</strong>
                                <span>{selectedPage?.name}</span>
                            </div>
                            <div className="review-item">
                                <strong>Sending Profile:</strong>
                                <span>{selectedProfile?.name}</span>
                            </div>
                            <div className="review-item">
                                <strong>Total Targets:</strong>
                                <span className="highlight">{selectedTargets.length} users</span>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    const canProceed = () => {
        switch (currentStep) {
            case 0:
                return campaignData.name.trim() !== '';
            case 1:
                return campaignData.email_template_id !== null;
            case 2:
                return campaignData.landing_page_id !== null;
            case 3:
                return campaignData.sending_profile_id !== null;
            case 4:
                return campaignData.target_groups.length > 0 || campaignData.target_users.length > 0;
            case 5:
                return true;
            default:
                return false;
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Campaign">
            <div className="campaign-wizard">
                <StepIndicator steps={steps} currentStep={currentStep} />

                <div className="wizard-content">
                    {renderStep()}
                </div>

                <div className="wizard-actions">
                    <button
                        className="btn btn-ghost"
                        onClick={handleBack}
                        disabled={currentStep === 0}
                    >
                        ← Back
                    </button>

                    {currentStep < steps.length - 1 ? (
                        <button
                            className="btn btn-primary"
                            onClick={handleNext}
                            disabled={!canProceed()}
                        >
                            Next →
                        </button>
                    ) : (
                        <button
                            className="btn btn-primary"
                            onClick={handleLaunch}
                            disabled={!canProceed()}
                        >
                            🚀 Launch Campaign
                        </button>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CampaignWizard;
