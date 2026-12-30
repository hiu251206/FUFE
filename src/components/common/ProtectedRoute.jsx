import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, isDisabled, authLoading, openAuthModal, signOut } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      openAuthModal(location.pathname);
    }
  }, [authLoading, isAuthenticated, location.pathname, openAuthModal]);

  if (authLoading) {
    return (
      <div className="card text-center">
        {t('Đang kiểm tra phiên đăng nhập...', 'Checking session...')}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (isDisabled) {
    return (
      <div className="card text-center" style={{ maxWidth: '520px', margin: '2rem auto' }}>
        <h2 className="title" style={{ fontSize: '1.35rem', color: 'var(--danger)' }}>
          {t('Tài khoản đã bị vô hiệu hóa', 'Account Disabled')}
        </h2>
        <p className="text-muted mb-4">
          {t(
            'Tài khoản của bạn hiện đang bị tạm khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.',
            'Your account has been disabled. Please contact an administrator for support.'
          )}
        </p>
        <button type="button" className="btn btn-secondary" onClick={signOut}>
          {t('Đăng xuất', 'Sign out')}
        </button>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="card text-center" style={{ maxWidth: '520px', margin: '2rem auto' }}>
        <h2 className="title" style={{ fontSize: '1.35rem' }}>
          {t('Không có quyền truy cập', 'Access Denied')}
        </h2>
        <p className="text-muted">
          {t(
            'Chức năng này chỉ dành cho tài khoản Quản trị viên (Admin).',
            'This feature is restricted to Administrator (Admin) accounts.'
          )}
        </p>
      </div>
    );
  }

  return children;
}
