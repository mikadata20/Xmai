import { useState } from 'react';
import { useSendingProfiles } from '../hooks/useSendingProfiles';
import Modal from '../components/common/Modal';

const SendingProfiles = () => {
    const { profiles, loading, createProfile, updateProfile, deleteProfile } = useSendingProfiles();
    const [showModal, setShowModal] = useState(false);
    const [showTestModal, setShowTestModal] = useState(false);
    const [editingProfile, setEditingProfile] = useState(null);
    const [testingProfile, setTestingProfile] = useState(null);
    const [testEmail, setTestEmail] = useState('');
    const [testResult, setTestResult] = useState(null);
    const [testing, setTesting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        smtp_host: '',
        smtp_port: 587,
        smtp_username: '',
        smtp_password: '',
        from_address: '',
        use_tls: true
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (editingProfile) {
            const { error } = await updateProfile(editingProfile.id, formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        } else {
            const { error } = await createProfile(formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        }
    };

    const handleEdit = (profile) => {
        setEditingProfile(profile);
        setFormData({
            name: profile.name,
            smtp_host: profile.smtp_host,
            smtp_port: profile.smtp_port,
            smtp_username: profile.smtp_username,
            smtp_password: profile.smtp_password,
            from_address: profile.from_address,
            use_tls: profile.use_tls
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus profile ini?')) {
            await deleteProfile(id);
        }
    };

    const handleTestEmail = (profile) => {
        setTestingProfile(profile);
        setTestEmail('');
        setTestResult(null);
        setShowTestModal(true);
    };

    const sendTestEmail = async () => {
        if (!testEmail) {
            alert('Masukkan email tujuan untuk test');
            return;
        }

        setTesting(true);
        setTestResult(null);

        try {
            console.log('📧 Sending test email to backend API...');

            const response = await fetch('http://localhost:3001/api/test-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    profile: testingProfile,
                    testEmail: testEmail
                })
            });

            const result = await response.json();

            if (result.success) {
                setTestResult({
                    success: true,
                    message: `✅ ${result.message}`,
                    details: `
Message ID: ${result.messageId}

Profile: ${testingProfile.name}
SMTP Host: ${testingProfile.smtp_host}:${testingProfile.smtp_port}
From: ${testingProfile.from_address}

✅ Email berhasil dikirim! Cek inbox Anda.
                    `
                });
            } else {
                setTestResult({
                    success: false,
                    message: '❌ Gagal mengirim test email',
                    details: result.message || 'Unknown error'
                });
            }
        } catch (error) {
            console.error('Error:', error);
            setTestResult({
                success: false,
                message: '❌ Gagal terhubung ke backend API',
                details: `
Error: ${error.message}

Pastikan backend server sudah berjalan di http://localhost:3001

Cara menjalankan backend:
1. Buka terminal baru
2. cd d:\\Xmail\\backend
3. npm start
                `
            });
        } finally {
            setTesting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            smtp_host: '',
            smtp_port: 587,
            smtp_username: '',
            smtp_password: '',
            from_address: '',
            use_tls: true
        });
        setEditingProfile(null);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading profiles...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Sending Profiles</h1>
                <p className="page-description">
                    Configure SMTP servers for sending phishing simulation emails
                </p>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        ➕ Add Sending Profile
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3">
                {profiles.map(profile => (
                    <div key={profile.id} className="card">
                        <h3 className="card-title">{profile.name}</h3>
                        <div style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                            <p><strong>Host:</strong> {profile.smtp_host}</p>
                            <p><strong>Port:</strong> {profile.smtp_port}</p>
                            <p><strong>From:</strong> {profile.from_address}</p>
                            <p><strong>TLS:</strong> {profile.use_tls ? 'Enabled' : 'Disabled'}</p>
                        </div>
                        <div style={{ marginTop: 'var(--spacing-lg)', display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                            <button
                                className="btn btn-sm btn-success"
                                onClick={() => handleTestEmail(profile)}
                                style={{ background: 'var(--color-success)' }}
                            >
                                ✉️ Test Email
                            </button>
                            <button className="btn btn-sm btn-ghost" onClick={() => handleEdit(profile)}>
                                ✏️ Edit
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(profile.id)}>
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                ))}

                {profiles.length === 0 && (
                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                        <div className="empty-state-icon">📧</div>
                        <div className="empty-state-title">No sending profiles yet</div>
                        <p>Create your first SMTP profile to send emails</p>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); resetForm(); }}
                title={editingProfile ? 'Edit Sending Profile' : 'Add Sending Profile'}
            >
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Profile Name</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., Gmail SMTP"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">SMTP Host</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.smtp_host}
                            onChange={(e) => setFormData({ ...formData, smtp_host: e.target.value })}
                            placeholder="e.g., smtp.gmail.com"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">SMTP Port</label>
                        <input
                            type="number"
                            className="input"
                            value={formData.smtp_port}
                            onChange={(e) => setFormData({ ...formData, smtp_port: parseInt(e.target.value) })}
                            placeholder="587"
                            required
                        />
                        <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Common ports: 587 (TLS), 465 (SSL), 25 (Non-encrypted)
                        </small>
                    </div>

                    <div className="input-group">
                        <label className="input-label">SMTP Username</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.smtp_username}
                            onChange={(e) => setFormData({ ...formData, smtp_username: e.target.value })}
                            placeholder="your-email@gmail.com"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">SMTP Password</label>
                        <input
                            type="password"
                            className="input"
                            value={formData.smtp_password}
                            onChange={(e) => setFormData({ ...formData, smtp_password: e.target.value })}
                            placeholder="App password or SMTP password"
                            required
                        />
                        <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            For Gmail, use App Password (not your regular password)
                        </small>
                    </div>

                    <div className="input-group">
                        <label className="input-label">From Address</label>
                        <input
                            type="email"
                            className="input"
                            value={formData.from_address}
                            onChange={(e) => setFormData({ ...formData, from_address: e.target.value })}
                            placeholder="noreply@company.com"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={formData.use_tls}
                                onChange={(e) => setFormData({ ...formData, use_tls: e.target.checked })}
                            />
                            <span className="input-label" style={{ marginBottom: 0 }}>Use TLS/SSL</span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            {editingProfile ? 'Update Profile' : 'Create Profile'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => { setShowModal(false); resetForm(); }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Test Email Modal */}
            <Modal
                isOpen={showTestModal}
                onClose={() => { setShowTestModal(false); setTestResult(null); }}
                title={`Test Email - ${testingProfile?.name}`}
            >
                <div>
                    <div className="input-group">
                        <label className="input-label">Send Test Email To:</label>
                        <input
                            type="email"
                            className="input"
                            value={testEmail}
                            onChange={(e) => setTestEmail(e.target.value)}
                            placeholder="your-email@example.com"
                            disabled={testing}
                        />
                        <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Masukkan email Anda untuk menerima test email
                        </small>
                    </div>

                    {testResult && (
                        <div style={{
                            marginTop: 'var(--spacing-lg)',
                            padding: 'var(--spacing-md)',
                            borderRadius: 'var(--radius-md)',
                            background: testResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            border: `1px solid ${testResult.success ? 'var(--color-success)' : 'var(--color-danger)'}`
                        }}>
                            <div style={{
                                fontWeight: 500,
                                marginBottom: 'var(--spacing-sm)',
                                color: testResult.success ? 'var(--color-success)' : 'var(--color-danger)'
                            }}>
                                {testResult.message}
                            </div>
                            <pre style={{
                                fontSize: '0.75rem',
                                color: 'var(--color-text-muted)',
                                whiteSpace: 'pre-wrap',
                                margin: 0
                            }}>
                                {testResult.details}
                            </pre>
                        </div>
                    )}

                    <div style={{
                        marginTop: 'var(--spacing-lg)',
                        padding: 'var(--spacing-md)',
                        background: 'var(--color-bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.875rem'
                    }}>
                        <strong>ℹ️ Note:</strong>
                        <p style={{ marginTop: 'var(--spacing-sm)', color: 'var(--color-text-muted)' }}>
                            Backend API sudah siap! Pastikan backend server berjalan di http://localhost:3001
                            sebelum mengirim test email. Jalankan dengan: <code>cd backend && npm start</code>
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button
                            className="btn btn-primary"
                            onClick={sendTestEmail}
                            disabled={testing || !testEmail}
                            style={{ flex: 1 }}
                        >
                            {testing ? '⏳ Sending...' : '📧 Send Test Email'}
                        </button>
                        <button
                            className="btn btn-ghost"
                            onClick={() => { setShowTestModal(false); setTestResult(null); }}
                            disabled={testing}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default SendingProfiles;
