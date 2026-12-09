import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ErrorState, LoadingState } from './StateViews';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="app-main">
        <LoadingState label="Đang khôi phục phiên đăng nhập..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="app-main">
        <LoadingState label="Đang kiểm tra phiên đăng nhập..." />
      </div>
    );
  }

  if (isAuthenticated) {
    // ADMIN never lands on customer pages (prompt: admin sees only the
    // admin area); CUSTOMER returns to event discovery.
    return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/events'} replace />;
  }

  return <>{children}</>;
}

/**
 * Blocks ADMIN from customer pages: an admin opening /events, /orders,
 * /profile or /payment directly is sent to the admin area instead.
 */
export function AdminRedirect({ children }: { children: ReactNode }) {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="app-main">
        <LoadingState label="Đang kiểm tra quyền truy cập..." />
      </div>
    );
  }

  if (isAuthenticated && user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="app-main">
        <LoadingState label="Đang kiểm tra quyền truy cập..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  // BR-07: 403 FORBIDDEN must display permission error without logging the user out
  if (user?.role !== 'ADMIN') {
    return (
      <div className="app-main">
        <ErrorState
          title="403 · Không có quyền truy cập"
          message="Tài khoản khách hàng (CUSTOMER) không có quyền truy cập khu vực Quản trị viên (ADMIN)."
        />
      </div>
    );
  }

  return <>{children}</>;
}
