import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeService, attendanceService } from '../services/api';
import { Users, UserCheck, UserX, TrendingUp, ArrowRight, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
    const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, notMarked: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashData = async () => {
            try {
                const [empRes, attRes] = await Promise.all([
                    employeeService.getAll(),
                    attendanceService.get()
                ]);

                const today = new Date().toISOString().split('T')[0];
                const todayAtt = attRes.data.filter(a => a.date.split('T')[0] === today);
                const present = todayAtt.filter(a => a.status === 'Present').length;
                const absent = todayAtt.filter(a => a.status === 'Absent').length;
                const total = empRes.data.length;

                setStats({ total, present, absent, notMarked: total - present - absent });
            } catch (err) {
                console.error("Dashboard error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashData();
    }, []);

    if (loading) return <div className="loading-wrapper"><div className="loading-spinner" /></div>;

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="animate-in">
            <div className="welcome-hero">
                <div className="hero-content">
                    <h1>Welcome back, Admin! 👋</h1>
                    <p className="hero-subtitle">Here's what's happening with your team today, {format(new Date(), 'MMMM do')}.</p>
                </div>
            </div>

            <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
                <div className="stat-card premium-card">
                    <div className="stat-header">
                        <div className="stat-icon blue"><Users size={20} strokeWidth={2.5} /></div>
                        <span className="stat-label">Total Staff</span>
                    </div>
                    <div className="stat-body">
                        <div className="stat-value">{stats.total}</div>
                        <div className="stat-trend positive">Active Directory</div>
                    </div>
                </div>

                <div className="stat-card premium-card">
                    <div className="stat-header">
                        <div className="stat-icon green"><UserCheck size={20} strokeWidth={2.5} /></div>
                        <span className="stat-label">Present Today</span>
                    </div>
                    <div className="stat-body">
                        <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.present}</div>
                        <div className="stat-progress-container">
                            <div className="stat-progress-bar" style={{ width: `${stats.total > 0 ? (stats.present / stats.total) * 100 : 0}%`, background: 'var(--success)' }}></div>
                        </div>
                    </div>
                </div>

                <div className="stat-card premium-card">
                    <div className="stat-header">
                        <div className="stat-icon red"><UserX size={20} strokeWidth={2.5} /></div>
                        <span className="stat-label">Absent Today</span>
                    </div>
                    <div className="stat-body">
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{stats.absent}</div>
                        <div className="stat-progress-container">
                            <div className="stat-progress-bar" style={{ width: `${stats.total > 0 ? (stats.absent / stats.total) * 100 : 0}%`, background: 'var(--error)' }}></div>
                        </div>
                    </div>
                </div>

                <div className="stat-card premium-card highlight">
                    <div className="stat-header">
                        <div className="stat-icon purple"><TrendingUp size={20} strokeWidth={2.5} /></div>
                        <span className="stat-label">Attendance Rate</span>
                    </div>
                    <div className="stat-body">
                        <div className="stat-value" style={{ color: 'var(--primary)' }}>
                            {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Daily Target: 95%</p>
                    </div>
                </div>
            </div>

            <h3 style={{ marginBottom: '1.25rem', fontWeight: 700, fontSize: '1.125rem' }}>Quick Management</h3>
            <div className="quick-actions-grid">
                <Link to="/employees" className="action-card">
                    <div className="action-icon"><Users size={24} /></div>
                    <div className="action-info">
                        <h4>Employee Directory</h4>
                        <p>Detailed view of all registered staff records</p>
                    </div>
                    <ArrowRight size={18} className="arrow" />
                </Link>

                <Link to="/attendance" className="action-card">
                    <div className="action-icon"><Calendar size={24} /></div>
                    <div className="action-info">
                        <h4>Attendance Status</h4>
                        <p>{stats.notMarked > 0 ? `Needs attention: ${stats.notMarked} pending` : 'All reports are up to date'}</p>
                    </div>
                    <ArrowRight size={18} className="arrow" />
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;
