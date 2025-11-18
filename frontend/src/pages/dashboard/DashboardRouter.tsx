import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { SuperAdminDashboard } from './SuperAdminDashboard';
import { AdminLayananDashboard } from './AdminLayananDashboard';
import { AdminPenyediaDashboard } from './AdminPenyediaDashboard';
import { TeknisiDashboard } from './TeknisiDashboard';
import { PegawaiDashboard } from './PegawaiDashboard';

export const DashboardRouter = () => {
  const { activeRole } = useAuthStore();

  const getDashboardContent = () => {
    switch (activeRole) {
      case 'super_admin':
        return <SuperAdminDashboard />;
      case 'admin_layanan':
        return <AdminLayananDashboard />;
      case 'admin_penyedia':
        return <AdminPenyediaDashboard />;
      case 'teknisi':
        return <TeknisiDashboard />;
      case 'pegawai':
        return <PegawaiDashboard />;
      default:
        return <PegawaiDashboard />;
    }
  };

  return <MainLayout>{getDashboardContent()}</MainLayout>;
};
