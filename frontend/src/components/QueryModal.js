import React, { useState } from 'react';
import { submitQuery } from '../api';

const CATEGORIES = [
  'Emergency Contacts','Campus Services','Cleanliness Services',
  'Electrical Services','Bus Services','WiFi Services'
];

export default function QueryModal({ user, defaultService = '', onClose }) {
  const [form, setForm] = useState({ serviceType: defaultService, message: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.serviceType || !form.message) { setError('All fields are required'); return; }
    if (form.message.length < 10) { setError('Message must be at least 10 characters'); return; }
    setLoading(true);
    try {
      const payload = {
        role: user ? 'student' : 'visitor',
        name: user?.name || '',
        email: user?.email || '',
        serviceType: form.serviceType,
        message: form.message,
      };
      await submitQuery(payload);
      setSuccess('✅ Query submitted successfully! We will review it soon.');
      setForm({ serviceType: defaultService, message: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>📝 Submit a Query</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Service Type *</label>
              <select className="form-select" value={form.serviceType} onChange={e => setForm({...form, serviceType: e.target.value})}>
                <option value="">Select a service</option>
                {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Your Message *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe your issue in detail (minimum 10 characters)..."
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
              />
            </div>
            <div className="modal-footer" style={{padding:0, paddingTop:8}}>
              <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Query →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}