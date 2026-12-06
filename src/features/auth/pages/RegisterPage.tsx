import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import iconEye from '../../../assets/figma/icon-eye.svg';
import { AlertBanner } from '../../../components/StateViews';
import { useToast } from '../../../hooks/useToast';
import { authService } from '../../../services/authService';
import { ApiError } from '../../../types/api';
import type { RegisterPendingErrorData } from '../../../types/auth';
import { isValidEmail, isValidRegisterPhone } from '../../../utils/validation';
import { AuthSplitLayout } from '../components/AuthSplitLayout';

export const PENDING_REG_STORAGE_KEY = 'nhip_pending_registration';

export interface PendingRegistrationState {
  registrationId: string;
  email: string;
  expiresAtIso: string;
  resendAvailableAtIso: string;
  deliveryWarning?: string;
}

export function savePendingRegistration(state: PendingRegistrationState): void {
  try {
    sessionStorage.setItem(PENDING_REG_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const transitionToOtp = (
    data: { registrationId: string; expiresIn: number; resendAfter: number },
    trimmedEmail: string,
    deliveryWarning?: string
  ) => {
    const now = Date.now();
    const state: PendingRegistrationState = {
      registrationId: data.registrationId,
      email: trimmedEmail,
      expiresAtIso: new Date(now + Math.max(0, data.expiresIn) * 1000).toISOString(),
      resendAvailableAtIso: new Date(
        now + Math.max(0, data.resendAfter) * 1000
      ).toISOString(),
      deliveryWarning,
    };
    savePendingRegistration(state);
    navigate('/verify-otp', { state });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const cleanPhone = phone.replace(/\s+/g, '');

    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!isValidRegisterPhone(cleanPhone)) {
      setErrorMessage('Số điện thoại phải gồm 10–11 chữ số.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.register({
        email: trimmedEmail,
        password,
        fullName: fullName.trim() || undefined,
        phone: cleanPhone,
      });
      showToast('Đã gửi mã OTP 6 chữ số đến email của bạn.', 'success');
      transitionToOtp(res, trimmedEmail);
    } catch (err) {
      if (err instanceof ApiError) {
        const pendingData = err.data as Partial<RegisterPendingErrorData> | undefined;
        if (
          err.statusCode === 409 &&
          err.code === 'REGISTRATION_PENDING' &&
          pendingData?.registrationId
        ) {
          showToast(
            'Email này đang chờ xác minh OTP. Đã chuyển bạn tới bước nhập mã.',
            'info'
          );
          transitionToOtp(
            {
              registrationId: pendingData.registrationId,
              expiresIn: pendingData.expiresIn ?? 300,
              resendAfter: pendingData.resendAfter ?? 30,
            },
            trimmedEmail
          );
          return;
        }

        if (
          err.statusCode === 503 &&
          err.code === 'EMAIL_DELIVERY_UNAVAILABLE' &&
          pendingData?.registrationId
        ) {
          transitionToOtp(
            {
              registrationId: pendingData.registrationId,
              expiresIn: pendingData.expiresIn ?? 300,
              resendAfter: pendingData.resendAfter ?? 0,
            },
            trimmedEmail,
            'Hệ thống tạm thời chưa gửi được email OTP. Bạn có thể bấm "Gửi lại mã OTP" để thử lại.'
          );
          return;
        }

        setErrorMessage(err.message);
      } else {
        setErrorMessage('Không thể đăng ký tài khoản. Vui lòng thử lại.');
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
            TÀI KHOẢN &nbsp;/&nbsp; BƯỚC 01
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
            Tạo tài khoản
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: '18px',
              color: 'var(--text-secondary)',
            }}
          >
            Mở tài khoản để không bỏ lỡ sự kiện yêu thích.
          </p>
        </div>

        {errorMessage && (
          <AlertBanner variant="error" title="Đăng ký chưa thành công" description={errorMessage} />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div>
            <label htmlFor="reg-fullname" className="field-label">
              Họ tên
            </label>
            <input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              className="field-input"
              placeholder="Nguyễn Minh An"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="field-label">
              Email
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-phone" className="field-label">
              Số điện thoại
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              className="field-input"
              placeholder="Nhập số điện thoại 10–11 số"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="field-label">
              Mật khẩu
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="field-input"
                style={{ paddingRight: 42 }}
                placeholder="Tạo mật khẩu (tối thiểu 6 ký tự)"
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
                }}
              >
                <img src={iconEye} alt="" width={17} height={17} />
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
          style={{ width: '100%', padding: '14px 16px' }}
        >
          {isSubmitting ? 'Đang gửi mã OTP...' : 'Đăng ký và nhận mã OTP'}
        </button>

        <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
          Khi đăng ký, bạn đồng ý với Điều khoản sử dụng. Đã có tài khoản?{' '}
          <Link to="/login" style={{ color: 'var(--pink-300)', fontWeight: 600 }}>
            Đăng nhập
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}
