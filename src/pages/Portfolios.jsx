import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { portfolioService, usuarioService } from '../services/api';

const STATUS = ['Público', 'Privado', 'Em construção', 'Arquivado'];
const EMPTY = { titulo: '', descricao: '', linkPublico: '', status: 'Público', usuarioId: '' };
const statusColor = { 'Público': 'badge-green', 'Privado': 'badge-gray', 'Em construção': 'badge-orange', 'Arquivado': 'badge-blue' };

export default function Portfolios() {
  const [list, setList] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([portfolioService.listar(), usuarioService.listar()])
      .then(([p, u]) => { setList(p.data); setUsuarios(u.data); })
      .catch(() => setError('Erro ao carregar. Verifique o backend.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (p) => {
    setForm({ titulo: p.titulo, descricao: p.descricao || '', linkPublico: p.linkPublico || '', status: p.status || 'Público', usuarioId: p.usuarioId });
    setEditId(p.id); setError(''); setModal(true);
  };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.titulo || !form.usuarioId) { setError('Título e usuário são obrigatórios.'); return; }
    setSaving(true); setError('');
    try {
      if (editId) await portfolioService.atualizar(editId, { ...form, usuarioId: Number(form.usuarioId) });
      else await portfolioService.criar({ ...form, usuarioId: Number(form.usuarioId) });
      setSuccess(editId ? 'Portfólio atualizado!' : 'Portfólio criado!');
      closeModal(); load(); setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Erro ao salvar.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este portfólio?')) return;
    try { await portfolioService.deletar(id); setSuccess('Excluído!'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Erro ao excluir. Verifique se há projetos vinculados.'); }
  };

  return (
    <Layout title="Portfólios" subtitle="Gerenciamento de portfólios dos usuários">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>🗂️ Portfólios <span className="badge badge-gray">{list.length}</span></h3>
          <button className="btn btn-primary" onClick={openNew}>+ Novo Portfólio</button>
        </div>

        {loading ? <Loading /> : list.length === 0 ? (
          <Empty message="Nenhum portfólio encontrado." onAdd={openNew} label="Novo Portfólio" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Título</th><th>Status</th><th>Link Público</th><th>Usuário</th><th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {list.map(p => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{p.id}</td>
                    <td>
                      <strong>{p.titulo}</strong>
                      {p.descricao && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{p.descricao.slice(0, 60)}{p.descricao.length > 60 ? '...' : ''}</div>}
                    </td>
                    <td><span className={`badge ${statusColor[p.status] || 'badge-gray'}`}>{p.status}</span></td>
                    <td>
                      {p.linkPublico
                        ? <a href={p.linkPublico} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontSize: 13 }}>🔗 Abrir</a>
                        : <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.usuarioNome}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏️ Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={closeModal}
        title={editId ? 'Editar Portfólio' : 'Novo Portfólio'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? '⏳ Salvando...' : editId ? '💾 Salvar' : '+ Criar'}
            </button>
          </>
        }
      >
        <Alert type="error" message={error} />
        <div className="form-grid">
          <div className="form-group span-2">
            <label>Título *</label>
            <input value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} placeholder="ex: Portfólio de Desenvolvimento Web" />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {STATUS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Usuário *</label>
            <select value={form.usuarioId} onChange={e => setForm({ ...form, usuarioId: e.target.value })}>
              <option value="">Selecione...</option>
              {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
          </div>
          <div className="form-group span-2">
            <label>Link Público</label>
            <input value={form.linkPublico} onChange={e => setForm({ ...form, linkPublico: e.target.value })} placeholder="https://..." />
          </div>
          <div className="form-group span-2">
            <label>Descrição</label>
            <textarea value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} placeholder="Descreva o portfólio..." />
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
