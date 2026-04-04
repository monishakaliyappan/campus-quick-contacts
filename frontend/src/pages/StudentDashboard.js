import React, { useState, useEffect, useContext } from 'react';
import { getContacts, getCategories, submitQuery, getQueriesByEmail } from '../api';
import { AuthContext } from '../App';

const CATEGORIES = [
  { category_name: 'Emergency Contacts', icon: '🚨' },
  { category_name: 'Campus Services', icon: '🏛️' },
  { category_name: 'Cleanliness Services', icon: '🧹' },
  { category_name: 'Electrical Services', icon: '⚡' },
  { category_name: 'Bus Services', icon: '🚌' },
  { category_name: 'WiFi Services', icon: '📶' },
];

export default function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const [tab, setTab] = useState('services');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loadingQueries, setLoadingQueries] = useState(false);
  const [queryForm, setQueryForm] = useState({ serviceType: '', message: '' });
  const [queryMsg, setQueryMsg] = useState('');
  const [queryError, setQueryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedCategory) fetchContacts(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (tab === 'queries') fetchQueries();
  }, [tab]);

  const fetchContacts = async (cat) => {
    setLoadingContacts(true);
    try {
      const { data } = await getContacts({ category: cat });
      setContacts(data.data);
    } catch {}
    finally { setLoadingContacts(false); }
  };

  const fetchQueries = async () => {
    setLoadingQueries(true);
    try {
      const { data } = await getQueriesByEmail(user.email);
      setQueries(data.data);
    } catch {}
    finally { setLoadingQueries(false); }
  };

  const handleSubmitQuery = async (e) => {
    e.preventDefault();
    setQueryError(''); setQueryMsg('');
    if (!queryForm.serviceType || !queryForm.message) { setQueryError('All fields are required'); return; }
    if (queryForm.message.length < 10) { setQueryError('Message must be at least 10 characters'); return; }
    setSubmitting(true);
    try {
      await submitQuery({ role: 'student', name: user.name, email: user.email, ...queryForm });
      setQueryMsg('✅ Query submitted! We will get back to you soon.');
      setQueryForm({ serviceType: '', message: '' });
    } catch (err) {
      setQueryError(err.response?.data?.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page">
      <div className="container page-inner">
        <div className="dashboard-header">
          <h2>Welcome back, {user.name}! 👋</h2>
          <p>Access campus services, find contacts, and manage your queries</p>
        </div>

        <div className="tabs">
          {[['services','🏠 Services'],['query','📝 Submit Query'],['queries','📋 My Queries']].map(([key,label]) => (
            <button key={key} className={`tab ${tab===key?'active':''}`} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>

        {/* Services Tab */}
        {tab === 'services' && (
          <div>
            <div className="section-header"><span className="section-title">Service Categories</span></div>
            <div className="categories-grid" style={{marginBottom: 32}}>
              {CATEGORIES.map(cat => (
                <div key={cat.category_name}
                  className={`category-card ${selectedCategory === cat.category_name ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.category_name === selectedCategory ? null : cat.category_name)}>
                  <span className="cat-icon">{cat.icon}</span>
                  <div className="cat-info">
                    <h3>{cat.category_name}</h3>
                    <p>Click to view contacts</p>
                  </div>
                </div>
              ))}
            </div>

            {selectedCategory && (
              <div>
                <div className="section-header">
                  <span className="section-title">{CATEGORIES.find(c=>c.category_name===selectedCategory)?.icon} {selectedCategory}</span>
                  <button className="btn btn-accent btn-sm" onClick={() => { setQueryForm({...queryForm, serviceType: selectedCategory}); setTab('query'); }}>
                    Can't Reach? Submit Query
                  </button>
                </div>
                {loadingContacts ? (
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

        {/* Submit Query Tab */}
        {tab === 'query' && (
          <div style={{maxWidth: 560}}>
            <div className="section-title" style={{marginBottom: 24}}>📝 Submit a Query</div>
            <div className="card">
              <div className="card-body">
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
                    <textarea className="form-textarea" placeholder="Describe your issue in detail (min 10 characters)..." value={queryForm.message} onChange={e => setQueryForm({...queryForm, message: e.target.value})} />
                  </div>
                  <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Query →'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* My Queries Tab */}
        {tab === 'queries' && (
          <div>
            <div className="section-header">
              <span className="section-title">My Queries</span>
              <button className="btn btn-outline btn-sm" onClick={fetchQueries}>🔄 Refresh</button>
            </div>
            {loadingQueries ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : queries.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📭</div><h3>No queries submitted yet</h3><p>Submit a query when a service is unreachable</p></div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>#</th><th>Service</th><th>Message</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {queries.map((q, i) => (
                        <tr key={q._id}>
                          <td>{i+1}</td>
                          <td>{q.serviceType}</td>
                          <td style={{maxWidth:260, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{q.message}</td>
                          <td><span className={`badge badge-${q.status.toLowerCase()}`}>{q.status === 'Pending' ? '⏳' : '✅'} {q.status}</span></td>
                          <td>{new Date(q.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}