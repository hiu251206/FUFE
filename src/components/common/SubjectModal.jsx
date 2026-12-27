import { useState } from 'react';
import { X } from 'lucide-react';

export default function SubjectModal({
  isOpen,
  initialName = '',
  initialCode = '',
  mode = 'create', // 'create' | 'edit'
  onSubmit,
  onClose,
}) {
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng nhập tên môn học.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        name: name.trim(),
        code: code.trim().toUpperCase(),
      });
    } catch (err) {
      setError(err?.message || 'Có lỗi xảy ra.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {mode === 'create' ? 'Thêm môn học mới' : 'Chỉnh sửa môn học'}
          </h2>
          {!saving && (
            <button className="btn-close" onClick={onClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="subject-code-input">
              Mã môn học (tùy chọn)
            </label>
            <input
              id="subject-code-input"
              type="text"
              className="form-input"
              placeholder="Ví dụ: SWT301, PRN212"
              maxLength={12}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="subject-name-input">
              Tên môn học
            </label>
            <input
              id="subject-name-input"
              type="text"
              className="form-input"
              placeholder="Ví dụ: PRN212: Cross-Platform Programming"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            {error && <p className="form-error">{error}</p>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Hủy
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? 'Đang lưu...' : mode === 'create' ? 'Thêm môn' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
