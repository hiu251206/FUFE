import { useLanguage } from '../../contexts/LanguageContext';

export default function GroupedQuestionSidebar({
  title,
  questions,
  currentIndex,
  isAnswered,
  onSelect,
}) {
  const { t } = useLanguage();
  const singleItems = [];
  const multiItems = [];

  questions.forEach((item, idx) => {
    if ((item.correctAnswers?.length || 0) > 1) {
      multiItems.push({ item, idx });
    } else {
      singleItems.push({ item, idx });
    }
  });

  const renderGrid = (items) => {
    if (items.length === 0) {
      return (
        <p className="text-muted" style={{ fontSize: '0.82rem', padding: '0.25rem 0' }}>
          {t('Không có câu hỏi nào.', 'No questions.')}
        </p>
      );
    }

    return (
      <div className="question-nav-grid" style={{ maxHeight: 'none', overflowY: 'visible', paddingRight: 0 }}>
        {items.map(({ item, idx }) => {
          const answered = isAnswered(item, idx);
          const isActive = idx === currentIndex;
          const isBookmarked = !!item.isBookmarked;

          return (
            <button
              key={item._id || item.id || idx}
              type="button"
              className={`nav-btn ${isActive ? 'active' : ''} ${
                answered && !isActive ? 'answered' : ''
              } ${isBookmarked && !isActive ? 'bookmarked' : ''}`}
              onClick={() => onSelect(idx)}
              title={`${t('Câu', 'Question')} ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="sidebar-card">
      <h3 className="mb-4" style={{ textAlign: 'center', fontSize: '1.05rem', fontWeight: 800 }}>
        {title || t('Mục lục câu hỏi', 'Question Index')}
      </h3>

      <div className="question-nav-scroll">
        <div className="nav-group-section">
          <div className="nav-group-header">
            <span>{t('Chọn 1 đáp án', 'Single Choice')}</span>
            <span className="nav-group-count">{singleItems.length}</span>
          </div>
          {renderGrid(singleItems)}
        </div>

        <div className="nav-group-section">
          <div className="nav-group-header">
            <span>{t('Chọn nhiều đáp án', 'Multiple Choice')}</span>
            <span className="nav-group-count">{multiItems.length}</span>
          </div>
          {renderGrid(multiItems)}
        </div>
      </div>
    </aside>
  );
}
