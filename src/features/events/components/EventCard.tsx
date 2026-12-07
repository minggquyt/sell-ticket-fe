import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import fallbackDemRucRo from '../../../assets/figma/event-dem-ruc-ro.png';
import fallbackSaigonCourt from '../../../assets/figma/event-saigon-court.png';
import fallbackSongDem from '../../../assets/figma/event-song-dem.png';
import iconArrowRight from '../../../assets/figma/icon-arrow-right.svg';
import iconCalendar from '../../../assets/figma/icon-calendar.svg';
import iconLocation from '../../../assets/figma/icon-location.svg';
import type { EventItem } from '../../../types/event';
import { formatEventDateFull, formatPriceRange } from '../../../utils/format';

const FALLBACK_COVERS = [fallbackDemRucRo, fallbackSongDem, fallbackSaigonCourt];

export function resolveEventCover(event: EventItem, index = 0): string {
  const candidate = event.image || event.banner || event.thumbnails?.[0];
  if (candidate && candidate.trim().length > 0) {
    return candidate;
  }
  const lower = event.title.toLowerCase();
  if (lower.includes('sóng') || lower.includes('festival')) return fallbackSongDem;
  if (lower.includes('court') || lower.includes('thể thao')) return fallbackSaigonCourt;
  return FALLBACK_COVERS[index % FALLBACK_COVERS.length];
}

export function EventCard({
  event,
  index,
  isBlockedByOtherHold = false,
}: {
  event: EventItem;
  index: number;
  isBlockedByOtherHold?: boolean;
}) {
  const coverUrl = resolveEventCover(event, index);
  const isZone = event.event_type === 'ZONE_BASED';
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <article
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: 14,
        cursor: 'pointer',
        transition: 'transform 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
        borderColor: isHovered ? 'var(--pink-500)' : undefined,
        transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: isHovered ? '0 12px 28px rgba(0, 0, 0, 0.28)' : undefined,
      }}
      onClick={() => navigate(`/events/${event.id}`)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        style={{
          position: 'relative',
          height: 171,
          padding: 13,
          display: 'flex',
          alignItems: 'flex-start',
          overflow: 'hidden',
        }}
      >
        <img
          src={coverUrl}
          alt={event.title}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              FALLBACK_COVERS[index % FALLBACK_COVERS.length];
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        <span
          className="badge"
          style={{
            position: 'relative',
            zIndex: 1,
            backgroundColor: isZone ? '#25304c' : '#402039',
            color: isZone ? '#c3c7ff' : '#ffb0d1',
          }}
        >
          {isZone ? 'Zone-based' : 'Seat-based'}
        </span>
      </div>

      <div
        style={{
          padding: '15px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          flex: 1,
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            lineHeight: '13px',
            letterSpacing: '0.04em',
            color: 'var(--pink-300)',
            textTransform: 'uppercase',
          }}
        >
          {event.category || 'SỰ KIỆN'}
        </span>

        <h3
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            lineHeight: '29px',
            color: 'var(--text-primary)',
          }}
        >
          {event.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src={iconCalendar} alt="" width={16} height={16} />
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {formatEventDateFull(event.start_time, event.time)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src={iconLocation} alt="" width={16} height={16} />
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {event.location}
            {event.city && !event.location.includes(event.city)
              ? `, ${event.city}`
              : ''}
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}
          >
            {formatPriceRange(event.min_price, event.max_price)}
          </span>

          <Link
            to={`/events/${event.id}`}
            className={`btn btn-sm ${isBlockedByOtherHold ? 'btn-secondary' : 'btn-primary'}`}
          >
            <span>{isBlockedByOtherHold ? 'Xem chi tiết' : 'Đặt vé ngay'}</span>
            <img
              src={iconArrowRight}
              alt=""
              width={16}
              height={16}
              style={isBlockedByOtherHold ? { filter: 'invert(1)' } : undefined}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
