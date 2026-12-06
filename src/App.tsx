import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/RouteGuards';
import { AdminPlaceholderPage } from './features/admin/pages/AdminPlaceholderPage';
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

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="app-shell">
            <Navbar />
            <main style={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column' }}>
              <Routes>
                <Route path="/" element={<Navigate to="/events" replace />} />
                <Route path="/events" element={<ExploreEventsPage />} />
                <Route path="/events/:eventId" element={<EventDetailsPage />} />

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
                      <VietQrPaymentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfileBankPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPlaceholderPage />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/events" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
