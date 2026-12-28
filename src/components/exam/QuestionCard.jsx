import { Bookmark } from 'lucide-react';
import FormattedContent from '../common/FormattedContent';
import { getOptionLetter } from '../../utils/examHelpers';
import { useSubject } from '../../contexts/SubjectContext';

export default function QuestionCard({
  question,
  index,
  userAnswers = [],
  onAnswerChange,
  showFeedback = false,
  focusedOptionIndex = -1,
  hideSelectionUI = false,
}) {
  const { toggleBookmark } = useSubject();
  const isMulti = question.correctAnswers.length > 1;
  const isBookmarked = !!question.isBookmarked;

  const handleOptionClick = (letter) => {
    if (showFeedback) return;

    if (isMulti) {
      if (userAnswers.includes(letter)) {
        onAnswerChange(userAnswers.filter((a) => a !== letter));
      } else {
        onAnswerChange([...userAnswers, letter]);
      }
    } else {
      onAnswerChange([letter]);
    }
  };

  return (
    <div className="card">
      <div className="question-card-header">
        <h3
          className="title"
          style={{ fontSize: '1.15rem', marginBottom: 0, fontWeight: 700, lineHeight: 1.55, flex: 1 }}
        >
          <span className="question-badge">Câu {index + 1}</span>
          {question.isWrong && (
            <span className="question-wrong-pill">Hay sai</span>
          )}
          <FormattedContent text={question.text} />
        </h3>

        <button
          type="button"
          className={`bookmark-btn ${isBookmarked ? 'active' : ''}`}
          onClick={() => toggleBookmark(question._id || question.id)}
          title={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu để ôn lại sau'}
          aria-label={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu câu hỏi'}
        >
          <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      {[226, 231, 232, 233].includes(question.id) && (
        <img
          src={`/images/${question.id}.png`}
          alt={`Minh họa cho câu ${question.id}`}
          className="question-image"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      )}

      <div style={{ marginTop: '1rem' }}>
        {question.options.map((opt, i) => {
          const letter = getOptionLetter(opt, i);
          const isSelected = userAnswers.includes(letter);
          const isCorrect = question.correctAnswers.includes(letter);

          let statusClass = '';
          if (showFeedback) {
            if (isCorrect) statusClass = 'correct';
            else if (isSelected && !isCorrect) statusClass = 'incorrect';
          }

          return (
            <div
              key={i}
              className={`option ${isSelected ? 'selected' : ''} ${statusClass} ${
                showFeedback || hideSelectionUI ? 'disabled' : ''
              } ${focusedOptionIndex === i ? 'focused' : ''}`}
              onClick={() => (hideSelectionUI ? null : handleOptionClick(letter))}
              style={hideSelectionUI ? { cursor: 'default' } : {}}
            >
              {!hideSelectionUI && (
                <input
                  type={isMulti ? 'checkbox' : 'radio'}
                  className="option-checkbox"
                  checked={isSelected}
                  readOnly
                />
              )}
              <div style={{ flex: 1 }}>
                <FormattedContent text={opt} isOption={true} />
              </div>
            </div>
          );
        })}
      </div>

      {showFeedback && question.explanation && (
        <div className="explanation">
          <strong>Giải thích:</strong>
          <div style={{ marginTop: '0.5rem' }}>
            <FormattedContent text={question.explanation} />
          </div>
        </div>
      )}
    </div>
  );
}
