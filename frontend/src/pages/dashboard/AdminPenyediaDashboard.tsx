import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { statisticsApi, type WorkOrderStatistics } from '../../api/statistics';

export const AdminPenyediaDashboard = () => {
  const { user } = useAuthStore();
  const [workOrderStats, setWorkOrderStats] = useState<WorkOrderStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const stats = await statisticsApi.getWorkOrderStats().catch(() => null);
        setWorkOrderStats(stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard Admin Penyedia 📦
          </h1>
          <p className="text-gray-600 mt-1">
            Selamat datang, {user?.name}!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div>
              <p className="text-purple-100 text-sm">WO Baru</p>
              <p className="text-3xl font-bold mt-1">{workOrderStats?.requested || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div>
              <p className="text-orange-100 text-sm">Dalam Pengadaan</p>
              <p className="text-3xl font-bold mt-1">{workOrderStats?.in_procurement || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div>
              <p className="text-green-100 text-sm">Selesai</p>
              <p className="text-3xl font-bold mt-1">{workOrderStats?.completed || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div>
              <p className="text-blue-100 text-sm">Total WO</p>
              <p className="text-3xl font-bold mt-1">{workOrderStats?.total || 0}</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-semibold mb-4">Statistik Work Order</h2>
            {workOrderStats ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total WO</span>
                  <span className="font-semibold text-lg">{workOrderStats.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Requested</span>
                  <span className="font-semibold text-purple-600">{workOrderStats.requested}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">In Procurement</span>
                  <span className="font-semibold text-orange-600">{workOrderStats.in_procurement}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Delivered</span>
                  <span className="font-semibold text-blue-600">{workOrderStats.delivered}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-semibold text-green-600">{workOrderStats.completed}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Failed</span>
                  <span className="font-semibold text-red-600">{workOrderStats.failed}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">Tidak ada data</div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold mb-4">WO Per Tipe</h2>
            {workOrderStats?.by_type ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Sparepart</span>
                  <span className="font-semibold text-blue-600">{workOrderStats.by_type.sparepart}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Vendor</span>
                  <span className="font-semibold text-purple-600">{workOrderStats.by_type.vendor}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">License</span>
                  <span className="font-semibold text-green-600">{workOrderStats.by_type.license}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">Tidak ada data</div>
            )}
          </Card>
        </div>
    </div>
  );
};
