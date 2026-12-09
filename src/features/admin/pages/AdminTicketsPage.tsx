import { useEffect, useMemo, useState } from 'react';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { eventService } from '../../../services/eventService';
import type { AdminTicketStatus } from '../../../types/admin';
import type { EventItem } from '../../../types/event';
import { formatCurrencyVnd, normalizeSearchText } from '../../../utils/format';
import { ADMIN_TICKET_STATUS_META } from '../../../utils/statusMaps';
import { useAdminTickets } from '../hooks/useAdminTickets';
import { useAdminPagination } from '../hooks/useAdminPagination';
import { AdminPaginationControls } from '../components/AdminPaginationControls';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { LockIcon } from '../components/AdminIcons';

type TicketStatusFilter = 'ALL' | AdminTicketStatus;

const PAGE_SIZE = 10;

const STATUS_PILLS: Array<{ key: TicketStatusFilter; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'paid', label: 'Đã thanh toán' },
  { key: 'processing', label: 'Đang xử lý' },
  { key: 'cancelled', label: 'Đã hủy' },
  { key: 'refund_pending', label: 'Chờ hoàn tiền' },
  { key: 'refunded', label: 'Đã hoàn tiền' },
];

/**
 * Frame 17 — Quản lý vé: exactly 7 columns. The CHECK-IN column shows
 * "Chưa hỗ trợ" on every row: the Figma frame has no "Soát vé" button and
 * the BE has no check-in endpoint (AGENT.md §3 / business-rules BR-06).
 */
export function AdminTicketsPage() {
  const { tickets, isLoading, error, reload } = useAdminTickets();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventFilter, setEventFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<TicketStatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    eventService
      .getEvents()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    return tickets.filter((ticket) => {
      if (eventFilter !== 'ALL' && ticket.eventId !== eventFilter) return false;
      if (statusFilter !== 'ALL' && ticket.status !== statusFilter) return false;
      if (!query) return true;
      return (
        normalizeSearchText(ticket.ticketCode).includes(query) ||
        normalizeSearchText(ticket.customerName).includes(query) ||
        normalizeSearchText(ticket.customerEmail).includes(query)
      );
    });
  }, [tickets, eventFilter, statusFilter, search]);

  const { pageCount, safePage, pageItems } = useAdminPagination(
    filtered,
    page,
    PAGE_SIZE,
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="NHIP. / VÉ"
        title="Quản lý vé"
        subtitle="Tra cứu vé, thông tin người mua và trạng thái thanh toán."
      />

      <div className="admin-filters">
        <select
          className="field-input"
          value={eventFilter}
          aria-label="Lọc theo sự kiện"
          onChange={(e) => {
            setEventFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">Tất cả sự kiện</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
        <input
          type="search"
          className="field-input"
          placeholder="Tìm mã vé, tên hoặc email người mua…"
          value={search}
          aria-label="Tìm mã vé, tên hoặc email người mua"
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {STATUS_PILLS.map((pill) => (
          <button
            key={pill.key}
            type="button"
            className={`pill-filter${statusFilter === pill.key ? ' active' : ''}`}
            aria-pressed={statusFilter === pill.key}
            onClick={() => {
              setStatusFilter(pill.key);
              setPage(1);
            }}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Đang tải danh sách vé..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Không tìm thấy vé nào"
          description={
            tickets.length === 0
              ? 'Chưa có vé nào được bán cho các sự kiện.'
              : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc sự kiện / trạng thái.'
          }
        />
      ) : (
        <div className="card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>MÃ VÉ</th>
                  <th>SỰ KIỆN</th>
                  <th>NGƯỜI MUA</th>
                  <th>HẠNG VÉ / VỊ TRÍ</th>
                  <th>GIÁ TIỀN</th>
                  <th>TRẠNG THÁI</th>
                  <th>CHECK-IN</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((ticket) => {
                  const meta = ADMIN_TICKET_STATUS_META[ticket.status];
                  return (
                    <tr key={ticket.id}>
                      <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {ticket.ticketCode}
                      </td>
                      <td>{ticket.eventTitle}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span style={{ fontWeight: 600 }}>{ticket.customerName}</span>
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {ticket.customerEmail}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span>{ticket.ticketType || '—'}</span>
                          {ticket.seatNumber &&
                            ticket.seatNumber !== ticket.ticketType && (
                              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                {ticket.seatNumber}
                              </span>
                            )}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatCurrencyVnd(Number(ticket.price))}
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-dim)' }}>Chưa hỗ trợ</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '14px 16px',
              borderTop: '1px solid var(--border-default)',
              fontSize: 13,
              color: 'var(--text-secondary)',
              flexWrap: 'wrap',
            }}
          >
            <span>
              Hiển thị {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} trong {filtered.length} vé
            </span>
            <AdminPaginationControls
              page={safePage}
              pageCount={pageCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <p
        style={{
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 13,
          color: 'var(--text-secondary)',
        }}
      >
        <LockIcon size={15} />
        <span>
          Check-in hiện chưa khả dụng. Backend chưa có API soát vé nên cột CHECK-IN
          đang để ở trạng thái vô hiệu hóa.
        </span>
      </p>
    </>
  );
}
