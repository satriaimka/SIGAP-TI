import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { SuperAdminDashboard } from './dashboard/SuperAdminDashboard';

export const Dashboard = () => {
  const { user } = useAuthStore();

  // Render appropriate dashboard based on user role
  const renderDashboard = () => {
    if (user?.roles.includes('super_admin')) {
      return <SuperAdminDashboard />;
    }
    
    // Default dashboard for other roles (will be implemented later)
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-2">Welcome, {user?.name}!</p>
      </div>
    );
  };

  return (
    <MainLayout>
      {renderDashboard()}
    </MainLayout>
  );
};
