import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Target,
  Infinity as InfinityIcon,
  Shuffle,
  Database,
  NotebookPen,
  Compass,
  ChevronRight,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  FileText,
  BookmarkCheck,
  BarChart3,
} from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import SubjectModal from '../components/common/SubjectModal';
import PopupModal from '../components/common/PopupModal';

const ALL_MODES = [
  {
    path: '/study',
    title: 'Chế độ Học (Study Mode)',
    description: 'Làm từng câu, xem đáp án và giải thích ngay lập tức.',
    pastelClass: 'pastel-mint',
    Icon: BookOpen,
  },
  {
    path: '/review',
    title: 'Ôn Câu Sai & Đánh Dấu',
    description: 'Tập trung ôn lại các câu đã đánh dấu hoặc từng trả lời sai.',
    pastelClass: 'pastel-rose',
    Icon: BookmarkCheck,
  },
  {
    path: '/practice-fixed',
    title: 'Luyện Đề (Fixed Practice)',
    description: 'Các đề cố định theo số câu và thời gian thi thật của từng môn.',
    pastelClass: 'pastel-peach',
    Icon: Target,
  },
  {
    path: '/practice-untimed',
    title: 'Luyện Không Giới Hạn',
    description: 'Không tính thời gian, hoàn thành toàn bộ câu hỏi rồi nộp bài.',
    pastelClass: 'pastel-sky',
    Icon: InfinityIcon,
  },
  {
    path: '/practice-random',
    title: 'Đề Ngẫu Nhiên (Random)',
    description: 'Tự chọn số lượng câu hỏi ngẫu nhiên và thời gian làm bài.',
    pastelClass: 'pastel-butter',
    Icon: Shuffle,
  },
];

function getShortCode(name = '') {
  const codeMatch = name.match(/^([A-Z0-9]+c?):/i);
  if (codeMatch) return codeMatch[1].toUpperCase();
  if (name.toLowerCase().includes('software testing')) return 'SWT';
  return name.split(' ')[0].toUpperCase();
}

export default function Home() {
  const navigate = useNavigate();
  const {
    subjects,
    selectedSubjectId,
    setSelectedSubjectId,
    isConvexConnected,
    needsSeed,
    seeding,
    seedDatabase,
    createSubject,
    updateSubject,
    deleteSubject,
  } = useSubject();

  const [openMenu, setOpenMenu] = useState(null); // { id, top, right }
  const [subjectModal, setSubjectModal] = useState({ open: false, mode: 'create', subject: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusPopup, setStatusPopup] = useState({ open: false, title: '', message: '' });

  const activeMenuRef = useRef(null);
  const activeButtonRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;

    const handleClickOutside = (e) => {
      const inMenu = activeMenuRef.current?.contains(e.target);
      const inBtn = activeButtonRef.current?.contains(e.target);
      if (!inMenu && !inBtn) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    const handleScroll = () => setOpenMenu(null);

    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScroll);
    };
  }, [openMenu]);

  const handleSaveSubject = async ({ name, code, examQuestionCount, examDurationMinutes }) => {
    if (subjectModal.mode === 'create') {
      await createSubject(name, code, examQuestionCount, examDurationMinutes);
      setSubjectModal({ open: false, mode: 'create', subject: null });
      setStatusPopup({
        open: true,
        title: 'Đã thêm môn học mới',
        message: `Môn "${name}" (${examQuestionCount} câu / ${examDurationMinutes} phút) đã được tạo thành công.`,
      });
    } else if (subjectModal.subject) {
      await updateSubject(
        subjectModal.subject._id,
        name,
        code,
        examQuestionCount,
        examDurationMinutes
      );
      setSubjectModal({ open: false, mode: 'create', subject: null });
      setStatusPopup({
        open: true,
        title: 'Đã cập nhật môn học',
        message: `Đã lưu "${code ? `${code} - ` : ''}${name}" (${examQuestionCount} câu / ${examDurationMinutes} phút).`,
      });
    }
  };

  const handleConfirmDeleteSubject = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const deletedName = deleteTarget.name;
      await deleteSubject(deleteTarget._id);
      setDeleteTarget(null);
      setStatusPopup({
        open: true,
        title: 'Đã xóa môn học',
        message: `Môn "${deletedName}" cùng toàn bộ câu hỏi liên quan đã được xóa thành công.`,
      });
    } finally {
      setDeleting(false);
    }
  };

  const openMenuSubject = openMenu ? subjects.find((s) => s._id === openMenu.id) : null;

  return (
    <div className="home-viewport-wrap">
      {isConvexConnected && needsSeed && (
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            background: '#f2fbf5',
            borderColor: 'var(--success-border)',
          }}
        >
          <div>
            <strong>Convex chưa có đủ dữ liệu môn học / câu hỏi.</strong>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>
              Nhấn nút bên cạnh để nạp hoặc bổ sung đầy đủ 6 môn học và bộ câu hỏi lên Convex.
            </p>
          </div>
          <button className="btn" onClick={seedDatabase} disabled={seeding}>
            <Database size={18} />
            {seeding ? 'Đang nạp dữ liệu...' : 'Nạp dữ liệu lên Convex'}
          </button>
        </div>
      )}

      <div className="home-equal-split">
        {/* Cột trái: Danh sách môn học + CRUD */}
        <section className={`card home-panel ${openMenu ? 'has-open-menu' : ''}`}>
          <div className="notebook-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <NotebookPen size={19} style={{ color: 'var(--primary)' }} />
              <strong>1. Chọn môn học</strong>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSubjectModal({ open: true, mode: 'create', subject: null })}
            >
              <Plus size={15} /> Thêm môn
            </button>
          </div>

          <div className="panel-list" onScroll={() => openMenu && setOpenMenu(null)}>
            {subjects.length === 0 ? (
              <div className="text-center text-muted" style={{ padding: '2rem 0.5rem' }}>
                Chưa có môn học nào. Hãy bấm <strong>+ Thêm môn</strong> để tạo mới.
              </div>
            ) : (
              subjects.map((subject) => {
                const isSelected = subject._id === selectedSubjectId;
                const isMenuOpen = openMenu?.id === subject._id;

                return (
                  <div
                    key={subject._id}
                    className={`panel-item-btn subject-item-row ${isSelected ? 'active' : ''} ${
                      isMenuOpen ? 'menu-open' : ''
                    }`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedSubjectId(subject._id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSubjectId(subject._id);
                      }
                    }}
                  >
                    <span className="subject-code-tag">
                      {subject.code || getShortCode(subject.name)}
                    </span>
                    <div className="panel-item-content">
                      <div className="panel-item-title">{subject.name}</div>
                    </div>

                    <div className="subject-menu-anchor">
                      <button
                        type="button"
                        ref={isMenuOpen ? activeButtonRef : null}
                        className="subject-dots-inline"
                        aria-label={`Tùy chọn cho ${subject.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isMenuOpen) {
                            setOpenMenu(null);
                          } else {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const openUpwards = rect.bottom + 150 > window.innerHeight;
                            setOpenMenu({
                              id: subject._id,
                              top: openUpwards ? rect.top - 138 : rect.bottom + 6,
                              right: window.innerWidth - rect.right,
                            });
                          }
                        }}
                      >
                        <MoreVertical size={17} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Cột phải: Danh sách chế độ học */}
        <section className="card home-panel">
          <div className="notebook-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={19} style={{ color: 'var(--primary)' }} />
              <strong>2. Chọn chế độ luyện tập</strong>
            </div>
            <button
              type="button"
              className="btn btn-pastel-amber btn-sm"
              onClick={() => navigate('/analytics')}
            >
              <BarChart3 size={15} /> Lịch sử & Thống kê
            </button>
          </div>

          <div className="panel-list">
            {ALL_MODES.map(({ path, title, description, pastelClass, Icon }) => (
              <button
                key={path}
                type="button"
                className="panel-item-btn"
                onClick={() => navigate(path)}
              >
                <span className={`panel-icon-badge ${pastelClass}`}>
                  <Icon size={18} />
                </span>
                <div className="panel-item-content">
                  <div className="panel-item-title">{title}</div>
                  <div className="panel-item-desc">{description}</div>
                </div>
                <ChevronRight size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {openMenu && openMenuSubject && (
        <div
          ref={activeMenuRef}
          className="subject-dropdown-menu subject-dropdown-fixed"
          style={{ top: `${openMenu.top}px`, right: `${openMenu.right}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setOpenMenu(null);
              setSelectedSubjectId(openMenuSubject._id);
              navigate('/manage-questions');
            }}
          >
            <FileText size={15} /> Quản lý câu hỏi
          </button>
          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setOpenMenu(null);
              setSubjectModal({ open: true, mode: 'edit', subject: openMenuSubject });
            }}
          >
            <Pencil size={15} /> Chỉnh sửa môn học
          </button>
          <button
            type="button"
            className="dropdown-item danger"
            onClick={() => {
              setOpenMenu(null);
              setDeleteTarget(openMenuSubject);
            }}
          >
            <Trash2 size={15} /> Xóa môn học
          </button>
        </div>
      )}

      {subjectModal.open && (
        <SubjectModal
          key={subjectModal.subject?._id || 'new-subject'}
          isOpen={subjectModal.open}
          mode={subjectModal.mode}
          initialName={subjectModal.subject?.name || ''}
          initialCode={
            subjectModal.subject
              ? subjectModal.subject.code || getShortCode(subjectModal.subject.name)
              : ''
          }
          initialExamQuestionCount={subjectModal.subject?.examQuestionCount ?? 60}
          initialExamDurationMinutes={
            subjectModal.subject?.examDurationMinutes ??
            subjectModal.subject?.examQuestionCount ??
            60
          }
          onSubmit={handleSaveSubject}
          onClose={() => setSubjectModal({ open: false, mode: 'create', subject: null })}
        />
      )}

      <PopupModal
        isOpen={!!deleteTarget}
        mode="confirm"
        variant="danger"
        title="Xác nhận xóa môn học"
        message={
          deleteTarget
            ? `Bạn có chắc chắn muốn xóa môn "${deleteTarget.name}"? Toàn bộ câu hỏi thuộc môn này cũng sẽ bị xóa.`
            : ''
        }
        confirmLabel="Xóa môn học"
        loading={deleting}
        onConfirm={handleConfirmDeleteSubject}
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
