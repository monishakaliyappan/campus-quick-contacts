import React from 'react';
import { useNavigate } from 'react-router-dom';

const roles = [
  { id: 'student', icon: '🎓', title: 'Student', desc: 'Login to access all campus services and track your queries', path: '/student/login' },
  { id: 'admin', icon: '🛡️', title: 'Admin', desc: 'Manage contacts, view and resolve student queries', path: '/admin/login' },
  { id: 'visitor', icon: '👋', title: 'Visitor', desc: 'Browse public contacts without an account', path: '/visitor' },
];

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="home-hero" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="home-hero-content" style={{ width: '100%' }}>
        <h1>🎓 Campus <em>Quick Contacts</em></h1>
        <p>Access all campus services instantly. Find emergency contacts, raise queries, and get help fast.</p>
        <div className="role-cards">
          {roles.map(role => (
            <div key={role.id} className="role-card" onClick={() => navigate(role.path)}>
              <span className="role-card-icon">{role.icon}</span>
              <h3>{role.title}</h3>
              <p>{role.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}