import express from 'express';
import { readDb, writeDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const db = readDb();
  const { q = '', category = '' } = req.query;
  const query = String(q).trim().toLowerCase();

  const filtered = db.tools.filter((tool) => {
    const matchesQuery =
      !query ||
      tool.name.toLowerCase().includes(query) ||
      tool.code.toLowerCase().includes(query) ||
      tool.category.toLowerCase().includes(query);
    const matchesCategory = !category || category === 'Semua' || tool.category === category;
    return matchesQuery && matchesCategory;
  });

  return res.json({ tools: filtered });
});

router.post('/', (req, res) => {
  const { code, name, category, stock } = req.body;
  if (!name || !category || stock === undefined) {
    return res.status(400).json({ message: 'Nama alat, kategori, dan stok wajib diisi.' });
  }

  const db = readDb();
  const numericStock = Math.max(0, Number(stock));
  const generatedCode = code?.trim() || `ALT-${String(db.tools.length + 1).padStart(3, '0')}`;

  const newTool = {
    id: `t-${Date.now()}`,
    code: generatedCode,
    name: name.trim(),
    category: category.trim(),
    stock: numericStock,
    available: numericStock,
    status: numericStock > 0 ? 'Tersedia' : 'Habis'
  };

  db.tools.push(newTool);
  writeDb(db);

  return res.status(201).json({ tool: newTool });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { code, name, category, stock } = req.body;

  const db = readDb();
  const index = db.tools.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Alat tidak ditemukan.' });
  }

  const existing = db.tools[index];
  const nextStock = stock !== undefined ? Math.max(0, Number(stock)) : existing.stock;
  const borrowedCount = Math.max(0, existing.stock - existing.available);
  const nextAvailable = Math.max(0, nextStock - borrowedCount);

  db.tools[index] = {
    ...existing,
    code: code?.trim() || existing.code,
    name: name?.trim() || existing.name,
    category: category?.trim() || existing.category,
    stock: nextStock,
    available: nextAvailable,
    status: nextAvailable > 0 ? 'Tersedia' : 'Habis'
  };

  writeDb(db);
  return res.json({ tool: db.tools[index] });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const exists = db.tools.some((t) => t.id === id);
  if (!exists) {
    return res.status(404).json({ message: 'Alat tidak ditemukan.' });
  }

  db.tools = db.tools.filter((t) => t.id !== id);
  writeDb(db);
  return res.json({ message: 'Alat berhasil dihapus.' });
});

export default router;
