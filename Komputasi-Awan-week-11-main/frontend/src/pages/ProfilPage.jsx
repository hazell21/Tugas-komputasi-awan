import { Box, ArrowLeft } from 'lucide-react';

// ISI DATA ANGGOTA KELOMPOK DI SINI.
// foto: taruh file di frontend/public/foto/ lalu tulis '/foto/namafile.jpg'.
// Kalau foto dikosongkan (''), otomatis tampil inisial nama.
const anggota = [
  { nama: 'Hasel Admaja', nim: '103012400142', peran: 'Front-End Developer', foto: '' },
  { nama: 'Mochamad Zeidane Dhava Dwiputra', nim: '103012400038', peran: 'Back-End Developer', foto: '' },
  { nama: 'Alnajwan Ksatria Davianto', nim: '103012430006', peran: 'Back-End Developer', foto: '' },
  { nama: 'Arsha Athallah Putra Satya', nim: '103012400142', peran: 'UI/UX Designer', foto: '' }
];

function inisial(nama) {
  return nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join('');
}

export default function ProfilPage() {
  return (
    <div className="profil-page">
      <header className="profil-header">
        <div className="auth-brand" style={{ marginBottom: 0 }}>
          <div className="auth-brand-icon">
            <Box size={20} />
          </div>
          <span>LabLoan</span>
        </div>
        <a className="btn btn-outline btn-sm" href="/">
          <ArrowLeft size={14} /> Kembali ke Aplikasi
        </a>
      </header>

      <main className="profil-main">
        <h1>Profil Anggota Kelompok</h1>
        <p className="profil-sub">
          Tugas 12 PaaS — Komputasi Awan dan Terdistribusi (CAK3EAB3), Universitas Telkom
        </p>

        <div className="profil-grid">
          {anggota.map((a) => (
            <article className="profil-card" key={a.nim + a.nama}>
              {a.foto ? (
                <img className="profil-avatar" src={a.foto} alt={a.nama} />
              ) : (
                <div className="profil-avatar profil-avatar-fallback">{inisial(a.nama)}</div>
              )}
              <h3>{a.nama}</h3>
              <p className="profil-nim">{a.nim}</p>
              <span className="profil-role">{a.peran}</span>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
