import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import iconTicket from '../../../assets/figma/icon-ticket.svg';
import { useAuth } from '../../../hooks/useAuth';
import { adminService } from '../../../services/adminService';
import { LogoutIcon, UserIcon } from './AdminIcons';

const NAV_ITEMS = [
  { to: '/admin/events', label: 'Quản lý Sự kiện' },
  { to: '/admin/tickets', label: 'Quản lý Vé' },
  { to: '/admin/refunds', label: 'Yêu cầu Hoàn tiền' },
] as const;

/**
 * Admin sidebar (Figma frames 14/17/18/19): 248px dark sidebar with the
 * nhịp. logo + ADMIN PORTAL badge, 3 nav items with a live pink badge for
 * pending refunds, and admin info + Đăng xuất at the bottom.
 */
export function AdminSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [pendingRefunds, setPendingRefunds] = useState<number | null>(null);

  // Badge count for "Yêu cầu Hoàn tiền" (Figma shows a pink "3" badge).
  useEffect(() => {
    let active = true;
    adminService
      .getRefunds()
      .then((items) => {
        if (!active) return;
        setPendingRefunds(
          items.filter((item) => item.status === 'REFUND_PENDING').length
        );
      })
      .catch(() => {
        if (active) setPendingRefunds(null);
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  return (
    <aside className="admin-sidebar" aria-label="Điều hướng quản trị">
      <div className="admin-sidebar-brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              backgroundColor: 'var(--pink-500)',
              borderRadius: 10,
              padding: 7,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={iconTicket} alt="" width={20} height={20} />
          </div>
          <span
            style={{
              fontWeight: 700,
              fontSize: 25,
              lineHeight: '34px',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            nhịp.
          </span>
        </div>
        <span
          className="badge"
          style={{
            marginTop: 8,
            backgroundColor: 'var(--pink-500)',
            color: 'var(--pink-text-dark)',
            fontSize: 10,
            letterSpacing: '0.06em',
          }}
        >
          ADMIN PORTAL
        </span>
      </div>

      <nav className="admin-sidebar-nav" aria-label="Quản trị">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `admin-nav-link${isActive ? ' active' : ''}`
            }
          >
            <span>{item.label}</span>
            {item.to === '/admin/refunds' &&
              pendingRefunds !== null &&
              pendingRefunds > 0 && (
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'var(--pink-500)',
                    color: 'var(--pink-text-dark)',
                  }}
                >
                  {pendingRefunds}
                </span>
              )}
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              backgroundColor: '#6d28d9',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <UserIcon size={18} />
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              flex: 1,
              minWidth: 0,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700 }}>Quản trị viên</span>
            <span
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.email ?? 'admin@nhip.vn'}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ width: '100%' }}
          onClick={() => logout()}
        >
          <LogoutIcon size={15} />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
