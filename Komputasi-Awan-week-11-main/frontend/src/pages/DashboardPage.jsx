import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, Box, ClipboardList } from 'lucide-react';
import { api } from '../api/httpClient';

function StatusBadge({ status }) {
  if (status === 'Dikembalikan') return <span className="badge badge-green">Dikembalikan</span>;
  if (status === 'Terlambat') return <span className="badge badge-red">Terlambat</span>;
  return <span className="badge badge-amber">Dipinjam</span>;
}

function TrendChart({ data }) {
  if (!data || data.length === 0) return null;
  const width = 520;
  const height = 160;
  const padX = 28;
  const padY = 20;
  const maxVal = Math.max(...data.map((d) => d.value), 10);

  const points = data.map((d, idx) => {
    const x = padX + (idx * (width - padX * 2)) / (data.length - 1);
    const y = height - padY - ((d.value / maxVal) * (height - padY * 2));
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height + 24}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14325c" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#14325c" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#trendGrad)" />
      <path d={linePath} fill="none" stroke="#14325c" strokeWidth="2.5" strokeLinecap="round" />
      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="4" fill="#14325c" stroke="#fff" strokeWidth="1.5" />
          <text x={p.x} y={height + 14} textAnchor="middle" fontSize="11" fill="#64748b">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function DashboardPage({ onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert-error">{error}</div>;
  if (!data) return <div className="card">Memuat ringkasan dashboard...</div>;

  const { summary, trendData, recentLoans } = data;

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Data Alat & Aktivitas Terkini</h2>
          <p>Ringkasan inventaris alat laboratorium dan transaksi peminjaman</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Box size={22} />
          </div>
          <div>
            <div className="stat-label">Total Unit Alat ({summary.totalToolTypes} jenis)</div>
            <div className="stat-value">{summary.totalTools}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <ClipboardList size={22} />
          </div>
          <div>
            <div className="stat-label">Sedang Dipinjam</div>
            <div className="stat-value">{summary.activeLoans}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="stat-label">Keterlambatan</div>
            <div className="stat-value">{summary.overdueLoans}</div>
          </div>
        </div>
      </div>

      <div className="dashboard-split">
        <div className="card">
          <div className="card-title">
            <span>Tren Peminjaman Bulanan</span>
            <span className="badge badge-blue">6 Bulan Terakhir</span>
          </div>
          <TrendChart data={trendData} />
        </div>

        <div className="card">
          <div className="card-title">
            <span>Aksi Cepat</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('tools')}>
              <span>Kelola Daftar Alat</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('loans')}>
              <span>Catat Peminjaman Baru</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn btn-danger-outline" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('overdue')}>
              <span>Cek Keterlambatan ({summary.overdueLoans})</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>Peminjaman Terbaru</span>
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('loans')}>
            Lihat Semua
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Alat</th>
                <th>Peminjam</th>
                <th>Jatuh Tempo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLoans.map((loan) => (
                <tr key={loan.id}>
                  <td><strong>{loan.code}</strong></td>
                  <td>{loan.toolName}</td>
                  <td>{loan.borrowerName}</td>
                  <td>{loan.dueDate}</td>
                  <td><StatusBadge status={loan.effectiveStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
