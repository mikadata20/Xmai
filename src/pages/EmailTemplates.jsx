import { useState } from 'react';
import { useTemplates } from '../hooks/useTemplates';
import Modal from '../components/common/Modal';

const EmailTemplates = () => {
    const { templates, loading, createTemplate, updateTemplate, deleteTemplate } = useTemplates();
    const [showModal, setShowModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        subject: '',
        html_content: '',
        text_content: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (editingTemplate) {
            const { error } = await updateTemplate(editingTemplate.id, formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        } else {
            const { error } = await createTemplate(formData);
            if (!error) {
                setShowModal(false);
                resetForm();
            }
        }
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            name: template.name,
            subject: template.subject,
            html_content: template.html_content,
            text_content: template.text_content || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus template ini?')) {
            await deleteTemplate(id);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            subject: '',
            html_content: '',
            text_content: ''
        });
        setEditingTemplate(null);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading templates...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Email Templates</h1>
                <p className="page-description">
                    Create and manage phishing email templates with personalization variables
                </p>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        ➕ Create Template
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3">
                {templates.map(template => (
                    <div key={template.id} className="card">
                        <h3 className="card-title">{template.name}</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: 'var(--spacing-sm)' }}>
                            <strong>Subject:</strong> {template.subject}
                        </p>
                        <div style={{ marginTop: 'var(--spacing-md)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            Created: {new Date(template.created_at).toLocaleDateString()}
                        </div>
                        <div style={{ marginTop: 'var(--spacing-lg)', display: 'flex', gap: 'var(--spacing-sm)' }}>
                            <button className="btn btn-sm btn-ghost" onClick={() => handleEdit(template)}>
                                ✏️ Edit
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(template.id)}>
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                ))}

                {templates.length === 0 && (
                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                        <div className="empty-state-icon">✉️</div>
                        <div className="empty-state-title">No templates yet</div>
                        <p>Create your first email template to get started</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); resetForm(); }}
                title={editingTemplate ? 'Edit Template' : 'Create Template'}
            >
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Template Name</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., Office 365 Password Reset"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email Subject</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            placeholder="e.g., Action Required: Reset Your Password"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">HTML Content</label>
                        <textarea
                            className="input"
                            value={formData.html_content}
                            onChange={(e) => setFormData({ ...formData, html_content: e.target.value })}
                            placeholder="HTML email content. Use {{.FirstName}}, {{.LastName}}, {{.Email}}, {{.URL}} for variables"
                            rows="8"
                            required
                        />
                        <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Variables: {'{{'}.FirstName{'}}'}, {'{{'}.LastName{'}}'}, {'{{'}.Email{'}}'}, {'{{'}.URL{'}}'}
                        </small>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Plain Text Content (Optional)</label>
                        <textarea
                            className="input"
                            value={formData.text_content}
                            onChange={(e) => setFormData({ ...formData, text_content: e.target.value })}
                            placeholder="Plain text version of the email"
                            rows="4"
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            {editingTemplate ? 'Update Template' : 'Create Template'}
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

export default EmailTemplates;
