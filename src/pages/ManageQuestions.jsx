import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, Search, CheckCircle2 } from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useLanguage } from '../contexts/LanguageContext';
import FormattedContent from '../components/common/FormattedContent';
import QuestionModal from '../components/common/QuestionModal';
import PopupModal from '../components/common/PopupModal';
import { getOptionLetter } from '../utils/examHelpers';

export default function ManageQuestions() {
  const navigate = useNavigate();
  const {
    subjects,
    selectedSubjectId,
    questions,
    loading,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  } = useSubject();

  const currentSubject = subjects.find((s) => s._id === selectedSubjectId);
  const { t } = useLanguage();

  const [searchTerm, setSearchTerm] = useState('');
  const [questionModal, setQuestionModal] = useState({ open: false, question: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusPopup, setStatusPopup] = useState({ open: false, title: '', message: '' });

  const filteredQuestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter(
      (item) =>
        item.text?.toLowerCase().includes(q) ||
        item.options?.some((opt) => opt.toLowerCase().includes(q)) ||
        item.explanation?.toLowerCase().includes(q)
    );
  }, [questions, searchTerm]);

  const handleSaveQuestion = async (formData) => {
    if (questionModal.question) {
      await updateQuestion(questionModal.question._id || questionModal.question.id, formData);
      setQuestionModal({ open: false, question: null });
      setStatusPopup({
        open: true,
        title: t('Đã cập nhật câu hỏi', 'Question Updated'),
        message: t(
          'Nội dung câu hỏi và đáp án đã được lưu thành công.',
          'The question content and answers have been saved successfully.'
        ),
      });
    } else {
      await createQuestion(selectedSubjectId, formData);
      setQuestionModal({ open: false, question: null });
      setStatusPopup({
        open: true,
        title: t('Đã thêm câu hỏi mới', 'New Question Added'),
        message: t(
          'Câu hỏi mới đã được thêm vào ngân hàng đề của môn học.',
          'The new question has been added to the subject question bank.'
        ),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteQuestion(deleteTarget._id || deleteTarget.id);
      setDeleteTarget(null);
      setStatusPopup({
        open: true,
        title: t('Đã xóa câu hỏi', 'Question Deleted'),
        message: t(
          'Câu hỏi đã được xóa khỏi môn học thành công.',
          'The question has been removed from the subject.'
        ),
      });
    } finally {
      setDeleting(false);
    }
  };

  if (!currentSubject) {
    return (
      <div className="card text-center">
        <p className="mb-4">{t('Không tìm thấy môn học đang chọn.', 'Selected subject not found.')}</p>
        <button className="btn" onClick={() => navigate('/')}>
          {t('Về trang chủ', 'Back to Home')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex-between mb-4 sticky-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={18} /> {t('Quay lại', 'Back')}
          </button>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{currentSubject.name}</div>
            <div className="text-muted" style={{ fontSize: '0.82rem' }}>
              {t('Quản lý chi tiết từng câu hỏi & đáp án', 'Manage each question & answer in detail')}
            </div>
          </div>
        </div>

        <button
          className="btn"
          onClick={() => setQuestionModal({ open: true, question: null })}
        >
          <Plus size={18} /> {t('Thêm câu hỏi mới', 'Add New Question')}
        </button>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="card" style={{ padding: '1rem 1.25rem' }}>
        <div className="search-input-wrap">
          <Search size={18} className="text-muted" />
          <input
            type="text"
            className="search-input"
            placeholder={t(
              'Tìm kiếm theo nội dung câu hỏi, đáp án hoặc giải thích...',
              'Search by question text, options, or explanation...'
            )}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSearchTerm('')}
            >
              {t('Xóa lọc', 'Clear Filter')}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card text-center">
          {t('Đang tải danh sách câu hỏi...', 'Loading questions...')}
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted mb-4">
            {questions.length === 0
              ? t('Môn học này chưa có câu hỏi nào.', 'This subject has no questions yet.')
              : t('Không tìm thấy câu hỏi nào khớp với từ khóa.', 'No questions match your search.')}
          </p>
          {questions.length === 0 && (
            <button
              className="btn"
              onClick={() => setQuestionModal({ open: true, question: null })}
            >
              <Plus size={18} /> {t('Thêm câu hỏi đầu tiên', 'Add First Question')}
            </button>
          )}
        </div>
      ) : (
        <div className="question-blocks-list">
          {filteredQuestions.map((q, index) => (
            <article key={q._id || q.id} className="card question-block">
              <div className="flex-between mb-4" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <span className="question-badge">
                    {t('Câu', 'Question')} {index + 1}
                  </span>
                  <span
                    style={{
                      fontSize: '1.08rem',
                      fontWeight: 700,
                      lineHeight: 1.55,
                    }}
                  >
                    <FormattedContent text={q.text} />
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuestionModal({ open: true, question: q })}
                  >
                    <Pencil size={15} /> {t('Sửa', 'Edit')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setDeleteTarget(q)}
                  >
                    <Trash2 size={15} /> {t('Xóa', 'Delete')}
                  </button>
                </div>
              </div>

              <div className="question-block-options">
                {q.options.map((opt, optIdx) => {
                  const letter = getOptionLetter(opt, optIdx);
                  const isCorrect = q.correctAnswers.includes(letter);
                  return (
                    <div
                      key={optIdx}
                      className={`option disabled ${isCorrect ? 'correct' : ''}`}
                      style={{ cursor: 'default', marginBottom: '0.5rem', padding: '0.7rem 0.95rem' }}
                    >
                      {isCorrect && (
                        <CheckCircle2
                          size={18}
                          style={{
                            color: 'var(--success)',
                            marginRight: '0.65rem',
                            marginTop: '0.2rem',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <FormattedContent text={opt} isOption={true} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="explanation" style={{ marginTop: '0.9rem' }}>
                  <strong>{t('Giải thích:', 'Explanation:')}</strong>
                  <div style={{ marginTop: '0.35rem' }}>
                    <FormattedContent text={q.explanation} />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {questionModal.open && (
        <QuestionModal
          key={questionModal.question?._id || questionModal.question?.id || 'new'}
          isOpen={questionModal.open}
          question={questionModal.question}
          onSubmit={handleSaveQuestion}
          onClose={() => setQuestionModal({ open: false, question: null })}
        />
      )}

      <PopupModal
        isOpen={!!deleteTarget}
        mode="confirm"
        variant="danger"
        title={t('Xác nhận xóa câu hỏi', 'Confirm Delete Question')}
        message={t(
          'Bạn có chắc chắn muốn xóa câu hỏi này? Hành động này không thể hoàn tác.',
          'Are you sure you want to delete this question? This action cannot be undone.'
        )}
        confirmLabel={t('Xóa câu hỏi', 'Delete Question')}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <PopupModal
        isOpen={statusPopup.open}
        mode="status"
        variant="success"
        title={statusPopup.title}
        message={statusPopup.message}
        onClose={() => setStatusPopup({ open: false, title: '', message: '' })}
      />
    </div>
  );
}
