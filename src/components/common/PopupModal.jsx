import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function PopupModal({
  isOpen,
  mode = 'status', // 'confirm' | 'status'
  variant = 'success', // 'success' | 'danger'
  title,
  message,
  confirmLabel,
  cancelLabel,
  loading = false,
  onConfirm,
  onClose,
}) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const resolvedConfirmLabel = confirmLabel || t('Xác nhận', 'Confirm');
  const resolvedCancelLabel = cancelLabel || t('Hủy', 'Cancel');

  return (
    <div className="modal-overlay" onClick={loading ? undefined : onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '430px' }}>
        <div className="flex-between mb-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              className={`panel-icon-badge ${
                variant === 'danger' ? 'pastel-peach' : 'pastel-mint'
              }`}
              style={{ width: '38px', height: '38px' }}
            >
              {variant === 'danger' ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
            </span>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{title}</h2>
          </div>
          {!loading && (
            <button className="btn-close" onClick={onClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        <p className="text-muted" style={{ marginBottom: '1.5rem', lineHeight: 1.55 }}>
          {message}
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          {mode === 'confirm' ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                {resolvedCancelLabel}
              </button>
              <button
                type="button"
                className={`btn ${variant === 'danger' ? 'btn-danger' : ''}`}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? t('Đang xử lý...', 'Processing...') : resolvedConfirmLabel}
              </button>
            </>
          ) : (
            <button type="button" className="btn" onClick={onClose}>
              {t('Đã hiểu', 'Got it')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
