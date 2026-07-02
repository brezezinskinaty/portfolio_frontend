import React, { useEffect, useState } from 'react';
import Layout, { Modal, Loading, Alert, Empty } from '../components/Layout';
import { projetoService, portfolioService } from '../services/api';

const EMPTY = { nome: '', descricao: '', linkRepositorio: '', linkDemonstracao: '', dataConclusao: '', portfolioId: '' };

export default function Projetos() {
  const [list, setList] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([projetoService.listar(), portfolioService.listar()])
      .then(([p, pf]) => { setList(p.data); setPortfolios(pf.data); })
      .catch(() => setError('Erro ao carregar. Verifique o backend.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditId(null); setError(''); setModal(true); };
  const openEdit = (p) => {
    setForm({ nome: p.nome, descricao: p.descricao || '', linkRepositorio: p.linkRepositorio || '', linkDemonstracao: p.linkDemonstracao || '', dataConclusao: p.dataConclusao || '', portfolioId: p.portfolioId });
    setEditId(p.id); setError(''); setModal(true);
  };
  const closeModal = () => { setModal(false); setError(''); };

  const handleSubmit = async () => {
    if (!form.nome || !form.portfolioId) { setError('Nome e portfólio são obrigatórios.'); return; }
    setSaving(true); setError('');
    const payload = { ...form, portfolioId: Number(form.portfolioId), dataConclusao: form.dataConclusao || null };
    try {
      if (editId) await projetoService.atualizar(editId, payload);
      else await projetoService.criar(payload);
      setSuccess(editId ? 'Projeto atualizado!' : 'Projeto criado!');
      closeModal(); load(); setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Erro ao salvar.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este projeto?')) return;
    try { await projetoService.deletar(id); setSuccess('Excluído!'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Erro ao excluir.'); }
  };

  return (
    <Layout title="Projetos" subtitle="Projetos vinculados aos portfólios">
      <Alert type="success" message={success} />
      <Alert type="error" message={error} />

      <div className="card">
        <div className="card-header">
          <h3>🚀 Projetos <span className="badge badge-gray">{list.length}</span></h3>
          <button className="btn btn-primary" onClick={openNew}>+ Novo Projeto</button>
        </div>

        {loading ? <Loading /> : list.length === 0 ? (
          <Empty message="Nenhum projeto encontrado." onAdd={openNew} label="Novo Projeto" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Nome</th><th>Portfólio</th><th>Links</th><th>Conclusão</th><th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {list.map(p => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{p.id}</td>
                    <td>
                      <strong>{p.nome}</strong>
                      {p.descricao && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{p.descricao.slice(0, 55)}{p.descricao.length > 55 ? '...' : ''}</div>}
                    </td>
                    <td><span className="badge badge-blue">{p.portfolioTitulo}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {p.linkRepositorio && <a href={p.linkRepositorio} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ fontSize: 11 }}>📦 Repo</a>}
                        {p.linkDemonstracao && <a href={p.linkDemonstracao} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ fontSize: 11 }}>🌐 Demo</a>}
                        {!p.linkRepositorio && !p.linkDemonstracao && <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {p.dataConclusao ? new Date(p.dataConclusao).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏️</button>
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
        title={editId ? 'Editar Projeto' : 'Novo Projeto'}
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
            <label>Nome do Projeto *</label>
            <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="ex: E-commerce React + Spring" />
          </div>
          <div className="form-group">
            <label>Portfólio *</label>
            <select value={form.portfolioId} onChange={e => setForm({ ...form, portfolioId: e.target.value })}>
              <option value="">Selecione...</option>
              {portfolios.map(p => <option key={p.id} value={p.id}>{p.titulo}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Data de Conclusão</label>
            <input type="date" value={form.dataConclusao} onChange={e => setForm({ ...form, dataConclusao: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Link do Repositório</label>
            <input value={form.linkRepositorio} onChange={e => setForm({ ...form, linkRepositorio: e.target.value })} placeholder="https://github.com/..." />
          </div>
          <div className="form-group">
            <label>Link de Demonstração</label>
            <input value={form.linkDemonstracao} onChange={e => setForm({ ...form, linkDemonstracao: e.target.value })} placeholder="https://..." />
          </div>
          <div className="form-group span-2">
            <label>Descrição</label>
            <textarea value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} placeholder="Descreva o projeto..." />
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
