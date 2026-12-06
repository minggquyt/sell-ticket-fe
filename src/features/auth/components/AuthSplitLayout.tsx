import type { ReactNode } from 'react';
import authStageImg from '../../../assets/figma/auth-stage.png';

export function AuthSplitLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-layout-wrap">
      <div className="auth-split-grid">
        {/* Left editorial stage panel */}
        <section className="auth-stage-panel" aria-hidden="true">
          <img src={authStageImg} alt="" className="auth-stage-bg" />
          <div className="auth-stage-overlay" />
          <div className="auth-stage-content">
            <div className="auth-stage-badge">✦ &nbsp;NHỊP SỐNG TRỰC TIẾP</div>
            <div className="auth-stage-copy">
              <h1>
                Có những đêm
                <br />
                phải nghe trực tiếp.
              </h1>
              <p>
                Từ hàng ghế đầu đến giữa biển người.
                <br />
                Tìm sự kiện khiến bạn muốn có mặt.
              </p>
            </div>
          </div>
        </section>

        {/* Right form card slot */}
        <section className="auth-form-area">{children}</section>
      </div>

      <style>{`
        .auth-layout-wrap {
          flex: 1 0 auto;
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          padding: 38px 72px;
          display: flex;
          align-items: stretch;
        }
        .auth-split-grid {
          display: grid;
          grid-template-columns: minmax(0, 655px) minmax(0, 1fr);
          gap: 32px;
          width: 100%;
          min-height: 700px;
          align-items: center;
        }
        .auth-stage-panel {
          position: relative;
          height: 100%;
          min-height: 680px;
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 40px 42px;
        }
        .auth-stage-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .auth-stage-overlay {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(
            180deg,
            rgba(14, 9, 26, 0.5) 0%,
            rgba(14, 9, 26, 0.04) 30%,
            rgba(14, 9, 26, 0.24) 55%,
            rgba(11, 7, 22, 0.96) 100%
          );
        }
        .auth-stage-content {
          position: relative;
          z-index: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 24px;
        }
        .auth-stage-badge {
          align-self: flex-start;
          background-color: #22182d;
          border: 1px solid #755472;
          border-radius: 100px;
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 700;
          line-height: 14px;
          color: #ffc0df;
        }
        .auth-stage-copy h1 {
          margin: 0 0 14px;
          font-size: 50px;
          line-height: 64px;
          font-weight: 700;
          color: #f5f6fc;
          letter-spacing: -0.02em;
        }
        .auth-stage-copy p {
          margin: 0;
          font-size: 18px;
          line-height: 24px;
          font-weight: 500;
          color: #f2ddeb;
        }
        .auth-form-area {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
        .auth-card {
          width: 100%;
          max-width: 466px;
          background-color: var(--bg-card);
          border: 1px solid var(--border-default);
          border-radius: 18px;
          padding: 30px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        @media (max-width: 1160px) {
          .auth-layout-wrap {
            padding: 28px;
          }
          .auth-split-grid {
            grid-template-columns: 1fr 1fr;
          }
          .auth-stage-copy h1 {
            font-size: 38px;
            line-height: 48px;
          }
        }
        @media (max-width: 900px) {
          .auth-layout-wrap {
            padding: 20px 16px;
          }
          .auth-split-grid {
            grid-template-columns: 1fr;
            min-height: auto;
          }
          .auth-stage-panel {
            min-height: 260px;
            padding: 24px;
          }
          .auth-stage-copy h1 {
            font-size: 30px;
            line-height: 38px;
          }
          .auth-stage-copy p {
            font-size: 14px;
            line-height: 20px;
          }
          .auth-card {
            padding: 22px;
          }
        }
      `}</style>
    </div>
  );
}
