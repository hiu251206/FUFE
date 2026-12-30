import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import QuestionCard from '../components/exam/QuestionCard';
import GroupedQuestionSidebar from '../components/exam/GroupedQuestionSidebar';
import { useSubject } from '../contexts/SubjectContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigationGuard } from '../contexts/NavigationGuardContext';
import { isAnswerCorrect } from '../utils/examHelpers';

export default function ReviewMode() {
  const navigate = useNavigate();
  const { questions: questionsData, loading, updateWrongQuestions } = useSubject();
  const { t } = useLanguage();
  const { setGuard, requestExit } = useNavigationGuard();

  const [filter, setFilter] = useState('all'); // 'all' | 'bookmarked' | 'wrong'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [checkedStates, setCheckedStates] = useState({});

  const reviewQuestions = useMemo(() => {
    if (!questionsData) return [];
    if (filter === 'bookmarked') return questionsData.filter((q) => q.isBookmarked);
    if (filter === 'wrong') return questionsData.filter((q) => q.isWrong);
    return questionsData.filter((q) => q.isBookmarked || q.isWrong);
  }, [questionsData, filter]);

  const safeIndex =
    reviewQuestions.length > 0 ? Math.min(currentIndex, reviewQuestions.length - 1) : 0;
  const question = reviewQuestions[safeIndex] || null;
  const qKey = question ? question._id || question.id : null;
  const isChecked = qKey ? !!checkedStates[qKey] : false;

  useEffect(() => {
    const active = !loading && reviewQuestions.length > 0;
    setGuard(
      active,
      t(
        'Bạn đang ôn tập dở danh sách câu hỏi. Bạn có chắc chắn muốn thoát không?',
        'You are in the middle of reviewing questions. Are you sure you want to exit?'
      )
    );
    return () => setGuard(false);
  }, [loading, reviewQuestions.length, setGuard, t]);

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setCurrentIndex(0);
  };

  const handleAnswerChange = useCallback(
    (answers) => {
      if (!question || !qKey) return;
      setUserAnswers((prev) => ({ ...prev, [qKey]: answers }));

      const isMulti = question.correctAnswers.length > 1;
      if (!isMulti) {
        setCheckedStates((prev) => ({ ...prev, [qKey]: true }));
        if (isAnswerCorrect(answers, question.correctAnswers)) {
          if (question.isWrong) updateWrongQuestions([], [qKey]);
        } else {
          updateWrongQuestions([qKey], []);
        }
      }
    },
    [question, qKey, updateWrongQuestions]
  );

  const handleCheckMulti = () => {
    if (!question || !qKey) return;
    setCheckedStates((prev) => ({ ...prev, [qKey]: true }));
    const ans = userAnswers[qKey] || [];
    if (isAnswerCorrect(ans, question.correctAnswers)) {
      if (question.isWrong) updateWrongQuestions([], [qKey]);
    } else {
      updateWrongQuestions([qKey], []);
    }
  };

  if (loading) {
    return <div className="text-center">{t('Đang tải câu hỏi...', 'Loading questions...')}</div>;
  }

  const bookmarkedCount = questionsData.filter((q) => q.isBookmarked).length;
  const wrongCount = questionsData.filter((q) => q.isWrong).length;

  return (
    <div>
      <div className="flex-between mb-4">
        <button className="btn btn-secondary" onClick={() => requestExit(() => navigate('/'))}>
          <ArrowLeft size={20} /> {t('Quay lại', 'Back')}
        </button>

        <div className="review-filter-pills">
          <button
            type="button"
            className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            {t('Tất cả', 'All')} ({questionsData.filter((q) => q.isBookmarked || q.isWrong).length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'bookmarked' ? 'active' : ''}`}
            onClick={() => handleFilterChange('bookmarked')}
          >
            {t('Đã đánh dấu', 'Bookmarked')} ({bookmarkedCount})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'wrong' ? 'active' : ''}`}
            onClick={() => handleFilterChange('wrong')}
          >
            {t('Câu làm sai', 'Wrong Answers')} ({wrongCount})
          </button>
        </div>
      </div>

      {reviewQuestions.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
          <BookmarkCheck size={42} style={{ color: 'var(--primary)', marginBottom: '0.75rem' }} />
          <h2 className="title" style={{ fontSize: '1.35rem' }}>
            {t('Chưa có câu hỏi nào cần ôn lại', 'No questions to review yet')}
          </h2>
          <p className="text-muted" style={{ maxWidth: '460px', margin: '0.5rem auto 1.25rem' }}>
            {t(
              'Hãy bấm biểu tượng đánh dấu ở góc phải mỗi câu hỏi khi học, hoặc các câu trả lời sai sẽ tự động được lưu vào đây để bạn ôn lại.',
              'Click the bookmark icon at the top-right of any question while studying, or wrong answers will automatically be saved here for review.'
            )}
          </p>
          <button className="btn" onClick={() => navigate('/study')}>
            {t('Vào Tự học', 'Go to Study Mode')}
          </button>
        </div>
      ) : (
        <div className="study-layout">
          <GroupedQuestionSidebar
            title={t('Danh sách ôn tập', 'Review List')}
            questions={reviewQuestions}
            currentIndex={safeIndex}
            isAnswered={(item) => {
              const itemKey = item._id || item.id;
              return !!(userAnswers[itemKey] && userAnswers[itemKey].length > 0);
            }}
            onSelect={setCurrentIndex}
          />

          <div className="main-content">
            <div className="mb-4 sticky-bar">
              <div className="flex-between">
                <span className="count-pill">
                  {t('Câu', 'Question')} {safeIndex + 1} / {reviewQuestions.length}
                </span>
                <span className="text-muted" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  {question.isBookmarked
                    ? t('Đã đánh dấu', 'Bookmarked')
                    : t('Câu từng làm sai', 'Previously Wrong')}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${((safeIndex + 1) / reviewQuestions.length) * 100}%` }}
                />
              </div>
            </div>

            <QuestionCard
              key={qKey}
              question={question}
              index={safeIndex}
              userAnswers={userAnswers[qKey] || []}
              onAnswerChange={handleAnswerChange}
              showFeedback={isChecked}
            />

            {!isChecked && question.correctAnswers.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                <button className="btn btn-pastel-blue" onClick={handleCheckMulti}>
                  <Check size={20} /> {t('Kiểm tra đáp án', 'Check Answer')}
                </button>
              </div>
            )}

            <div className="flex-between mt-4">
              <button
                className="btn"
                onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                disabled={safeIndex === 0}
              >
                <ChevronLeft size={20} /> {t('Câu trước', 'Previous')}
              </button>

              <button
                className="btn"
                onClick={() => setCurrentIndex(Math.min(reviewQuestions.length - 1, safeIndex + 1))}
                disabled={safeIndex === reviewQuestions.length - 1}
              >
                {t('Câu tiếp', 'Next')} <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
