import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.7 7.6l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5c-3.7 0-6.9 2.1-8.3 5.1z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-3.1 0-5.7-2.1-6.6-4.9l-3.2 2.5c1.5 3.6 5.1 6.2 9.8 6.2z"
      />
      <path
        fill="#4285F4"
        d="M21.1 12.3c0-.7-.1-1.3-.2-1.9H12v3.9h5.4c-.3 1.4-1.1 2.5-2.1 3.2l3 2.4c1.8-1.6 2.8-4.1 2.8-7.6z"
      />
    </svg>
  );
}

export default function AuthModal() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    authModalOpen,
    authRedirectTo,
    closeAuthModal,
    signInWithPassword,
    signUpWithPassword,
    verifyOtp,
    signInWithGoogle,
  } = useAuth();

  const [tab, setTab] = useState('login');
  const [step, setStep] = useState('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!authModalOpen) return null;

  const handleClose = () => {
    if (submitting) return;
    setStep('form');
    setError('');
    setOtpCode('');
    closeAuthModal();
  };

  const finishAuthSuccess = () => {
    const target = authRedirectTo;
    setStep('form');
    setError('');
    setOtpCode('');
    closeAuthModal();
    if (target) {
      navigate(target);
    }
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setStep('form');
    setError('');
    setOtpCode('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(
        t('Vui lòng nhập đầy đủ email và mật khẩu.', 'Please enter both email and password.')
      );
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await signInWithPassword(email, password);
      finishAuthSuccess();
    } catch (err) {
      setError(
        err?.message ||
          t('Email hoặc mật khẩu không chính xác.', 'Invalid email or password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError(
        t('Vui lòng điền đầy đủ thông tin đăng ký.', 'Please fill in all registration fields.')
      );
      return;
    }
    if (password.length < 6) {
      setError(
        t('Mật khẩu cần có ít nhất 6 ký tự.', 'Password must be at least 6 characters.')
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(t('Mật khẩu xác nhận không khớp.', 'Passwords do not match.'));
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await signUpWithPassword({ name, email, password });
      setStep('otp');
      setResendCooldown(60);
    } catch (err) {
      setError(
        err?.message ||
          t(
            'Không thể đăng ký. Email có thể đã được sử dụng.',
            'Unable to sign up. This email may already be in use.'
          )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpCode.trim().length < 6) {
      setError(t('Vui lòng nhập đủ 6 chữ số mã OTP.', 'Please enter the 6-digit OTP code.'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await verifyOtp({ email, name, code: otpCode });
      finishAuthSuccess();
    } catch (err) {
      setError(
        err?.message || t('Mã OTP không đúng hoặc đã hết hạn.', 'Invalid or expired OTP code.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    try {
      await signUpWithPassword({ name, email, password });
      setResendCooldown(60);
    } catch (err) {
      setError(err?.message || t('Không thể gửi lại mã OTP.', 'Unable to resend OTP code.'));
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInWithGoogle();
      finishAuthSuccess();
    } catch (err) {
      setError(err?.message || t('Không thể đăng nhập bằng Google.', 'Google sign-in failed.'));
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '460px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="flex-between mb-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="brand-icon" style={{ width: '36px', height: '36px' }}>
              <img src="/logo.jpg" alt="FUFE" className="brand-logo-img" />
            </span>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, lineHeight: 1.2 }}>
                FUFE Study Notebook
              </h2>
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>
                {t('Đăng nhập để học và lưu tiến độ', 'Sign in to study and save progress')}
              </p>
            </div>
          </div>

          {!submitting && (
            <button className="btn-close" onClick={handleClose} type="button">
              <X size={20} />
            </button>
          )}
        </div>

        {step === 'otp' ? (
          <form onSubmit={handleVerifyOtp} className="auth-form">
            <div style={{ textAlign: 'center', marginBottom: '1.15rem' }}>
              <span
                className="panel-icon-badge pastel-mint"
                style={{ width: '48px', height: '48px', margin: '0 auto 0.65rem' }}
              >
                <KeyRound size={22} />
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {t('Xác thực mã OTP', 'Verify OTP Code')}
              </h3>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.3rem' }}>
                {t('Mã xác thực 6 chữ số đã được gửi tới', 'A 6-digit verification code was sent to')}{' '}
                <strong>{email}</strong>
              </p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="otp-code-input">
                {t('Nhập mã OTP', 'Enter OTP Code')}
              </label>
              <input
                id="otp-code-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="form-input otp-input"
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                autoFocus
              />
            </div>

            {error && <p className="form-error mb-4">{error}</p>}

            <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
              {submitting
                ? t('Đang xác thực...', 'Verifying...')
                : t('Xác thực & Hoàn tất', 'Verify & Complete')}
            </button>

            <div className="flex-between mt-4" style={{ fontSize: '0.86rem' }}>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setStep('form');
                  setError('');
                }}
              >
                ← {t('Đổi email khác', 'Use another email')}
              </button>
              <button
                type="button"
                className="link-btn"
                disabled={resendCooldown > 0}
                onClick={handleResendOtp}
                style={{ opacity: resendCooldown > 0 ? 0.5 : 1 }}
              >
                {resendCooldown > 0
                  ? t(`Gửi lại sau ${resendCooldown}s`, `Resend in ${resendCooldown}s`)
                  : t('Gửi lại mã OTP', 'Resend OTP')}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
                onClick={() => switchTab('login')}
              >
                {t('Đăng nhập', 'Sign In')}
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
                onClick={() => switchTab('register')}
              >
                {t('Đăng ký', 'Sign Up')}
              </button>
            </div>

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="auth-form">
                <div className="form-group">
                  <label className="form-label" htmlFor="login-email">
                    Email
                  </label>
                  <div className="input-icon-wrap">
                    <Mail size={17} className="text-muted" />
                    <input
                      id="login-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">
                    {t('Mật khẩu', 'Password')}
                  </label>
                  <div className="input-icon-wrap">
                    <Lock size={17} className="text-muted" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="eye-toggle-btn"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={t('Hiện/ẩn mật khẩu', 'Show/hide password')}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {error && <p className="form-error mb-4">{error}</p>}

                <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                  {submitting ? t('Đang đăng nhập...', 'Signing in...') : t('Đăng nhập', 'Sign In')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="auth-form">
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-name">
                    {t('Họ và tên', 'Full Name')}
                  </label>
                  <div className="input-icon-wrap">
                    <User size={17} className="text-muted" />
                    <input
                      id="reg-name"
                      type="text"
                      placeholder={t('Nguyễn Văn A', 'John Doe')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-email">
                    {t('Email (nhận mã OTP)', 'Email (for OTP)')}
                  </label>
                  <div className="input-icon-wrap">
                    <Mail size={17} className="text-muted" />
                    <input
                      id="reg-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-password">
                    {t('Mật khẩu', 'Password')}
                  </label>
                  <div className="input-icon-wrap">
                    <Lock size={17} className="text-muted" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('Ít nhất 6 ký tự', 'At least 6 characters')}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="eye-toggle-btn"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={t('Hiện/ẩn mật khẩu', 'Show/hide password')}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-confirm-password">
                    {t('Xác nhận mật khẩu', 'Confirm Password')}
                  </label>
                  <div className="input-icon-wrap">
                    <Lock size={17} className="text-muted" />
                    <input
                      id="reg-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('Nhập lại mật khẩu', 'Re-enter password')}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                {error && <p className="form-error mb-4">{error}</p>}

                <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                  {submitting
                    ? t('Đang gửi mã OTP...', 'Sending OTP...')
                    : t('Đăng ký & Gửi mã OTP', 'Sign Up & Send OTP')}
                </button>
              </form>
            )}

            <div className="auth-divider">
              <span>{t('hoặc', 'or')}</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary google-auth-btn"
              onClick={handleGoogleLogin}
            >
              <GoogleIcon />
              {t('Tiếp tục với Google', 'Continue with Google')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
