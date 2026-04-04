import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getContacts, submitQuery } from '../api';

const CATEGORIES = [
  { category_name: 'Emergency Contacts', icon: '🚨' },
  { category_name: 'Campus Services', icon: '🏛️' },
  { category_name: 'Cleanliness Services', icon: '🧹' },
  { category_name: 'Electrical Services', icon: '⚡' },
  { category_name: 'Bus Services', icon: '🚌' },
  { category_name: 'WiFi Services', icon: '📶' },
];

export default function VisitorPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showQuery, setShowQuery] = useState(false);
  const [queryForm, setQueryForm] = useState({ serviceType: '', message: '' });
  const [queryMsg, setQueryMsg] = useState('');
  const [queryError, setQueryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedCategory) {
      setLoading(true);
      getContacts({ category: selectedCategory })
        .then(({ data }) => setContacts(data.data))
        .catch(() => setContacts([]))
        .finally(() => setLoading(false));
    }
  }, [selectedCategory]);

  const handleSubmitQuery = async (e) => {
    e.preventDefault();
    setQueryError(''); setQueryMsg('');
    if (!queryForm.serviceType || !queryForm.message) { setQueryError('All fields are required'); return; }
    if (queryForm.message.length < 10) { setQueryError('Message must be at least 10 characters'); return; }
    setSubmitting(true);
    try {
      await submitQuery({ role: 'visitor', ...queryForm });
      setQueryMsg('✅ Query submitted! Campus team will look into this.');
      setQueryForm({ serviceType: '', message: '' });
    } catch (err) {
      setQueryError(err.response?.data?.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-brand"><span>🎓</span>Campus Quick Contacts</div>
        <div className="navbar-actions">
          <span className="navbar-user">👋 Visitor</span>
          <button className="btn-logout" onClick={() => navigate('/')}>← Home</button>
        </div>
      </nav>

      <div className="container page-inner">
        <div className="dashboard-header">
          <h2>Campus Contacts 📋</h2>
          <p>Browse public campus service contacts — no login required</p>
        </div>

        <div className="tabs">
          <button className={`tab ${!showQuery?'active':''}`} onClick={() => setShowQuery(false)}>📞 View Contacts</button>
          <button className={`tab ${showQuery?'active':''}`} onClick={() => setShowQuery(true)}>📝 Submit Query</button>
        </div>

        {!showQuery && (
          <div>
            <div className="categories-grid" style={{marginBottom: 32}}>
              {CATEGORIES.map(cat => (
                <div key={cat.category_name}
                  className={`category-card ${selectedCategory === cat.category_name ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.category_name === selectedCategory ? null : cat.category_name)}>
                  <span className="cat-icon">{cat.icon}</span>
                  <div className="cat-info"><h3>{cat.category_name}</h3><p>Click to view contacts</p></div>
                </div>
              ))}
            </div>

            {selectedCategory && (
              <div>
                <div className="section-header">
                  <span className="section-title">{CATEGORIES.find(c=>c.category_name===selectedCategory)?.icon} {selectedCategory}</span>
                  <button className="btn btn-accent btn-sm" onClick={() => { setQueryForm({...queryForm, serviceType: selectedCategory}); setShowQuery(true); }}>
                    Can't Reach? Submit Query
                  </button>
                </div>
                {loading ? (
                  <div className="loading"><div className="spinner"></div></div>
                ) : contacts.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon">📭</div><h3>No contacts found</h3></div>
                ) : (
                  <div className="contacts-grid">
                    {contacts.map(c => (
                      <div key={c._id} className="contact-card">
                        <div style={{marginBottom:12}}>
                          <div className="contact-name">{c.name}</div>
                          <div className="contact-dept">{c.department}</div>
                        </div>
                        <div className="contact-detail">📞 <a href={`tel:${c.phone}`}>{c.phone}</a></div>
                        {c.email && <div className="contact-detail">✉️ <a href={`mailto:${c.email}`}>{c.email}</a></div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {showQuery && (
          <div style={{maxWidth: 560}}>
            <div className="section-title" style={{marginBottom:24}}>📝 Submit a Query</div>
            <div className="card">
              <div className="card-body">
                <div className="alert alert-info" style={{fontSize:13}}>No login required — just fill in your query below.</div>
                {queryMsg && <div className="alert alert-success">{queryMsg}</div>}
                {queryError && <div className="alert alert-error">⚠️ {queryError}</div>}
                <form onSubmit={handleSubmitQuery}>
                  <div className="form-group">
                    <label className="form-label">Service Type</label>
                    <select className="form-select" value={queryForm.serviceType} onChange={e => setQueryForm({...queryForm, serviceType: e.target.value})}>
                      <option value="">Select a service</option>
                      {CATEGORIES.map(cat => <option key={cat.category_name}>{cat.category_name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Message</label>
                    <textarea className="form-textarea" placeholder="Describe your issue..." value={queryForm.message} onChange={e => setQueryForm({...queryForm, message: e.target.value})} />
                  </div>
                  <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Query →'}</button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}