import { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import CustomSelect from './CustomSelect';

export default function UserModal({
  isOpen,
  mode = 'create', // 'create' | 'edit'
  initialUser = null,
  onSubmit,
  onClose,
}) {
  const { t } = useLanguage();
  const isEdit = mode === 'edit';
  const [name, setName] = useState(initialUser?.name || '');
  const [email, setEmail] = useState(initialUser?.email || '');
  const [role, setRole] = useState(initialUser?.role || 'user');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEdit && (!name.trim() || !email.trim())) {
      setError(t('Vui lòng nhập đầy đủ tên và email.', 'Please enter both name and email.'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSubmit(
        isEdit
          ? { role }
          : {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              role,
            }
      );
    } catch (err) {
      setError(err?.message || t('Có lỗi xảy ra.', 'An error occurred.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {isEdit
              ? t('Chỉnh sửa quyền người dùng', 'Edit User Role')
              : t('Thêm người dùng mới', 'Add New User')}
          </h2>
          {!saving && (
            <button className="btn-close" onClick={onClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="user-name-input">
              {t('Họ và tên', 'Full Name')}
            </label>
            <input
              id="user-name-input"
              type="text"
              className="form-input"
              placeholder={t('Nguyễn Văn A', 'John Doe')}
              value={name}
              disabled={isEdit}
              onChange={(e) => setName(e.target.value)}
              autoFocus={!isEdit}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="user-email-input">
              Email
            </label>
            <input
              id="user-email-input"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              disabled={isEdit}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="user-role-select">
              {t('Vai trò (Quyền)', 'Role')}
            </label>
            <CustomSelect
              id="user-role-select"
              value={role}
              onChange={setRole}
              options={[
                { value: 'user', label: t('Người dùng (User)', 'User') },
                { value: 'admin', label: t('Quản trị viên (Admin)', 'Administrator (Admin)') },
              ]}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              {t('Hủy', 'Cancel')}
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('Đang lưu...', 'Saving...')
                : isEdit
                ? t('Lưu thay đổi', 'Save Changes')
                : t('Thêm người dùng', 'Add User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
