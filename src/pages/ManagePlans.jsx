import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'convex/react';
import { anyApi } from 'convex/server';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Check,
  X,
  Power,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import PlanModal, { PLAN_FEATURE_OPTIONS } from '../components/common/PlanModal';
import PopupModal from '../components/common/PopupModal';

const DEFAULT_DEMO_PLANS = [
  {
    _id: 'plan-basic',
    code: 'basic',
    nameVi: 'Gói Học & Ôn Tập',
    nameEn: 'Study & Review Plan',
    descriptionVi:
      'Phù hợp cho việc tự học từng câu hỏi và ôn tập lại các câu sai hoặc đã đánh dấu.',
    descriptionEn:
      'Ideal for self-studying questions and reviewing wrong or bookmarked items.',
    priceMonthly: 15000,
    features: {
      study: true,
      review: true,
      fixedPractice: false,
      untimedPractice: false,
      randomPractice: false,
    },
    isPopular: false,
    isActive: true,
    order: 1,
  },
  {
    _id: 'plan-pro',
    code: 'pro',
    nameVi: 'Gói Toàn Diện',
    nameEn: 'All-Access Pro Plan',
    descriptionVi:
      'Mở khóa toàn bộ tính năng tự học, ôn tập và tất cả các chế độ luyện đề thi thử.',
    descriptionEn:
      'Unlocks all study, review, and timed/untimed/random practice exam modes.',
    priceMonthly: 30000,
    features: {
      study: true,
      review: true,
      fixedPractice: true,
      untimedPractice: true,
      randomPractice: true,
    },
    isPopular: true,
    isActive: true,
    order: 2,
  },
];

function formatPrice(amount, lang) {
  const num = Number(amount) || 0;
  if (lang === 'en') {
    return `${num.toLocaleString('en-US')} VND`;
  }
  return `${num.toLocaleString('vi-VN')}đ`;
}

function PlansBoard({ plans, loading, onCreate, onUpdate, onToggleStatus }) {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const [planModal, setPlanModal] = useState({ open: false, mode: 'create', target: null });
  const [statusPopup, setStatusPopup] = useState({ open: false, title: '', message: '' });

  const handleSavePlan = async (formData) => {
    if (planModal.mode === 'create') {
      await onCreate(formData);
      setPlanModal({ open: false, mode: 'create', target: null });
      setStatusPopup({
        open: true,
        title: t('Đã tạo gói dịch vụ', 'Plan Created'),
        message: t(
          `Gói "${formData.nameVi}" đã được thêm thành công.`,
          `Plan "${formData.nameEn}" has been created successfully.`
        ),
      });
    } else if (planModal.target) {
      await onUpdate(planModal.target._id, formData);
      setPlanModal({ open: false, mode: 'create', target: null });
      setStatusPopup({
        open: true,
        title: t('Đã cập nhật gói dịch vụ', 'Plan Updated'),
        message: t(
          `Cấu hình gói "${formData.nameVi}" đã được lưu.`,
          `Configuration for "${formData.nameEn}" has been saved.`
        ),
      });
    }
  };

  const handleToggle = async (plan) => {
    await onToggleStatus(plan._id);
  };

  return (
    <div>
      <div className="flex-between mb-4">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <ArrowLeft size={18} /> {t('Quay lại', 'Back')}
        </button>

        <button
          type="button"
          className="btn"
          onClick={() => setPlanModal({ open: true, mode: 'create', target: null })}
        >
          <Plus size={18} /> {t('Thêm gói mới', 'Add Plan')}
        </button>
      </div>

      {loading ? (
        <div className="card text-center">{t('Đang tải danh sách gói...', 'Loading plans...')}</div>
      ) : (
        <div className="plans-grid">
          {plans.map((plan, idx) => {
            const planName = lang === 'en' ? plan.nameEn : plan.nameVi;
            const planDesc = lang === 'en' ? plan.descriptionEn : plan.descriptionVi;
            const bookTone = plan.isPopular || idx % 2 === 1 ? 'pro' : 'basic';

            return (
              <div
                key={plan._id}
                className={`plan-book-wrap ${!plan.isActive ? 'plan-book-disabled' : ''}`}
              >
                <article
                  className={`plan-book plan-book-${bookTone} ${
                    plan.isPopular ? 'plan-book-popular' : ''
                  }`}
                >
                  <div className="plan-book-spine" aria-hidden="true">
                    <span className="plan-book-spine-code">{plan.code.toUpperCase()}</span>
                  </div>

                  <div className="plan-book-cover">
                    {plan.isPopular && (
                      <div className="plan-book-ribbon">
                        <Sparkles size={12} /> {t('Phổ biến', 'Popular')}
                      </div>
                    )}

                    <div className="plan-book-top">
                      <div
                        className="flex-between"
                        style={{ gap: '0.5rem', alignItems: 'flex-start' }}
                      >
                        <div>
                          <span className="plan-code-tag">{plan.code.toUpperCase()}</span>
                          <h3 className="plan-title">{planName}</h3>
                        </div>

                        <span
                          className={`status-pill ${
                            plan.isActive ? 'status-active' : 'status-disabled'
                          }`}
                        >
                          {plan.isActive ? t('Đang bật', 'Active') : t('Đang tắt', 'Disabled')}
                        </span>
                      </div>

                      <div className="plan-price-row">
                        <span className="plan-price">{formatPrice(plan.priceMonthly, lang)}</span>
                        <span className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                          / {t('tháng', 'month')}
                        </span>
                      </div>

                      {planDesc && <p className="plan-description text-muted">{planDesc}</p>}
                    </div>

                    <div className="plan-features-list">
                      {PLAN_FEATURE_OPTIONS.map((feat) => {
                        const enabled = Boolean(plan.features?.[feat.key]);
                        return (
                          <div
                            key={feat.key}
                            className={`plan-feature-row ${enabled ? 'enabled' : 'locked'}`}
                          >
                            <span
                              className={`plan-feature-icon ${enabled ? 'enabled' : 'locked'}`}
                            >
                              {enabled ? <Check size={14} /> : <X size={14} />}
                            </span>
                            <span>{t(feat.vi, feat.en)}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="plan-card-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => setPlanModal({ open: true, mode: 'edit', target: plan })}
                      >
                        <Pencil size={15} /> {t('Chỉnh sửa', 'Edit')}
                      </button>

                      <button
                        type="button"
                        className={`btn btn-sm ${
                          plan.isActive ? 'btn-danger-outline' : 'btn-secondary'
                        }`}
                        onClick={() => handleToggle(plan)}
                      >
                        <Power size={15} />{' '}
                        {plan.isActive ? t('Tắt gói', 'Disable') : t('Bật gói', 'Enable')}
                      </button>
                    </div>
                  </div>

                  <div className="plan-book-pages-right" aria-hidden="true" />
                  <div className="plan-book-pages-bottom" aria-hidden="true" />
                </article>
              </div>
            );
          })}
        </div>
      )}

      {planModal.open && (
        <PlanModal
          key={planModal.target?._id || 'new-plan'}
          isOpen={planModal.open}
          mode={planModal.mode}
          initialPlan={planModal.target}
          onSubmit={handleSavePlan}
          onClose={() => setPlanModal({ open: false, mode: 'create', target: null })}
        />
      )}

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

function ManagePlansConvex() {
  const plans = useQuery(anyApi.plans.list);
  const ensureDefaults = useMutation(anyApi.plans.ensureDefaults);
  const createPlan = useMutation(anyApi.plans.create);
  const updatePlan = useMutation(anyApi.plans.update);
  const togglePlanStatus = useMutation(anyApi.plans.toggleStatus);
  const seededRef = useRef(false);

  useEffect(() => {
    if (plans && plans.length === 0 && !seededRef.current) {
      seededRef.current = true;
      ensureDefaults().catch(() => {});
    }
  }, [plans, ensureDefaults]);

  return (
    <PlansBoard
      plans={plans || []}
      loading={plans === undefined}
      onCreate={(data) => createPlan(data)}
      onUpdate={(planId, data) => updatePlan({ planId, ...data })}
      onToggleStatus={(planId) => togglePlanStatus({ planId })}
    />
  );
}

function ManagePlansFallback() {
  const [plans, setPlans] = useState(DEFAULT_DEMO_PLANS);

  const handleCreate = async (data) => {
    setPlans((prev) => [
      ...prev,
      {
        _id: `plan-${Date.now()}`,
        ...data,
        order: prev.length + 1,
      },
    ]);
  };

  const handleUpdate = async (planId, data) => {
    setPlans((prev) => prev.map((p) => (p._id === planId ? { ...p, ...data } : p)));
  };

  const handleToggleStatus = async (planId) => {
    setPlans((prev) =>
      prev.map((p) => (p._id === planId ? { ...p, isActive: !p.isActive } : p))
    );
  };

  return (
    <PlansBoard
      plans={plans}
      loading={false}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onToggleStatus={handleToggleStatus}
    />
  );
}

const hasConvex = Boolean(import.meta.env.VITE_CONVEX_URL);

export default function ManagePlans() {
  return hasConvex ? <ManagePlansConvex /> : <ManagePlansFallback />;
}
