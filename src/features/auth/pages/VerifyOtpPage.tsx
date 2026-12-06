import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner, ConfirmModal, EmptyState } from '../../../components/StateViews';
import { useCountdown } from '../../../hooks/useCountdown';
import { useToast } from '../../../hooks/useToast';
import { authService } from '../../../services/authService';
import { ApiError } from '../../../types/api';
import { getErrorMessageByCode } from '../../../utils/statusMaps';
import { isValidOtp } from '../../../utils/validation';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import {
  PENDING_REG_STORAGE_KEY,
  savePendingRegistration,
  type PendingRegistrationState,
} from './RegisterPage';

function loadPendingState(routeState: unknown): PendingRegistrationState | null {
  if (
    routeState &&
    typeof routeState === 'object' &&
    'registrationId' in routeState
  ) {
    return routeState as PendingRegistrationState;
  }
  try {
    const raw = sessionStorage.getItem(PENDING_REG_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PendingRegistrationState) : null;
  } catch {
    return null;
  }
}

function clearPendingRegistration(): void {
  try {
    sessionStorage.removeItem(PENDING_REG_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [pending, setPending] = useState<PendingRegistrationState | null>(() =>
    loadPendingState(location.state)
  );
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const expiryCountdown = useCountdown(pending?.expiresAtIso);
  const resendCountdown = useCountdown(pending?.resendAvailableAtIso);

  if (!pending) {
    return (
      <AuthSplitLayout>
        <div className="auth-card">
          <EmptyState
            minHeight={240}
            title="Chưa có phiên xác minh OTP"
            description="Vui lòng đăng ký tài khoản để nhận mã OTP 6 chữ số qua email."
            action={
              <Link to="/register" className="btn btn-primary btn-sm">
                Đi tới đăng ký
              </Link>
            }
          />
        </div>
      </AuthSplitLayout>
    );
  }

  const otpValue = digits.join('');
  const canResend =
    !isResending &&
    !isVerifying &&
    resendCountdown.remainingSeconds <= 0;

  const handleDigitChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6; i++) {
        next[i] = cleaned[i] || next[i];
      }
      setDigits(next);
      const nextFocus = Math.min(5, cleaned.length - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isValidOtp(otpValue)) {
      setErrorMessage('Vui lòng nhập đầy đủ 6 chữ số OTP.');
      return;
    }

    setIsVerifying(true);
    try {
      await authService.verifyOtp({
        registrationId: pending.registrationId,
        otp: otpValue,
      });
      clearPendingRegistration();
      showToast(
        'Xác minh email thành công! Bạn có thể đăng nhập ngay bây giờ.',
        'success'
      );
      navigate('/login', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(getErrorMessageByCode(err.code, err.message));
      } else {
        setErrorMessage('Xác minh OTP thất bại. Vui lòng thử lại.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setErrorMessage(null);
    setIsResending(true);
    try {
      const res = await authService.resendOtp({
        registrationId: pending.registrationId,
      });
      const now = Date.now();
      const updated: PendingRegistrationState = {
        ...pending,
        expiresAtIso: new Date(now + res.expiresIn * 1000).toISOString(),
        resendAvailableAtIso: new Date(now + res.resendAfter * 1000).toISOString(),
        deliveryWarning: undefined,
      };
      setPending(updated);
      savePendingRegistration(updated);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      showToast('Đã gửi lại mã OTP mới đến email của bạn.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(getErrorMessageByCode(err.code, err.message));
      } else {
        setErrorMessage('Không thể gửi lại mã OTP.');
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleConfirmCancelRegistration = async () => {
    setIsCancelling(true);
    try {
      await authService.cancelRegister({ registrationId: pending.registrationId });
      clearPendingRegistration();
      setShowCancelModal(false);
      showToast('Đã hủy đăng ký đang chờ. Bạn có thể đăng ký lại.', 'info');
      navigate('/register', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(getErrorMessageByCode(err.code, err.message));
      } else {
        setErrorMessage('Không thể hủy đăng ký đang chờ.');
      }
      setShowCancelModal(false);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <AuthSplitLayout>
      <form className="auth-card" onSubmit={handleVerify} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              lineHeight: '14px',
              color: 'var(--pink-300)',
            }}
          >
            BẢO MẬT &nbsp;/&nbsp; BƯỚC 02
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
            Xác minh email
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: '19px',
              color: 'var(--text-secondary)',
            }}
          >
            Nhập mã OTP 6 chữ số đã gửi đến{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{pending.email}</strong>.
          </p>
        </div>

        {pending.deliveryWarning && (
          <AlertBanner
            variant="warning"
            title="Email OTP chưa thể gửi ngay"
            description={pending.deliveryWarning}
          />
        )}

        {errorMessage && (
          <AlertBanner variant="error" title="Lỗi xác minh" description={errorMessage} />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
              gap: 10,
            }}
          >
            {digits.map((digit, index) => {
              const isHighlighted = focusedIndex === index || Boolean(digit);
              return (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Chữ số OTP thứ ${index + 1}`}
                  placeholder="–"
                  value={digit}
                  onFocus={() => setFocusedIndex(index)}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(index, e)}
                  onPaste={handlePaste}
                  disabled={isVerifying}
                  style={{
                    height: 59,
                    width: '100%',
                    textAlign: 'center',
                    backgroundColor: '#0c101c',
                    border: `1px solid ${
                      isHighlighted ? 'var(--pink-500)' : '#323c55'
                    }`,
                    borderRadius: 9,
                    color: digit ? 'var(--pink-300)' : 'var(--text-secondary)',
                    fontSize: 23,
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />
              );
            })}
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 13,
              fontWeight: 600,
              color: expiryCountdown.isExpired ? '#ffb7bf' : 'var(--amber-text)',
            }}
          >
            {expiryCountdown.isExpired
              ? 'Mã OTP đã hết hạn. Vui lòng gửi lại mã mới.'
              : `Mã có hiệu lực trong  ${expiryCountdown.formatted}`}
          </p>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isVerifying || otpValue.length < 6}
          style={{ width: '100%', padding: '14px 16px' }}
        >
          {isVerifying ? 'Đang xác minh...' : 'Xác minh email'}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!canResend}
          onClick={handleResend}
          style={{ width: '100%', backgroundColor: '#171d2c' }}
        >
          {isResending
            ? 'Đang gửi lại...'
            : resendCountdown.remainingSeconds > 0
              ? `Gửi lại mã OTP (${resendCountdown.formatted})`
              : 'Gửi lại mã OTP'}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            disabled={isVerifying || isCancelling}
            style={{
              background: 'transparent',
              border: 'none',
              padding: 0,
              color: 'var(--pink-300)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            ← &nbsp;Quay lại đăng ký
          </button>
        </div>
      </form>

      <ConfirmModal
        isOpen={showCancelModal}
        title="Hủy và đăng ký lại?"
        description={`Bạn có chắc muốn hủy phiên đăng ký đang chờ cho email ${pending.email} để nhập lại thông tin mới không?`}
        confirmLabel="Hủy và đăng ký lại"
        cancelLabel="Tiếp tục xác minh"
        confirmVariant="danger"
        isSubmitting={isCancelling}
        onConfirm={handleConfirmCancelRegistration}
        onClose={() => setShowCancelModal(false)}
      />
    </AuthSplitLayout>
  );
}
