import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { statisticsApi, type TicketStatistics, type ZoomStatistics } from '../../api/statistics';

export const AdminLayananDashboard = () => {
  const { user } = useAuthStore();
  const [ticketStats, setTicketStats] = useState<TicketStatistics | null>(null);
  const [zoomStats, setZoomStats] = useState<ZoomStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [tickets, zoom] = await Promise.all([
          statisticsApi.getTicketStats().catch(() => null),
          statisticsApi.getZoomStats().catch(() => null),
        ]);
        setTicketStats(tickets);
        setZoomStats(zoom);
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
            Dashboard Admin Layanan 🎯
          </h1>
          <p className="text-gray-600 mt-1">
            Selamat datang, {user?.name}!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
            <div>
              <p className="text-red-100 text-sm">Tiket Baru</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.submitted || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div>
              <p className="text-yellow-100 text-sm">Sedang Proses</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.in_progress || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div>
              <p className="text-blue-100 text-sm">Selesai</p>
              <p className="text-3xl font-bold mt-1">{ticketStats?.resolved || 0}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
            <div>
              <p className="text-teal-100 text-sm">Booking Zoom Pending</p>
              <p className="text-3xl font-bold mt-1">{zoomStats?.pending || 0}</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                  <span className="font-semibold text-orange-600">{ticketStats.waiting_wo}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Resolved</span>
                  <span className="font-semibold text-green-600">{ticketStats.resolved}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">Tidak ada data</div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold mb-4">Statistik Zoom</h2>
            {zoomStats ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Booking</span>
                  <span className="font-semibold text-lg">{zoomStats.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Pending</span>
                  <span className="font-semibold text-yellow-600">{zoomStats.pending}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Approved</span>
                  <span className="font-semibold text-green-600">{zoomStats.approved}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Rejected</span>
                  <span className="font-semibold text-red-600">{zoomStats.rejected}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-semibold text-blue-600">{zoomStats.completed}</span>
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
