import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, authLoading, openAuthModal } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      openAuthModal(location.pathname);
    }
  }, [authLoading, isAuthenticated, location.pathname, openAuthModal]);

  if (authLoading) {
    return <div className="card text-center">Đang kiểm tra phiên đăng nhập...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="card text-center" style={{ maxWidth: '520px', margin: '2rem auto' }}>
        <h2 className="title" style={{ fontSize: '1.35rem' }}>
          Không có quyền truy cập
        </h2>
        <p className="text-muted">
          Chức năng này chỉ dành cho tài khoản Quản trị viên (Admin).
        </p>
      </div>
    );
  }

  return children;
}
