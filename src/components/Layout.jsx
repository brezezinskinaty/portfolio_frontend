import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '🏠', section: 'GERAL' },
  { path: '/usuarios', label: 'Usuários', icon: '👤', section: 'CADASTROS' },
  { path: '/habilidades', label: 'Habilidades', icon: '⚡', section: 'CADASTROS' },
  { path: '/portfolios', label: 'Portfólios', icon: '🗂️', section: 'CADASTROS' },
  { path: '/projetos', label: 'Projetos', icon: '🚀', section: 'CADASTROS' },
  { path: '/experiencias', label: 'Experiências', icon: '💼', section: 'CADASTROS' },
  { path: '/formacoes', label: 'Formações', icon: '🎓', section: 'CADASTROS' },
];

export default function Layout({ children, title, subtitle }) {
  const location = useLocation();
  const navigate = useNavigate();

  const sections = [...new Set(navItems.map(i => i.section))];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>📋 Portfolio</h1>
          <p>Habilidades Profissionais</p>
        </div>
        <nav className="sidebar-nav">
          {sections.map(section => (
            <div className="nav-section" key={section}>
              {section !== 'GERAL' && <div className="nav-label">{section}</div>}
              {navItems.filter(i => i.section === section).map(item => (
                <button
                  key={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <span className="icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textAlign: 'center' }}>
            API: localhost:8080
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
            {subtitle && <div className="topbar-sub">{subtitle}</div>}
          </div>
        </header>
        <main className="page">{children}</main>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading-wrap">
      <div className="spinner" />
      <span>Carregando...</span>
    </div>
  );
}

export function Alert({ type, message }) {
  if (!message) return null;
  return <div className={`alert alert-${type}`}>{type === 'error' ? '⚠️' : '✅'} {message}</div>;
}

export function Empty({ message, onAdd, label }) {
  return (
    <div className="empty">
      <div className="empty-icon">📭</div>
      <p>{message}</p>
      {onAdd && <button className="btn btn-primary" onClick={onAdd}>+ {label}</button>}
    </div>
  );
}
