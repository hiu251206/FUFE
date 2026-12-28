import { useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import QuestionCard from '../components/exam/QuestionCard';
import Timer from '../components/exam/Timer';
import ResultScreen from '../components/exam/ResultScreen';
import { pickRandomQuestions, summarizeExamSubmission } from '../utils/examHelpers';

const EXAM_DURATION = 30;
const QUESTIONS_PER_EXAM = 60;

export default function RandomPractice() {
  const navigate = useNavigate();
  const {
    questions: questionsData,
    loading,
    recordExamResult,
    updateWrongQuestions,
  } = useSubject();
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const startedAtRef = useRef(0);

  const randomQuestions = useMemo(() => {
    void attemptSeed;
    return pickRandomQuestions(questionsData, QUESTIONS_PER_EXAM);
  }, [questionsData, attemptSeed]);

  const handleAnswerChange = (index, answers) => {
    if (!startedAtRef.current) startedAtRef.current = Date.now();
    setUserAnswers((prev) => ({ ...prev, [index]: answers }));
  };

  const handleSubmit = useCallback(() => {
    const { correctCount, wrongIds, resolvedIds } = summarizeExamSubmission(
      randomQuestions,
      userAnswers
    );
    const durationSeconds = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : undefined;

    recordExamResult({
      mode: 'Đề Ngẫu Nhiên',
      correctCount,
      totalCount: randomQuestions.length,
      durationSeconds,
    });
    updateWrongQuestions(wrongIds, resolvedIds);

    setIsSubmitted(true);
    window.scrollTo(0, 0);
  }, [randomQuestions, userAnswers, recordExamResult, updateWrongQuestions]);

  if (loading) {
    return <div className="text-center">Đang tải câu hỏi...</div>;
  }

  if (!questionsData || questionsData.length === 0) {
    return <div className="text-center">Không có dữ liệu câu hỏi cho môn học này.</div>;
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
      <div className="flex-between mb-4 sticky-bar">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <ArrowLeft size={20} /> Thoát
        </button>

        <span className="count-pill" style={{ fontSize: '1rem', padding: '0.35rem 1rem' }}>
          Đề Ngẫu Nhiên
        </span>

        <Timer key={attemptSeed} initialMinutes={EXAM_DURATION} onTimeUp={handleSubmit} />
      </div>

      <div style={{ marginBottom: '2rem' }}>
        {randomQuestions.map((q, index) => (
          <QuestionCard
            key={q._id || q.id}
            question={q}
            index={index}
            userAnswers={userAnswers[index] || []}
            onAnswerChange={(ans) => handleAnswerChange(index, ans)}
            showFeedback={false}
          />
        ))}
      </div>

      <div className="text-center">
        <button
          className="btn"
          onClick={handleSubmit}
          style={{ fontSize: '1.2rem', padding: '1rem 3rem' }}
        >
          Nộp Bài
        </button>
      </div>
    </div>
  );
}
