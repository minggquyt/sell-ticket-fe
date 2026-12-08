import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal, EmptyState, ErrorState, AlertBanner, LoadingState } from '../../../components/StateViews';
import type { EventItem, EventType } from '../../../types/event';
import {
  formatAdminEventDate,
  formatPriceRange,
  normalizeSearchText,
} from '../../../utils/format';
import { useAdminEvents } from '../hooks/useAdminEvents';
import { useAdminPagination } from '../hooks/useAdminPagination';
import { AdminPaginationControls } from '../components/AdminPaginationControls';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { PencilIcon, TrashIcon } from '../components/AdminIcons';

type EventTypeFilter = 'ALL' | EventType;

const PAGE_SIZE = 10;

const TYPE_BADGE: Record<EventType, { bg: string; color: string }> = {
  SEAT_BASED: { bg: '#2e1065', color: '#c4b5fd' },
  ZONE_BASED: { bg: '#172554', color: '#93c5fd' },
};

/** Frame 14 — Quản lý sự kiện: search + pill filter + 6-column table. */
export function AdminEventsPage() {
  const { events, isLoading, error, isDeleting, reload, deleteEvent } =
    useAdminEvents();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventTypeFilter>('ALL');
  const [page, setPage] = useState(1);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    return events.filter((event) => {
      if (typeFilter !== 'ALL' && event.event_type !== typeFilter) return false;
      if (!query) return true;
      return normalizeSearchText(event.title).includes(query);
    });
  }, [events, search, typeFilter]);

  const { pageCount, safePage, pageItems } = useAdminPagination(
    filtered,
    page,
    PAGE_SIZE,
  );

  // Create / edit is a full page, not a modal: /admin/events/new and
  // /admin/events/:eventId/edit.
  const openCreate = () => navigate('/admin/events/new');

  const openEdit = (event: EventItem) => navigate(`/admin/events/${event.id}/edit`);

  const handleConfirmDelete = async () => {
    if (!deletingEvent) return;
    const result = await deleteEvent(deletingEvent.id);
    if (result.ok) {
      setDeletingEvent(null);
      setDeleteError(null);
    } else {
      setDeleteError(result.message ?? 'Không thể xóa sự kiện.');
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="NHIP. / SỰ KIỆN"
        title="Quản lý sự kiện"
        subtitle="Tạo, chỉnh sửa và kiểm soát trạng thái của các sự kiện đang mở bán."
      />

      <div className="admin-filters">
        <input
          type="search"
          className="field-input"
          placeholder="Tìm theo tên sự kiện…"
          value={search}
          aria-label="Tìm theo tên sự kiện"
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(
            [
              { key: 'ALL', label: 'Tất cả' },
              { key: 'SEAT_BASED', label: 'SEAT_BASED' },
              { key: 'ZONE_BASED', label: 'ZONE_BASED' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              className={`pill-filter${typeFilter === item.key ? ' active' : ''}`}
              aria-pressed={typeFilter === item.key}
              onClick={() => {
                setTypeFilter(item.key);
                setPage(1);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          onClick={openCreate}
        >
          + Tạo sự kiện mới
        </button>
      </div>

      {isLoading ? (
        <LoadingState label="Đang tải danh sách sự kiện..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Không tìm thấy sự kiện nào"
          description={
            events.length === 0
              ? 'Chưa có sự kiện nào. Bấm “Tạo sự kiện mới” để thêm sự kiện đầu tiên.'
              : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc loại sự kiện.'
          }
          action={
            events.length === 0 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                + Tạo sự kiện mới
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SỰ KIỆN</th>
                  <th>LOẠI SỰ KIỆN</th>
                  <th>THỜI GIAN</th>
                  <th>ĐỊA ĐIỂM</th>
                  <th>KHOẢNG GIÁ</th>
                  <th>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span style={{ fontWeight: 700 }}>{event.title}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {event.organizer || event.category || '—'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: TYPE_BADGE[event.event_type].bg,
                          color: TYPE_BADGE[event.event_type].color,
                        }}
                      >
                        {event.event_type}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatAdminEventDate(event.start_time)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span>{event.location}</span>
                        {event.city && (
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {event.city}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatPriceRange(event.min_price, event.max_price)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-xs"
                          aria-label={`Sửa sự kiện ${event.title}`}
                          onClick={() => openEdit(event)}
                        >
                          <PencilIcon size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-xs"
                          aria-label={`Xóa sự kiện ${event.title}`}
                          onClick={() => {
                            setDeletingEvent(event);
                            setDeleteError(null);
                          }}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
              {Math.min(safePage * PAGE_SIZE, filtered.length)} trong {filtered.length}{' '}
              sự kiện
            </span>
            <AdminPaginationControls
              page={safePage}
              pageCount={pageCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deletingEvent !== null}
        title="Xóa sự kiện?"
        description={
          deletingEvent
            ? `Bạn đang xóa "${deletingEvent.title}". Thao tác này không thể hoàn tác.`
            : undefined
        }
        confirmLabel="Xóa sự kiện"
        cancelLabel="Hủy"
        confirmVariant="danger"
        isSubmitting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => {
          setDeletingEvent(null);
          setDeleteError(null);
        }}
      >
        <span className="admin-eyebrow">XÁC NHẬN XÓA SỰ KIỆN</span>
        <AlertBanner
          variant="error"
          title="Lưu ý trước khi xóa"
          description="Nếu sự kiện đã có vé hoặc đơn hàng, hãy xử lý các đơn liên quan trước khi xóa."
        />
        {deleteError && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--crimson-text)' }}>
            {deleteError}
          </p>
        )}
      </ConfirmModal>
    </>
  );
}
