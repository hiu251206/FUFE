import { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export const PLAN_FEATURE_OPTIONS = [
  { key: 'study', vi: 'Tự học', en: 'Study Mode' },
  { key: 'review', vi: 'Ôn tập câu sai & Đánh dấu', en: 'Review Wrong & Bookmarked' },
  { key: 'fixedPractice', vi: 'Luyện đề', en: 'Fixed Practice' },
  { key: 'untimedPractice', vi: 'Luyện không giới hạn', en: 'Untimed Practice' },
  { key: 'randomPractice', vi: 'Đề ngẫu nhiên', en: 'Random Practice' },
];

export default function PlanModal({
  isOpen,
  mode = 'create',
  initialPlan = null,
  onSubmit,
  onClose,
}) {
  const { t } = useLanguage();
  const isEdit = mode === 'edit';

  const [code, setCode] = useState(initialPlan?.code || '');
  const [nameVi, setNameVi] = useState(initialPlan?.nameVi || '');
  const [nameEn, setNameEn] = useState(initialPlan?.nameEn || '');
  const [descriptionVi, setDescriptionVi] = useState(initialPlan?.descriptionVi || '');
  const [descriptionEn, setDescriptionEn] = useState(initialPlan?.descriptionEn || '');
  const [priceMonthly, setPriceMonthly] = useState(
    initialPlan?.priceMonthly !== undefined ? String(initialPlan.priceMonthly) : '15000'
  );
  const [features, setFeatures] = useState(
    initialPlan?.features || {
      study: true,
      review: true,
      fixedPractice: false,
      untimedPractice: false,
      randomPractice: false,
    }
  );
  const [isPopular, setIsPopular] = useState(Boolean(initialPlan?.isPopular));
  const [isActive, setIsActive] = useState(
    initialPlan?.isActive !== undefined ? initialPlan.isActive : true
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const toggleFeature = (key) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || !nameVi.trim() || !nameEn.trim()) {
      setError(
        t(
          'Vui lòng nhập mã gói và tên gói (Tiếng Việt & Tiếng Anh).',
          'Please enter plan code and both Vietnamese & English names.'
        )
      );
      return;
    }

    const parsedPrice = Number(priceMonthly);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError(t('Giá gói phải là số không âm.', 'Plan price must be a non-negative number.'));
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        code: code.trim().toLowerCase(),
        nameVi: nameVi.trim(),
        nameEn: nameEn.trim(),
        descriptionVi: descriptionVi.trim(),
        descriptionEn: descriptionEn.trim(),
        priceMonthly: parsedPrice,
        features,
        isPopular,
        isActive,
      });
    } catch (err) {
      setError(err?.message || t('Có lỗi xảy ra.', 'An error occurred.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {isEdit
              ? t('Chỉnh sửa gói dịch vụ', 'Edit Subscription Plan')
              : t('Thêm gói dịch vụ mới', 'Add Subscription Plan')}
          </h2>
          {!saving && (
            <button className="btn-close" onClick={onClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="plan-code-input">
                {t('Mã gói', 'Plan Code')}
              </label>
              <input
                id="plan-code-input"
                type="text"
                className="form-input"
                placeholder="basic / pro"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="plan-price-input">
                {t('Giá / tháng (VNĐ)', 'Monthly Price (VND)')}
              </label>
              <input
                id="plan-price-input"
                type="number"
                min="0"
                step="1000"
                className="form-input"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="plan-name-vi">
                {t('Tên gói (Tiếng Việt)', 'Name (Vietnamese)')}
              </label>
              <input
                id="plan-name-vi"
                type="text"
                className="form-input"
                placeholder="Gói Học & Ôn Tập"
                value={nameVi}
                onChange={(e) => setNameVi(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="plan-name-en">
                {t('Tên gói (Tiếng Anh)', 'Name (English)')}
              </label>
              <input
                id="plan-name-en"
                type="text"
                className="form-input"
                placeholder="Study & Review Plan"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="plan-desc-vi">
              {t('Mô tả (Tiếng Việt)', 'Description (Vietnamese)')}
            </label>
            <input
              id="plan-desc-vi"
              type="text"
              className="form-input"
              value={descriptionVi}
              onChange={(e) => setDescriptionVi(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="plan-desc-en">
              {t('Mô tả (Tiếng Anh)', 'Description (English)')}
            </label>
            <input
              id="plan-desc-en"
              type="text"
              className="form-input"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
            />
          </div>

          <div className="form-group">
            <span className="form-label">{t('Chức năng được phép sử dụng', 'Included Features')}</span>
            <div className="plan-feature-checklist">
              {PLAN_FEATURE_OPTIONS.map((feat) => (
                <label key={feat.key} className="plan-feature-check-item">
                  <input
                    type="checkbox"
                    checked={Boolean(features[feat.key])}
                    onChange={() => toggleFeature(feat.key)}
                  />
                  <span>{t(feat.vi, feat.en)}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <label className="plan-feature-check-item" style={{ padding: '0.35rem 0.65rem' }}>
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
              />
              <span>{t('Đánh dấu nổi bật (Phổ biến)', 'Highlight as Popular')}</span>
            </label>

            <label className="plan-feature-check-item" style={{ padding: '0.35rem 0.65rem' }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>{t('Đang kích hoạt', 'Active')}</span>
            </label>
          </div>

          {error && <div className="auth-error-banner mb-4">{error}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              {t('Hủy', 'Cancel')}
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving
                ? t('Đang lưu...', 'Saving...')
                : isEdit
                  ? t('Lưu thay đổi', 'Save Changes')
                  : t('Tạo gói', 'Create Plan')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
