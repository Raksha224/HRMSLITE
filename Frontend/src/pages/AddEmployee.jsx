import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { employeeService } from '../services/api';
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react';

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'];

const AddEmployee = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ employee_id: '', full_name: '', email: '', department: 'Engineering' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = e => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const validate = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            return 'Please enter a valid email address (e.g. name@company.com).';
        }
        if (!formData.employee_id.trim()) {
            return 'Employee ID is required.';
        }
        if (!formData.full_name.trim()) {
            return 'Full name is required.';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            await employeeService.add(formData);
            navigate('/employees');
        } catch (err) {
            const data = err.response?.data;
            let msg = 'Failed to add employee. Please try again.';
            if (data) {
                // Map field names to friendly labels
                const fieldLabels = { employee_id: 'Employee ID', email: 'Email', full_name: 'Full Name' };
                for (const [field, messages] of Object.entries(data)) {
                    const raw = Array.isArray(messages) ? messages[0] : messages;
                    const label = fieldLabels[field] || field;
                    // Detect uniqueness errors from Django
                    if (typeof raw === 'string' && raw.toLowerCase().includes('unique')) {
                        msg = `${label} already exists. Please use a different ${label.toLowerCase()}.`;
                    } else {
                        msg = typeof raw === 'string' ? raw : msg;
                    }
                    break; // Show only the first field error
                }
            }
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: 560 }}>
            <Link to="/employees" className="back-link">
                <ArrowLeft size={16} /> Back to list
            </Link>

            <div className="page-header" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Add Employee</h1>
                    <p className="page-subtitle">Fill in the details to create a new secure record</p>
                </div>
            </div>

            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Employee ID <span style={{ color: 'var(--error)' }}>*</span></label>
                        <input
                            name="employee_id"
                            className="form-input"
                            placeholder="e.g. EMP001"
                            required
                            value={formData.employee_id}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Full Name <span style={{ color: 'var(--error)' }}>*</span></label>
                        <input
                            name="full_name"
                            className="form-input"
                            placeholder="Enter full name"
                            required
                            value={formData.full_name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address <span style={{ color: 'var(--error)' }}>*</span></label>
                        <input
                            name="email"
                            type="email"
                            className="form-input"
                            placeholder="name@company.com"
                            required
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Department <span style={{ color: 'var(--error)' }}>*</span></label>
                        <select
                            name="department"
                            className="form-input"
                            required
                            value={formData.department}
                            onChange={handleChange}
                        >
                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                            style={{ flex: 1, padding: '0.875rem', justifyContent: 'center', fontSize: '1rem' }}
                        >
                            {submitting ? <Loader2 size={20} className="animate-spin" /> : <UserPlus size={20} strokeWidth={2.5} />}
                            {submitting ? 'Creating...' : 'Create Employee'}
                        </button>
                        <Link to="/employees" className="btn btn-secondary" style={{ padding: '0.875rem 1.5rem' }}>Cancel</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEmployee;
