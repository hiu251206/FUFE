import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useNavigationGuard } from '../contexts/NavigationGuardContext';
import QuestionCard from '../components/exam/QuestionCard';
import QuestionNavSidebar from '../components/exam/QuestionNavSidebar';
import Timer from '../components/exam/Timer';
import ResultScreen from '../components/exam/ResultScreen';
import PopupModal from '../components/common/PopupModal';
import { summarizeExamSubmission } from '../utils/examHelpers';

export default function FixedPractice() {
  const navigate = useNavigate();
  const {
    subjects,
    selectedSubjectId,
    questions: questionsData,
    loading,
    recordExamResult,
    updateWrongQuestions,
  } = useSubject();

  const activeSubject = subjects.find((s) => s._id === selectedSubjectId);
  const questionsPerExam = activeSubject?.examQuestionCount || 60;
  const examDuration = activeSubject?.examDurationMinutes || questionsPerExam;
  const [selectedExam, setSelectedExam] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const startedAtRef = useRef(0);
  const { setGuard, requestExit } = useNavigationGuard();

  useEffect(() => {
    const active = selectedExam !== null && !isSubmitted;
    setGuard(active, 'Bạn chưa hoàn thành bài kiểm tra. Nếu thoát, kết quả đang làm sẽ không được lưu. Bạn có chắc muốn thoát không?');
    return () => setGuard(false);
  }, [selectedExam, isSubmitted, setGuard]);

  const numExams = Math.ceil(questionsData.length / questionsPerExam);

  const currentQuestions = useMemo(() => {
    if (selectedExam === null) return [];
    const start = selectedExam * questionsPerExam;
    return questionsData.slice(start, start + questionsPerExam);
  }, [selectedExam, questionsData, questionsPerExam]);

  const handleAnswerChange = (index, answers) => {
    setUserAnswers((prev) => ({ ...prev, [index]: answers }));
  };

  const finalizeSubmit = useCallback(() => {
    const { correctCount, wrongIds, resolvedIds } = summarizeExamSubmission(
      currentQuestions,
      userAnswers
    );
    const durationSeconds = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : undefined;

    recordExamResult({
      mode: `Luyện Đề ${selectedExam + 1}`,
      correctCount,
      totalCount: currentQuestions.length,
      durationSeconds,
    });
    updateWrongQuestions(wrongIds, resolvedIds);

    setConfirmSubmitOpen(false);
    setIsSubmitted(true);
    window.scrollTo(0, 0);
  }, [currentQuestions, userAnswers, selectedExam, recordExamResult, updateWrongQuestions]);

  const unansweredCount = useMemo(() => {
    return currentQuestions.filter((_, idx) => !(userAnswers[idx] && userAnswers[idx].length > 0))
      .length;
  }, [currentQuestions, userAnswers]);

  const handleSubmitClick = () => {
    if (unansweredCount > 0) {
      setConfirmSubmitOpen(true);
      return;
    }
    finalizeSubmit();
  };

  if (loading) {
    return <div className="text-center">Đang tải câu hỏi...</div>;
  }

  if (!questionsData || questionsData.length === 0) {
    return <div className="text-center">Không có dữ liệu câu hỏi cho môn học này.</div>;
  }

  if (selectedExam === null) {
    return (
      <div>
        <div className="flex-between mb-4">
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={20} /> Quay lại
          </button>
        </div>

        <h2 className="title text-center mb-4">Chọn Đề Luyện Tập</h2>
        <p className="text-center text-muted mb-4">
          Cấu hình môn {activeSubject?.name}: <strong>{questionsPerExam} câu / đề</strong> ·{' '}
          <strong>{examDuration} phút</strong>
        </p>
        <div className="menu-grid">
          {Array.from({ length: numExams }).map((_, i) => (
            <div
              key={i}
              className="menu-card"
              onClick={() => {
                setSelectedExam(i);
                setUserAnswers({});
                setIsSubmitted(false);
                startedAtRef.current = Date.now();
              }}
            >
              <h3 className="menu-title">Đề {i + 1}</h3>
              <p className="text-muted">
                Câu {i * questionsPerExam + 1} đến{' '}
                {Math.min((i + 1) * questionsPerExam, questionsData.length)}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <ResultScreen
        questions={currentQuestions}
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
        <QuestionNavSidebar questions={currentQuestions} userAnswers={userAnswers} />

        <div className="main-content">
          <div className="flex-between mb-4 sticky-bar">
            <button
              className="btn btn-secondary"
              onClick={() =>
                requestExit(() => {
                  setSelectedExam(null);
                  setUserAnswers({});
                })
              }
            >
              <ArrowLeft size={20} /> Quay lại
            </button>

            <span className="count-pill" style={{ fontSize: '1rem', padding: '0.35rem 1rem' }}>
              Đề {selectedExam + 1}
            </span>

            <Timer initialMinutes={examDuration} onTimeUp={finalizeSubmit} />
          </div>

          <div style={{ marginBottom: '2rem' }}>
            {currentQuestions.map((q, index) => (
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
              Nộp Bài
            </button>
          </div>
        </div>
      </div>

      <PopupModal
        isOpen={confirmSubmitOpen}
        mode="confirm"
        variant="danger"
        title="Còn câu chưa hoàn thành"
        message={`Bạn còn ${unansweredCount} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài không?`}
        confirmLabel="Vẫn nộp bài"
        cancelLabel="Làm tiếp"
        onConfirm={finalizeSubmit}
        onClose={() => setConfirmSubmitOpen(false)}
      />
    </div>
  );
}
