import { useState } from 'react';
import { useTargets } from '../hooks/useTargets';
import Modal from '../components/common/Modal';

const UsersGroups = () => {
    const { groups, targets, loading, createGroup, createTarget, deleteTarget } = useTargets();
    const [showGroupModal, setShowGroupModal] = useState(false);
    const [showTargetModal, setShowTargetModal] = useState(false);
    const [groupFormData, setGroupFormData] = useState({ name: '', description: '' });
    const [targetFormData, setTargetFormData] = useState({
        group_id: '',
        email: '',
        first_name: '',
        last_name: '',
        position: ''
    });

    const handleGroupSubmit = async (e) => {
        e.preventDefault();
        const { error } = await createGroup(groupFormData);
        if (!error) {
            setShowGroupModal(false);
            setGroupFormData({ name: '', description: '' });
        }
    };

    const handleTargetSubmit = async (e) => {
        e.preventDefault();
        const { error } = await createTarget(targetFormData);
        if (!error) {
            setShowTargetModal(false);
            setTargetFormData({ group_id: '', email: '', first_name: '', last_name: '', position: '' });
        }
    };

    const handleDeleteTarget = async (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus target ini?')) {
            await deleteTarget(id);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading targets...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Users & Groups</h1>
                <p className="page-description">
                    Manage target users and groups for phishing campaigns
                </p>
                <div className="page-actions">
                    <button className="btn btn-secondary" onClick={() => setShowGroupModal(true)}>
                        ➕ Add Group
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowTargetModal(true)}>
                        ➕ Add User
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2">
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Groups ({groups.length})</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        {groups.map(group => {
                            const memberCount = targets.filter(t => t.group_id === group.id).length;
                            return (
                                <div key={group.id} style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{group.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                                {memberCount} member{memberCount !== 1 ? 's' : ''}
                                            </div>
                                            {group.description && (
                                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                                    {group.description}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {groups.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-state-icon">👥</div>
                                <p>No groups yet</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">All Users ({targets.length})</h3>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Group</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {targets.map(target => (
                                    <tr key={target.id}>
                                        <td style={{ fontWeight: 500 }}>
                                            {target.first_name} {target.last_name}
                                        </td>
                                        <td>{target.email}</td>
                                        <td>
                                            <span className="badge badge-primary">
                                                {target.group?.name || 'No Group'}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDeleteTarget(target.id)}
                                            >
                                                🗑️
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {targets.length === 0 && (
                                    <tr>
                                        <td colSpan="4">
                                            <div className="empty-state">
                                                <div className="empty-state-icon">👤</div>
                                                <p>No users yet</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Group Modal */}
            <Modal
                isOpen={showGroupModal}
                onClose={() => { setShowGroupModal(false); setGroupFormData({ name: '', description: '' }); }}
                title="Add Group"
            >
                <form onSubmit={handleGroupSubmit}>
                    <div className="input-group">
                        <label className="input-label">Group Name</label>
                        <input
                            type="text"
                            className="input"
                            value={groupFormData.name}
                            onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
                            placeholder="e.g., IT Department"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Description</label>
                        <textarea
                            className="input"
                            value={groupFormData.description}
                            onChange={(e) => setGroupFormData({ ...groupFormData, description: e.target.value })}
                            placeholder="Group description"
                            rows="3"
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            Create Group
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => { setShowGroupModal(false); setGroupFormData({ name: '', description: '' }); }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Target Modal */}
            <Modal
                isOpen={showTargetModal}
                onClose={() => { setShowTargetModal(false); setTargetFormData({ group_id: '', email: '', first_name: '', last_name: '', position: '' }); }}
                title="Add User"
            >
                <form onSubmit={handleTargetSubmit}>
                    <div className="input-group">
                        <label className="input-label">Group</label>
                        <select
                            className="input"
                            value={targetFormData.group_id}
                            onChange={(e) => setTargetFormData({ ...targetFormData, group_id: e.target.value })}
                            required
                        >
                            <option value="">Select a group</option>
                            {groups.map(group => (
                                <option key={group.id} value={group.id}>{group.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Email</label>
                        <input
                            type="email"
                            className="input"
                            value={targetFormData.email}
                            onChange={(e) => setTargetFormData({ ...targetFormData, email: e.target.value })}
                            placeholder="user@example.com"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">First Name</label>
                        <input
                            type="text"
                            className="input"
                            value={targetFormData.first_name}
                            onChange={(e) => setTargetFormData({ ...targetFormData, first_name: e.target.value })}
                            placeholder="John"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Last Name</label>
                        <input
                            type="text"
                            className="input"
                            value={targetFormData.last_name}
                            onChange={(e) => setTargetFormData({ ...targetFormData, last_name: e.target.value })}
                            placeholder="Doe"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Position</label>
                        <input
                            type="text"
                            className="input"
                            value={targetFormData.position}
                            onChange={(e) => setTargetFormData({ ...targetFormData, position: e.target.value })}
                            placeholder="System Administrator"
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            Add User
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => { setShowTargetModal(false); setTargetFormData({ group_id: '', email: '', first_name: '', last_name: '', position: '' }); }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default UsersGroups;
