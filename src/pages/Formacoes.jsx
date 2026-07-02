import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { formacaoService, usuarioService } from '../services/api';

const NIVEIS = ['Técnico', 'Graduação', 'Pós-Graduação', 'MBA', 'Mestrado', 'Doutorado', 'Curso Livre'];
const EMPTY = { instituicao: '', curso: '', nivel: 'Graduação', anoConclusao: '', usuarioId: '' };
const nivelColor = { 'Técnico': 'badge-blue', 'Graduação': 'badge-purple', 'Pós-Graduação': 'badge-orange', 'MBA': 'badge-orange', 'Mestrado': 'badge-green', 'Doutorado': 'badge-green', 'Curso Livre': 'badge-gray' };

export default function Formacoes() {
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
    Promise.all([formacaoService.listar(), usuarioService.listar()])
      .then(([f, u]) => { setList(f.data); setUsuarios(u.data); })
      .catch(() => setError('Erro ao carregar. Verifique o backend.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (f) => {
    setForm({ instituicao: f.instituicao, curso: f.curso, nivel: f.nivel || 'Graduação', anoConclusao: f.anoConclusao || '', usuarioId: f.usuarioId });
    setEditId(f.id); setError(''); setModal(true);
  };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.instituicao || !form.curso || !form.usuarioId) { setError('Instituição, curso e usuário são obrigatórios.'); return; }
    setSaving(true); setError('');
    const payload = { ...form, usuarioId: Number(form.usuarioId), anoConclusao: form.anoConclusao ? Number(form.anoConclusao) : null };
    try {
      if (editId) await formacaoService.atualizar(editId, payload);
      else await formacaoService.criar(payload);
      setSuccess(editId ? 'Formação atualizada!' : 'Formação criada!');
      closeModal(); load(); setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Erro ao salvar.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir esta formação?')) return;
    try { await formacaoService.deletar(id); setSuccess('Excluída!'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Erro ao excluir.'); }
  };

  const anoAtual = new Date().getFullYear();

  return (
    <Layout title="Formações" subtitle="Histórico acadêmico dos usuários">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>🎓 Formações <span className="badge badge-gray">{list.length}</span></h3>
          <button className="btn btn-primary" onClick={openNew}>+ Nova Formação</button>
        </div>

        {loading ? <Loading /> : list.length === 0 ? (
          <Empty message="Nenhuma formação encontrada." onAdd={openNew} label="Nova Formação" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Instituição</th><th>Curso</th><th>Nível</th><th>Conclusão</th><th>Usuário</th><th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {list.map(f => (
                  <tr key={f.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{f.id}</td>
                    <td><strong>{f.instituicao}</strong></td>
                    <td>{f.curso}</td>
                    <td><span className={`badge ${nivelColor[f.nivel] || 'badge-gray'}`}>{f.nivel}</span></td>
                    <td>
                      {f.anoConclusao
                        ? f.anoConclusao > anoAtual
                          ? <span className="badge badge-orange">Prev. {f.anoConclusao}</span>
                          : <span className="badge badge-green">{f.anoConclusao}</span>
                        : <span style={{ color: 'var(--text-secondary)' }}>Em andamento</span>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{f.usuarioNome}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(f)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>🗑️</button>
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
        title={editId ? 'Editar Formação' : 'Nova Formação'}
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
            <label>Instituição *</label>
            <input value={form.instituicao} onChange={e => setForm({ ...form, instituicao: e.target.value })} placeholder="ex: IFPR, UFPR, USP..." />
          </div>
          <div className="form-group">
            <label>Curso *</label>
            <input value={form.curso} onChange={e => setForm({ ...form, curso: e.target.value })} placeholder="ex: BSI, Ciência da Computação..." />
          </div>
          <div className="form-group">
            <label>Nível</label>
            <select value={form.nivel} onChange={e => setForm({ ...form, nivel: e.target.value })}>
              {NIVEIS.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Ano de Conclusão</label>
            <input type="number" value={form.anoConclusao} onChange={e => setForm({ ...form, anoConclusao: e.target.value })} placeholder={`ex: ${anoAtual}`} min="1950" max="2040" />
          </div>
          <div className="form-group span-2">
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
