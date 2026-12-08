import express from 'express';
import { readDb, writeDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const db = readDb();
  const { q = '', status = '' } = req.query;
  const query = String(q).trim().toLowerCase();
  const today = new Date().toISOString().slice(0, 10);

  const toolMap = Object.fromEntries(db.tools.map((t) => [t.id, t]));
  const borrowerMap = Object.fromEntries(db.borrowers.map((b) => [b.id, b]));

  const loans = [...db.loans]
    .reverse()
    .map((l) => {
      const effectiveStatus =
        l.status === 'Dikembalikan' ? 'Dikembalikan' : l.dueDate < today ? 'Terlambat' : 'Dipinjam';
      return {
        ...l,
        effectiveStatus,
        toolName: toolMap[l.toolId]?.name || 'Alat Dihapus',
        toolCode: toolMap[l.toolId]?.code || '-',
        borrowerName: borrowerMap[l.borrowerId]?.name || 'Peminjam Dihapus',
        borrowerPhone: borrowerMap[l.borrowerId]?.phone || '-'
      };
    })
    .filter((l) => {
      const matchesStatus = !status || status === 'Semua' || l.effectiveStatus === status;
      const matchesQuery =
        !query ||
        l.code.toLowerCase().includes(query) ||
        l.toolName.toLowerCase().includes(query) ||
        l.borrowerName.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

  return res.json({ loans });
});

router.post('/', (req, res) => {
  const { borrowerId, toolId, qty = 1, dueDate } = req.body;
  if (!borrowerId || !toolId || !dueDate) {
    return res.status(400).json({ message: 'Peminjam, alat, dan tanggal kembali wajib diisi.' });
  }

  const db = readDb();
  const borrower = db.borrowers.find((b) => b.id === borrowerId);
  const tool = db.tools.find((t) => t.id === toolId);

  if (!borrower) {
    return res.status(404).json({ message: 'Peminjam tidak ditemukan.' });
  }
  if (!tool) {
    return res.status(404).json({ message: 'Alat tidak ditemukan.' });
  }

  const quantity = Math.max(1, Number(qty));
  if (tool.available < quantity) {
    return res.status(400).json({ message: `Stok tersedia tidak mencukupi (tersedia: ${tool.available}).` });
  }

  tool.available -= quantity;
  tool.status = tool.available > 0 ? 'Tersedia' : 'Habis';

  const today = new Date().toISOString().slice(0, 10);
  const newLoan = {
    id: `l-${Date.now()}`,
    code: `PJM-${101 + db.loans.length}`,
    borrowerId,
    toolId,
    qty: quantity,
    loanDate: today,
    dueDate,
    returnDate: null,
    status: dueDate < today ? 'Terlambat' : 'Dipinjam'
  };

  db.loans.push(newLoan);
  writeDb(db);

  return res.status(201).json({ loan: newLoan });
});

router.patch('/:id/return', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const loan = db.loans.find((l) => l.id === id);

  if (!loan) {
    return res.status(404).json({ message: 'Data peminjaman tidak ditemukan.' });
  }
  if (loan.status === 'Dikembalikan') {
    return res.status(400).json({ message: 'Alat sudah dikembalikan sebelumnya.' });
  }

  loan.status = 'Dikembalikan';
  loan.returnDate = new Date().toISOString().slice(0, 10);

  const tool = db.tools.find((t) => t.id === loan.toolId);
  if (tool) {
    tool.available = Math.min(tool.stock, tool.available + Number(loan.qty || 1));
    tool.status = tool.available > 0 ? 'Tersedia' : 'Habis';
  }

  writeDb(db);
  return res.json({ loan });
});

export default router;
