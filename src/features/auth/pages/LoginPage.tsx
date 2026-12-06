import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import iconEye from '../../../assets/figma/icon-eye.svg';
import { AlertBanner } from '../../../components/StateViews';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { ApiError } from '../../../types/api';
import { isValidEmail } from '../../../utils/validation';
import { AuthSplitLayout } from '../components/AuthSplitLayout';

export function LoginPage() {
  const { login, consumePostLoginRedirect } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showForgotNote, setShowForgotNote] = useState(false);

  const fromState = (location.state as { from?: string } | null)?.from;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (!password) {
      setErrorMessage('Vui lòng nhập mật khẩu.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      showToast(`Chào mừng trở lại, ${user.fullName || user.email}!`, 'success');
      if (fromState) {
        navigate(fromState, { replace: true });
      } else if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(consumePostLoginRedirect(), { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Đăng nhập thất bại. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout>
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              lineHeight: '14px',
              color: 'var(--pink-300)',
            }}
          >
            TÀI KHOẢN
          </span>
          <h2
            style={{
              margin: 0,
              fontSize: 32,
              fontWeight: 700,
              lineHeight: '42px',
              color: 'var(--text-primary)',
            }}
          >
            Chào mừng trở lại
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: '18px',
              color: 'var(--text-secondary)',
            }}
          >
            Đăng nhập để đặt vé và theo dõi đơn hàng.
          </p>
        </div>

        {errorMessage && (
          <AlertBanner variant="error" title="Không thể đăng nhập" description={errorMessage} />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div>
            <label htmlFor="login-email" className="field-label">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="field-input"
              placeholder="ban@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="login-password" className="field-label">
              Mật khẩu
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="field-input"
                style={{ paddingRight: 42 }}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  opacity: showPassword ? 1 : 0.75,
                }}
              >
                <img src={iconEye} alt="" width={17} height={17} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setShowForgotNote((v) => !v)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--pink-300)',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Quên mật khẩu?
            </button>
          </div>

          {showForgotNote && (
            <AlertBanner
              variant="info"
              title="Hỗ trợ khôi phục mật khẩu"
              description="Vui lòng liên hệ bộ phận hỗ trợ của nhịp. để được cấp lại mật khẩu tài khoản."
            />
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
          style={{ width: '100%', padding: '14px 16px' }}
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>

        <p
          style={{
            margin: 0,
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--text-secondary)',
          }}
        >
          Mới đến nhịp.?{' '}
          <Link to="/register" style={{ color: 'var(--pink-300)', fontWeight: 600 }}>
            Đăng ký tài khoản
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}
