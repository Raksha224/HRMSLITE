import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeService } from '../services/api';
import { UserPlus, Trash2, Search, AlertCircle, Users } from 'lucide-react';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleting, setDeleting] = useState(null);

    useEffect(() => { fetchEmployees(); }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const res = await employeeService.getAll();
            setEmployees(res.data);
            setError(null);
        } catch (err) {
            setError("Failed to load employees. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this employee? Their attendance records will also be removed.")) return;
        setDeleting(id);
        try {
            await employeeService.delete(id);
            setEmployees(prev => prev.filter(emp => emp.employee_id !== id));
        } catch {
            alert("Error deleting employee, please try again.");
        } finally {
            setDeleting(null);
        }
    };

    const filtered = employees.filter(emp =>
        emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="loading-wrapper"><div className="loading-spinner" /></div>;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Employees</h1>
                    <p className="page-subtitle">{employees.length} total records</p>
                </div>
                <Link to="/employees/add" className="btn btn-primary">
                    <UserPlus size={16} /> Add Employee
                </Link>
            </div>

            {error && (
                <div className="alert alert-error">
                    <AlertCircle size={18} /> {error}
                </div>
            )}

            <div className="table-container">
                <div className="search-wrapper">
                    <Search size={16} color="var(--text-muted)" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by name, ID, or department..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                {filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><Users size={28} /></div>
                        <h3>{searchTerm ? 'No results found' : 'No employees yet'}</h3>
                        <p>{searchTerm ? 'Try a different search term.' : 'Click "Add Employee" to get started.'}</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Department</th>
                                    <th style={{ textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(emp => (
                                    <tr key={emp.id}>
                                        <td>
                                            <span className="badge-not-marked" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                {emp.employee_id}
                                            </span>
                                        </td>
                                        <td style={{ fontWeight: 600 }}>{emp.full_name}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>{emp.email}</td>
                                        <td><span className="dept-chip">{emp.department}</span></td>
                                        <td style={{ textAlign: 'right' }}>
                                            <button
                                                className="btn-icon"
                                                onClick={() => handleDelete(emp.employee_id)}
                                                disabled={deleting === emp.employee_id}
                                                style={{ background: 'var(--error-bg)', color: 'var(--error)', borderRadius: '10px' }}
                                                title="Delete employee"
                                            >
                                                <Trash2 size={16} strokeWidth={2.5} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmployeeList;
