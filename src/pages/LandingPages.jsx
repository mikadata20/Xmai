import { useState } from 'react';
import { useLandingPages } from '../hooks/useLandingPages';
import Modal from '../components/common/Modal';

const LandingPages = () => {
    const { pages, loading, createPage, updatePage, deletePage } = useLandingPages();
    const [showModal, setShowModal] = useState(false);
    const [editingPage, setEditingPage] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        html_content: '',
        capture_credentials: true,
        capture_passwords: true,
        redirect_url: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (editingPage) {
            const { error } = await updatePage(editingPage.id, formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        } else {
            const { error } = await createPage(formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        }
    };

    const handleEdit = (page) => {
        setEditingPage(page);
        setFormData({
            name: page.name,
            html_content: page.html_content,
            capture_credentials: page.capture_credentials,
            capture_passwords: page.capture_passwords,
            redirect_url: page.redirect_url || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus landing page ini?')) {
            await deletePage(id);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            html_content: '',
            capture_credentials: true,
            capture_passwords: true,
            redirect_url: ''
        });
        setEditingPage(null);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading landing pages...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Landing Pages</h1>
                <p className="page-description">
                    Design fake credential capture pages for phishing simulations
                </p>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        ➕ Create Landing Page
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3">
                {pages.map(page => (
                    <div key={page.id} className="card">
                        <h3 className="card-title">{page.name}</h3>
                        <div style={{ marginTop: 'var(--spacing-md)' }}>
                            {page.capture_credentials && (
                                <span className="badge badge-success" style={{ marginRight: 'var(--spacing-sm)' }}>
                                    Captures Credentials
                                </span>
                            )}
                            {page.capture_passwords && (
                                <span className="badge badge-warning">Captures Passwords</span>
                            )}
                        </div>
                        {page.redirect_url && (
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-sm)' }}>
                                Redirects to: {page.redirect_url}
                            </p>
                        )}
                        <div style={{ marginTop: 'var(--spacing-lg)', display: 'flex', gap: 'var(--spacing-sm)' }}>
                            <button className="btn btn-sm btn-ghost" onClick={() => handleEdit(page)}>
                                ✏️ Edit
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(page.id)}>
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                ))}

                {pages.length === 0 && (
                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                        <div className="empty-state-icon">🌐</div>
                        <div className="empty-state-title">No landing pages yet</div>
                        <p>Create your first landing page to capture credentials</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); resetForm(); }}
                title={editingPage ? 'Edit Landing Page' : 'Create Landing Page'}
            >
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Page Name</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., Fake Office 365 Login"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">HTML Content</label>
                        <textarea
                            className="input"
                            value={formData.html_content}
                            onChange={(e) => setFormData({ ...formData, html_content: e.target.value })}
                            placeholder="Complete HTML for the fake login page"
                            rows="10"
                            required
                            style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                        />
                        <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Include complete HTML with styles and form elements
                        </small>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Redirect URL (After Submission)</label>
                        <input
                            type="url"
                            className="input"
                            value={formData.redirect_url}
                            onChange={(e) => setFormData({ ...formData, redirect_url: e.target.value })}
                            placeholder="https://office.com"
                        />
                    </div>

                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={formData.capture_credentials}
                                onChange={(e) => setFormData({ ...formData, capture_credentials: e.target.checked })}
                            />
                            <span className="input-label" style={{ marginBottom: 0 }}>Capture Credentials</span>
                        </label>
                    </div>

                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={formData.capture_passwords}
                                onChange={(e) => setFormData({ ...formData, capture_passwords: e.target.checked })}
                            />
                            <span className="input-label" style={{ marginBottom: 0 }}>Capture Passwords</span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            {editingPage ? 'Update Page' : 'Create Page'}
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
        </div>
    );
};

export default LandingPages;
