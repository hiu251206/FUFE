import { useLanguage } from '../../contexts/LanguageContext';

export default function QuestionNavSidebar({ questions, userAnswers }) {
  const { t } = useLanguage();
  const answeredCount = questions.filter(
    (_, idx) => userAnswers[idx] && userAnswers[idx].length > 0
  ).length;

  const scrollToQuestion = (idx) => {
    const el = document.getElementById(`question-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="sidebar-card">
      <div className="flex-between mb-4">
        <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
          {t('Mục lục câu hỏi', 'Question Index')}
        </h3>
        <span className="count-pill">
          {answeredCount}/{questions.length}
        </span>
      </div>
      <div className="question-nav-grid">
        {questions.map((q, idx) => {
          const hasAnswered = userAnswers[idx] && userAnswers[idx].length > 0;
          const isBookmarked = !!q.isBookmarked;
          return (
            <button
              key={idx}
              type="button"
              className={`nav-btn ${hasAnswered ? 'answered' : ''} ${
                isBookmarked ? 'bookmarked' : ''
              }`}
              onClick={() => scrollToQuestion(idx)}
              title={`${t('Đi tới câu', 'Go to question')} ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
