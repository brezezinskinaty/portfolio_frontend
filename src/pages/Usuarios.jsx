import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { usuarioService } from '../services/api';

const EMPTY = { nome: '', email: '', senha: '', cargo: '', resumoProfissional: '' };

export default function Usuarios() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    usuarioService.listar()
      .then(r => setList(r.data))
      .catch(() => setError('Erro ao carregar usuários. Verifique se o backend está rodando.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (u) => { setForm({ nome: u.nome, email: u.email, senha: '', cargo: u.cargo || '', resumoProfissional: u.resumoProfissional || '' }); setEditId(u.id); setError(''); setModal(true); };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.nome || !form.email) { setError('Nome e e-mail são obrigatórios.'); return; }
    if (!editId && !form.senha) { setError('Senha é obrigatória para novo usuário.'); return; }
    setSaving(true); setError('');
    try {
      if (editId) {
        await usuarioService.atualizar(editId, form);
        setSuccess('Usuário atualizado com sucesso!');
      } else {
        await usuarioService.criar(form);
        setSuccess('Usuário criado com sucesso!');
      }
      closeModal(); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || 'Erro ao salvar usuário.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deseja excluir este usuário?')) return;
    try {
      await usuarioService.deletar(id);
      setSuccess('Usuário excluído!');
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Erro ao excluir usuário.'); }
  };

  const filtered = list.filter(u =>
    u.nome.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Usuários" subtitle="Gerenciamento de usuários do sistema">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>👤 Usuários <span className="badge badge-gray">{list.length}</span></h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              style={{ width: 220 }}
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="btn btn-primary" onClick={openNew}>+ Novo Usuário</button>
          </div>
        </div>

        {loading ? <Loading /> : filtered.length === 0 ? (
          <Empty message="Nenhum usuário encontrado." onAdd={openNew} label="Novo Usuário" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Cargo</th>
                  <th>Resumo</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{u.id}</td>
                    <td><strong>{u.nome}</strong></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>{u.cargo ? <span className="badge badge-purple">{u.cargo}</span> : '—'}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                      {u.resumoProfissional || '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>✏️ Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>🗑️ Excluir</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modal}
        onClose={closeModal}
        title={editId ? 'Editar Usuário' : 'Novo Usuário'}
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
          <div className="form-group">
            <label>Nome *</label>
            <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Nome completo" />
          </div>
          <div className="form-group">
            <label>E-mail *</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" />
          </div>
          <div className="form-group">
            <label>Senha {editId ? '(deixe vazio para não alterar)' : '*'}</label>
            <input type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label>Cargo</label>
            <input value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="ex: Desenvolvedor Full Stack" />
          </div>
          <div className="form-group span-2">
            <label>Resumo Profissional</label>
            <textarea value={form.resumoProfissional} onChange={e => setForm({ ...form, resumoProfissional: e.target.value })} placeholder="Breve descrição profissional..." />
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
