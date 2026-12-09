import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import {
  AdminRedirect,
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/RouteGuards';
import { AdminLayout } from './features/admin/components/AdminLayout';
import { AdminEventFormPage } from './features/admin/pages/AdminEventFormPage';
import { AdminEventsPage } from './features/admin/pages/AdminEventsPage';
import { AdminRefundsPage } from './features/admin/pages/AdminRefundsPage';
import { AdminTicketsPage } from './features/admin/pages/AdminTicketsPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { VerifyOtpPage } from './features/auth/pages/VerifyOtpPage';
import { EventDetailsPage } from './features/booking/pages/EventDetailsPage';
import { ExploreEventsPage } from './features/events/pages/ExploreEventsPage';
import { OrderHistoryPage } from './features/orders/pages/OrderHistoryPage';
import { VietQrPaymentPage } from './features/payment/pages/VietQrPaymentPage';
import { ProfileBankPage } from './features/profile/pages/ProfileBankPage';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';

function AdminRoutes() {
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/events" replace />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="events/new" element={<AdminEventFormPage />} />
        <Route path="events/:eventId/edit" element={<AdminEventFormPage />} />
        <Route path="tickets" element={<AdminTicketsPage />} />
        <Route path="refunds" element={<AdminRefundsPage />} />
        <Route path="*" element={<Navigate to="/admin/events" replace />} />
      </Route>
    </Routes>
  );
}

function CustomerRoutes() {
  return (
    <>
      <Navbar />
      <main style={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route
            path="/events"
            element={
              <AdminRedirect>
                <ExploreEventsPage />
              </AdminRedirect>
            }
          />
          <Route
            path="/events/:eventId"
            element={
              <AdminRedirect>
                <EventDetailsPage />
              </AdminRedirect>
            }
          />

          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <LoginPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnlyRoute>
                <RegisterPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/verify-otp"
            element={
              <GuestOnlyRoute>
                <VerifyOtpPage />
              </GuestOnlyRoute>
            }
          />

          <Route
            path="/payment/:orderCode"
            element={
              <ProtectedRoute>
                <AdminRedirect>
                  <VietQrPaymentPage />
                </AdminRedirect>
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <AdminRedirect>
                  <OrderHistoryPage />
                </AdminRedirect>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AdminRedirect>
                  <ProfileBankPage />
                </AdminRedirect>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/events" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

function Shell() {
  const location = useLocation();
  // The admin area has its own sidebar + breadcrumb header (Figma frames
  // 14–19), so the customer Navbar/Footer are not rendered there.
  const isAdminArea = location.pathname.startsWith('/admin');

  return (
    <div className="app-shell">
      {isAdminArea ? <AdminRoutes /> : <CustomerRoutes />}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
