import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedData() {
  const passwordHash = bcrypt.hashSync('admin123', 10);

  return {
    users: [
      {
        id: 'usr-1',
        name: 'Admin Lab',
        email: 'admin@labloan.id',
        passwordHash,
        role: 'Administrator',
        createdAt: new Date().toISOString()
      }
    ],
    tools: [
      { id: 't-1', code: 'ALT-001', name: 'Mikroskop Binokuler', category: 'Optik', stock: 8, available: 6, status: 'Tersedia' },
      { id: 't-2', code: 'ALT-002', name: 'Osiloskop Digital 100MHz', category: 'Elektronika', stock: 5, available: 3, status: 'Tersedia' },
      { id: 't-3', code: 'ALT-003', name: 'Multimeter Fluke 87V', category: 'Pengukuran', stock: 12, available: 10, status: 'Tersedia' },
      { id: 't-4', code: 'ALT-004', name: 'Soldering Station Hakko', category: 'Perakitan', stock: 6, available: 0, status: 'Habis' },
      { id: 't-5', code: 'ALT-005', name: 'Power Supply DC 30V', category: 'Elektronika', stock: 7, available: 5, status: 'Tersedia' },
      { id: 't-6', code: 'ALT-006', name: 'Arduino & Sensor Kit', category: 'Mikrokontroler', stock: 15, available: 12, status: 'Tersedia' }
    ],
    borrowers: [
      { id: 'b-1', code: 'PMJ-001', name: 'Andi Pratama', department: 'Teknik Elektro', phone: '081234567890' },
      { id: 'b-2', code: 'PMJ-002', name: 'Siti Nurhaliza', department: 'Teknik Informatika', phone: '081298765432' },
      { id: 'b-3', code: 'PMJ-003', name: 'Budi Santoso', department: 'Teknik Mesin', phone: '081345678901' },
      { id: 'b-4', code: 'PMJ-004', name: 'Rina Wijaya', department: 'Fisika Terapan', phone: '081567890123' }
    ],
    loans: [
      {
        id: 'l-1',
        code: 'PJM-101',
        borrowerId: 'b-1',
        toolId: 't-2',
        qty: 1,
        loanDate: '2026-11-20',
        dueDate: '2026-11-27',
        returnDate: null,
        status: 'Terlambat'
      },
      {
        id: 'l-2',
        code: 'PJM-102',
        borrowerId: 'b-2',
        toolId: 't-6',
        qty: 2,
        loanDate: '2026-12-01',
        dueDate: '2026-12-08',
        returnDate: null,
        status: 'Dipinjam'
      },
      {
        id: 'l-3',
        code: 'PJM-103',
        borrowerId: 'b-3',
        toolId: 't-4',
        qty: 2,
        loanDate: '2026-11-24',
        dueDate: '2026-11-30',
        returnDate: null,
        status: 'Terlambat'
      },
      {
        id: 'l-4',
        code: 'PJM-104',
        borrowerId: 'b-4',
        toolId: 't-1',
        qty: 1,
        loanDate: '2026-11-28',
        dueDate: '2026-12-02',
        returnDate: '2026-12-02',
        status: 'Dikembalikan'
      },
      {
        id: 'l-5',
        code: 'PJM-105',
        borrowerId: 'b-1',
        toolId: 't-3',
        qty: 2,
        loanDate: '2026-12-02',
        dueDate: '2026-12-09',
        returnDate: null,
        status: 'Dipinjam'
      }
    ]
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
