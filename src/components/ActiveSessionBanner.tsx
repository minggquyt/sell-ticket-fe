import { Link } from 'react-router-dom';
import iconArrowRight from '../assets/figma/icon-arrow-right.svg';
import iconWarn from '../assets/figma/icon-warn.svg';
import { useCountdown } from '../hooks/useCountdown';
import type { ActiveSession } from '../types/booking';

export function ActiveSessionBanner({
  session,
  mode = 'explore',
}: {
  session: ActiveSession;
  mode?: 'explore' | 'blocked-event';
}) {
  const targetTime =
    session.step === 'PAYMENT_PROCESSING' ? session.expiresAt : session.reservedUntil;
  const { formatted } = useCountdown(targetTime);

  const destination =
    session.step === 'PAYMENT_PROCESSING' && session.orderCode
      ? `/payment/${session.orderCode}`
      : `/events/${session.eventId}`;

  const title =
    session.step === 'PAYMENT_PROCESSING'
      ? `Bạn đang có đơn hàng chờ thanh toán cho ${session.eventTitle}`
      : `Bạn đang giữ vé cho ${session.eventTitle}`;

  const description =
    mode === 'blocked-event'
      ? 'Mỗi tài khoản chỉ được giữ hoặc thanh toán vé cho 1 sự kiện tại một thời điểm. Hãy hoàn tất hoặc hủy phiên hiện tại trước khi giữ vé ở sự kiện này.'
      : 'Hãy hoàn tất hoặc hủy phiên hiện tại trước khi giữ vé ở sự kiện mới.';

  return (
    <div
      style={{
        backgroundColor: '#282015',
        border: '1px solid #59422d',
        borderRadius: 12,
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        flexWrap: 'wrap',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 320px' }}>
        <img src={iconWarn} alt="" width={23} height={23} style={{ flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#ffdbab' }}>{title}</span>
            {targetTime && (
              <span
                className="badge"
                style={{ backgroundColor: '#513d26', color: '#ffcb84' }}
              >
                {formatted}
              </span>
            )}
          </div>
          <span style={{ fontSize: 13, color: '#debe99' }}>{description}</span>
        </div>
      </div>

      <Link
        to={destination}
        className="btn btn-amber-soft btn-sm"
        style={{ flexShrink: 0 }}
      >
        <span>
          {session.step === 'PAYMENT_PROCESSING'
            ? 'Tiếp tục thanh toán QR'
            : 'Xem phiên giữ vé'}
        </span>
        <img src={iconArrowRight} alt="" width={16} height={16} />
      </Link>
    </div>
  );
}
