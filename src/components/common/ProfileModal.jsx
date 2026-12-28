import { useState } from 'react';
import { X, User, Mail, ShieldCheck, CheckCircle2, Camera } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import AvatarCropModal from './AvatarCropModal';

export default function ProfileModal({ isOpen, onClose }) {
  const { user, isAdmin, updateProfile } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState(user?.name || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !user) return null;

  const initials = (user.name || user.email || 'U').trim().charAt(0).toUpperCase();
  const displayedAvatar = previewUrl || user.image;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError(
        t(
          'Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WebP...).',
          'Please choose a valid image file (PNG, JPG, WebP...).'
        )
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t('Kích thước ảnh gốc tối đa là 5MB.', 'Maximum image size is 5MB.'));
      return;
    }

    setError('');
    setSaved(false);
    setCropSourceUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('Tên hiển thị không được để trống.', 'Display name cannot be empty.'));
      return;
    }
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await updateProfile(name.trim(), selectedFile);
      setSelectedFile(null);
      setSaved(true);
    } catch (err) {
      setError(err?.message || t('Không thể cập nhật hồ sơ.', 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={saving ? undefined : onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
          <div className="flex-between mb-4">
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              {t('Hồ sơ cá nhân', 'Personal Profile')}
            </h2>
            {!saving && (
              <button className="btn-close" onClick={onClose} type="button">
                <X size={20} />
              </button>
            )}
          </div>

          <div className="profile-hero">
            <label className="profile-avatar-upload" title="Chọn & căn chỉnh ảnh đại diện">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={saving}
                style={{ display: 'none' }}
              />
              <div className="profile-avatar-lg">
                {displayedAvatar ? (
                  <img
                    src={displayedAvatar}
                    alt={user.name}
                    className="avatar-img"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <span className="avatar-camera-badge">
                <Camera size={13} />
              </span>
            </label>

            <div>
              <div style={{ fontWeight: 800, fontSize: '1.08rem' }}>{user.name}</div>
              <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                {user.email}
              </div>
              {isAdmin && (
                <span
                  className="count-pill"
                  style={{ marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <ShieldCheck size={13} />
                  {t('Quản trị viên (Admin)', 'Administrator (Admin)')}
                </span>
              )}
            </div>
          </div>

          <form onSubmit={handleSave} style={{ marginTop: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name-input">
                <User size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                {t('Tên hiển thị', 'Display Name')}
              </label>
              <input
                id="profile-name-input"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Mail size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                Email
              </label>
              <input type="text" className="form-input" value={user.email || ''} disabled />
            </div>

            {error && <p className="form-error mb-4">{error}</p>}
            {saved && (
              <p
                style={{
                  color: 'var(--success)',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  marginBottom: '0.75rem',
                }}
              >
                <CheckCircle2 size={16} /> {t('Đã lưu thay đổi hồ sơ!', 'Profile changes saved!')}
              </p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                {t('Đóng', 'Close')}
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? t('Đang lưu...', 'Saving...') : t('Lưu hồ sơ', 'Save Profile')}
              </button>
            </div>
          </form>
        </div>
      </div>

      <AvatarCropModal
        key={cropSourceUrl || 'crop'}
        isOpen={!!cropSourceUrl}
        imageSrc={cropSourceUrl}
        onConfirm={(croppedFile, croppedUrl) => {
          setSelectedFile(croppedFile);
          setPreviewUrl(croppedUrl);
          setCropSourceUrl('');
        }}
        onCancel={() => setCropSourceUrl('')}
      />
    </>
  );
}
