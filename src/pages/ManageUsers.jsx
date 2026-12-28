import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  UserX,
  RotateCcw,
  ShieldCheck,
  MoreVertical,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import UserModal from '../components/common/UserModal';
import PopupModal from '../components/common/PopupModal';

export default function ManageUsers() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user: currentUser, usersList, createUser, updateUser, toggleUserStatus } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'disabled'
  const [openMenu, setOpenMenu] = useState(null); // { id, top, right }
  const [userModal, setUserModal] = useState({ open: false, mode: 'create', target: null });
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [statusPopup, setStatusPopup] = useState({ open: false, title: '', message: '' });

  const activeMenuRef = useRef(null);
  const activeButtonRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (e) => {
      const inMenu = activeMenuRef.current?.contains(e.target);
      const inBtn = activeButtonRef.current?.contains(e.target);
      if (!inMenu && !inBtn) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const handleResizeOrScroll = () => setOpenMenu(null);

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResizeOrScroll);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResizeOrScroll);
    };
  }, [openMenu]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (usersList || []).filter((item) => {
      const status = item.status || 'active';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      return item.name?.toLowerCase().includes(q) || item.email?.toLowerCase().includes(q);
    });
  }, [usersList, searchTerm, statusFilter]);

  const handleSaveUser = async (formData) => {
    if (userModal.mode === 'create') {
      await createUser(formData);
      setUserModal({ open: false, mode: 'create', target: null });
      setStatusPopup({
        open: true,
        title: t('Đã thêm người dùng', 'User Added'),
        message: t(
          `Tài khoản "${formData.email}" đã được tạo thành công.`,
          `Account "${formData.email}" has been created successfully.`
        ),
      });
    } else if (userModal.target) {
      await updateUser({ userId: userModal.target._id, role: formData.role });
      const targetEmail = userModal.target.email;
      setUserModal({ open: false, mode: 'create', target: null });
      setStatusPopup({
        open: true,
        title: t('Đã cập nhật quyền người dùng', 'User Role Updated'),
        message: t(
          `Quyền của tài khoản "${targetEmail}" đã được cập nhật.`,
          `Role for "${targetEmail}" has been updated.`
        ),
      });
    }
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const wasDisabled = toggleTarget.status === 'disabled';
      await toggleUserStatus(toggleTarget._id);
      const email = toggleTarget.email;
      setToggleTarget(null);
      setStatusPopup({
        open: true,
        title: wasDisabled
          ? t('Đã khôi phục tài khoản', 'Account Restored')
          : t('Đã vô hiệu hóa tài khoản', 'Account Disabled'),
        message: wasDisabled
          ? t(
              `Tài khoản "${email}" đã được kích hoạt hoạt động trở lại.`,
              `Account "${email}" is now active again.`
            )
          : t(
              `Tài khoản "${email}" đã chuyển sang trạng thái vô hiệu hóa (xóa mềm).`,
              `Account "${email}" has been soft-deleted (disabled).`
            ),
      });
    } catch (err) {
      setToggleTarget(null);
      setStatusPopup({
        open: true,
        title: t('Không thể thực hiện', 'Action Failed'),
        message: err?.message || t('Có lỗi xảy ra.', 'An error occurred.'),
      });
    } finally {
      setToggling(false);
    }
  };

  const activeCount = (usersList || []).filter((u) => (u.status || 'active') === 'active').length;
  const disabledCount = (usersList || []).filter((u) => u.status === 'disabled').length;
  const openMenuUser = openMenu ? (usersList || []).find((u) => u._id === openMenu.id) : null;

  return (
    <div>
      <div className="flex-between mb-4">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <ArrowLeft size={18} /> {t('Quay lại', 'Back')}
        </button>

        <button
          type="button"
          className="btn"
          onClick={() => setUserModal({ open: true, mode: 'create', target: null })}
        >
          <Plus size={18} /> {t('Thêm người dùng', 'Add User')}
        </button>
      </div>

      <div className="card" style={{ padding: '1rem 1.25rem' }}>
        <div className="flex-between" style={{ gap: '0.85rem' }}>
          <div className="search-input-wrap" style={{ flex: 1, minWidth: '220px' }}>
            <Search size={18} className="text-muted" />
            <input
              type="text"
              className="search-input"
              placeholder={t('Tìm theo tên hoặc email...', 'Search by name or email...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="review-filter-pills">
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              {t('Tất cả', 'All')} ({usersList.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'active' ? 'active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              {t('Hoạt động', 'Active')} ({activeCount})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'disabled' ? 'active' : ''}`}
              onClick={() => setStatusFilter('disabled')}
            >
              {t('Vô hiệu hóa', 'Disabled')} ({disabledCount})
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="user-table-wrap" onScroll={() => openMenu && setOpenMenu(null)}>
          <table className="user-table">
            <thead>
              <tr>
                <th>{t('Người dùng', 'User')}</th>
                <th>Email</th>
                <th>{t('Vai trò', 'Role')}</th>
                <th>{t('Trạng thái', 'Status')}</th>
                <th style={{ textAlign: 'right' }}>{t('Thao tác', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted" style={{ padding: '2rem' }}>
                    {t('Không tìm thấy người dùng nào.', 'No users found.')}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => {
                  const isDisabled = item.status === 'disabled';
                  const isMenuOpen = openMenu?.id === item._id;
                  const initial = (item.name || item.email || 'U').trim().charAt(0).toUpperCase();

                  return (
                    <tr key={item._id} className={isDisabled ? 'row-disabled' : ''}>
                      <td>
                        <div className="user-table-identity">
                          <div className="avatar-menu-btn" style={{ width: '34px', height: '34px', cursor: 'default' }}>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="avatar-img"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span className="avatar-fallback" style={{ fontSize: '0.88rem' }}>
                                {initial}
                              </span>
                            )}
                          </div>
                          <span style={{ fontWeight: 700 }}>{item.name || '—'}</span>
                        </div>
                      </td>
                      <td className="text-muted">{item.email}</td>
                      <td>
                        {item.role === 'admin' ? (
                          <span
                            className="role-badge-admin"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
                          >
                            <ShieldCheck size={12} /> Admin
                          </span>
                        ) : (
                          <span className="text-muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                            User
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`status-pill ${isDisabled ? 'disabled' : 'active'}`}>
                          {isDisabled
                            ? t('Vô hiệu hóa', 'Disabled')
                            : t('Hoạt động', 'Active')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          ref={isMenuOpen ? activeButtonRef : null}
                          className="subject-dots-inline"
                          aria-label={t('Thao tác', 'Action')}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isMenuOpen) {
                              setOpenMenu(null);
                            } else {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const openUpwards = rect.bottom + 115 > window.innerHeight;
                              setOpenMenu({
                                id: item._id,
                                top: openUpwards ? rect.top - 96 : rect.bottom + 6,
                                right: window.innerWidth - rect.right,
                              });
                            }
                          }}
                        >
                          <MoreVertical size={17} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {openMenu && openMenuUser && (
        <div
          ref={activeMenuRef}
          className="subject-dropdown-menu subject-dropdown-fixed"
          style={{ top: `${openMenu.top}px`, right: `${openMenu.right}px`, width: '170px' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              const target = openMenuUser;
              setOpenMenu(null);
              setUserModal({ open: true, mode: 'edit', target });
            }}
          >
            <Pencil size={15} /> {t('Edit', 'Edit')}
          </button>

          {openMenuUser._id !== currentUser?._id && (
            <button
              type="button"
              className={`dropdown-item ${openMenuUser.status === 'disabled' ? '' : 'danger'}`}
              onClick={() => {
                const target = openMenuUser;
                setOpenMenu(null);
                setToggleTarget(target);
              }}
            >
              {openMenuUser.status === 'disabled' ? (
                <>
                  <RotateCcw size={15} /> {t('Khôi phục', 'Restore')}
                </>
              ) : (
                <>
                  <UserX size={15} /> Disable
                </>
              )}
            </button>
          )}
        </div>
      )}

      {userModal.open && (
        <UserModal
          key={userModal.target?._id || 'new-user'}
          isOpen={userModal.open}
          mode={userModal.mode}
          initialUser={userModal.target}
          onSubmit={handleSaveUser}
          onClose={() => setUserModal({ open: false, mode: 'create', target: null })}
        />
      )}

      <PopupModal
        isOpen={!!toggleTarget}
        mode="confirm"
        variant={toggleTarget?.status === 'disabled' ? 'success' : 'danger'}
        title={
          toggleTarget?.status === 'disabled'
            ? t('Khôi phục tài khoản', 'Restore Account')
            : t('Vô hiệu hóa tài khoản', 'Disable Account')
        }
        message={
          toggleTarget
            ? toggleTarget.status === 'disabled'
              ? t(
                  `Bạn muốn kích hoạt lại tài khoản "${toggleTarget.email}"?`,
                  `Do you want to restore account "${toggleTarget.email}"?`
                )
              : t(
                  `Tài khoản "${toggleTarget.email}" sẽ bị vô hiệu hóa (xóa mềm) và không thể tiếp tục học. Bạn chắc chắn chứ?`,
                  `Account "${toggleTarget.email}" will be soft-deleted (disabled) and blocked from studying. Continue?`
                )
            : ''
        }
        confirmLabel={
          toggleTarget?.status === 'disabled'
            ? t('Khôi phục', 'Restore')
            : t('Vô hiệu hóa', 'Disable')
        }
        loading={toggling}
        onConfirm={handleConfirmToggle}
        onClose={() => setToggleTarget(null)}
      />

      <PopupModal
        isOpen={statusPopup.open}
        mode="status"
        variant="success"
        title={statusPopup.title}
        message={statusPopup.message}
        onClose={() => setStatusPopup({ open: false, title: '', message: '' })}
      />
    </div>
  );
}
