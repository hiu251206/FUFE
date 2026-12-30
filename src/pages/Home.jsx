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
  Search,
  X,
} from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getSubjectCode } from '../utils/examHelpers';
import SubjectModal from '../components/common/SubjectModal';
import PopupModal from '../components/common/PopupModal';

const ALL_MODES = [
  {
    path: '/study',
    titleVi: 'Tự học',
    titleEn: 'Study Mode',
    pastelClass: 'pastel-mint',
    Icon: BookOpen,
  },
  {
    path: '/review',
    titleVi: 'Ôn tập câu sai & Đánh dấu',
    titleEn: 'Review Wrong & Bookmarked',
    pastelClass: 'pastel-rose',
    Icon: BookmarkCheck,
  },
  {
    path: '/practice-fixed',
    titleVi: 'Luyện đề',
    titleEn: 'Fixed Practice',
    pastelClass: 'pastel-peach',
    Icon: Target,
  },
  {
    path: '/practice-untimed',
    titleVi: 'Luyện không giới hạn',
    titleEn: 'Untimed Practice',
    pastelClass: 'pastel-sky',
    Icon: InfinityIcon,
  },
  {
    path: '/practice-random',
    titleVi: 'Đề ngẫu nhiên',
    titleEn: 'Random Practice',
    pastelClass: 'pastel-butter',
    Icon: Shuffle,
  },
];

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
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth();
  const { t } = useLanguage();

  const [openMenu, setOpenMenu] = useState(null); // { id, top, right }
  const [subjectModal, setSubjectModal] = useState({ open: false, mode: 'create', subject: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusPopup, setStatusPopup] = useState({ open: false, title: '', message: '' });
  const [authPromptRoute, setAuthPromptRoute] = useState(null);
  const [subjectSearch, setSubjectSearch] = useState('');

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
        title: t('Đã thêm môn học mới', 'Subject Added'),
        message: t(
          `Môn "${name}" (${examQuestionCount} câu / ${examDurationMinutes} phút) đã được tạo thành công.`,
          `Subject "${name}" (${examQuestionCount} questions / ${examDurationMinutes} mins) has been created.`
        ),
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
        title: t('Đã cập nhật môn học', 'Subject Updated'),
        message: t(
          `Đã lưu "${code ? `${code} - ` : ''}${name}" (${examQuestionCount} câu / ${examDurationMinutes} phút).`,
          `Saved "${code ? `${code} - ` : ''}${name}" (${examQuestionCount} questions / ${examDurationMinutes} mins).`
        ),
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
        title: t('Đã xóa môn học', 'Subject Deleted'),
        message: t(
          `Môn "${deletedName}" cùng toàn bộ câu hỏi liên quan đã được xóa thành công.`,
          `Subject "${deletedName}" and all its questions have been deleted.`
        ),
      });
    } finally {
      setDeleting(false);
    }
  };

  const openMenuSubject = openMenu ? subjects.find((s) => s._id === openMenu.id) : null;

  const filteredSubjects = subjects.filter((s) => {
    const q = subjectSearch.trim().toLowerCase();
    if (!q) return true;
    const code = (s.code || getSubjectCode(s.name)).toLowerCase();
    const name = (s.name || '').toLowerCase();
    return code.includes(q) || name.includes(q);
  });

  const handleProtectedNavigate = (targetPath) => {
    if (!isAuthenticated) {
      setAuthPromptRoute(targetPath);
      return;
    }
    navigate(targetPath);
  };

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
            <strong>
              {t('Convex chưa có đủ dữ liệu môn học / câu hỏi.', 'Convex database needs initial data.')}
            </strong>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>
              {t(
                'Nhấn nút bên cạnh để nạp hoặc bổ sung đầy đủ 6 môn học và bộ câu hỏi lên Convex.',
                'Click the button to seed all 6 subjects and questions to Convex.'
              )}
            </p>
          </div>
          <button className="btn" onClick={seedDatabase} disabled={seeding}>
            <Database size={18} />
            {seeding ? t('Đang nạp dữ liệu...', 'Seeding data...') : t('Nạp dữ liệu lên Convex', 'Seed Data to Convex')}
          </button>
        </div>
      )}

      <div className="home-equal-split">
        {/* Cột trái: Danh sách môn học + CRUD */}
        <section className={`card home-panel ${openMenu ? 'has-open-menu' : ''}`}>
          <div className="notebook-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <NotebookPen size={19} style={{ color: 'var(--primary)' }} />
              <strong>{t('1. Chọn môn học', '1. Select Subject')}</strong>
            </div>
            {isAdmin ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSubjectModal({ open: true, mode: 'create', subject: null })}
              >
                <Plus size={15} /> {t('Thêm môn', 'Add Subject')}
              </button>
            ) : (
              <div className="subject-search-compact">
                <Search size={14} className="text-muted" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder={t('Tìm mã hoặc tên môn...', 'Search code or subject...')}
                  value={subjectSearch}
                  onChange={(e) => setSubjectSearch(e.target.value)}
                />
                {subjectSearch && (
                  <button
                    type="button"
                    className="eye-toggle-btn"
                    onClick={() => setSubjectSearch('')}
                    aria-label="Xóa tìm kiếm"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="panel-list" onScroll={() => openMenu && setOpenMenu(null)}>
            {filteredSubjects.length === 0 ? (
              <div className="text-center text-muted" style={{ padding: '2rem 0.5rem' }}>
                {subjects.length === 0
                  ? t('Chưa có môn học nào.', 'No subjects yet.')
                  : t('Không tìm thấy môn học phù hợp.', 'No matching subjects found.')}
              </div>
            ) : (
              filteredSubjects.map((subject) => {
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
                      {subject.code || getSubjectCode(subject.name)}
                    </span>
                    <div className="panel-item-content">
                      <div className="panel-item-title">{subject.name}</div>
                    </div>

                    <span className="subject-count-pill">
                      {subject.questionCount ?? 0} {t('câu', 'questions')}
                    </span>

                    {isAdmin && (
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
                    )}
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
              <strong>{t('2. Chọn chế độ', '2. Select Mode')}</strong>
            </div>
            <button
              type="button"
              className="btn btn-pastel-amber btn-sm"
              onClick={() => handleProtectedNavigate('/analytics')}
            >
              <BarChart3 size={15} /> {t('Lịch sử & Thống kê', 'History & Stats')}
            </button>
          </div>

          <div className="panel-list">
            {ALL_MODES.map(({ path, titleVi, titleEn, pastelClass, Icon }) => (
              <button
                key={path}
                type="button"
                className="panel-item-btn"
                onClick={() => handleProtectedNavigate(path)}
              >
                <span className={`panel-icon-badge ${pastelClass}`}>
                  <Icon size={18} />
                </span>
                <div className="panel-item-content">
                  <div className="panel-item-title">{t(titleVi, titleEn)}</div>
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
            <FileText size={15} /> {t('Quản lý câu hỏi', 'Manage Questions')}
          </button>
          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setOpenMenu(null);
              setSubjectModal({ open: true, mode: 'edit', subject: openMenuSubject });
            }}
          >
            <Pencil size={15} /> {t('Chỉnh sửa môn học', 'Edit Subject')}
          </button>
          <button
            type="button"
            className="dropdown-item danger"
            onClick={() => {
              setOpenMenu(null);
              setDeleteTarget(openMenuSubject);
            }}
          >
            <Trash2 size={15} /> {t('Xóa môn học', 'Delete Subject')}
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
              ? subjectModal.subject.code || getSubjectCode(subjectModal.subject.name)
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
        title={t('Xác nhận xóa môn học', 'Confirm Delete Subject')}
        message={
          deleteTarget
            ? t(
                `Bạn có chắc chắn muốn xóa môn "${deleteTarget.name}"? Toàn bộ câu hỏi thuộc môn này cũng sẽ bị xóa.`,
                `Are you sure you want to delete "${deleteTarget.name}"? All questions in this subject will also be deleted.`
              )
            : ''
        }
        confirmLabel={t('Xóa môn học', 'Delete Subject')}
        cancelLabel={t('Hủy', 'Cancel')}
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

      <PopupModal
        isOpen={!!authPromptRoute}
        mode="confirm"
        variant="success"
        title={t('Bạn chưa đăng nhập', 'Sign In Required')}
        message={t(
          'Bạn chưa đăng nhập. Hãy đăng nhập để sử dụng tính năng này và lưu tiến độ bài làm.',
          'You are not signed in. Please sign in to use this feature and save your progress.'
        )}
        confirmLabel={t('Đăng nhập / Đăng ký', 'Sign In / Sign Up')}
        cancelLabel={t('Để sau', 'Later')}
        onConfirm={() => {
          const target = authPromptRoute;
          setAuthPromptRoute(null);
          openAuthModal(target);
        }}
        onClose={() => setAuthPromptRoute(null)}
      />
    </div>
  );
}
