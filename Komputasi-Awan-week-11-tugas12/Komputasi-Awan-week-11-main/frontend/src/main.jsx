import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import ProfilPage from './pages/ProfilPage.jsx';

// Halaman /profil bersifat publik (tanpa login & tanpa API) untuk Tugas 12.
const isProfil = window.location.pathname.replace(/\/+$/, '') === '/profil';

createRoot(document.getElementById('root')).render(
  <StrictMode>{isProfil ? <ProfilPage /> : <App />}</StrictMode>
);
