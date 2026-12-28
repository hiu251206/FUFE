import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import QuestionCard from '../components/exam/QuestionCard';
import { useSubject } from '../contexts/SubjectContext';

export default function AutoStudyMode() {
  const navigate = useNavigate();
  const { questions: questionsData, loading } = useSubject();
  const [timeQuestionConfig, setTimeQuestionConfig] = useState(20);
  const [timeAnswerConfig, setTimeAnswerConfig] = useState(30);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState('READING_QUESTION');
  const [timeLeft, setTimeLeft] = useState(20);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || !questionsData || questionsData.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (mode === 'READING_QUESTION') {
            setMode('READING_ANSWER');
            return timeAnswerConfig;
          }
          if (currentIndex < questionsData.length - 1) {
            setCurrentIndex((c) => c + 1);
            setMode('READING_QUESTION');
            return timeQuestionConfig;
          }
          setIsPaused(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, mode, currentIndex, questionsData, timeQuestionConfig, timeAnswerConfig]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setMode('READING_QUESTION');
      setTimeLeft(timeQuestionConfig);
    }
  }, [currentIndex, timeQuestionConfig]);

  const goToNext = useCallback(() => {
    if (questionsData && currentIndex < questionsData.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setMode('READING_QUESTION');
      setTimeLeft(timeQuestionConfig);
    }
  }, [currentIndex, questionsData, timeQuestionConfig]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const showAnswerNow = useCallback(() => {
    if (mode === 'READING_QUESTION') {
      setMode('READING_ANSWER');
      setTimeLeft(timeAnswerConfig);
      setIsPaused(false);
    }
  }, [mode, timeAnswerConfig]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === ' ') {
        e.preventDefault();
        showAnswerNow();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrevious, showAnswerNow, togglePause]);

  if (loading) {
    return <div className="text-center">Đang tải câu hỏi...</div>;
  }

  if (!questionsData || questionsData.length === 0) {
    return <div className="text-center">Không có dữ liệu câu hỏi cho môn học này.</div>;
  }

  const question = questionsData[currentIndex];
  const showFeedback = mode === 'READING_ANSWER';

  return (
    <div>
      <div className="flex-between mb-4">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={20} /> Quay lại
          </button>
          <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Học Tự Động</div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Đọc câu hỏi (s):
            <input
              type="number"
              value={timeQuestionConfig}
              onChange={(e) => setTimeQuestionConfig(Math.max(1, Number(e.target.value) || 1))}
              style={{
                width: '60px',
                marginLeft: '0.5rem',
                padding: '0.25rem',
                borderRadius: '4px',
                border: '1px solid var(--border)',
              }}
            />
          </label>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Xem đáp án (s):
            <input
              type="number"
              value={timeAnswerConfig}
              onChange={(e) => setTimeAnswerConfig(Math.max(1, Number(e.target.value) || 1))}
              style={{
                width: '60px',
                marginLeft: '0.5rem',
                padding: '0.25rem',
                borderRadius: '4px',
                border: '1px solid var(--border)',
              }}
            />
          </label>
        </div>
      </div>

      <div className="study-layout">
        <div className="sidebar-card">
          <h3 className="mb-4" style={{ textAlign: 'center', fontSize: '1.05rem', fontWeight: 800 }}>
            Mục lục câu hỏi
          </h3>
          <div className="question-nav-grid">
            {questionsData.map((item, idx) => {
              const isActive = idx === currentIndex;
              const isBookmarked = !!item.isBookmarked;
              return (
                <button
                  key={idx}
                  className={`nav-btn ${isActive ? 'active' : ''} ${
                    isBookmarked && !isActive ? 'bookmarked' : ''
                  }`}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setMode('READING_QUESTION');
                    setTimeLeft(timeQuestionConfig);
                  }}
                  title={`Câu ${idx + 1}${isBookmarked ? ' (Đã đánh dấu)' : ''}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="main-content">
          <div className="flex-between mb-4 sticky-bar">
            <div>
              <span className="count-pill">
                Câu {currentIndex + 1} / {questionsData.length}
              </span>
              <div
                style={{
                  marginTop: '0.4rem',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: mode === 'READING_QUESTION' ? 'var(--warning)' : 'var(--success)',
                }}
              >
                {mode === 'READING_QUESTION' ? 'Đang đọc câu hỏi...' : 'Đang xem đáp án'}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {mode === 'READING_QUESTION' && (
                <button
                  className="btn btn-secondary"
                  onClick={showAnswerNow}
                  style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                >
                  Xem đáp án
                </button>
              )}
              <div
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  minWidth: '3rem',
                  textAlign: 'center',
                }}
              >
                {timeLeft}s
              </div>
              <button
                className={`btn ${isPaused ? '' : 'btn-secondary'}`}
                onClick={togglePause}
              >
                {isPaused ? (
                  <>
                    <Play size={20} /> Tiếp tục
                  </>
                ) : (
                  <>
                    <Pause size={20} /> Tạm dừng
                  </>
                )}
              </button>
            </div>
          </div>

          <QuestionCard
            key={`${question._id || question.id}-${mode}`}
            question={question}
            index={currentIndex}
            userAnswers={showFeedback ? question.correctAnswers : []}
            onAnswerChange={() => {}}
            showFeedback={showFeedback}
            hideSelectionUI={true}
          />

          <div className="flex-between mt-4">
            <button className="btn" onClick={goToPrevious} disabled={currentIndex === 0}>
              <ChevronLeft size={20} /> Câu trước
            </button>

            <button
              className="btn"
              onClick={goToNext}
              disabled={currentIndex === questionsData.length - 1}
            >
              Câu tiếp <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
