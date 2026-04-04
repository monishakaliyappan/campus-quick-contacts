import React, { useState, useEffect, useContext } from 'react';
import { getAllQueries, updateQueryStatus, getContacts, createContact, updateContact, deleteContact } from '../api';
import { AuthContext } from '../App';

const CATEGORIES = ['Emergency Contacts','Campus Services','Cleanliness Services','Electrical Services','Bus Services','WiFi Services'];

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [tab, setTab] = useState('queries');
  const [queries, setQueries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loadingQ, setLoadingQ] = useState(false);
  const [loadingC, setLoadingC] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', adminNotes: '' });
  const [updating, setUpdating] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [contactForm, setContactForm] = useState({ name:'', department:'', phone:'', email:'', serviceCategory:'' });
  const [savingContact, setSavingContact] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchQueries(); }, [filterStatus, filterRole]);
  useEffect(() => { if (tab === 'contacts') fetchContacts(); }, [tab]);

  const fetchQueries = async () => {
    setLoadingQ(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterRole) params.role = filterRole;
      const { data } = await getAllQueries(params);
      setQueries(data.data);
    } catch {} finally { setLoadingQ(false); }
  };

  const fetchContacts = async () => {
    setLoadingC(true);
    try {
      const { data } = await getContacts();
      setContacts(data.data);
    } catch {} finally { setLoadingC(false); }
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate.status) return;
    setUpdating(true);
    try {
      await updateQueryStatus(selectedQuery._id, statusUpdate);
      setSelectedQuery(null);
      setStatusUpdate({ status:'', adminNotes:'' });
      fetchQueries();
    } catch {} finally { setUpdating(false); }
  };

  const openContactModal = (contact = null) => {
    setEditContact(contact);
    setContactForm(contact ? { name: contact.name, department: contact.department, phone: contact.phone, email: contact.email || '', serviceCategory: contact.serviceCategory } : { name:'', department:'', phone:'', email:'', serviceCategory:'' });
    setContactModal(true);
  };

  const handleSaveContact = async () => {
    if (!contactForm.name || !contactForm.department || !contactForm.phone || !contactForm.serviceCategory) {
      setMsg('❌ Please fill all required fields'); return;
    }
    setSavingContact(true);
    try {
      if (editContact) {
        await updateContact(editContact._id, contactForm);
        setMsg('✅ Contact updated successfully');
      } else {
        await createContact(contactForm);
        setMsg('✅ Contact created successfully');
      }
      setContactModal(false);
      fetchContacts();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Operation failed'));
    } finally { setSavingContact(false); }
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      await deleteContact(id);
      setMsg('✅ Contact deleted');
      fetchContacts();
    } catch { setMsg('❌ Delete failed'); }
  };

  const stats = {
    total: queries.length,
    pending: queries.filter(q => q.status === 'Pending').length,
    resolved: queries.filter(q => q.status === 'Resolved').length,
    students: queries.filter(q => q.role === 'student').length,
  };

  return (
    <div className="page">
      <div className="container page-inner">
        <div className="dashboard-header">
          <h2>Admin Dashboard 🛡️</h2>
          <p>Manage campus contacts and resolve student queries</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card"><span className="stat-icon">📋</span><div><div className="stat-value">{stats.total}</div><div className="stat-label">Total Queries</div></div></div>
          <div className="stat-card"><span className="stat-icon">⏳</span><div><div className="stat-value">{stats.pending}</div><div className="stat-label">Pending</div></div></div>
          <div className="stat-card"><span className="stat-icon">✅</span><div><div className="stat-value">{stats.resolved}</div><div className="stat-label">Resolved</div></div></div>
          <div className="stat-card"><span className="stat-icon">📞</span><div><div className="stat-value">{contacts.length}</div><div className="stat-label">Contacts</div></div></div>
        </div>

        {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`} style={{marginBottom:20}}>{msg}<button onClick={() => setMsg('')} style={{float:'right', background:'none', border:'none', cursor:'pointer'}}>✕</button></div>}

        <div className="tabs">
          <button className={`tab ${tab==='queries'?'active':''}`} onClick={() => setTab('queries')}>📋 All Queries</button>
          <button className={`tab ${tab==='contacts'?'active':''}`} onClick={() => setTab('contacts')}>📞 Manage Contacts</button>
        </div>

        {/* Queries Tab */}
        {tab === 'queries' && (
          <div>
            <div className="section-header">
              <span className="section-title">Student & Visitor Queries</span>
              <div style={{display:'flex', gap:10, flexWrap:'wrap'}}>
                <select className="form-select" style={{width:'auto',padding:'8px 12px'}} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <select className="form-select" style={{width:'auto',padding:'8px 12px'}} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                  <option value="">All Roles</option>
                  <option value="student">Students</option>
                  <option value="visitor">Visitors</option>
                </select>
                <button className="btn btn-outline btn-sm" onClick={fetchQueries}>🔄 Refresh</button>
              </div>
            </div>

            {loadingQ ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : queries.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📭</div><h3>No queries found</h3></div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>#</th><th>Role</th><th>Name/Email</th><th>Service</th><th>Message</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
                    <tbody>
                      {queries.map((q, i) => (
                        <tr key={q._id}>
                          <td>{i+1}</td>
                          <td><span className={`badge badge-${q.role}`}>{q.role}</span></td>
                          <td>
                            <div style={{fontSize:14}}>{q.name || '—'}</div>
                            <div style={{fontSize:12, color:'var(--text-muted)'}}>{q.email || 'Anonymous'}</div>
                          </td>
                          <td style={{fontSize:13}}>{q.serviceType}</td>
                          <td style={{maxWidth:200, fontSize:13}}>
                            <div style={{whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:180}} title={q.message}>{q.message}</div>
                          </td>
                          <td><span className={`badge badge-${q.status.toLowerCase()}`}>{q.status === 'Pending' ? '⏳' : '✅'} {q.status}</span></td>
                          <td style={{fontSize:13}}>{new Date(q.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button className="btn btn-sm btn-primary" onClick={() => { setSelectedQuery(q); setStatusUpdate({ status: q.status, adminNotes: q.adminNotes || '' }); }}>
                              Update
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Contacts Tab */}
        {tab === 'contacts' && (
          <div>
            <div className="section-header">
              <span className="section-title">Campus Contacts</span>
              <button className="btn btn-primary btn-sm" onClick={() => openContactModal()}>+ Add Contact</button>
            </div>
            {loadingC ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>#</th><th>Name</th><th>Department</th><th>Phone</th><th>Email</th><th>Category</th><th>Actions</th></tr></thead>
                    <tbody>
                      {contacts.map((c, i) => (
                        <tr key={c._id}>
                          <td>{i+1}</td>
                          <td><strong>{c.name}</strong></td>
                          <td>{c.department}</td>
                          <td><a href={`tel:${c.phone}`} style={{color:'var(--primary)'}}>{c.phone}</a></td>
                          <td style={{fontSize:13}}>{c.email || '—'}</td>
                          <td><span className="badge badge-student" style={{fontSize:11}}>{c.serviceCategory}</span></td>
                          <td>
                            <div style={{display:'flex', gap:6}}>
                              <button className="btn btn-sm btn-outline" onClick={() => openContactModal(c)}>Edit</button>
                              <button className="btn btn-sm btn-danger" onClick={() => handleDeleteContact(c._id)}>Del</button>
                            </div>
                          </td>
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

      {/* Query Status Modal */}
      {selectedQuery && (
        <div className="modal-overlay" onClick={() => setSelectedQuery(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Query Status</h3>
              <button className="modal-close" onClick={() => setSelectedQuery(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-info" style={{fontSize:13}}>
                <strong>From:</strong> {selectedQuery.name || 'Anonymous'} ({selectedQuery.role})<br />
                <strong>Service:</strong> {selectedQuery.serviceType}<br />
                <strong>Message:</strong> {selectedQuery.message}
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={statusUpdate.status} onChange={e => setStatusUpdate({...statusUpdate, status: e.target.value})}>
                  <option value="Pending">⏳ Pending</option>
                  <option value="Resolved">✅ Resolved</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Notes (optional)</label>
                <textarea className="form-textarea" style={{minHeight:80}} placeholder="Add resolution notes..." value={statusUpdate.adminNotes} onChange={e => setStatusUpdate({...statusUpdate, adminNotes: e.target.value})} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setSelectedQuery(null)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={handleStatusUpdate} disabled={updating}>{updating ? 'Saving...' : 'Update Status'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {contactModal && (
        <div className="modal-overlay" onClick={() => setContactModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editContact ? 'Edit Contact' : 'Add New Contact'}</h3>
              <button className="modal-close" onClick={() => setContactModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" placeholder="Contact name" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Department *</label>
                <input className="form-input" placeholder="Department" value={contactForm.department} onChange={e => setContactForm({...contactForm, department: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-input" placeholder="+91-XXXXXXXXXX" value={contactForm.phone} onChange={e => setContactForm({...contactForm, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="contact@campus.edu" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Service Category *</label>
                <select className="form-select" value={contactForm.serviceCategory} onChange={e => setContactForm({...contactForm, serviceCategory: e.target.value})}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setContactModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={handleSaveContact} disabled={savingContact}>{savingContact ? 'Saving...' : editContact ? 'Update Contact' : 'Add Contact'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}