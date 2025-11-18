import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { statisticsApi, type TicketStatistics } from '../../api/statistics';

export const TeknisiDashboard = () => {
  const { user } = useAuthStore();
  const [ticketStats, setTicketStats] = useState<TicketStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const stats = await statisticsApi.getTicketStats().catch(() => null);
        setTicketStats(stats);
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
            Dashboard Teknisi 🔧
          </h1>
          <p className="text-gray-600 mt-1">
            Selamat datang, {user?.name}!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div>
              <p className="text-orange-100 text-sm">Tiket Baru</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.submitted || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div>
              <p className="text-blue-100 text-sm">Sedang Dikerjakan</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.in_progress || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div>
              <p className="text-green-100 text-sm">Selesai</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.resolved || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div>
              <p className="text-purple-100 text-sm">Waiting WO</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.waiting_wo || 0}</p>
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Statistik Tiket</h2>
          {ticketStats ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Tiket</span>
                <span className="font-semibold text-lg">{ticketStats.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Submitted</span>
                <span className="font-semibold text-yellow-600">{ticketStats.submitted}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">In Progress</span>
                <span className="font-semibold text-blue-600">{ticketStats.in_progress}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Waiting WO</span>
                <span className="font-semibold text-purple-600">{ticketStats.waiting_wo}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Resolved</span>
                <span className="font-semibold text-green-600">{ticketStats.resolved}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Closed</span>
                <span className="font-semibold text-gray-600">{ticketStats.closed}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">Tidak ada data</div>
          )}
        </Card>
    </div>
  );
};
