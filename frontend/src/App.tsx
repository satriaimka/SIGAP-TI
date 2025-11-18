import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/auth/LoginPage';
import { MainLayout } from './components/layout/MainLayout';
import { DashboardRouter } from './pages/dashboard/DashboardRouter';
import { TicketListPage } from './pages/tickets/TicketListPage';
import { CreateTicketPage } from './pages/tickets/CreateTicketPage';
import { TicketDetailPage } from './pages/tickets/TicketDetailPage';
import { UserListPage } from './pages/users/UserListPage';
import { CreateUserPage } from './pages/users/CreateUserPage';
import { AssetsBmnPage } from './pages/assets/AssetsBmnPage';
import { WorkOrderListPage } from './pages/workorders/WorkOrderListPage';
import { ZoomBookingListPage } from './pages/zoom/ZoomBookingListPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { AssetControlCardsPage } from './pages/assets/AssetControlCardsPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { useAuthStore } from './store/authStore';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect jika sudah login)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardRouter />
            </ProtectedRoute>
          }
        />
        
        {/* Tickets Routes */}
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TicketListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/create/:type"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CreateTicketPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TicketDetailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* User Management Routes (Super Admin only) */}
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <MainLayout>
                <UserListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/create"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CreateUserPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Assets BMN Routes */}
        <Route
          path="/assets-bmn"
          element={
            <ProtectedRoute>
              <MainLayout>
                <AssetsBmnPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Asset Control Cards Routes */}
        <Route
          path="/asset-control-cards"
          element={
            <ProtectedRoute>
              <MainLayout>
                <AssetControlCardsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Work Orders Routes */}
        <Route
          path="/work-orders"
          element={
            <ProtectedRoute>
              <MainLayout>
                <WorkOrderListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Zoom Bookings Routes */}
        <Route
          path="/zoom-bookings"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ZoomBookingListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Reports Routes */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ReportsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Profile Route */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
