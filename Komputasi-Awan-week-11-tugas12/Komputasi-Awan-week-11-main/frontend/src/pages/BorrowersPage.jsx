import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/httpClient';

export default function BorrowersPage() {
  const [borrowers, setBorrowers] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', department: '', phone: '' });

  async function loadBorrowers() {
    try {
      const res = await api.getBorrowers(q);
      setBorrowers(res.borrowers);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadBorrowers();
  }, [q]);

  function openAdd() {
    setEditing(null);
    setForm({ name: '', department: '', phone: '' });
    setModalOpen(true);
  }

  function openEdit(b) {
    setEditing(b);
    setForm({ name: b.name, department: b.department, phone: b.phone });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.updateBorrower(editing.id, form);
      } else {
        await api.createBorrower(form);
      }
      setModalOpen(false);
      await loadBorrowers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus data peminjam ini?')) return;
    try {
      await api.deleteBorrower(id);
      await loadBorrowers();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Daftar Peminjam</h2>
          <p>Data mahasiswa atau staf yang terdaftar sebagai peminjam alat</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah Peminjam
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              className="input"
              placeholder="Cari nama, ID, atau program studi..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Peminjam</th>
                <th>Departemen / Prodi</th>
                <th>No. Telepon</th>
                <th>Pinjaman Aktif</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {borrowers.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.code}</strong></td>
                  <td>{b.name}</td>
                  <td>{b.department}</td>
                  <td>{b.phone}</td>
                  <td>
                    <span className={`badge ${b.activeLoansCount > 0 ? 'badge-amber' : 'badge-green'}`}>
                      {b.activeLoansCount} aktif
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(b)}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn btn-danger-outline btn-sm" onClick={() => handleDelete(b.id)}>
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {borrowers.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                    Tidak ada peminjam ditemukan.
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
              <h3>{editing ? 'Edit Peminjam' : 'Tambah Peminjam Baru'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Nama Lengkap</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Departemen / Prodi</label>
                <input
                  className="input"
                  required
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>No. Telepon</label>
                <input
                  className="input"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
