import type { EventItem } from '../../../types/event';
import { formatEventDateFull, formatPriceRange } from '../../../utils/format';

function extractRuleLines(rules: unknown): string[] {
  if (Array.isArray(rules)) {
    return rules
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          return String(obj.text || obj.description || obj.title || '');
        }
        return '';
      })
      .filter(Boolean);
  }
  if (typeof rules === 'string' && rules.trim()) {
    return rules
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [
    'Cửa mở trước giờ diễn 60 phút. Vui lòng có mặt sớm để làm thủ tục vào cổng.',
    'Mỗi phiên đặt tối đa 4 vé/ghế. Vé hết hạn giữ chỗ sẽ tự động mở lại cho khách hàng khác.',
    'Xuất trình mã đơn hàng / vé điện tử tại cổng soát vé. Mỗi vé chỉ sử dụng cho 01 lượt vào.',
    'Tuân thủ hướng dẫn của ban tổ chức; không mang chất cấm hoặc thiết bị quay phim chuyên nghiệp.',
  ];
}

export function EventRulesTab({
  event,
  onGoToBookingTab,
}: {
  event: EventItem;
  onGoToBookingTab: () => void;
}) {
  const ruleLines = extractRuleLines(event.rules);
  const ctaLabel =
    event.event_type === 'ZONE_BASED'
      ? 'Xem hạng vé đang mở bán'
      : 'Xem sơ đồ chọn ghế';

  return (
    <div className="booking-two-col">
      {/* Left: Description & Rules */}
      <div
        className="card"
        style={{
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          minWidth: 0,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 25, fontWeight: 700, lineHeight: '33px' }}>
          Về {event.title}
        </h3>

        <p
          style={{
            margin: 0,
            fontSize: 15,
            lineHeight: '22px',
            color: 'var(--text-secondary)',
            whiteSpace: 'pre-line',
          }}
        >
          {event.description ||
            'Trải nghiệm sự kiện trực tiếp với hệ thống âm thanh, ánh sáng đẳng cấp và không gian khán đài sống động.'}
        </p>

        {event.organizer && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Đơn vị tổ chức:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{event.organizer}</strong>
          </p>
        )}

        <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

        <h4 style={{ margin: 0, fontSize: 23, fontWeight: 700, lineHeight: '30px' }}>
          Quy định tham dự
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ruleLines.map((rule, index) => (
            <p
              key={index}
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 500,
                lineHeight: '20px',
                color: 'var(--text-secondary)',
                display: 'flex',
                gap: 12,
              }}
            >
              <span style={{ color: 'var(--pink-300)', fontWeight: 700, flexShrink: 0 }}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{rule}</span>
            </p>
          ))}
        </div>
      </div>

      {/* Right: Event info card */}
      <aside
        className="card"
        style={{
          padding: '20px 21px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          alignSelf: 'flex-start',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: '29px' }}>
          Thông tin sự kiện
        </h3>

        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
          {formatEventDateFull(event.start_time, event.time)}
        </p>

        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
          {event.location}
          {event.city && !event.location.includes(event.city)
            ? `, ${event.city}`
            : ''}
        </p>

        <div style={{ height: 1, backgroundColor: 'var(--border-default)' }} />

        <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
          {formatPriceRange(event.min_price, event.max_price)}
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onGoToBookingTab}
          style={{ width: '100%' }}
        >
          {ctaLabel}
        </button>
      </aside>
    </div>
  );
}
