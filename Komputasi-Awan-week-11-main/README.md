# LabLoan — Sistem Peminjaman Alat Laboratorium

Aplikasi full-stack **LabLoan** yang terdiri dari **Front-End (React + Vite)** dan **Back-End (Node.js + Express)** yang berkomunikasi menggunakan **protokol HTTP (REST API)**.

## Struktur Proyek

```text
week11/
├── backend/                # Express HTTP REST API (port 5000)
│   ├── data/db.json        # Penyimpanan data JSON (auto-generated saat server jalan)
│   ├── src/
│   │   ├── middleware/auth.js
│   │   ├── routes/         # auth, dashboard, tools, borrowers, loans
│   │   └── db.js
│   ├── package.json
│   └── server.js
└── frontend/               # React + Vite SPA (port 5173)
    ├── src/
    │   ├── api/httpClient.js
    │   ├── pages/          # Auth, Dashboard, Tools, Borrowers, Loans, Overdue
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    └── package.json
```

## Cara Menjalankan Secara Lokal

### 1. Jalankan Back-End (HTTP Server)
```bash
cd backend
npm install
npm start
```
Server berjalan di `http://localhost:5000`.

### 2. Jalankan Front-End
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
Aplikasi web berjalan di `http://localhost:5173`.

### Akun Demo Default
- **Email:** `admin@labloan.id`
- **Password:** `admin123`
*(Atau daftar akun baru melalui halaman Register)*

## Endpoint HTTP REST API (`http://localhost:5000/api`)

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Cek status server HTTP |
| `POST` | `/api/auth/register` | Registrasi akun baru |
| `POST` | `/api/auth/login` | Login & mendapatkan JWT token |
| `GET` | `/api/auth/me` | Data user yang sedang login |
| `GET` | `/api/dashboard` | Ringkasan statistik, tren, dan peminjaman terbaru |
| `GET` | `/api/tools` | Daftar alat (mendukung `?q=` dan `?category=`) |
| `POST` | `/api/tools` | Tambah alat baru |
| `PUT` | `/api/tools/:id` | Ubah data alat |
| `DELETE` | `/api/tools/:id` | Hapus alat |
| `GET` | `/api/borrowers` | Daftar peminjam |
| `POST` | `/api/borrowers` | Tambah peminjam |
| `PUT` | `/api/borrowers/:id` | Ubah data peminjam |
| `DELETE` | `/api/borrowers/:id` | Hapus peminjam |
| `GET` | `/api/loans` | Riwayat peminjaman & filter status |
| `POST` | `/api/loans` | Catat peminjaman baru |
| `PATCH` | `/api/loans/:id/return` | Proses pengembalian alat |

