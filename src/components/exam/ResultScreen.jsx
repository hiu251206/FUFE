import QuestionCard from './QuestionCard';
import { countCorrectAnswers } from '../../utils/examHelpers';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ResultScreen({ questions, userAnswers, onRetry, onBackToHome }) {
  const { t } = useLanguage();
  const correctCount = countCorrectAnswers(questions, userAnswers);

  return (
    <div>
      <div className="card text-center" style={{ marginBottom: '2rem', background: 'var(--surface-warm)' }}>
        <span className="count-pill" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
          {t('Hoàn thành bài làm', 'Completed')}
        </span>
        <h2 className="title">{t('Kết Quả Bài Làm', 'Exam Results')}</h2>
        <p style={{ fontSize: '1.45rem', margin: '0.9rem 0 1.4rem' }}>
          {t('Bạn đã trả lời đúng', 'You answered correctly')}{' '}
          <strong style={{ color: 'var(--success)' }}>{correctCount}</strong> / {questions.length}{' '}
          {t('câu.', 'questions.')}
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn" onClick={onRetry}>
            {t('Làm lại đề này', 'Retry Exam')}
          </button>
          <button className="btn btn-secondary" onClick={onBackToHome}>
            {t('Về trang chủ', 'Back to Home')}
          </button>
        </div>
      </div>

      <h3 className="title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
        {t('Chi tiết đáp án:', 'Answer Details:')}
      </h3>

      {questions.map((q, index) => (
        <QuestionCard
          key={q._id || q.id}
          question={q}
          index={index}
          userAnswers={userAnswers[index] || []}
          showFeedback={true}
        />
      ))}
    </div>
  );
}
