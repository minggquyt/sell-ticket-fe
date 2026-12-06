export function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-default)',
        width: '100%',
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div
        className="container-max footer-inner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          padding: '21px 72px',
          fontSize: 12,
          lineHeight: '16px',
          color: 'var(--text-muted)',
        }}
      >
        <p style={{ margin: 0, fontWeight: 500 }}>
          nhịp. &nbsp;/&nbsp; Vé cho những khoảnh khắc đáng nhớ
        </p>
        <p style={{ margin: 0 }}>
          Trợ giúp &nbsp;&nbsp;·&nbsp;&nbsp; Điều khoản sử dụng &nbsp;&nbsp;·&nbsp;&nbsp; Chính sách bảo mật
        </p>
      </div>
      <style>{`
        @media (max-width: 1120px) {
          .footer-inner {
            padding: 18px 28px !important;
          }
        }
        @media (max-width: 768px) {
          .footer-inner {
            padding: 18px 16px !important;
          }
        }
      `}</style>
    </footer>
  );
}
