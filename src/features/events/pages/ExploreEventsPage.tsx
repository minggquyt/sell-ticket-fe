import { Link } from 'react-router-dom';
import fallbackDemRucRo from '../../../assets/figma/event-dem-ruc-ro.png';
import iconArrowRight from '../../../assets/figma/icon-arrow-right.svg';
import iconChevronDown from '../../../assets/figma/icon-chevron-down.svg';
import iconSearch from '../../../assets/figma/icon-search.svg';
import { ActiveSessionBanner } from '../../../components/ActiveSessionBanner';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useAuth } from '../../../hooks/useAuth';
import type { EventType } from '../../../types/event';
import { EventCard, resolveEventCover } from '../components/EventCard';
import { useEventsExplore } from '../hooks/useEventsExplore';

export function ExploreEventsPage() {
  const { activeSession } = useAuth();
  const {
    filteredEvents,
    featuredEvent,
    cities,
    categories,
    filters,
    setFilters,
    resetFilters,
    isLoading,
    error,
    reload,
  } = useEventsExplore();

  const heroCover = featuredEvent
    ? resolveEventCover(featuredEvent, 0)
    : fallbackDemRucRo;

  const hasActiveFilter = Boolean(
    filters.search || filters.city || filters.category || filters.eventType
  );

  return (
    <div className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Frame 05: Active hold/payment session warning banner */}
      {activeSession && (
        <ActiveSessionBanner session={activeSession} mode="explore" />
      )}

      {/* Hero banner */}
      <section className="explore-hero">
        <img
          src={heroCover}
          alt={featuredEvent?.title || 'Sự kiện nổi bật'}
          className="explore-hero-bg"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = fallbackDemRucRo;
          }}
        />
        <div className="explore-hero-overlay" />
        <div className="explore-hero-content">
          <span className="explore-hero-pill">✦ &nbsp;LỊCH HẸN TRỰC TIẾP</span>
          <h1 className="explore-hero-title">Khám phá sự kiện</h1>
          <p className="explore-hero-subtitle">
            Từ sân khấu đến khán đài, tìm khoảnh khắc của riêng bạn.
          </p>
          {featuredEvent && (
            <Link
              to={`/events/${featuredEvent.id}`}
              className="btn btn-primary btn-sm"
              style={{ alignSelf: 'flex-start' }}
            >
              <span>Xem {featuredEvent.title}</span>
              <img src={iconArrowRight} alt="" width={16} height={16} />
            </Link>
          )}
        </div>
      </section>

      {/* Search and filters */}
      <section className="explore-filters" aria-label="Tìm kiếm và bộ lọc sự kiện">
        <div className="explore-search-box">
          <img src={iconSearch} alt="" width={18} height={18} />
          <input
            type="search"
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Tìm theo tên sự kiện..."
            aria-label="Tìm theo tên sự kiện"
          />
        </div>

        <div className="explore-select-wrap">
          <select
            aria-label="Lọc theo thành phố"
            value={filters.city}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, city: e.target.value }))
            }
          >
            <option value="">Tất cả thành phố</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <img src={iconChevronDown} alt="" width={16} height={16} className="select-arrow" />
        </div>

        <div className="explore-select-wrap">
          <select
            aria-label="Lọc theo danh mục"
            value={filters.category}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, category: e.target.value }))
            }
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <img src={iconChevronDown} alt="" width={16} height={16} className="select-arrow" />
        </div>

        <div className="explore-select-wrap">
          <select
            aria-label="Lọc theo loại sự kiện"
            value={filters.eventType}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                eventType: e.target.value as '' | EventType,
              }))
            }
          >
            <option value="">Tất cả loại sự kiện</option>
            <option value="SEAT_BASED">Seat-based · Chọn ghế</option>
            <option value="ZONE_BASED">Zone-based · Theo hạng</option>
          </select>
          <img src={iconChevronDown} alt="" width={16} height={16} className="select-arrow" />
        </div>
      </section>

      {/* Results Header */}
      <section
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              lineHeight: '14px',
              color: 'var(--pink-300)',
            }}
          >
            LỊCH SỰ KIỆN
          </span>
          <h2
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 700,
              lineHeight: '36px',
              color: 'var(--text-primary)',
            }}
          >
            Sự kiện sắp diễn ra
          </h2>
        </div>

        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
          {String(filteredEvents.length).padStart(2, '0')} sự kiện &nbsp;/&nbsp; Sắp xếp theo ngày
        </span>
      </section>

      {/* 4 required data states: loading, error, empty, success */}
      {isLoading ? (
        <LoadingState label="Đang tải danh sách sự kiện..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="Không tìm thấy sự kiện phù hợp"
          description={
            hasActiveFilter
              ? 'Thử thay đổi từ khóa tìm kiếm hoặc xóa bớt bộ lọc hiện tại.'
              : 'Hiện chưa có sự kiện nào đang mở bán.'
          }
          action={
            hasActiveFilter ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={resetFilters}
              >
                Xóa bộ lọc
              </button>
            ) : undefined
          }
        />
      ) : (
        <section className="explore-grid" aria-label="Danh sách sự kiện">
          {filteredEvents.map((event, idx) => (
            <EventCard
              key={event.id}
              event={event}
              index={idx}
              isBlockedByOtherHold={Boolean(
                activeSession && activeSession.eventId !== event.id
              )}
            />
          ))}
        </section>
      )}

      <style>{`
        .explore-hero {
          position: relative;
          min-height: 300px;
          border-radius: 18px;
          overflow: hidden;
          padding: 30px 36px;
          display: flex;
          align-items: center;
        }
        .explore-hero-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .explore-hero-overlay {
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
        .explore-hero-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 13px;
          max-width: 640px;
        }
        .explore-hero-pill {
          align-self: flex-start;
          background-color: #37213e;
          border: 1px solid #694365;
          border-radius: 6px;
          padding: 6px 10px;
          font-size: 11px;
          font-weight: 700;
          line-height: 14px;
          color: #ffb6d8;
        }
        .explore-hero-title {
          margin: 0;
          font-size: 52px;
          font-weight: 700;
          line-height: 62px;
          color: #f5f6fc;
          letter-spacing: -0.02em;
        }
        .explore-hero-subtitle {
          margin: 0;
          font-size: 16px;
          font-weight: 500;
          line-height: 22px;
          color: #eddeee;
        }
        .explore-filters {
          display: grid;
          grid-template-columns: minmax(220px, 1fr) auto auto auto;
          gap: 12px;
          align-items: center;
        }
        .explore-search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: #101522;
          border: 1px solid var(--border-default);
          border-radius: 9px;
          padding: 0 14px;
          height: 44px;
        }
        .explore-search-box input {
          width: 100%;
          border: none;
          background: transparent;
          color: var(--text-primary);
          font-size: 14px;
          outline: none;
        }
        .explore-search-box input::placeholder {
          color: var(--text-secondary);
        }
        .explore-select-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .explore-select-wrap select {
          appearance: none;
          background-color: var(--bg-card);
          border: 1px solid var(--border-default);
          border-radius: 9px;
          padding: 0 38px 0 14px;
          height: 44px;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-primary);
          cursor: pointer;
          outline: none;
        }
        .explore-select-wrap select:focus {
          border-color: var(--pink-500);
        }
        .explore-select-wrap .select-arrow {
          position: absolute;
          right: 12px;
          pointer-events: none;
        }
        .explore-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }
        @media (max-width: 1080px) {
          .explore-filters {
            grid-template-columns: 1fr 1fr;
          }
          .explore-search-box {
            grid-column: 1 / -1;
          }
          .explore-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 680px) {
          .explore-hero {
            min-height: 240px;
            padding: 22px 20px;
          }
          .explore-hero-title {
            font-size: 34px;
            line-height: 42px;
          }
          .explore-filters {
            grid-template-columns: 1fr;
          }
          .explore-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
