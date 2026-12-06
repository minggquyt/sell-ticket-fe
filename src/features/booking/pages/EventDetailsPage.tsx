import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import iconArrowLeft from '../../../assets/figma/icon-arrow-left.svg';
import iconTimerAmber from '../../../assets/figma/icon-timer-amber.svg';
import { ActiveSessionBanner } from '../../../components/ActiveSessionBanner';
import {
  AlertBanner,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/StateViews';
import { useAuth } from '../../../hooks/useAuth';
import { useCountdown } from '../../../hooks/useCountdown';
import { formatCurrencyVnd, formatEventDateShort } from '../../../utils/format';
import { resolveEventCover } from '../../events/components/EventCard';
import { BookingSummaryCard } from '../components/BookingSummaryCard';
import { EventRulesTab } from '../components/EventRulesTab';
import { SeatMapGrid } from '../components/SeatMapGrid';
import { ZoneSelector } from '../components/ZoneSelector';
import { useEventBooking } from '../hooks/useEventBooking';

type DetailTab = 'booking' | 'rules';

export function EventDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DetailTab>('booking');

  const booking = useEventBooking(eventId);
  const { formatted: heldBannerTimer } = useCountdown(
    booking.isHeldMode ? booking.currentHeldSession?.reservedUntil : null
  );

  if (booking.isLoading) {
    return (
      <div className="app-main">
        <LoadingState label="Đang tải thông tin sự kiện..." minHeight={360} />
      </div>
    );
  }

  if (booking.error || !booking.event) {
    return (
      <div className="app-main">
        <ErrorState
          message={booking.error || 'Không tìm thấy sự kiện.'}
          onRetry={booking.reload}
        />
      </div>
    );
  }

  const { event } = booking;
  const isZone = event.event_type === 'ZONE_BASED';
  const coverUrl = resolveEventCover(event, 0);

  return (
    <div className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: 19 }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
        <Link
          to="/events"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--text-secondary)',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <img src={iconArrowLeft} alt="" width={18} height={18} />
          <span>Khám phá Sự kiện</span>
        </Link>
        <span style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 600 }}>
          / &nbsp;{event.title}
        </span>
      </div>

      {/* Event Cover Hero */}
      <section className="event-detail-hero">
        <img src={coverUrl} alt={event.title} className="event-detail-hero-bg" />
        <div className="event-detail-hero-overlay" />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span
            className="badge"
            style={{
              alignSelf: 'flex-start',
              backgroundColor: isZone ? '#31284d' : '#47243d',
              color: isZone ? '#d3c8ff' : '#ffc0df',
            }}
          >
            {isZone ? 'ZONE-BASED' : 'SEAT-BASED'} &nbsp;/&nbsp;{' '}
            {(event.category || 'SỰ KIỆN').toUpperCase()}
          </span>
          <h1 className="event-detail-title">{event.title}</h1>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#f2e8f3' }}>
            {formatEventDateShort(event.start_time)} &nbsp;&nbsp;/&nbsp;&nbsp; {event.location}
            {event.city && !event.location.includes(event.city) ? `, ${event.city}` : ''}
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        style={{
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          gap: 26,
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'booking'}
          onClick={() => setActiveTab('booking')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: `2px solid ${activeTab === 'booking' ? 'var(--pink-500)' : 'transparent'}`,
            padding: '11px 4px',
            fontSize: 14,
            fontWeight: 700,
            color: activeTab === 'booking' ? 'var(--pink-300)' : 'var(--text-secondary)',
          }}
        >
          {isZone ? 'Chọn vé theo hạng' : 'Sơ đồ chọn ghế'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'rules'}
          onClick={() => setActiveTab('rules')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: `2px solid ${activeTab === 'rules' ? 'var(--pink-500)' : 'transparent'}`,
            padding: '11px 4px',
            fontSize: 14,
            fontWeight: 700,
            color: activeTab === 'rules' ? 'var(--pink-300)' : 'var(--text-secondary)',
          }}
        >
          Giới thiệu &amp; Quy định
        </button>
      </div>

      {/* BR-02: Blocked because user has an active session in another event */}
      {booking.isBlockedByOtherEvent && booking.activeSession && (
        <ActiveSessionBanner session={booking.activeSession} mode="blocked-event" />
      )}

      {/* Current event already has an active PAYMENT_PROCESSING order */}
      {booking.isPayingCurrentEvent && booking.currentHeldSession?.orderCode && (
        <AlertBanner
          variant="info"
          title={`Bạn đang có đơn hàng #${booking.currentHeldSession.orderCode} chờ thanh toán`}
          description="Nhấn tiếp tục để quét mã VietQR hoặc hủy đơn nếu muốn chọn lại vé."
          action={
            <Link
              to={`/payment/${booking.currentHeldSession.orderCode}`}
              className="btn btn-primary btn-sm"
            >
              Tiếp tục thanh toán QR
            </Link>
          }
        />
      )}

      {/* Frame 07 / 10: Held seats banner */}
      {booking.isHeldMode && (
        <div
          style={{
            backgroundColor: '#292117',
            border: '1px solid #5e452b',
            borderRadius: 9,
            padding: '11px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <img src={iconTimerAmber} alt="" width={18} height={18} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#ffcb84' }}>
                {isZone
                  ? `Đã tự động phân bổ và giữ ${booking.heldSeats.length} vé`
                  : `Bạn đã giữ thành công ${booking.heldSeats.length} ghế`}
              </span>
              <span style={{ fontSize: 12, color: '#e0bc8a' }}>
                Thanh toán trong thời gian còn lại để không mất vé.
              </span>
            </div>
          </div>
          {booking.currentHeldSession?.reservedUntil && (
            <span
              className="badge"
              style={{ backgroundColor: '#513d26', color: '#ffcb84' }}
            >
              {heldBannerTimer}
            </span>
          )}
        </div>
      )}

      {booking.bookingError && (
        <AlertBanner
          variant="error"
          title="Không thể thực hiện thao tác"
          description={booking.bookingError}
        />
      )}

      {activeTab === 'rules' ? (
        <EventRulesTab
          event={event}
          onGoToBookingTab={() => setActiveTab('booking')}
        />
      ) : (
        <div className="booking-two-col">
          {/* Left column: Seat map or Zone list */}
          {isZone ? (
            booking.zones.length === 0 ? (
              <EmptyState
                title="Chưa có hạng vé mở bán"
                description="Sự kiện này hiện chưa cấu hình hạng vé hoặc đã đóng bán."
              />
            ) : (
              <ZoneSelector
                zones={booking.zones}
                zoneQuantities={booking.zoneQuantities}
                totalSelected={booking.totalZoneTickets}
                heldSeats={booking.heldSeats}
                isHeldMode={booking.isHeldMode}
                isDisabled={booking.isBlockedByOtherEvent || booking.isPayingCurrentEvent}
                onAdjustQuantity={booking.adjustZoneQuantity}
              />
            )
          ) : booking.seats.length === 0 ? (
            <EmptyState
              title="Chưa có sơ đồ ghế"
              description="Sự kiện này hiện chưa mở sơ đồ ghế."
            />
          ) : (
            <SeatMapGrid
              seats={booking.seats}
              selectedSeatIds={booking.selectedSeatIds}
              heldSeatIds={booking.heldSeats.map((s) => s.id)}
              currentUserId={user?.id}
              isHeldMode={booking.isHeldMode}
              isDisabled={booking.isBlockedByOtherEvent || booking.isPayingCurrentEvent}
              onToggleSeat={booking.toggleSeat}
            />
          )}

          {/* Right column: Summary card */}
          <BookingSummaryCard
            eventTitle={event.title}
            eventType={event.event_type}
            isHeldMode={booking.isHeldMode}
            isBlocked={booking.isBlockedByOtherEvent || booking.isPayingCurrentEvent}
            isSubmitting={booking.isSubmitting}
            selectedSeats={booking.selectedSeats}
            zones={booking.zones}
            zoneQuantities={booking.zoneQuantities}
            heldSeats={booking.heldSeats}
            reservedUntil={booking.currentHeldSession?.reservedUntil || null}
            onReserve={isZone ? booking.reserveZones : booking.reserveSeats}
            onStartCheckout={booking.startCheckout}
            onReleaseHold={booking.releaseHold}
            onHoldExpired={booking.handleHoldExpired}
          />
        </div>
      )}

      {/* PARTIAL_AVAILABILITY confirmation modal */}
      <ConfirmModal
        isOpen={Boolean(booking.partialModal)}
        title="Một số ghế đã có người giữ trước"
        description="Hệ thống chỉ còn giữ được một phần số ghế bạn chọn. Bạn có muốn tiếp tục giữ các ghế còn trống dưới đây không?"
        confirmLabel={`Giữ ${booking.partialModal?.availableSeats.length ?? 0} ghế còn lại`}
        cancelLabel="Chọn lại ghế khác"
        isSubmitting={booking.isSubmitting}
        onConfirm={booking.confirmPartialHold}
        onClose={booking.closePartialModal}
      >
        {booking.partialModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div
              style={{
                backgroundColor: '#311d27',
                border: '1px solid #673440',
                borderRadius: 8,
                padding: '10px 12px',
              }}
            >
              <strong style={{ color: '#ffb7bf' }}>Ghế không còn trống:</strong>{' '}
              <span style={{ color: '#f1b4bf' }}>
                {booking.partialModal.unavailableSeats
                  .map((s) => (typeof s === 'string' ? s : s.seat_number))
                  .join(', ')}
              </span>
            </div>
            <div
              style={{
                backgroundColor: '#142c26',
                border: '1px solid #245c4b',
                borderRadius: 8,
                padding: '10px 12px',
              }}
            >
              <strong style={{ color: '#9ff1bd' }}>Ghế còn trống có thể giữ:</strong>{' '}
              <span style={{ color: '#bfead0' }}>
                {booking.partialModal.availableSeats
                  .map((s) => `${s.seat_number} (${formatCurrencyVnd(s.price)})`)
                  .join(', ')}
              </span>
            </div>
          </div>
        )}
      </ConfirmModal>

      <style>{`
        .event-detail-hero {
          position: relative;
          min-height: 192px;
          border-radius: 15px;
          overflow: hidden;
          padding: 22px 28px;
          display: flex;
          align-items: center;
        }
        .event-detail-hero-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .event-detail-hero-overlay {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(
            90deg,
            rgba(11, 7, 22, 0.96) 0%,
            rgba(14, 7, 24, 0.89) 36%,
            rgba(14, 7, 24, 0.34) 68%,
            rgba(11, 7, 22, 0.06) 100%
          );
        }
        .event-detail-title {
          margin: 0;
          font-size: 40px;
          font-weight: 700;
          line-height: 50px;
          color: #f5f6fc;
        }
        .booking-two-col {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 366px;
          gap: 22px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          .booking-two-col {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .event-detail-title {
            font-size: 28px;
            line-height: 36px;
          }
        }
      `}</style>
    </div>
  );
}
