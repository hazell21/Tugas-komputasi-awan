import express from 'express';
import { readDb, writeDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const db = readDb();
  const { q = '' } = req.query;
  const query = String(q).trim().toLowerCase();

  const loanCounts = db.loans.reduce((acc, loan) => {
    if (loan.status !== 'Dikembalikan') {
      acc[loan.borrowerId] = (acc[loan.borrowerId] || 0) + 1;
    }
    return acc;
  }, {});

  const borrowers = db.borrowers
    .filter((b) => {
      if (!query) return true;
      return (
        b.name.toLowerCase().includes(query) ||
        b.code.toLowerCase().includes(query) ||
        b.department.toLowerCase().includes(query)
      );
    })
    .map((b) => ({
      ...b,
      activeLoansCount: loanCounts[b.id] || 0
    }));

  return res.json({ borrowers });
});

router.post('/', (req, res) => {
  const { name, department, phone } = req.body;
  if (!name || !department || !phone) {
    return res.status(400).json({ message: 'Nama, departemen/prodi, dan no. telepon wajib diisi.' });
  }

  const db = readDb();
  const newBorrower = {
    id: `b-${Date.now()}`,
    code: `PMJ-${String(db.borrowers.length + 1).padStart(3, '0')}`,
    name: name.trim(),
    department: department.trim(),
    phone: phone.trim()
  };

  db.borrowers.push(newBorrower);
  writeDb(db);

  return res.status(201).json({ borrower: newBorrower });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, department, phone } = req.body;

  const db = readDb();
  const index = db.borrowers.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Peminjam tidak ditemukan.' });
  }

  db.borrowers[index] = {
    ...db.borrowers[index],
    name: name?.trim() || db.borrowers[index].name,
    department: department?.trim() || db.borrowers[index].department,
    phone: phone?.trim() || db.borrowers[index].phone
  };

  writeDb(db);
  return res.json({ borrower: db.borrowers[index] });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const exists = db.borrowers.some((b) => b.id === id);
  if (!exists) {
    return res.status(404).json({ message: 'Peminjam tidak ditemukan.' });
  }

  db.borrowers = db.borrowers.filter((b) => b.id !== id);
  writeDb(db);
  return res.json({ message: 'Peminjam berhasil dihapus.' });
});

export default router;
