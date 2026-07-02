import React, { useEffect, useState } from 'react';
import Layout, { Loading } from '../components/Layout';
import { usuarioService, habilidadeService, portfolioService, projetoService, experienciaService, formacaoService } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentHabilidades, setRecentHabilidades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      usuarioService.listar(),
      habilidadeService.listar(),
      portfolioService.listar(),
      projetoService.listar(),
      experienciaService.listar(),
      formacaoService.listar(),
    ]).then(([u, h, p, pr, e, f]) => {
      setStats({
        usuarios: u.data.length,
        habilidades: h.data.length,
        portfolios: p.data.length,
        projetos: pr.data.length,
        experiencias: e.data.length,
        formacoes: f.data.length,
      });
      setRecentUsers(u.data.slice(-5).reverse());
      setRecentHabilidades(h.data.slice(-5).reverse());
    }).catch(() => {
      setStats({ usuarios: 0, habilidades: 0, portfolios: 0, projetos: 0, experiencias: 0, formacoes: 0 });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Dashboard"><Loading /></Layout>;

  const statCards = [
    { label: 'Usuários', value: stats.usuarios, icon: '👤', color: 'purple', path: '/usuarios' },
    { label: 'Habilidades', value: stats.habilidades, icon: '⚡', color: 'blue', path: '/habilidades' },
    { label: 'Portfólios', value: stats.portfolios, icon: '🗂️', color: 'green', path: '/portfolios' },
    { label: 'Projetos', value: stats.projetos, icon: '🚀', color: 'orange', path: '/projetos' },
    { label: 'Experiências', value: stats.experiencias, icon: '💼', color: 'pink', path: '/experiencias' },
    { label: 'Formações', value: stats.formacoes, icon: '🎓', color: 'teal', path: '/formacoes' },
  ];

  return (
    <Layout title="Dashboard" subtitle="Visão geral do sistema">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {statCards.map(s => (
          <div className="stat-card" key={s.label} style={{ cursor: 'pointer' }} onClick={() => navigate(s.path)}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <h4>{s.value}</h4>
              <p>{s.label} cadastrados</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3>👤 Usuários Recentes</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/usuarios')}>Ver todos</button>
          </div>
          {recentUsers.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>Nenhum usuário cadastrado</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Cargo</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.nome}</strong></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td><span className="badge badge-blue">{u.cargo || '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>⚡ Habilidades Recentes</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/habilidades')}>Ver todas</button>
          </div>
          <div style={{ padding: '8px 0' }}>
            {recentHabilidades.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>Nenhuma habilidade</div>
            ) : recentHabilidades.map(h => {
              const lvl = { 'Iniciante': 25, 'Básico': 40, 'Intermediário': 60, 'Avançado': 80, 'Expert': 100 };
              const pct = lvl[h.nivel] || 50;
              return (
                <div key={h.id} style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{h.nome}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{h.nivel}</span>
                  </div>
                  <div className="level-bar">
                    <div className="level-bar-fill" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
