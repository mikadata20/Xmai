import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
    const menuItems = [
        {
            path: '/',
            icon: '📊',
            label: 'Dashboard',
            description: 'Campaign overview and metrics'
        },
        {
            path: '/sending-profiles',
            icon: '📧',
            label: 'Sending Profiles',
            description: 'SMTP server configuration'
        },
        {
            path: '/email-templates',
            icon: '✉️',
            label: 'Email Templates',
            description: 'Phishing email content'
        },
        {
            path: '/landing-pages',
            icon: '🌐',
            label: 'Landing Pages',
            description: 'Fake credential capture pages'
        },
        {
            path: '/users-groups',
            icon: '👥',
            label: 'Users & Groups',
            description: 'Target management'
        },
        {
            path: '/campaigns',
            icon: '🎯',
            label: 'Campaigns',
            description: 'Launch and track simulations'
        }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo">
                    <span className="logo-icon">🎣</span>
                    <span className="logo-text">PhishSim</span>
                </div>
                <p className="logo-tagline">Security Awareness Platform</p>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <div className="nav-content">
                            <span className="nav-label">{item.label}</span>
                            <span className="nav-description">{item.description}</span>
                        </div>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">👤</div>
                    <div className="user-details">
                        <div className="user-name">Admin User</div>
                        <div className="user-role">Security Team</div>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
