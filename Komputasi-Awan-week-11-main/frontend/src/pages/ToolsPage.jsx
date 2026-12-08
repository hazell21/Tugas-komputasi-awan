import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/httpClient';

const CATEGORIES = ['Semua', 'Optik', 'Elektronika', 'Pengukuran', 'Perakitan', 'Mikrokontroler'];

export default function ToolsPage() {
  const [tools, setTools] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('Semua');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ code: '', name: '', category: 'Elektronika', stock: 1 });

  async function loadTools() {
    try {
      const res = await api.getTools(q, category);
      setTools(res.tools);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTools();
  }, [q, category]);

  function openAdd() {
    setEditing(null);
    setForm({ code: '', name: '', category: 'Elektronika', stock: 5 });
    setModalOpen(true);
  }

  function openEdit(tool) {
    setEditing(tool);
    setForm({ code: tool.code, name: tool.name, category: tool.category, stock: tool.stock });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.updateTool(editing.id, form);
      } else {
        await api.createTool(form);
      }
      setModalOpen(false);
      await loadTools();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus alat ini dari daftar?')) return;
    try {
      await api.deleteTool(id);
      await loadTools();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Daftar Alat</h2>
          <p>Kelola inventaris peralatan laboratorium yang tersedia untuk dipinjam</p>
        </div>
        <button className="btn btn-green" onClick={openAdd}>
          <Plus size={16} /> Tambah Alat
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              className="input"
              placeholder="Cari kode atau nama alat..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 200 }} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Alat</th>
                <th>Kategori</th>
                <th>Tersedia / Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.id}>
                  <td><strong>{tool.code}</strong></td>
                  <td>{tool.name}</td>
                  <td>{tool.category}</td>
                  <td>{tool.available} / {tool.stock}</td>
                  <td>
                    <span className={`badge ${tool.available > 0 ? 'badge-green' : 'badge-red'}`}>
                      {tool.available > 0 ? 'Tersedia' : 'Habis'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(tool)}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn btn-danger-outline btn-sm" onClick={() => handleDelete(tool.id)}>
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {tools.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                    Tidak ada alat ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editing ? 'Edit Alat' : 'Tambah Alat Baru'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Kode Alat (Opsional)</label>
                <input
                  className="input"
                  placeholder="Otomatis jika dikosongkan"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Nama Alat</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Total Stok</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
