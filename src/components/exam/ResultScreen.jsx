import QuestionCard from './QuestionCard';
import { countCorrectAnswers } from '../../utils/examHelpers';

export default function ResultScreen({ questions, userAnswers, onRetry, onBackToHome }) {
  const correctCount = countCorrectAnswers(questions, userAnswers);

  return (
    <div>
      <div className="card text-center" style={{ marginBottom: '2rem', background: 'var(--surface-warm)' }}>
        <span className="count-pill" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
          Hoàn thành bài làm
        </span>
        <h2 className="title">Kết Quả Bài Làm</h2>
        <p style={{ fontSize: '1.45rem', margin: '0.9rem 0 1.4rem' }}>
          Bạn đã trả lời đúng <strong style={{ color: 'var(--success)' }}>{correctCount}</strong> /{' '}
          {questions.length} câu.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn" onClick={onRetry}>
            Làm lại đề này
          </button>
          <button className="btn btn-secondary" onClick={onBackToHome}>
            Về trang chủ
          </button>
        </div>
      </div>

      <h3 className="title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
        Chi tiết đáp án:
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
