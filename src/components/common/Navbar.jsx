import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home as HomeIcon, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fufe-theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fufe-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <header className="top-navbar">
      <div className="top-navbar-inner">
        <button className="brand-btn" onClick={() => navigate('/')}>
          <span className="brand-icon">
            <img src="/logo.jpg" alt="FUFE Logo" className="brand-logo-img" />
          </span>
          <span className="brand-text">
            <strong>FUFE</strong>
            <small>Study Notebook</small>
          </span>
        </button>

        <div className="navbar-right">
          {!isHome && (
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
              <HomeIcon size={16} />
              Trang chủ
            </button>
          )}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
            aria-label="Chuyển đổi giao diện sáng tối"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
