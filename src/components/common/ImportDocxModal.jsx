import { useState } from 'react';
import { Upload, Download, Database, FileText, AlertCircle, X } from 'lucide-react';
import { parseDocxFile } from '../../utils/docxParser';
import { useSubject } from '../../contexts/SubjectContext';
import PopupModal from './PopupModal';

export default function ImportDocxModal({ isOpen, onClose }) {
  const { importSubjectWithQuestions } = useSubject();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [examQuestionCount, setExamQuestionCount] = useState(60);
  const [examDurationMinutes, setExamDurationMinutes] = useState(60);
  const [fileName, setFileName] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successPopup, setSuccessPopup] = useState({ open: false, message: '' });

  if (!isOpen && !successPopup.open) return null;

  const isSubjectInfoReady = code.trim().length > 0 && name.trim().length > 0;

  const resetAndClose = () => {
    setCode('');
    setName('');
    setExamQuestionCount(60);
    setExamDurationMinutes(60);
    setFileName('');
    setParsedQuestions([]);
    setWarnings([]);
    setError('');
    onClose();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isSubjectInfoReady) {
      setError('Vui lòng nhập đầy đủ Mã môn và Tên môn trước khi chọn file .docx.');
      e.target.value = '';
      return;
    }

    if (!file.name.toLowerCase().endsWith('.docx')) {
      setError('Chỉ hỗ trợ định dạng file .docx.');
      return;
    }

    setParsing(true);
    setError('');
    setFileName(file.name);

    try {
      const { questions, warnings: parseWarnings } = await parseDocxFile(file);
      setParsedQuestions(questions);
      setWarnings(parseWarnings);
      if (questions.length === 0) {
        setError(
          'Không tìm thấy câu hỏi nào trong file. Hãy kiểm tra định dạng (Q1., A., B., Answer: ...).'
        );
      }
    } catch (err) {
      setError(err?.message || 'Không thể đọc file .docx.');
      setParsedQuestions([]);
      setWarnings([]);
    } finally {
      setParsing(false);
    }
  };

  const handleDownloadJson = () => {
    if (parsedQuestions.length === 0) return;
    const jsonString = JSON.stringify(parsedQuestions, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeSlug = code.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_') || 'questions';
    a.href = url;
    a.download = `${safeSlug}_questions.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveToSystem = async () => {
    if (!isSubjectInfoReady || parsedQuestions.length === 0) return;
    setSaving(true);
    setError('');
    try {
      const savedCount = parsedQuestions.length;
      const savedName = name.trim();
      const savedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      await importSubjectWithQuestions({
        name: savedName,
        code: savedCode,
        examQuestionCount: qCount,
        examDurationMinutes: dMins,
        questions: parsedQuestions,
      });
      resetAndClose();
      setSuccessPopup({
        open: true,
        message: `Đã lưu môn "${savedCode} - ${savedName}" với ${savedCount} câu hỏi thành công.`,
      });
    } catch (err) {
      setError(err?.message || 'Có lỗi xảy ra khi lưu bộ câu hỏi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div className="modal-overlay" onClick={saving ? undefined : resetAndClose}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '660px', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div className="flex-between mb-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="panel-icon-badge pastel-sky" style={{ width: '38px', height: '38px' }}>
                  <Upload size={19} />
                </span>
                <div>
                  <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
                    Import câu hỏi từ file .docx
                  </h2>
                  <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                    Chuyển đổi .docx sang JSON và lưu thành bộ câu hỏi mới
                  </p>
                </div>
              </div>
              {!saving && (
                <button className="btn-close" onClick={resetAndClose} type="button">
                  <X size={20} />
                </button>
              )}
            </div>

            <div className="import-subject-fields">
              <div className="form-group">
                <label className="form-label" htmlFor="import-code-input">
                  1. Mã môn học <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  id="import-code-input"
                  type="text"
                  className="form-input"
                  placeholder="Ví dụ: SWT301"
                  maxLength={12}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="import-name-input">
                  2. Tên môn học <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  id="import-name-input"
                  type="text"
                  className="form-input"
                  placeholder="Ví dụ: Software Testing"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="import-subject-fields" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="import-exam-count">
                  Số câu / đề thi thật
                </label>
                <input
                  id="import-exam-count"
                  type="number"
                  min={1}
                  max={300}
                  className="form-input"
                  value={examQuestionCount}
                  onChange={(e) => setExamQuestionCount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="import-exam-duration">
                  Thời gian làm (phút)
                </label>
                <input
                  id="import-exam-duration"
                  type="number"
                  min={1}
                  max={300}
                  className="form-input"
                  value={examDurationMinutes}
                  onChange={(e) => setExamDurationMinutes(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">3. Chọn file .docx</label>
              <label
                className={`file-drop-box ${!isSubjectInfoReady ? 'disabled' : ''}`}
              >
                <input
                  type="file"
                  accept=".docx"
                  disabled={!isSubjectInfoReady || parsing || saving}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <FileText size={24} style={{ color: 'var(--primary)' }} />
                {!isSubjectInfoReady ? (
                  <span className="text-muted" style={{ fontSize: '0.88rem' }}>
                    Vui lòng nhập đầy đủ <strong>Mã môn</strong> và <strong>Tên môn</strong> trước khi chọn file
                  </span>
                ) : parsing ? (
                  <span>Đang phân tích file .docx...</span>
                ) : fileName ? (
                  <span>
                    Đã chọn: <strong>{fileName}</strong> (bấm để đổi file khác)
                  </span>
                ) : (
                  <span>Bấm để chọn file .docx từ máy tính</span>
                )}
              </label>
            </div>

            {error && (
              <div className="form-error" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {parsedQuestions.length > 0 && (
              <div className="import-preview-box">
                <div className="flex-between" style={{ marginBottom: '0.6rem' }}>
                  <span className="count-pill">
                    Đã nhận diện: {parsedQuestions.length} câu hỏi
                  </span>
                  {warnings.length > 0 && (
                    <span className="question-wrong-pill">
                      {warnings.length} cảnh báo định dạng
                    </span>
                  )}
                </div>

                {warnings.length > 0 && (
                  <ul className="import-warnings-list">
                    {warnings.slice(0, 4).map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                    {warnings.length > 4 && <li>...và {warnings.length - 4} cảnh báo khác.</li>}
                  </ul>
                )}

                <pre className="code-block" style={{ maxHeight: '190px', overflowY: 'auto', margin: 0 }}>
                  <code>{JSON.stringify(parsedQuestions.slice(0, 3), null, 2)}</code>
                </pre>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '1.25rem',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadJson}
                disabled={parsedQuestions.length === 0 || saving}
              >
                <Download size={16} /> Tải file JSON
              </button>

              <div style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetAndClose}
                  disabled={saving}
                >
                  Đóng
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={handleSaveToSystem}
                  disabled={!isSubjectInfoReady || parsedQuestions.length === 0 || saving}
                >
                  <Database size={16} />
                  {saving ? 'Đang lưu...' : 'Lưu bộ câu hỏi'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <PopupModal
        isOpen={successPopup.open}
        mode="status"
        variant="success"
        title="Import thành công"
        message={successPopup.message}
        onClose={() => setSuccessPopup({ open: false, message: '' })}
      />
    </>
  );
}
