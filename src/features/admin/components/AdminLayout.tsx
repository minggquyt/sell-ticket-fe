import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';

const BREADCRUMBS: Record<string, string> = {
  '/admin/events': 'Quản lý Sự kiện',
  '/admin/tickets': 'Quản lý Vé',
  '/admin/refunds': 'Quản lý Hoàn tiền',
};

/**
 * Admin shell (Figma frames 14/17/18/19): sidebar on the left, top header
 * with only the breadcrumb "Admin > <tab>", and the page content.
 */
export function AdminLayout() {
  const location = useLocation();

  // Breadcrumb segments: the event form is a full page, so its breadcrumb
  // has two levels ("Quản lý Sự kiện > Tạo sự kiện" / "> Sửa sự kiện").
  const breadcrumbSegments: string[] = (() => {
    if (location.pathname === '/admin/events/new') {
      return ['Quản lý Sự kiện', 'Tạo sự kiện'];
    }
    if (/^\/admin\/events\/[^/]+\/edit$/.test(location.pathname)) {
      return ['Quản lý Sự kiện', 'Sửa sự kiện'];
    }
    return [BREADCRUMBS[location.pathname] ?? 'Quản lý Sự kiện'];
  })();

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <header className="admin-topbar">
          <span style={{ color: 'var(--text-secondary)' }}>Admin</span>
          {breadcrumbSegments.map((segment, index) => (
            <span
              key={segment}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
            >
              <span style={{ color: 'var(--text-dim)' }}>&gt;</span>
              <span
                style={
                  index === breadcrumbSegments.length - 1
                    ? { fontWeight: 700 }
                    : { color: 'var(--text-secondary)' }
                }
              >
                {segment}
              </span>
            </span>
          ))}
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
