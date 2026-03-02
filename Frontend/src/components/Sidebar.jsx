import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    CalendarCheck2,
    Briefcase,
    ChevronLeft,
    ChevronRight,
    User,
    LogOut,
    Settings,
    X
} from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/employees', icon: Users, label: 'Employees' },
    { to: '/attendance', icon: CalendarCheck2, label: 'Attendance' },
];

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setMobileOpen(false)}
                    style={{ display: 'block' }}
                />
            )}

            <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>

                {/* ── Logo ── */}
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Briefcase size={20} color="#fff" strokeWidth={2.5} />
                    </div>
                    <span className="sidebar-logo-text">HRMS Lite</span>

                    {/* ── Mobile Cross Button ── */}
                    <button
                        className="sidebar-mobile-close"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close Sidebar"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>

                {/* ── Nav ── */}
                <nav style={{ display: 'flex', flexDirection: 'column' }}>
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <div key={to} className="nav-item-wrapper">
                            <NavLink
                                to={to}
                                end={to === '/'}
                                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                                onClick={() => setMobileOpen(false)}
                            >
                                {({ isActive }) => (
                                    <>
                                        <span className="nav-item-icon"><Icon size={20} strokeWidth={isActive ? 2.5 : 2} /></span>
                                        <span className="nav-item-label">{label}</span>
                                    </>
                                )}
                            </NavLink>
                            {collapsed && <div className="tooltip">{label}</div>}
                        </div>
                    ))}
                </nav>

                {/* ── User Profile Section ── */}
                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">
                        <User size={20} />
                    </div>
                    <div className="sidebar-user-info">
                        <span className="sidebar-user-name">Admin User</span>
                        <span className="sidebar-user-role">Administrator</span>
                    </div>
                </div>

                {/* ── Collapsed Buttons (Settings/Logout) - Visual only for now ── */}
                {/* <div style={{ padding: '0 0.75rem 1rem' }}>
                     // Add icons for settings/logout if needed
                </div> */}

                {/* ── Dock toggle — floats on the right edge, desktop only ── */}
                <button
                    className="sidebar-dock-btn"
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                >
                    {collapsed ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
                </button>
            </aside>
        </>
    );
};

export default Sidebar;
