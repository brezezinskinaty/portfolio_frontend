import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { experienciaService, usuarioService } from '../services/api';

const EMPTY = { empresa: '', cargo: '', atividades: '', dataInicio: '', dataFim: '', usuarioId: '' };

export default function Experiencias() {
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
    Promise.all([experienciaService.listar(), usuarioService.listar()])
      .then(([e, u]) => { setList(e.data); setUsuarios(u.data); })
      .catch(() => setError('Erro ao carregar. Verifique o backend.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (e) => {
    setForm({ empresa: e.empresa, cargo: e.cargo, atividades: e.atividades || '', dataInicio: e.dataInicio || '', dataFim: e.dataFim || '', usuarioId: e.usuarioId });
    setEditId(e.id); setError(''); setModal(true);
  };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.empresa || !form.cargo || !form.usuarioId) { setError('Empresa, cargo e usuário são obrigatórios.'); return; }
    setSaving(true); setError('');
    const payload = { ...form, usuarioId: Number(form.usuarioId), dataInicio: form.dataInicio || null, dataFim: form.dataFim || null };
    try {
      if (editId) await experienciaService.atualizar(editId, payload);
      else await experienciaService.criar(payload);
      setSuccess(editId ? 'Experiência atualizada!' : 'Experiência criada!');
      closeModal(); load(); setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Erro ao salvar.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir esta experiência?')) return;
    try { await experienciaService.deletar(id); setSuccess('Excluída!'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Erro ao excluir.'); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString('pt-BR') : null;

  return (
    <Layout title="Experiências" subtitle="Histórico profissional dos usuários">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>💼 Experiências <span className="badge badge-gray">{list.length}</span></h3>
          <button className="btn btn-primary" onClick={openNew}>+ Nova Experiência</button>
        </div>

        {loading ? <Loading /> : list.length === 0 ? (
          <Empty message="Nenhuma experiência encontrada." onAdd={openNew} label="Nova Experiência" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Empresa</th><th>Cargo</th><th>Período</th><th>Usuário</th><th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {list.map(e => (
                  <tr key={e.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{e.id}</td>
                    <td><strong>{e.empresa}</strong></td>
                    <td><span className="badge badge-purple">{e.cargo}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {fmt(e.dataInicio) || '?'} → {fmt(e.dataFim) || <span className="badge badge-green" style={{ fontSize: 10 }}>Atual</span>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{e.usuarioNome}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(e)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(e.id)}>🗑️</button>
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
        title={editId ? 'Editar Experiência' : 'Nova Experiência'}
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
            <label>Empresa *</label>
            <input value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })} placeholder="ex: Google, Amazon..." />
          </div>
          <div className="form-group">
            <label>Cargo *</label>
            <input value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="ex: Desenvolvedor Sênior" />
          </div>
          <div className="form-group">
            <label>Data de Início</label>
            <input type="date" value={form.dataInicio} onChange={e => setForm({ ...form, dataInicio: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Data de Fim (vazio = atual)</label>
            <input type="date" value={form.dataFim} onChange={e => setForm({ ...form, dataFim: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Usuário *</label>
            <select value={form.usuarioId} onChange={e => setForm({ ...form, usuarioId: e.target.value })}>
              <option value="">Selecione...</option>
              {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
          </div>
          <div className="form-group span-2">
            <label>Atividades / Responsabilidades</label>
            <textarea value={form.atividades} onChange={e => setForm({ ...form, atividades: e.target.value })} placeholder="Descreva as atividades realizadas..." rows={3} />
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
