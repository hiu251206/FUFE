import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shuffle, Clock, ListChecks, Play } from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useNavigationGuard } from '../contexts/NavigationGuardContext';
import QuestionCard from '../components/exam/QuestionCard';
import QuestionNavSidebar from '../components/exam/QuestionNavSidebar';
import Timer from '../components/exam/Timer';
import ResultScreen from '../components/exam/ResultScreen';
import PopupModal from '../components/common/PopupModal';
import { pickRandomQuestions, summarizeExamSubmission } from '../utils/examHelpers';

const QUESTION_PRESETS = [20, 40, 60, 100];
const DURATION_PRESETS = [15, 30, 45, 60];

export default function RandomPractice() {
  const navigate = useNavigate();
  const {
    questions: questionsData,
    loading,
    recordExamResult,
    updateWrongQuestions,
  } = useSubject();

  const maxQuestions = questionsData?.length || 0;

  const [hasStarted, setHasStarted] = useState(false);
  const [questionCountInput, setQuestionCountInput] = useState(60);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const startedAtRef = useRef(0);
  const { setGuard, requestExit } = useNavigationGuard();

  useEffect(() => {
    const active = hasStarted && !isSubmitted;
    setGuard(active, 'Bạn chưa hoàn thành bài kiểm tra. Nếu thoát, kết quả đang làm sẽ không được lưu. Bạn có chắc muốn thoát không?');
    return () => setGuard(false);
  }, [hasStarted, isSubmitted, setGuard]);

  const effectiveCount = Math.max(1, Math.min(maxQuestions || 1, Number(questionCountInput) || 1));
  const effectiveDuration = Math.max(1, Math.min(180, Number(durationMinutes) || 1));

  const randomQuestions = useMemo(() => {
    void attemptSeed;
    if (!hasStarted || maxQuestions === 0) return [];
    return pickRandomQuestions(questionsData, effectiveCount);
  }, [hasStarted, questionsData, maxQuestions, effectiveCount, attemptSeed]);

  const handleStartExam = (e) => {
    e.preventDefault();
    setUserAnswers({});
    setIsSubmitted(false);
    setConfirmSubmitOpen(false);
    setAttemptSeed((s) => s + 1);
    startedAtRef.current = Date.now();
    setHasStarted(true);
    window.scrollTo(0, 0);
  };

  const handleAnswerChange = (index, answers) => {
    if (!startedAtRef.current) startedAtRef.current = Date.now();
    setUserAnswers((prev) => ({ ...prev, [index]: answers }));
  };

  const finalizeSubmit = useCallback(() => {
    const { correctCount, wrongIds, resolvedIds } = summarizeExamSubmission(
      randomQuestions,
      userAnswers
    );
    const durationSeconds = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : undefined;

    recordExamResult({
      mode: `Đề Ngẫu Nhiên (${randomQuestions.length} câu)`,
      correctCount,
      totalCount: randomQuestions.length,
      durationSeconds,
    });
    updateWrongQuestions(wrongIds, resolvedIds);

    setConfirmSubmitOpen(false);
    setIsSubmitted(true);
    window.scrollTo(0, 0);
  }, [randomQuestions, userAnswers, recordExamResult, updateWrongQuestions]);

  const unansweredCount = useMemo(() => {
    return randomQuestions.filter((_, idx) => !(userAnswers[idx] && userAnswers[idx].length > 0))
      .length;
  }, [randomQuestions, userAnswers]);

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

  if (!hasStarted) {
    return (
      <div>
        <div className="flex-between mb-4">
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={20} /> Quay lại
          </button>
        </div>

        <form className="card" style={{ maxWidth: '620px', margin: '0 auto' }} onSubmit={handleStartExam}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <span className="panel-icon-badge pastel-butter" style={{ width: '44px', height: '44px' }}>
              <Shuffle size={22} />
            </span>
            <div>
              <h2 className="title" style={{ fontSize: '1.4rem', marginBottom: 0 }}>
                Thiết lập Đề Ngẫu Nhiên
              </h2>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                Chọn số lượng câu hỏi và thời gian làm bài trước khi bắt đầu
              </p>
            </div>
          </div>

          <div className="form-group">
            <label
              className="form-label"
              htmlFor="random-question-count"
              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <ListChecks size={16} /> Số lượng câu hỏi (tối đa {maxQuestions} câu)
            </label>

            <div className="review-filter-pills" style={{ marginBottom: '0.65rem' }}>
              {QUESTION_PRESETS.filter((n) => n <= maxQuestions).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`filter-pill ${Number(questionCountInput) === preset ? 'active' : ''}`}
                  onClick={() => setQuestionCountInput(preset)}
                >
                  {preset} câu
                </button>
              ))}
              <button
                type="button"
                className={`filter-pill ${Number(questionCountInput) === maxQuestions ? 'active' : ''}`}
                onClick={() => setQuestionCountInput(maxQuestions)}
              >
                Tất cả ({maxQuestions})
              </button>
            </div>

            <input
              id="random-question-count"
              type="number"
              min={1}
              max={maxQuestions}
              className="form-input"
              value={questionCountInput}
              onChange={(e) => setQuestionCountInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label
              className="form-label"
              htmlFor="random-duration"
              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Clock size={16} /> Thời gian làm bài (phút)
            </label>

            <div className="review-filter-pills" style={{ marginBottom: '0.65rem' }}>
              {DURATION_PRESETS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  className={`filter-pill ${Number(durationMinutes) === mins ? 'active' : ''}`}
                  onClick={() => setDurationMinutes(mins)}
                >
                  {mins} phút
                </button>
              ))}
            </div>

            <input
              id="random-duration"
              type="number"
              min={1}
              max={180}
              className="form-input"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="submit" className="btn">
              <Play size={18} /> Bắt đầu làm bài ({effectiveCount} câu · {effectiveDuration} phút)
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <ResultScreen
        questions={randomQuestions}
        userAnswers={userAnswers}
        onRetry={() => {
          setUserAnswers({});
          setIsSubmitted(false);
          setAttemptSeed((s) => s + 1);
          startedAtRef.current = Date.now();
        }}
        onBackToHome={() => navigate('/')}
      />
    );
  }

  return (
    <div>
      <div className="study-layout">
        <QuestionNavSidebar questions={randomQuestions} userAnswers={userAnswers} />

        <div className="main-content">
          <div className="flex-between mb-4 sticky-bar">
            <button
              className="btn btn-secondary"
              onClick={() =>
                requestExit(() => {
                  setHasStarted(false);
                  setUserAnswers({});
                })
              }
            >
              <ArrowLeft size={20} /> Quay lại
            </button>

            <span className="count-pill" style={{ fontSize: '1rem', padding: '0.35rem 1rem' }}>
              Đề Ngẫu Nhiên
            </span>

            <Timer key={attemptSeed} initialMinutes={effectiveDuration} onTimeUp={finalizeSubmit} />
          </div>

          <div style={{ marginBottom: '2rem' }}>
            {randomQuestions.map((q, index) => (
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
