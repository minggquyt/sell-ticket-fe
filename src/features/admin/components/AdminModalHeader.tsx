/**
 * Shared header for the admin modals: pink eyebrow, title with a close
 * button, and a subtitle line. Was duplicated in both refund modals.
 */
export function AdminModalHeader({
  eyebrow,
  eyebrowColor,
  title,
  subtitle,
  closeDisabled,
  onClose,
}: {
  eyebrow: string;
  eyebrowColor?: string;
  title: string;
  subtitle: string;
  closeDisabled?: boolean;
  onClose: () => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <span
        className="admin-eyebrow"
        style={eyebrowColor ? { color: eyebrowColor } : undefined}
      >
        {eyebrow}
      </span>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, lineHeight: '28px' }}>
          {title}
        </h2>
        <button
          type="button"
          aria-label="Đóng"
          disabled={closeDisabled}
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            fontSize: 20,
            lineHeight: 1,
            padding: '2px 6px',
          }}
        >
          ×
        </button>
      </div>
      <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
        {subtitle}
      </p>
    </div>
  );
}
