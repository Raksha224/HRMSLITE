import React, { useState, useEffect } from 'react';
import { employeeService, attendanceService } from '../services/api';
import { CalendarCheck2, CheckCircle, XCircle, ChevronLeft, ChevronRight, Calendar, Search, Filter, User, History, ArrowLeft } from 'lucide-react';
import { format, addDays, subDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'];
const STATUS_OPTIONS = ['All', 'Present', 'Absent', 'Not marked'];

const Attendance = () => {
    const [employees, setEmployees] = useState([]);
    const [allAttendance, setAllAttendance] = useState([]); // Raw attendance data
    const [attendanceMap, setAttendanceMap] = useState({}); // Map for current date
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [marking, setMarking] = useState(null);

    // Filtering state
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');

    // History view state
    const [viewingHistory, setViewingHistory] = useState(null); // Employee object
    const [historyStart, setHistoryStart] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [historyEnd, setHistoryEnd] = useState(format(new Date(), 'yyyy-MM-dd'));

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');

    useEffect(() => { fetchData(); }, [selectedDate]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [empRes, attRes] = await Promise.all([
                employeeService.getAll(),
                attendanceService.get()
            ]);
            setEmployees(empRes.data);
            setAllAttendance(attRes.data);

            const map = {};
            attRes.data.forEach(r => {
                if (r.date.split('T')[0] === dateStr) map[r.employee_id] = r.status;
            });
            setAttendanceMap(map);
        } catch (err) {
            console.error("Attendance fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const markStatus = async (employeeId, status) => {
        if (marking) return;
        setMarking(`${employeeId}-${status}`);
        try {
            await attendanceService.mark({ employee_id: employeeId, date: dateStr, status });
            setAttendanceMap(prev => ({ ...prev, [employeeId]: status }));

            // Update raw data too for history view if needed
            setAllAttendance(prev => {
                const index = prev.findIndex(a => a.employee_id === employeeId && a.date.split('T')[0] === dateStr);
                if (index > -1) {
                    const next = [...prev];
                    next[index] = { ...next[index], status };
                    return next;
                }
                return [...prev, { employee_id: employeeId, date: dateStr, status }];
            });
        } catch (err) {
            alert("Failed to mark attendance");
        } finally {
            setMarking(null);
        }
    };

    // Derived filtered list
    const filteredEmployees = employees.filter(emp => {
        const matchesSearch = emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = selectedDept === 'All' || emp.department === selectedDept;

        const status = attendanceMap[emp.employee_id] || 'Not marked';
        const matchesStatus = selectedStatus === 'All' || status === selectedStatus;

        return matchesSearch && matchesDept && matchesStatus;
    });

    const presentCount = Object.values(attendanceMap).filter(s => s === 'Present').length;
    const absentCount = Object.values(attendanceMap).filter(s => s === 'Absent').length;

    if (viewingHistory) {
        const history = allAttendance
            .filter(a => {
                const isEmp = a.employee_id === viewingHistory.employee_id;
                const d = a.date.split('T')[0];
                return isEmp && d >= historyStart && d <= historyEnd;
            })
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        const setPreset = (days) => {
            const end = new Date();
            const start = subDays(end, days);
            setHistoryEnd(format(end, 'yyyy-MM-dd'));
            setHistoryStart(format(start, 'yyyy-MM-dd'));
        };

        return (
            <div className="history-view">
                <div className="page-header">
                    <button className="btn btn-secondary" onClick={() => setViewingHistory(null)}>
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div>
                        <h1>{viewingHistory.full_name}</h1>
                        <p className="page-subtitle">ID: {viewingHistory.employee_id} · {viewingHistory.department}</p>
                    </div>
                </div>

                <div className="filter-card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
                    <div className="filter-group">
                        <div className="filter-item">
                            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)' }}>From</span>
                            <input
                                type="date"
                                value={historyStart}
                                onChange={(e) => setHistoryStart(e.target.value)}
                                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.875rem' }}
                            />
                        </div>
                        <div className="filter-item">
                            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)' }}>To</span>
                            <input
                                type="date"
                                value={historyEnd}
                                onChange={(e) => setHistoryEnd(e.target.value)}
                                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.875rem' }}
                            />
                        </div>
                    </div>

                    <div className="filter-group" style={{ gap: '0.5rem' }}>
                        <button className="btn-icon" style={{ fontSize: '0.75rem', width: 'auto', padding: '0.4rem 0.75rem' }} onClick={() => setPreset(7)}>7D</button>
                        <button className="btn-icon" style={{ fontSize: '0.75rem', width: 'auto', padding: '0.4rem 0.75rem' }} onClick={() => setPreset(30)}>30D</button>
                        <button className="btn-icon" style={{ fontSize: '0.75rem', width: 'auto', padding: '0.4rem 0.75rem' }} onClick={() => {
                            setHistoryStart(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
                            setHistoryEnd(format(new Date(), 'yyyy-MM-dd'));
                        }}>This Month</button>
                    </div>
                </div>

                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    <div className="stat-card">
                        <div className="stat-icon blue"><Calendar size={22} strokeWidth={2.5} /></div>
                        <div>
                            <div className="stat-value">{history.filter(a => a.status === 'Present').length}</div>
                            <div className="stat-label">Days Present</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon red"><User size={22} strokeWidth={2.5} /></div>
                        <div>
                            <div className="stat-value">{history.filter(a => a.status === 'Absent').length}</div>
                            <div className="stat-label">Days Absent</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon purple"><History size={22} strokeWidth={2.5} /></div>
                        <div>
                            <div className="stat-value">
                                {history.length > 0 ? Math.round((history.filter(a => a.status === 'Present').length / history.length) * 100) : 0}%
                            </div>
                            <div className="stat-label">Attendance Rate</div>
                        </div>
                    </div>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Log</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                                        No attendance records found for this period.
                                    </td>
                                </tr>
                            ) : (
                                history.map((record, i) => (
                                    <tr key={i}>
                                        <td style={{ fontWeight: 600 }}>{format(new Date(record.date), 'MMMM d, yyyy')}</td>
                                        <td>
                                            {record.status === 'Present' ? (
                                                <span className="badge badge-present"><CheckCircle size={11} strokeWidth={2.5} /> Present</span>
                                            ) : (
                                                <span className="badge badge-absent"><XCircle size={11} strokeWidth={2.5} /> Absent</span>
                                            )}
                                        </td>
                                        <td style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                                            Manual Entry
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Attendance</h1>
                    <p className="page-subtitle">
                        {presentCount} Present · {absentCount} Absent · {employees.length - presentCount - absentCount} Not marked
                    </p>
                </div>

                <div className="date-nav">
                    <button className="date-nav-btn" onClick={() => setSelectedDate(d => subDays(d, 1))}>
                        <ChevronLeft size={18} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={15} color="var(--primary)" />
                        <span className="date-label">
                            {isToday ? 'Today' : format(selectedDate, 'MMM d, yyyy')}
                        </span>
                    </div>
                    <button className="date-nav-btn" onClick={() => setSelectedDate(d => addDays(d, 1))}>
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="filter-card">
                <div className="search-wrapper" style={{ borderBottom: 'none', background: 'transparent' }}>
                    <Search size={18} color="var(--text-muted)" />
                    <input
                        type="text"
                        placeholder="Search employee..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <div className="filter-item">
                        <Filter size={14} color="var(--text-muted)" />
                        <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                            <option value="All">All Departments</option>
                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <div className="filter-item">
                        <User size={14} color="var(--text-muted)" />
                        <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="table-container">
                {employees.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><CalendarCheck2 size={28} /></div>
                        <h3>No employees found</h3>
                        <p>Add employees first to mark attendance.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Name</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                            No employees match the selected filters.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEmployees.map(emp => {
                                        const status = attendanceMap[emp.employee_id];
                                        const isMarking = marking !== null;
                                        return (
                                            <tr key={emp.id}>
                                                <td>
                                                    <button
                                                        onClick={() => setViewingHistory(emp)}
                                                        className="id-link-btn"
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            padding: 0,
                                                            fontFamily: 'monospace',
                                                            fontWeight: 600,
                                                            color: 'var(--primary)',
                                                            textDecoration: 'underline',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {emp.employee_id}
                                                    </button>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: 600 }}>{emp.full_name}</span>
                                                    </div>
                                                </td>
                                                <td><span className="dept-chip">{emp.department}</span></td>
                                                <td>
                                                    {status === 'Present' && <span className="badge badge-present"><CheckCircle size={11} strokeWidth={2.5} /> Present</span>}
                                                    {status === 'Absent' && <span className="badge badge-absent"><XCircle size={11} strokeWidth={2.5} /> Absent</span>}
                                                    {!status && <span className="badge badge-not-marked">Not marked</span>}
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                                        <button
                                                            className={`att-btn ${status === 'Present' ? 'present-filled' : 'present-outline'}`}
                                                            onClick={() => markStatus(emp.employee_id, 'Present')}
                                                            disabled={isMarking}
                                                            style={{ borderRadius: '10px' }}
                                                        >
                                                            <CheckCircle size={14} strokeWidth={2.5} /> Present
                                                        </button>
                                                        <button
                                                            className={`att-btn ${status === 'Absent' ? 'absent-filled' : 'absent-outline'}`}
                                                            onClick={() => markStatus(emp.employee_id, 'Absent')}
                                                            disabled={isMarking}
                                                            style={{ borderRadius: '10px' }}
                                                        >
                                                            <XCircle size={14} strokeWidth={2.5} /> Absent
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;
