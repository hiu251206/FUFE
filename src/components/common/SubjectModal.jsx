import { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function SubjectModal({
  isOpen,
  initialName = '',
  initialCode = '',
  initialExamQuestionCount = 60,
  initialExamDurationMinutes = 60,
  mode = 'create', // 'create' | 'edit'
  onSubmit,
  onClose,
}) {
  const { t } = useLanguage();
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState(initialName);
  const [examQuestionCount, setExamQuestionCount] = useState(initialExamQuestionCount);
  const [examDurationMinutes, setExamDurationMinutes] = useState(initialExamDurationMinutes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('Vui lòng nhập tên môn học.', 'Please enter a subject name.'));
      return;
    }
    const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
    const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        examQuestionCount: qCount,
        examDurationMinutes: dMins,
      });
    } catch (err) {
      setError(err?.message || t('Có lỗi xảy ra.', 'An error occurred.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {mode === 'create'
              ? t('Thêm môn học mới', 'Add New Subject')
              : t('Chỉnh sửa môn học', 'Edit Subject')}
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
              {t('Mã môn học (tùy chọn)', 'Subject Code (optional)')}
            </label>
            <input
              id="subject-code-input"
              type="text"
              className="form-input"
              placeholder={t('Ví dụ: SWT301, PRN212', 'e.g. SWT301, PRN212')}
              maxLength={12}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="subject-name-input">
              {t('Tên môn học', 'Subject Name')}
            </label>
            <input
              id="subject-name-input"
              type="text"
              className="form-input"
              placeholder={t('Ví dụ: PRN212: Cross-Platform Programming', 'e.g. Software Testing')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="import-subject-fields" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="subject-exam-count">
                {t('Số câu / đề thi thật', 'Questions / exam')}
              </label>
              <input
                id="subject-exam-count"
                type="number"
                min={1}
                max={300}
                className="form-input"
                value={examQuestionCount}
                onChange={(e) => setExamQuestionCount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="subject-exam-duration">
                {t('Thời gian làm (phút)', 'Duration (minutes)')}
              </label>
              <input
                id="subject-exam-duration"
                type="number"
                min={1}
                max={300}
                className="form-input"
                value={examDurationMinutes}
                onChange={(e) => setExamDurationMinutes(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              {t('Hủy', 'Cancel')}
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('Đang lưu...', 'Saving...')
                : mode === 'create'
                ? t('Thêm môn', 'Add Subject')
                : t('Lưu thay đổi', 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
