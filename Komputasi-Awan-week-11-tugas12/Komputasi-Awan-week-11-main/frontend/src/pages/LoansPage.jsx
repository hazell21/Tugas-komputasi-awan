import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Search } from 'lucide-react';
import { api } from '../api/httpClient';

function StatusBadge({ status }) {
  if (status === 'Dikembalikan') return <span className="badge badge-green">Dikembalikan</span>;
  if (status === 'Terlambat') return <span className="badge badge-red">Terlambat</span>;
  return <span className="badge badge-amber">Dipinjam</span>;
}

export default function LoansPage({ onDataChange }) {
  const [loans, setLoans] = useState([]);
  const [tools, setTools] = useState([]);
  const [borrowers, setBorrowers] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [error, setError] = useState('');

  const defaultDue = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({ borrowerId: '', toolId: '', qty: 1, dueDate: defaultDue });

  async function loadAll() {
    try {
      const [loansRes, toolsRes, borrowersRes] = await Promise.all([
        api.getLoans(q, statusFilter),
        api.getTools(),
        api.getBorrowers()
      ]);
      setLoans(loansRes.loans);
      setTools(toolsRes.tools);
      setBorrowers(borrowersRes.borrowers);
      setForm((prev) => ({
        ...prev,
        borrowerId: prev.borrowerId || borrowersRes.borrowers[0]?.id || '',
        toolId: prev.toolId || toolsRes.tools.find((t) => t.available > 0)?.id || ''
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, [q, statusFilter]);

  async function handleCreateLoan(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createLoan(form);
      await loadAll();
      onDataChange?.();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReturn(id) {
    setError('');
    try {
      await api.returnLoan(id);
      await loadAll();
      onDataChange?.();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Peminjaman Alat</h2>
          <p>Catat transaksi peminjaman baru dan pantau riwayat pengembalian</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <div className="card-title">Catat Peminjaman Baru</div>
        <form className="loan-form-grid" onSubmit={handleCreateLoan}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Peminjam</label>
            <select
              className="select"
              value={form.borrowerId}
              onChange={(e) => setForm({ ...form, borrowerId: e.target.value })}
              required
            >
              {borrowers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.department})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Alat</label>
            <select
              className="select"
              value={form.toolId}
              onChange={(e) => setForm({ ...form, toolId: e.target.value })}
              required
            >
              {tools.map((t) => (
                <option key={t.id} value={t.id} disabled={t.available === 0}>
                  {t.name} (sisa {t.available})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Jumlah</label>
            <input
              className="input"
              type="number"
              min="1"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Tanggal Kembali</label>
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              required
            />
          </div>

          <button className="btn btn-green" type="submit" style={{ height: 39 }}>
            <Plus size={16} /> Pinjam
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-title">Riwayat Peminjaman</div>
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              className="input"
              placeholder="Cari kode, alat, atau peminjam..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 180 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="Semua">Semua Status</option>
            <option value="Dipinjam">Dipinjam</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Dikembalikan">Dikembalikan</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Peminjam</th>
                <th>Alat</th>
                <th>Jml</th>
                <th>Tgl Pinjam</th>
                <th>Jatuh Tempo</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td><strong>{loan.code}</strong></td>
                  <td>{loan.borrowerName}</td>
                  <td>{loan.toolName}</td>
                  <td>{loan.qty}</td>
                  <td>{loan.loanDate}</td>
                  <td>{loan.dueDate}</td>
                  <td><StatusBadge status={loan.effectiveStatus} /></td>
                  <td>
                    {loan.effectiveStatus !== 'Dikembalikan' ? (
                      <button className="btn btn-outline btn-sm" onClick={() => handleReturn(loan.id)}>
                        <CheckCircle2 size={13} /> Kembalikan
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, color: '#64748b' }}>Selesai ({loan.returnDate})</span>
                    )}
                  </td>
                </tr>
              ))}
              {loans.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: '#64748b' }}>
                    Belum ada data peminjaman.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
