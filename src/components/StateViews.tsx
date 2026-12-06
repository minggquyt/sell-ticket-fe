import type { ReactNode } from 'react';
import iconWarn from '../assets/figma/icon-warn.svg';
import iconWarnPink from '../assets/figma/icon-warn-pink.svg';
import iconInfo from '../assets/figma/icon-info.svg';

export function LoadingState({
  label = 'Đang tải dữ liệu...',
  minHeight = 220,
}: {
  label?: string;
  minHeight?: number;
}) {
  return (
    <div
      className="card"
      style={{
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 28,
        width: '100%',
      }}
    >
      <div className="spinner" aria-hidden="true" />
      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
        {label}
      </p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  minHeight = 220,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  minHeight?: number;
}) {
  return (
    <div
      className="card"
      style={{
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 32,
        textAlign: 'center',
        width: '100%',
      }}
    >
      <p
        style={{
          margin: 0,
          color: 'var(--text-primary)',
          fontSize: 17,
          fontWeight: 700,
        }}
      >
        {title}
      </p>
      {description && (
        <p
          style={{
            margin: 0,
            color: 'var(--text-secondary)',
            fontSize: 13,
            maxWidth: 420,
          }}
        >
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message,
  onRetry,
  minHeight = 220,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  minHeight?: number;
}) {
  return (
    <div
      style={{
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 28,
        textAlign: 'center',
        width: '100%',
        backgroundColor: 'var(--crimson-bg)',
        border: '1px solid var(--crimson-border)',
        borderRadius: 14,
      }}
    >
      <img src={iconWarnPink} alt="" width={24} height={24} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p
          style={{
            margin: 0,
            color: 'var(--crimson-text)',
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          {title}
        </p>
        <p style={{ margin: 0, color: 'var(--crimson-text-soft)', fontSize: 13 }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}

export function AlertBanner({
  variant = 'info',
  title,
  description,
  action,
  rightBadge,
}: {
  variant?: 'info' | 'warning' | 'error' | 'success';
  title: string;
  description?: string;
  action?: ReactNode;
  rightBadge?: string;
}) {
  const styles: Record<
    'info' | 'warning' | 'error' | 'success',
    { bg: string; border: string; title: string; desc: string; icon: string; badgeBg?: string }
  > = {
    info: {
      bg: '#1b2040',
      border: '#2e386d',
      title: '#c6c7ff',
      desc: '#b6bce8',
      icon: iconInfo,
    },
    warning: {
      bg: '#282015',
      border: '#59422d',
      title: '#ffdbab',
      desc: '#debe99',
      icon: iconWarn,
      badgeBg: '#513d26',
    },
    error: {
      bg: '#311d27',
      border: '#673440',
      title: '#ffb7bf',
      desc: '#f1b4bf',
      icon: iconWarnPink,
    },
    success: {
      bg: '#142c26',
      border: '#245c4b',
      title: '#9ff1bd',
      desc: '#bfead0',
      icon: iconInfo,
    },
  };

  const s = styles[variant];

  return (
    <div
      style={{
        backgroundColor: s.bg,
        border: `1px solid ${s.border}`,
        borderLeft: variant === 'info' ? '2px solid #6366f1' : `1px solid ${s.border}`,
        borderRadius: 11,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        flexWrap: 'wrap',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 260px' }}>
        <img src={s.icon} alt="" width={20} height={20} style={{ flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ color: s.title, fontWeight: 700, fontSize: 13, lineHeight: '18px' }}>
            {title}
          </span>
          {description && (
            <span style={{ color: s.desc, fontSize: 12.5, lineHeight: '17px' }}>
              {description}
            </span>
          )}
        </div>
      </div>
      {rightBadge && (
        <span
          className="badge"
          style={{
            backgroundColor: s.badgeBg || '#513d26',
            color: '#ffcb84',
            fontSize: 12,
          }}
        >
          {rightBadge}
        </span>
      )}
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  children,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Đóng',
  confirmVariant = 'primary',
  isSubmitting = false,
  onConfirm,
  onClose,
}: {
  isOpen: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  isSubmitting?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        backgroundColor: 'rgba(6, 9, 16, 0.78)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 460,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: 'var(--text-primary)' }}>
          {title}
        </h3>
        {description && (
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: '19px' }}>
            {description}
          </p>
        )}
        {children}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={isSubmitting}
            onClick={onClose}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              confirmVariant === 'danger' ? 'btn-danger-soft' : 'btn-primary'
            }`}
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            {isSubmitting ? 'Đang xử lý...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
