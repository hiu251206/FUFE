import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigationGuard } from '../contexts/NavigationGuardContext';
import QuestionCard from '../components/exam/QuestionCard';
import QuestionNavSidebar from '../components/exam/QuestionNavSidebar';
import ResultScreen from '../components/exam/ResultScreen';
import PopupModal from '../components/common/PopupModal';
import { summarizeExamSubmission } from '../utils/examHelpers';

export default function UntimedPractice() {
  const navigate = useNavigate();
  const {
    questions: questionsData,
    loading,
    recordExamResult,
    updateWrongQuestions,
  } = useSubject();
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const startedAtRef = useRef(0);
  const { t } = useLanguage();
  const { setGuard, requestExit } = useNavigationGuard();

  useEffect(() => {
    const active = !loading && questionsData && questionsData.length > 0 && !isSubmitted;
    setGuard(
      active,
      t(
        'Bạn chưa hoàn thành bài kiểm tra. Nếu thoát, kết quả đang làm sẽ không được lưu. Bạn có chắc muốn thoát không?',
        'You have not finished the exam. If you exit, your current progress will be lost. Are you sure you want to exit?'
      )
    );
    return () => setGuard(false);
  }, [loading, questionsData, isSubmitted, setGuard, t]);

  const handleAnswerChange = (index, answers) => {
    if (!startedAtRef.current) startedAtRef.current = Date.now();
    setUserAnswers((prev) => ({ ...prev, [index]: answers }));
  };

  if (loading) {
    return <div className="text-center">{t('Đang tải câu hỏi...', 'Loading questions...')}</div>;
  }

  if (!questionsData || questionsData.length === 0) {
    return (
      <div className="text-center">
        {t('Không có dữ liệu câu hỏi cho môn học này.', 'No questions available for this subject.')}
      </div>
    );
  }

  const answeredCount = Object.keys(userAnswers).filter((k) => userAnswers[k].length > 0).length;
  const unansweredCount = questionsData.length - answeredCount;

  const finalizeSubmit = () => {
    const { correctCount, wrongIds, resolvedIds } = summarizeExamSubmission(
      questionsData,
      userAnswers
    );
    const durationSeconds = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : undefined;

    recordExamResult({
      mode: 'Luyện Không Giới Hạn',
      correctCount,
      totalCount: questionsData.length,
      durationSeconds,
    });
    updateWrongQuestions(wrongIds, resolvedIds);

    setConfirmSubmitOpen(false);
    setIsSubmitted(true);
    window.scrollTo(0, 0);
  };

  const handleSubmitClick = () => {
    if (unansweredCount > 0) {
      setConfirmSubmitOpen(true);
      return;
    }
    finalizeSubmit();
  };

  if (isSubmitted) {
    return (
      <ResultScreen
        questions={questionsData}
        userAnswers={userAnswers}
        onRetry={() => {
          setUserAnswers({});
          setIsSubmitted(false);
          startedAtRef.current = Date.now();
        }}
        onBackToHome={() => navigate('/')}
      />
    );
  }

  return (
    <div>
      <div className="study-layout">
        <QuestionNavSidebar questions={questionsData} userAnswers={userAnswers} />

        <div className="main-content">
          <div className="flex-between mb-4 sticky-bar">
            <button className="btn btn-secondary" onClick={() => requestExit(() => navigate('/'))}>
              <ArrowLeft size={20} /> {t('Quay lại', 'Back')}
            </button>

            <span className="count-pill" style={{ fontSize: '1rem', padding: '0.35rem 1rem' }}>
              {t('Luyện Không Giới Hạn', 'Untimed Practice')}
            </span>

            <button className="btn" onClick={handleSubmitClick}>
              {t('Nộp Bài', 'Submit Exam')}
            </button>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            {questionsData.map((q, index) => (
              <div
                key={q._id || q.id}
                id={`question-${index}`}
                style={{ scrollMarginTop: '6.5rem' }}
              >
                <QuestionCard
                  question={q}
                  index={index}
                  userAnswers={userAnswers[index] || []}
                  onAnswerChange={(ans) => handleAnswerChange(index, ans)}
                  showFeedback={false}
                />
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              className="btn"
              onClick={handleSubmitClick}
              style={{ fontSize: '1.2rem', padding: '1rem 3rem' }}
            >
              {t('Nộp Bài', 'Submit Exam')}
            </button>
          </div>
        </div>
      </div>

      <PopupModal
        isOpen={confirmSubmitOpen}
        mode="confirm"
        variant="danger"
        title={t('Còn câu chưa hoàn thành', 'Unanswered Questions')}
        message={t(
          `Bạn còn ${unansweredCount} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài không?`,
          `You have ${unansweredCount} unanswered question(s). Are you sure you want to submit?`
        )}
        confirmLabel={t('Vẫn nộp bài', 'Submit Anyway')}
        cancelLabel={t('Làm tiếp', 'Keep Working')}
        onConfirm={finalizeSubmit}
        onClose={() => setConfirmSubmitOpen(false)}
      />
    </div>
  );
}
