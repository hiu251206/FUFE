import { useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function KeyboardHelp() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <>
      <button
        className="keyboard-help-btn"
        onClick={() => setIsOpen(true)}
        title={t('Xem phím tắt', 'Keyboard shortcuts')}
      >
        <Keyboard size={24} />
      </button>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between mb-4">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                {t('Hướng dẫn Phím tắt', 'Keyboard Shortcuts')}
              </h2>
              <button className="btn-close" onClick={() => setIsOpen(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="shortcut-section">
              <h3>{t('Chế độ Tự học', 'Study Mode')}</h3>
              <ul className="shortcut-list">
                <li>
                  <kbd>←</kbd> / <kbd>→</kbd> : {t('Chuyển câu trước / sau', 'Previous / Next question')}
                </li>
                <li>
                  <kbd>↑</kbd> / <kbd>↓</kbd> : {t('Di chuyển lên/xuống giữa các đáp án', 'Move between options')}
                </li>
                <li>
                  <kbd>Enter</kbd> : {t('Chọn đáp án đang được tô sáng', 'Select highlighted option')}
                </li>
                <li>
                  <kbd>1</kbd> - <kbd>5</kbd> {t('hoặc', 'or')} <kbd>A</kbd> - <kbd>E</kbd> :{' '}
                  {t('Chọn nhanh đáp án tương ứng', 'Quickly select option')}
                </li>
                <li>
                  <kbd>Space</kbd> : {t('Mở đáp án và xem giải thích ngay', 'Reveal answer & explanation')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
