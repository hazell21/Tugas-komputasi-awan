import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Box,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Users,
  Wrench
} from 'lucide-react';
import { api, getToken, setToken } from './api/httpClient';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ToolsPage from './pages/ToolsPage';
import BorrowersPage from './pages/BorrowersPage';
import LoansPage from './pages/LoansPage';
import OverduePage from './pages/OverduePage';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [overdueCount, setOverdueCount] = useState(0);
  const [httpConnected, setHttpConnected] = useState(false);

  async function refreshBadge() {
    try {
      const res = await api.getDashboard();
      setOverdueCount(res.summary.overdueLoans);
      setHttpConnected(true);
    } catch {
      setHttpConnected(false);
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        refreshBadge();
      })
      .catch(() => {
        setToken(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    refreshBadge();
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setActivePage('dashboard');
  }

  if (checkingAuth) {
    return <div className="auth-wrapper">Memeriksa sesi...</div>;
  }

  if (!user) {
    return <AuthPage onSuccess={handleLoginSuccess} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tools', label: 'Daftar Alat', icon: Wrench },
    { id: 'borrowers', label: 'Daftar Peminjam', icon: Users },
    { id: 'loans', label: 'Peminjaman', icon: ClipboardList },
    { id: 'overdue', label: 'Keterlambatan', icon: AlertTriangle, badge: overdueCount }
  ];

  const pageTitles = {
    dashboard: 'Dashboard Ringkasan',
    tools: 'Manajemen Daftar Alat',
    borrowers: 'Manajemen Peminjam',
    loans: 'Transaksi Peminjaman',
    overdue: 'Monitoring Keterlambatan'
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">
              <Box size={18} />
            </div>
            <div>
              <div className="sidebar-brand-title">LabLoan</div>
              <div className="sidebar-brand-sub">Sistem Peminjaman Alat</div>
            </div>
          </div>

          <nav className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => setActivePage(item.id)}
                >
                  <span className="nav-item-left">
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{user.name?.charAt(0)?.toUpperCase() || 'A'}</div>
            <div>
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={15} /> Keluar
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <span className="topbar-title">{pageTitles[activePage]}</span>
          <span className="http-pill">
            <span className="http-dot" />
            {httpConnected ? 'HTTP API Connected (localhost:5000)' : 'HTTP API'}
          </span>
        </header>

        <main className="page-content">
          {activePage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
          {activePage === 'tools' && <ToolsPage />}
          {activePage === 'borrowers' && <BorrowersPage />}
          {activePage === 'loans' && <LoansPage onDataChange={refreshBadge} />}
          {activePage === 'overdue' && <OverduePage onDataChange={refreshBadge} />}
        </main>
      </div>
    </div>
  );
}
