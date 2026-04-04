import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerStudent } from '../api';
import { AuthContext } from '../App';

export default function StudentRegister() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password) { setError('All fields are required'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data } = await registerStudent(form);
      if (data.success) {
        login(data.user, data.token);
        navigate('/student');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-icon">📋</span>
          <h2>Create Account</h2>
          <p>Join the campus contacts system</p>
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" type="text" placeholder="Your full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="you@campus.edu" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
          <button className="btn btn-primary" style={{width:'100%', marginTop:8}} disabled={loading}>
            {loading ? 'Creating account...' : 'Register →'}
          </button>
        </form>
        <div className="auth-footer">
          Already have an account? <a onClick={() => navigate('/student/login')}>Login here</a>
          <br /><br />
          <a onClick={() => navigate('/')}>← Back to Home</a>
        </div>
      </div>
    </div>
  );
}