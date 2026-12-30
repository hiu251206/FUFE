import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  Sun,
  Moon,
  Upload,
  BookOpen,
  LogIn,
  LogOut,
  User,
  Users,
  Package,
} from 'lucide-react';
import { useNavigationGuard } from '../../contexts/NavigationGuardContext';
import { useSubject } from '../../contexts/SubjectContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatSubjectLabel } from '../../utils/examHelpers';
import ImportDocxModal from './ImportDocxModal';
import ProfileModal from './ProfileModal';
import AuthModal from './AuthModal';

const STUDY_PATHS = [
  '/study',
  '/review',
  '/practice-fixed',
  '/practice-untimed',
  '/practice-random',
];

function VietnamFlag() {
  return (
    <svg width="20" height="14" viewBox="0 0 30 20" className="flag-svg" aria-hidden="true">
      <rect width="30" height="20" rx="3" fill="#DA251D" />
      <polygon
        points="15,4 16.7,9.2 22.2,9.2 17.7,12.4 19.4,17.6 15,14.4 10.6,17.6 12.3,12.4 7.8,9.2 13.3,9.2"
        fill="#FFFF00"
      />
    </svg>
  );
}

function UKFlag() {
  return (
    <svg width="20" height="14" viewBox="0 0 30 20" className="flag-svg" aria-hidden="true">
      <clipPath id="uk-clip">
        <rect width="30" height="20" rx="3" />
      </clipPath>
      <g clipPath="url(#uk-clip)">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
        <path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { navigateWithConfirm, requestExit } = useNavigationGuard();
  const { subjects, selectedSubjectId } = useSubject();
  const { user, isAuthenticated, isAdmin, signOut, openAuthModal } = useAuth();
  const { lang, toggleLang, t } = useLanguage();

  const isHome = location.pathname === '/';
  const isStudyOrExam = STUDY_PATHS.includes(location.pathname);
  const currentSubject = subjects.find((s) => s._id === selectedSubjectId);

  const [importOpen, setImportOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fufe-theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fufe-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handlePointerDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const avatarInitial = (user?.name || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <>
      <header className="top-navbar">
        <div className="top-navbar-inner">
          <button className="brand-btn" onClick={() => navigateWithConfirm('/')}>
            <span className="brand-icon">
              <img src="/logo.jpg" alt="FUFE Logo" className="brand-logo-img" />
            </span>
            <span className="brand-text">
              <strong>FUFE</strong>
              <small>Study Notebook</small>
            </span>
          </button>

          {isStudyOrExam && currentSubject && (
            <div className="nav-subject-pill" title={formatSubjectLabel(currentSubject)}>
              <BookOpen size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span className="nav-subject-name">{formatSubjectLabel(currentSubject)}</span>
            </div>
          )}

          <div className="navbar-right">
            {!isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => navigateWithConfirm('/')}>
                <HomeIcon size={16} />
                {t('Trang chủ', 'Home')}
              </button>
            )}

            {isHome && isAdmin && (
              <button
                type="button"
                className="btn btn-pastel-blue btn-sm"
                onClick={() => setImportOpen(true)}
                title={t('Import bộ câu hỏi từ file .docx', 'Import questions from .docx')}
              >
                <Upload size={16} />
                Import
              </button>
            )}

            <button
              type="button"
              className="lang-switch-btn"
              onClick={toggleLang}
              title={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
              aria-label="Chuyển đổi ngôn ngữ VI / EN"
            >
              {lang === 'vi' ? <VietnamFlag /> : <UKFlag />}
              <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={
                theme === 'light'
                  ? t('Chuyển sang giao diện tối', 'Switch to dark mode')
                  : t('Chuyển sang giao diện sáng', 'Switch to light mode')
              }
              aria-label="Chuyển đổi giao diện sáng tối"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {isAuthenticated ? (
              <div className="user-avatar-anchor" ref={userMenuRef}>
                <button
                  type="button"
                  className="avatar-menu-btn"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  title={user?.name || user?.email || t('Tài khoản', 'Account')}
                  aria-label="Menu tài khoản"
                >
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name || 'Avatar'}
                      className="avatar-img"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="avatar-fallback">{avatarInitial}</span>
                  )}
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown-menu">
                    <div className="user-dropdown-header">
                      <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                        {user?.name || t('Học viên', 'Student')}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.78rem', wordBreak: 'break-all' }}>
                        {user?.email}
                      </div>
                      {isAdmin && (
                        <span className="role-badge-admin" style={{ marginTop: '0.3rem', display: 'inline-block' }}>
                          Admin
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setProfileOpen(true);
                      }}
                    >
                      <User size={15} /> {t('Hồ sơ', 'Profile')}
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateWithConfirm('/admin/users');
                          }}
                        >
                          <Users size={15} /> {t('Quản lý người dùng', 'Manage Users')}
                        </button>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateWithConfirm('/admin/plans');
                          }}
                        >
                          <Package size={15} /> {t('Quản lý gói dịch vụ', 'Manage Plans')}
                        </button>
                      </>
                    )}

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      className="dropdown-item danger"
                      onClick={() => {
                        setUserMenuOpen(false);
                        requestExit(async () => {
                          await signOut();
                          navigate('/');
                        });
                      }}
                    >
                      <LogOut size={15} /> {t('Đăng xuất', 'Sign out')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => openAuthModal()}
              >
                <LogIn size={16} />
                {t('Đăng nhập', 'Sign in')}
              </button>
            )}
          </div>
        </div>
      </header>

      <ImportDocxModal isOpen={importOpen} onClose={() => setImportOpen(false)} />
      {profileOpen && (
        <ProfileModal
          key={user?._id || 'profile'}
          isOpen={profileOpen}
          onClose={() => setProfileOpen(false)}
        />
      )}
      <AuthModal />
    </>
  );
}
