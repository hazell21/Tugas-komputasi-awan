import express from 'express';
import { readDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const db = readDb();
  const today = new Date().toISOString().slice(0, 10);

  const totalTools = db.tools.reduce((sum, t) => sum + Number(t.stock || 0), 0);
  const totalToolTypes = db.tools.length;
  const activeLoansList = db.loans.filter((l) => l.status !== 'Dikembalikan');
  const activeLoans = activeLoansList.length;

  const overdueLoansList = activeLoansList.filter((l) => l.dueDate < today || l.status === 'Terlambat');
  const overdueLoans = overdueLoansList.length;

  const toolMap = Object.fromEntries(db.tools.map((t) => [t.id, t]));
  const borrowerMap = Object.fromEntries(db.borrowers.map((b) => [b.id, b]));

  const recentLoans = [...db.loans]
    .reverse()
    .slice(0, 5)
    .map((l) => ({
      ...l,
      toolName: toolMap[l.toolId]?.name || 'Alat Tidak Diketahui',
      borrowerName: borrowerMap[l.borrowerId]?.name || 'Peminjam Tidak Diketahui',
      effectiveStatus: l.status === 'Dikembalikan' ? 'Dikembalikan' : l.dueDate < today ? 'Terlambat' : 'Dipinjam'
    }));

  const trendData = [
    { label: 'Jul', value: 14 },
    { label: 'Agu', value: 19 },
    { label: 'Sep', value: 16 },
    { label: 'Okt', value: 24 },
    { label: 'Nov', value: 21 },
    { label: 'Des', value: 28 }
  ];

  return res.json({
    summary: {
      totalTools,
      totalToolTypes,
      activeLoans,
      overdueLoans,
      totalBorrowers: db.borrowers.length
    },
    trendData,
    recentLoans
  });
});

export default router;
