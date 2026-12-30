import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import QuestionCard from '../components/exam/QuestionCard';
import GroupedQuestionSidebar from '../components/exam/GroupedQuestionSidebar';
import { useSubject } from '../contexts/SubjectContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigationGuard } from '../contexts/NavigationGuardContext';
import { isAnswerCorrect } from '../utils/examHelpers';

export default function StudyMode() {
  const navigate = useNavigate();
  const { questions: questionsData, loading, updateWrongQuestions } = useSubject();
  const { t } = useLanguage();
  const { setGuard, requestExit } = useNavigationGuard();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [checkedStates, setCheckedStates] = useState({});
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(0);

  const question = questionsData?.[currentIndex] || null;
  const isChecked = !!checkedStates[currentIndex];

  useEffect(() => {
    const active = !loading && questionsData && questionsData.length > 0;
    setGuard(
      active,
      t(
        'Bạn đang học dở bài học hiện tại. Bạn có chắc chắn muốn thoát không?',
        'You are in the middle of a study session. Are you sure you want to exit?'
      )
    );
    return () => setGuard(false);
  }, [loading, questionsData, setGuard, t]);

  const goToQuestion = useCallback(
    (nextIndex) => {
      if (!questionsData || questionsData.length === 0) return;
      const clamped = Math.max(0, Math.min(questionsData.length - 1, nextIndex));
      setCurrentIndex(clamped);
      setFocusedOptionIndex(0);
    },
    [questionsData]
  );

  const handleAnswerChange = useCallback(
    (answers) => {
      setUserAnswers((prev) => ({ ...prev, [currentIndex]: answers }));

      if (questionsData && questionsData.length > 0) {
        const currentQ = questionsData[currentIndex];
        const isMulti = currentQ.correctAnswers.length > 1;
        if (!isMulti) {
          setCheckedStates((prev) => ({ ...prev, [currentIndex]: true }));
          const qId = currentQ._id || currentQ.id;
          if (qId) {
            if (isAnswerCorrect(answers, currentQ.correctAnswers)) {
              if (currentQ.isWrong) updateWrongQuestions([], [qId]);
            } else {
              updateWrongQuestions([qId], []);
            }
          }
        }
      }
    },
    [currentIndex, questionsData, updateWrongQuestions]
  );

  useEffect(() => {
    if (!question) return;

    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        goToQuestion(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToQuestion(currentIndex - 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedOptionIndex((prev) => Math.min(question.options.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedOptionIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!isChecked) {
          const letter = String.fromCharCode(65 + focusedOptionIndex);
          const currentAns = userAnswers[currentIndex] || [];
          const isMulti = question.correctAnswers.length > 1;

          const newAns = isMulti
            ? currentAns.includes(letter)
              ? currentAns.filter((a) => a !== letter)
              : [...currentAns, letter]
            : [letter];
          handleAnswerChange(newAns);
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        if (!isChecked) {
          setCheckedStates((prev) => ({ ...prev, [currentIndex]: true }));
        }
      } else if (
        ['1', '2', '3', '4', '5'].includes(e.key) ||
        ['a', 'b', 'c', 'd', 'e'].includes(e.key.toLowerCase())
      ) {
        if (!isChecked) {
          const indexMapping = {
            1: 0,
            2: 1,
            3: 2,
            4: 3,
            5: 4,
            a: 0,
            b: 1,
            c: 2,
            d: 3,
            e: 4,
          };
          const optIndex = indexMapping[e.key.toLowerCase()];
          if (optIndex !== undefined && optIndex < question.options.length) {
            const letter = String.fromCharCode(65 + optIndex);
            const currentAns = userAnswers[currentIndex] || [];
            const isMulti = question.correctAnswers.length > 1;

            const newAns = isMulti
              ? currentAns.includes(letter)
                ? currentAns.filter((a) => a !== letter)
                : [...currentAns, letter]
              : [letter];
            handleAnswerChange(newAns);
            setFocusedOptionIndex(optIndex);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isChecked, question, questionsData, userAnswers, focusedOptionIndex, handleAnswerChange, goToQuestion]);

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

  return (
    <div>
      <div className="flex-between mb-4">
        <button className="btn btn-secondary" onClick={() => requestExit(() => navigate('/'))}>
          <ArrowLeft size={20} /> {t('Quay lại', 'Back')}
        </button>
        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{t('Tự học', 'Study Mode')}</div>
      </div>

      <div className="study-layout">
        <GroupedQuestionSidebar
          title={t('Mục lục câu hỏi', 'Question Index')}
          questions={questionsData}
          currentIndex={currentIndex}
          isAnswered={(_, idx) => !!(userAnswers[idx] && userAnswers[idx].length > 0)}
          onSelect={goToQuestion}
        />

        <div className="main-content">
          <div className="mb-4 sticky-bar">
            <div className="flex-between">
              <span className="count-pill">
                {t('Câu', 'Question')} {currentIndex + 1} / {questionsData.length}
              </span>
              <span className="text-muted" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {t('Đã trả lời:', 'Answered:')}{' '}
                {Object.keys(userAnswers).filter((k) => userAnswers[k].length > 0).length}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${((currentIndex + 1) / questionsData.length) * 100}%` }}
              />
            </div>
          </div>

          <QuestionCard
            key={question._id || question.id}
            question={question}
            index={currentIndex}
            userAnswers={userAnswers[currentIndex] || []}
            onAnswerChange={handleAnswerChange}
            showFeedback={isChecked}
            focusedOptionIndex={focusedOptionIndex}
          />

          {!isChecked && question.correctAnswers.length > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <button
                className="btn btn-pastel-blue"
                onClick={() => setCheckedStates((prev) => ({ ...prev, [currentIndex]: true }))}
              >
                <Check size={20} /> {t('Kiểm tra đáp án', 'Check Answer')}
              </button>
            </div>
          )}

          <div className="flex-between mt-4">
            <button
              className="btn"
              onClick={() => goToQuestion(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={20} /> {t('Câu trước', 'Previous')}
            </button>

            <button
              className="btn"
              onClick={() => goToQuestion(currentIndex + 1)}
              disabled={currentIndex === questionsData.length - 1}
            >
              {t('Câu tiếp', 'Next')} <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
