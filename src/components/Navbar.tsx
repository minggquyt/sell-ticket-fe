import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import iconBell from '../assets/figma/icon-bell.svg';
import iconChevronDown from '../assets/figma/icon-chevron-down.svg';
import iconClockIndigo from '../assets/figma/icon-clock-indigo.svg';
import iconClock from '../assets/figma/icon-clock.svg';
import iconTicket from '../assets/figma/icon-ticket.svg';
import iconUser from '../assets/figma/icon-user.svg';
import { useAuth } from '../hooks/useAuth';
import { useCountdown } from '../hooks/useCountdown';

function shortDisplayName(fullName?: string | null, email?: string | null): string {
  const source = (fullName || '').trim();
  if (source) {
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
      return parts.slice(-2).join(' ');
    }
    return source;
  }
  return email?.split('@')[0] || 'Tài khoản';
}

export function Navbar() {
  const { isAuthenticated, user, activeSession, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const sessionExpiry =
    activeSession?.step === 'PAYMENT_PROCESSING'
      ? activeSession.expiresAt
      : activeSession?.reservedUntil;
  const { formatted: sessionTimer } = useCountdown(sessionExpiry);

  useEffect(() => {
    setMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAuthPage = ['/login', '/register', '/verify-otp'].includes(location.pathname);
  const isExploreActive =
    location.pathname === '/' ||
    location.pathname === '/events' ||
    location.pathname.startsWith('/events/');
  const isOrdersActive = location.pathname === '/orders';
  const isAdminActive = location.pathname.startsWith('/admin');

  const activeSessionLink =
    activeSession?.step === 'PAYMENT_PROCESSING' && activeSession.orderCode
      ? `/payment/${activeSession.orderCode}`
      : activeSession
        ? `/events/${activeSession.eventId}`
        : '/events';

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-nav)',
        borderBottom: '1px solid var(--border-default)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        width: '100%',
      }}
    >
      <div
        className="container-max navbar-inner"
        style={{
          height: 72,
          padding: '0 72px',
          display: 'flex',
          alignItems: 'center',
          gap: 34,
        }}
      >
        {/* Brand */}
        <Link
          to="/events"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            flexShrink: 0,
          }}
        >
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
        </Link>

        {/* Primary menu */}
        <nav
          aria-label="Điều hướng chính"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            flex: 1,
            minWidth: 0,
            overflowX: 'auto',
          }}
        >
          {/* Customer nav is hidden for ADMIN: admin sees only the admin area. */}
          {user?.role !== 'ADMIN' && (
            <Link
              to="/events"
              style={{
                fontWeight: 600,
                fontSize: 14,
                lineHeight: '19px',
                whiteSpace: 'nowrap',
                color: isExploreActive ? 'var(--pink-300)' : 'var(--text-muted)',
              }}
            >
              Khám phá Sự kiện
            </Link>
          )}

          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <Link
              to="/orders"
              style={{
                fontWeight: 600,
                fontSize: 14,
                lineHeight: '19px',
                whiteSpace: 'nowrap',
                color: isOrdersActive ? 'var(--pink-300)' : 'var(--text-muted)',
              }}
            >
              Lịch sử đặt vé
            </Link>
          )}

          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              style={{
                fontWeight: 600,
                fontSize: 14,
                lineHeight: '19px',
                whiteSpace: 'nowrap',
                color: isAdminActive ? 'var(--pink-300)' : 'var(--text-muted)',
              }}
            >
              Quản trị
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexShrink: 0,
          }}
        >
          {!isAuthenticated ? (
            isAuthPage ? (
              location.pathname === '/login' ? (
                <>
                  <span
                    className="nav-hide-sm"
                    style={{ fontSize: 13, color: 'var(--text-muted)' }}
                  >
                    Chưa có tài khoản?
                  </span>
                  <Link
                    to="/register"
                    className="btn btn-secondary btn-sm"
                    style={{ backgroundColor: 'transparent' }}
                  >
                    Đăng ký
                  </Link>
                </>
              ) : (
                <>
                  <span
                    className="nav-hide-sm"
                    style={{ fontSize: 13, color: 'var(--text-muted)' }}
                  >
                    Đã có tài khoản?
                  </span>
                  <Link
                    to="/login"
                    className="btn btn-secondary btn-sm"
                    style={{ backgroundColor: 'transparent' }}
                  >
                    Đăng nhập
                  </Link>
                </>
              )
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary btn-sm"
                  style={{ backgroundColor: 'transparent' }}
                >
                  Đăng nhập
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Đăng ký
                </Link>
              </>
            )
          ) : (
            <>
              {activeSession && (
                <Link
                  to={activeSessionLink}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '7px 11px',
                    borderRadius: 8,
                    backgroundColor:
                      activeSession.step === 'PAYMENT_PROCESSING'
                        ? '#242348'
                        : '#33271f',
                    color:
                      activeSession.step === 'PAYMENT_PROCESSING'
                        ? '#c4c7ff'
                        : '#ffcb84',
                    fontSize: 12,
                    fontWeight: 600,
                    lineHeight: '16px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <img
                    src={
                      activeSession.step === 'PAYMENT_PROCESSING'
                        ? iconClockIndigo
                        : iconClock
                    }
                    alt=""
                    width={15}
                    height={15}
                  />
                  <span>
                    {activeSession.step === 'PAYMENT_PROCESSING'
                      ? 'Đang thanh toán'
                      : 'Đang giữ vé'}
                  </span>
                  {sessionExpiry && (
                    <span className="nav-hide-sm" style={{ opacity: 0.9 }}>
                      · {sessionTimer}
                    </span>
                  )}
                </Link>
              )}

              {/* Notifications popover */}
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-label="Thông báo"
                  onClick={() => setNotifOpen((o) => !o)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <img src={iconBell} alt="" width={20} height={20} />
                  {activeSession && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        backgroundColor: 'var(--pink-500)',
                      }}
                    />
                  )}
                </button>

                {notifOpen && (
                  <div
                    className="card"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 10px)',
                      width: 300,
                      padding: 14,
                      boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
                      zIndex: 80,
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 8px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      THÔNG BÁO PHIÊN ĐẶT VÉ
                    </p>
                    {activeSession ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>
                          {activeSession.step === 'PAYMENT_PROCESSING'
                            ? `Đơn #${activeSession.orderCode} đang chờ thanh toán`
                            : `Đang giữ ${activeSession.seats.length} vé tại ${activeSession.eventTitle}`}
                        </p>
                        <Link
                          to={activeSessionLink}
                          className="btn btn-primary btn-xs"
                          style={{ alignSelf: 'flex-start' }}
                        >
                          Đi tới phiên hiện tại
                        </Link>
                      </div>
                    ) : (
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                        Hiện chưa có thông báo mới.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Account menu */}
              <div ref={menuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  style={{
                    backgroundColor: '#171e30',
                    border: '1px solid transparent',
                    borderRadius: 10,
                    padding: '7px 11px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    color: 'var(--text-primary)',
                  }}
                >
                  <img src={iconUser} alt="" width={16} height={16} />
                  <span style={{ fontSize: 13, fontWeight: 600, lineHeight: '18px' }}>
                    {shortDisplayName(user?.fullName, user?.email)}
                  </span>
                  <img src={iconChevronDown} alt="" width={14} height={14} />
                </button>

                {menuOpen && (
                  <div
                    className="card"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 10px)',
                      width: 235,
                      padding: 8,
                      boxShadow: '0 16px 40px rgba(0, 0, 0, 0.55)',
                      zIndex: 80,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        padding: '8px 10px',
                        borderBottom: '1px solid var(--border-default)',
                        marginBottom: 4,
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {user?.fullName || 'Khách hàng'}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {user?.email}
                      </div>
                    </div>

                    {user?.role === 'CUSTOMER' && (
                      <>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate('/profile')}
                        >
                          Hồ sơ &amp; Ngân hàng hoàn tiền
                        </button>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate('/orders')}
                        >
                          Lịch sử đặt vé
                        </button>
                      </>
                    )}

                    {user?.role === 'ADMIN' && (
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => navigate('/admin')}
                      >
                        Cổng Quản trị (Admin)
                      </button>
                    )}

                    <div
                      style={{
                        height: 1,
                        backgroundColor: 'var(--border-default)',
                        margin: '4px 0',
                      }}
                    />
                    <button
                      type="button"
                      className="dropdown-item"
                      style={{ color: '#ffb7bf' }}
                      onClick={() => logout()}
                    >
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .dropdown-item {
          width: 100%;
          text-align: left;
          background: transparent;
          border: none;
          border-radius: 7px;
          padding: 9px 10px;
          color: var(--text-primary);
          font-size: 13px;
          font-weight: 500;
        }
        .dropdown-item:hover {
          background-color: var(--bg-surface-hover);
        }
        @media (max-width: 1120px) {
          .navbar-inner {
            padding: 0 28px !important;
            gap: 18px !important;
          }
        }
        @media (max-width: 768px) {
          .navbar-inner {
            padding: 0 16px !important;
            gap: 12px !important;
          }
          .nav-hide-sm {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
