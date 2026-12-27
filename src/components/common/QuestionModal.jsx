import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

function stripOptionPrefix(opt) {
  return opt.replace(/^[A-Z]\.\s*/, '');
}

function buildInitialOptions(question) {
  if (!question?.options || question.options.length === 0) {
    return ['', '', '', ''];
  }
  return question.options.map(stripOptionPrefix);
}

export default function QuestionModal({
  isOpen,
  question = null,
  onSubmit,
  onClose,
}) {
  const isEdit = !!question;
  const [text, setText] = useState(question?.text || '');
  const [options, setOptions] = useState(() => buildInitialOptions(question));
  const [correctAnswers, setCorrectAnswers] = useState(question?.correctAnswers || ['A']);
  const [explanation, setExplanation] = useState(question?.explanation || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const toggleCorrect = (letter) => {
    setCorrectAnswers((prev) =>
      prev.includes(letter) ? prev.filter((item) => item !== letter) : [...prev, letter]
    );
  };

  const handleOptionChange = (idx, value) => {
    setOptions((prev) => prev.map((opt, i) => (i === idx ? value : opt)));
  };

  const addOption = () => {
    if (options.length >= 6) return;
    setOptions((prev) => [...prev, '']);
  };

  const removeOption = (idx) => {
    if (options.length <= 2) return;
    const removedLetter = String.fromCharCode(65 + idx);
    setOptions((prev) => prev.filter((_, i) => i !== idx));
    setCorrectAnswers((prev) =>
      prev
        .filter((l) => l !== removedLetter)
        .map((l) => {
          const code = l.charCodeAt(0) - 65;
          return code > idx ? String.fromCharCode(65 + code - 1) : l;
        })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    const formattedOptions = options
      .map((opt, idx) => ({
        letter: String.fromCharCode(65 + idx),
        body: opt.trim(),
      }))
      .filter((item) => item.body.length > 0);

    if (formattedOptions.length < 2) {
      setError('Cần ít nhất 2 đáp án có nội dung.');
      return;
    }

    const validLetters = formattedOptions.map((item) => item.letter);
    const filteredCorrect = correctAnswers.filter((l) => validLetters.includes(l));

    if (filteredCorrect.length === 0) {
      setError('Vui lòng chọn ít nhất 1 đáp án đúng.');
      return;
    }

    const finalOptions = formattedOptions.map(
      (item, idx) => `${String.fromCharCode(65 + idx)}. ${item.body}`
    );

    // Re-map correct letters sequentially if blank options were skipped
    const letterRemap = Object.fromEntries(
      formattedOptions.map((item, idx) => [item.letter, String.fromCharCode(65 + idx)])
    );
    const finalCorrect = filteredCorrect.map((l) => letterRemap[l]);

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        text: text.trim(),
        options: finalOptions,
        correctAnswers: finalCorrect,
        explanation: explanation.trim(),
      });
    } catch (err) {
      setError(err?.message || 'Có lỗi xảy ra khi lưu câu hỏi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '660px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div className="flex-between mb-4">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {isEdit ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
          </h2>
          {!saving && (
            <button className="btn-close" onClick={onClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nội dung câu hỏi</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Nhập nội dung câu hỏi..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Các đáp án (tích chọn đáp án đúng)
              </label>
              {options.length < 6 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addOption}
                >
                  <Plus size={14} /> Thêm đáp án
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isCorrect = correctAnswers.includes(letter);
                return (
                  <div key={idx} className="option-editor-row">
                    <label className="option-correct-toggle" title="Đánh dấu đáp án đúng">
                      <input
                        type="checkbox"
                        checked={isCorrect}
                        onChange={() => toggleCorrect(letter)}
                      />
                      <span className={`option-letter-pill ${isCorrect ? 'active' : ''}`}>
                        {letter}
                      </span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Nội dung đáp án ${letter}...`}
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        className="btn-icon-danger"
                        onClick={() => removeOption(idx)}
                        title="Xóa đáp án này"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Giải thích (tùy chọn)</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Nhập giải thích cho đáp án đúng..."
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Hủy
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? 'Đang lưu...' : isEdit ? 'Lưu câu hỏi' : 'Thêm câu hỏi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
