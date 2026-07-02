import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { habilidadeService, usuarioService } from '../services/api';

const NIVEIS = ['Iniciante', 'Básico', 'Intermediário', 'Avançado', 'Expert'];
const EMPTY = { nome: '', nivel: 'Intermediário', categoria: '', usuarioId: '' };

const nivelColor = { 'Iniciante': 'badge-gray', 'Básico': 'badge-blue', 'Intermediário': 'badge-purple', 'Avançado': 'badge-orange', 'Expert': 'badge-green' };
const nivelPct = { 'Iniciante': 20, 'Básico': 40, 'Intermediário': 60, 'Avançado': 80, 'Expert': 100 };

export default function Habilidades() {
  const [list, setList] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [filterNivel, setFilterNivel] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([habilidadeService.listar(), usuarioService.listar()])
      .then(([h, u]) => { setList(h.data); setUsuarios(u.data); })
      .catch(() => setError('Erro ao carregar dados. Verifique o backend.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (h) => { setForm({ nome: h.nome, nivel: h.nivel, categoria: h.categoria || '', usuarioId: h.usuarioId }); setEditId(h.id); setError(''); setModal(true); };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.nome || !form.usuarioId) { setError('Nome e usuário são obrigatórios.'); return; }
    setSaving(true); setError('');
    try {
      if (editId) {
        await habilidadeService.atualizar(editId, { ...form, usuarioId: Number(form.usuarioId) });
        setSuccess('Habilidade atualizada!');
      } else {
        await habilidadeService.criar({ ...form, usuarioId: Number(form.usuarioId) });
        setSuccess('Habilidade criada!');
      }
      closeModal(); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || 'Erro ao salvar.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir esta habilidade?')) return;
    try { await habilidadeService.deletar(id); setSuccess('Excluída!'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Erro ao excluir.'); }
  };

  const filtered = filterNivel ? list.filter(h => h.nivel === filterNivel) : list;

  return (
    <Layout title="Habilidades" subtitle="Mapa de competências dos usuários">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>⚡ Habilidades <span className="badge badge-gray">{list.length}</span></h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <select style={{ width: 160 }} value={filterNivel} onChange={e => setFilterNivel(e.target.value)}>
              <option value="">Todos os níveis</option>
              {NIVEIS.map(n => <option key={n}>{n}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openNew}>+ Nova Habilidade</button>
          </div>
        </div>

        {loading ? <Loading /> : filtered.length === 0 ? (
          <Empty message="Nenhuma habilidade encontrada." onAdd={openNew} label="Nova Habilidade" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Nível</th>
                  <th>Proficiência</th>
                  <th>Usuário</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(h => (
                  <tr key={h.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{h.id}</td>
                    <td><strong>{h.nome}</strong></td>
                    <td>{h.categoria ? <span className="badge badge-blue">{h.categoria}</span> : '—'}</td>
                    <td><span className={`badge ${nivelColor[h.nivel] || 'badge-gray'}`}>{h.nivel}</span></td>
                    <td style={{ width: 120 }}>
                      <div className="level-bar">
                        <div className="level-bar-fill" style={{ width: `${nivelPct[h.nivel] || 50}%`, background: 'var(--primary)' }} />
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{h.usuarioNome}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(h)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(h.id)}>🗑️</button>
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
        open={modal} onClose={closeModal}
        title={editId ? 'Editar Habilidade' : 'Nova Habilidade'}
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
            <label>Nome da Habilidade *</label>
            <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="ex: React, Python, Docker..." />
          </div>
          <div className="form-group">
            <label>Categoria</label>
            <input value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })} placeholder="ex: Front-end, Back-end..." />
          </div>
          <div className="form-group">
            <label>Nível *</label>
            <select value={form.nivel} onChange={e => setForm({ ...form, nivel: e.target.value })}>
              {NIVEIS.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Usuário *</label>
            <select value={form.usuarioId} onChange={e => setForm({ ...form, usuarioId: e.target.value })}>
              <option value="">Selecione...</option>
              {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
