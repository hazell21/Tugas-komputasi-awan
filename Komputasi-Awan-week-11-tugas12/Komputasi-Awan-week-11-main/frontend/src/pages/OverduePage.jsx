import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search } from 'lucide-react';
import { api } from '../api/httpClient';

export default function OverduePage({ onDataChange }) {
  const [loans, setLoans] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  async function loadOverdue() {
    try {
      const res = await api.getLoans(q, 'Terlambat');
      setLoans(res.loans);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadOverdue();
  }, [q]);

  async function handleReturn(id) {
    try {
      await api.returnLoan(id);
      await loadOverdue();
      onDataChange?.();
    } catch (err) {
      setError(err.message);
    }
  }

  function calcLateDays(dueDate) {
    const diff = Date.now() - new Date(dueDate).getTime();
    return Math.max(1, Math.floor(diff / 86400000));
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Daftar Keterlambatan</h2>
          <p>Pantau peminjaman yang melewati batas waktu pengembalian</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="alert-banner">
        <AlertTriangle size={20} />
        <div>
          <strong>Perhatian:</strong> Terdapat <strong>{loans.length}</strong> peminjaman yang melewati tanggal jatuh tempo dan perlu segera ditindaklanjuti.
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              className="input"
              placeholder="Cari peminjam atau alat terlambat..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Peminjam</th>
                <th>No. Telepon</th>
                <th>Alat</th>
                <th>Jatuh Tempo</th>
                <th>Keterlambatan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td><strong>{loan.code}</strong></td>
                  <td>{loan.borrowerName}</td>
                  <td>{loan.borrowerPhone}</td>
                  <td>{loan.toolName} ({loan.qty} unit)</td>
                  <td>{loan.dueDate}</td>
                  <td>
                    <span className="badge badge-red">{calcLateDays(loan.dueDate)} hari</span>
                  </td>
                  <td>
                    <button className="btn btn-green btn-sm" onClick={() => handleReturn(loan.id)}>
                      <CheckCircle2 size={14} /> Proses Pengembalian
                    </button>
                  </td>
                </tr>
              ))}
              {loans.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                    Tidak ada keterlambatan pengembalian.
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
