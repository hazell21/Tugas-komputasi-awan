import express from 'express';
import cors from 'cors';
import authRoutes from './src/routes/auth.js';
import dashboardRoutes from './src/routes/dashboard.js';
import toolsRoutes from './src/routes/tools.js';
import borrowersRoutes from './src/routes/borrowers.js';
import loansRoutes from './src/routes/loans.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    protocol: req.protocol.toUpperCase(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tools', toolsRoutes);
app.use('/api/borrowers', borrowersRoutes);
app.use('/api/loans', loansRoutes);

app.listen(PORT, () => {
  console.log(`LabLoan HTTP API server listening on http://localhost:${PORT}`);
});
