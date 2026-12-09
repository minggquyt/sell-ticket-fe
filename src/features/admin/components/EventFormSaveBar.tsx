/**
 * Fixed save bar for the create/edit event page: pinned to the very
 * bottom of the viewport (beside the sidebar) and only visible once the
 * form is dirty — it slides up with a fade (see .admin-form-footer in
 * index.css). While shown, the page reserves bottom padding (has-save-bar)
 * so the bar never covers a field or the seat preview. Hidden bars are
 * visibility:hidden, so they are not focusable and do not intercept clicks.
 *
 * On a failed submit it turns red and shakes (see .admin-form-footer-bar).
 */
export function EventFormSaveBar({
  visible,
  saveFailed,
  shaking,
  isSaving,
  isLoadingConfig,
  onShakeEnd,
  onCancel,
  onSave,
}: {
  visible: boolean;
  saveFailed: boolean;
  shaking: boolean;
  isSaving: boolean;
  isLoadingConfig: boolean;
  onShakeEnd: () => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div
      className={`admin-form-footer${visible ? ' visible' : ''}`}
      aria-hidden={!visible}
    >
      <div
        className={`admin-form-footer-bar${saveFailed ? ' error' : ''}${shaking ? ' shake' : ''}`}
        onAnimationEnd={onShakeEnd}
      >
        <span
          style={{
            fontSize: 13,
            color: saveFailed ? 'var(--crimson-text)' : 'var(--text-secondary)',
            fontWeight: saveFailed ? 600 : 400,
          }}
        >
          {saveFailed
            ? 'Có trường chưa hợp lệ, kiểm tra lại các trường bên trên.'
            : 'Kiểm tra thông tin và cấu hình vé trước khi lưu.'}
        </span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isSaving}
            onClick={onCancel}
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSaving || isLoadingConfig}
            onClick={onSave}
          >
            {isSaving ? 'Đang lưu…' : 'Lưu sự kiện'}
          </button>
        </div>
      </div>
    </div>
  );
}
