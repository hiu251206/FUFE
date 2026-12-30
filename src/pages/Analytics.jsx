import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Trash2,
  BarChart3,
  Award,
  CheckCircle,
  Calendar,
  Clock,
} from 'lucide-react';
import { useSubject } from '../contexts/SubjectContext';
import { useLanguage } from '../contexts/LanguageContext';
import PopupModal from '../components/common/PopupModal';

function formatDateKey(ts) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDuration(seconds, lang) {
  if (!seconds && seconds !== 0) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const minUnit = lang === 'en' ? 'm' : 'p';
  return `${mins}${minUnit} ${String(secs).padStart(2, '0')}s`;
}

function formatDateTime(ts, lang) {
  return new Date(ts).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Analytics() {
  const navigate = useNavigate();
  const { examHistory, clearExamHistory } = useSubject();
  const { lang, t } = useLanguage();
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearedPopup, setClearedPopup] = useState(false);
  const [todayTs] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  });

  const stats = useMemo(() => {
    if (!examHistory || examHistory.length === 0) {
      return {
        totalAttempts: 0,
        avgPercent: 0,
        totalQuestions: 0,
        activeDays: 0,
      };
    }

    let sumPercent = 0;
    let totalQuestions = 0;
    const days = new Set();

    examHistory.forEach((item) => {
      const pct = item.totalCount > 0 ? (item.correctCount / item.totalCount) * 100 : 0;
      sumPercent += pct;
      totalQuestions += item.totalCount;
      days.add(formatDateKey(item.createdAt));
    });

    return {
      totalAttempts: examHistory.length,
      avgPercent: Math.round(sumPercent / examHistory.length),
      totalQuestions,
      activeDays: days.size,
    };
  }, [examHistory]);

  // 12-week (84 days) heatmap ending today
  const heatmapWeeks = useMemo(() => {
    const countsByDay = {};
    examHistory.forEach((item) => {
      const key = formatDateKey(item.createdAt);
      countsByDay[key] = (countsByDay[key] || 0) + 1;
    });

    const today = new Date(todayTs);
    const totalDays = 84;
    const daysList = [];

    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = formatDateKey(d.getTime());
      const count = countsByDay[key] || 0;
      let level = 0;
      if (count >= 5) level = 4;
      else if (count >= 3) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      daysList.push({
        key,
        label: d.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN'),
        count,
        level,
      });
    }

    const weeks = [];
    for (let w = 0; w < daysList.length; w += 7) {
      weeks.push(daysList.slice(w, w + 7));
    }
    return weeks;
  }, [examHistory, todayTs, lang]);

  const recentChartData = useMemo(() => {
    return [...examHistory]
      .slice(0, 10)
      .reverse()
      .map((item) => ({
        id: item._id,
        percent: item.totalCount > 0 ? Math.round((item.correctCount / item.totalCount) * 100) : 0,
        label: item.mode,
        subject: item.subjectName,
        date: new Date(item.createdAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', {
          day: '2-digit',
          month: '2-digit',
        }),
      }));
  }, [examHistory, lang]);

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      await clearExamHistory();
      setConfirmClear(false);
      setClearedPopup(true);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div>
      <div className="flex-between mb-4 sticky-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={18} /> {t('Quay lại', 'Back')}
          </button>
          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
            {t('Lịch sử & Thống kê', 'History & Stats')}
          </div>
        </div>

        {examHistory.length > 0 && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={15} /> {t('Xóa lịch sử', 'Clear History')}
          </button>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="stats-kpi-grid mb-4">
        <div className="card kpi-card">
          <span className="panel-icon-badge pastel-mint">
            <BarChart3 size={20} />
          </span>
          <div>
            <div className="kpi-value">{stats.totalAttempts}</div>
            <div className="kpi-label">{t('Lần làm bài', 'Attempts')}</div>
          </div>
        </div>

        <div className="card kpi-card">
          <span className="panel-icon-badge pastel-butter">
            <Award size={20} />
          </span>
          <div>
            <div className="kpi-value">{stats.avgPercent}%</div>
            <div className="kpi-label">{t('Điểm trung bình', 'Avg Score')}</div>
          </div>
        </div>

        <div className="card kpi-card">
          <span className="panel-icon-badge pastel-sky">
            <CheckCircle size={20} />
          </span>
          <div>
            <div className="kpi-value">{stats.totalQuestions}</div>
            <div className="kpi-label">{t('Câu đã luyện', 'Questions Practiced')}</div>
          </div>
        </div>

        <div className="card kpi-card">
          <span className="panel-icon-badge pastel-lavender">
            <Calendar size={20} />
          </span>
          <div>
            <div className="kpi-value">{stats.activeDays}</div>
            <div className="kpi-label">{t('Ngày hoạt động', 'Active Days')}</div>
          </div>
        </div>
      </div>

      {/* Heatmap & Bar Chart */}
      <div className="analytics-charts-grid mb-4">
        <section className="card" style={{ marginBottom: 0 }}>
          <div className="flex-between mb-4">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              {t('Tần suất luyện tập (12 tuần gần đây)', 'Practice Frequency (Last 12 Weeks)')}
            </h2>
            <div className="heatmap-legend">
              <span>{t('Ít', 'Less')}</span>
              <span className="heatmap-cell level-0" />
              <span className="heatmap-cell level-1" />
              <span className="heatmap-cell level-2" />
              <span className="heatmap-cell level-3" />
              <span className="heatmap-cell level-4" />
              <span>{t('Nhiều', 'More')}</span>
            </div>
          </div>

          <div className="heatmap-grid-wrap">
            <div className="heatmap-grid">
              {heatmapWeeks.map((week, wIdx) => (
                <div key={wIdx} className="heatmap-week">
                  {week.map((day) => (
                    <div
                      key={day.key}
                      className={`heatmap-cell level-${day.level}`}
                      title={t(
                        `${day.label}: ${day.count} lần làm bài`,
                        `${day.label}: ${day.count} attempt(s)`
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card" style={{ marginBottom: 0 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem' }}>
            {t('Điểm số 10 lần gần nhất (%)', 'Last 10 Scores (%)')}
          </h2>

          {recentChartData.length === 0 ? (
            <div className="text-center text-muted" style={{ padding: '2.5rem 0' }}>
              {t(
                'Chưa có dữ liệu điểm số. Hãy hoàn thành một bài luyện tập!',
                'No score data yet. Complete a practice exam!'
              )}
            </div>
          ) : (
            <div className="score-bar-chart">
              {recentChartData.map((bar) => (
                <div
                  key={bar.id}
                  className="score-bar-col"
                  title={`${bar.subject} · ${bar.label}: ${bar.percent}%`}
                >
                  <span className="score-bar-pct">{bar.percent}%</span>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill"
                      style={{ height: `${Math.max(bar.percent, 6)}%` }}
                    />
                  </div>
                  <span className="score-bar-date">{bar.date}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* History List */}
      <section className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem' }}>
          {t('Chi tiết các lần làm bài', 'Attempt Details')}
        </h2>

        {examHistory.length === 0 ? (
          <div className="text-center text-muted" style={{ padding: '2rem 0' }}>
            {t('Chưa có lịch sử làm bài nào được ghi nhận.', 'No exam history recorded yet.')}
          </div>
        ) : (
          <div className="history-list">
            {examHistory.map((item) => {
              const pct =
                item.totalCount > 0 ? Math.round((item.correctCount / item.totalCount) * 100) : 0;
              return (
                <div key={item._id} className="history-item">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.subjectName}</div>
                    <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: '0.15rem' }}>
                      {item.mode} · {formatDateTime(item.createdAt, lang)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                    {item.durationSeconds !== undefined && (
                      <span className="text-muted" style={{ fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} /> {formatDuration(item.durationSeconds, lang)}
                      </span>
                    )}
                    <span className={`count-pill ${pct < 50 ? 'pill-danger' : ''}`}>
                      {item.correctCount}/{item.totalCount} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <PopupModal
        isOpen={confirmClear}
        mode="confirm"
        variant="danger"
        title={t('Xác nhận xóa lịch sử', 'Confirm Clear History')}
        message={t(
          'Bạn có chắc chắn muốn xóa toàn bộ lịch sử và dữ liệu thống kê làm bài?',
          'Are you sure you want to delete all exam history and statistics?'
        )}
        confirmLabel={t('Xóa toàn bộ', 'Clear All')}
        loading={clearing}
        onConfirm={handleConfirmClear}
        onClose={() => setConfirmClear(false)}
      />

      <PopupModal
        isOpen={clearedPopup}
        mode="status"
        variant="success"
        title={t('Đã xóa lịch sử', 'History Cleared')}
        message={t(
          'Toàn bộ lịch sử làm bài đã được xóa thành công.',
          'All exam history has been cleared successfully.'
        )}
        onClose={() => setClearedPopup(false)}
      />
    </div>
  );
}
