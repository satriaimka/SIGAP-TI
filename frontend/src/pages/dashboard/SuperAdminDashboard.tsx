import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { statisticsApi, type TicketStatistics, type WorkOrderStatistics, type UserStatistics, type BmnStatistics } from '../../api/statistics';
import { ticketsApi } from '../../api/tickets';
import { type Ticket } from '../../types/ticket';

export const SuperAdminDashboard = () => {
  const [ticketStats, setTicketStats] = useState<TicketStatistics | null>(null);
  const [workOrderStats, setWorkOrderStats] = useState<WorkOrderStatistics | null>(null);
  const [userStats, setUserStats] = useState<UserStatistics | null>(null);
  const [bmnStats, setBmnStats] = useState<BmnStatistics | null>(null);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [tickets, workOrders, users, bmn, recent] = await Promise.all([
          statisticsApi.getTicketStats().catch(() => null),
          statisticsApi.getWorkOrderStats().catch(() => null),
          statisticsApi.getUserStats().catch(() => null),
          statisticsApi.getBmnStats().catch(() => null),
          ticketsApi.getTickets({ page: 1, per_page: 5 }).catch(() => ({ data: [] })),
        ]);

        setTicketStats(tickets);
        setWorkOrderStats(workOrders);
        setUserStats(users);
        setBmnStats(bmn);
        setRecentTickets(recent.data || []);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Gagal memuat data dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-600 mt-4 font-medium">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  const totalTickets = ticketStats?.total || 0;
  const pendingTickets = ticketStats?.submitted || 0;
  const totalWorkOrders = workOrderStats?.total || 0;
  const totalUsers = userStats?.total_users || 0;

  const stats = [
    {
      title: 'Total Tiket',
      value: totalTickets.toString(),
      icon: (
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      ),
      description: 'Total semua tiket',
    },
    {
      title: 'Pending',
      value: pendingTickets.toString(),
      icon: (
        <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Menunggu proses',
    },
    {
      title: 'Work Order',
      value: totalWorkOrders.toString(),
      icon: (
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      description: 'Total work order',
    },
    {
      title: 'Total User',
      value: totalUsers.toString(),
      icon: (
        <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      description: 'Pengguna terdaftar',
    },
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      submitted: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Submitted' },
      assigned: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Assigned' },
      in_progress: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'In Progress' },
      waiting_wo: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Waiting WO' },
      resolved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Resolved' },
      closed: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Closed' },
      unrepairable: { bg: 'bg-red-100', text: 'text-red-800', label: 'Unrepairable' },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Super Admin</h1>
        <p className="text-gray-600 mt-1">Selamat datang di sistem layanan internal BPS Provinsi NTB</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <h3 className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</h3>
                <p className="text-sm text-gray-500 mt-2">{stat.description}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">{stat.icon}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tickets */}
        <Card title="Tiket Terbaru">
          {recentTickets.length > 0 ? (
            <>
              <div className="space-y-4">
                {recentTickets.map((ticket, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{ticket.code}</p>
                    </div>
                    <div className="ml-4 flex flex-col items-end space-y-2">
                      {getStatusBadge(ticket.status)}
                      <span className="text-xs text-gray-500">{formatDate(ticket.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <a href="/tickets" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                  Lihat Semua Tiket →
                </a>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">Belum ada tiket</p>
            </div>
          )}
        </Card>

        {/* Quick Stats Chart */}
        <Card title="Statistik Status Tiket">
          <div className="space-y-4">
            {ticketStats && Object.entries({
              submitted: ticketStats.submitted,
              in_progress: ticketStats.in_progress,
              waiting_wo: ticketStats.waiting_wo,
              resolved: ticketStats.resolved,
              closed: ticketStats.closed,
              unrepairable: ticketStats.unrepairable,
            }).map(([status, count]) => {
              const percentage = totalTickets > 0 ? (count / totalTickets) * 100 : 0;
              const statusLabels: Record<string, string> = {
                submitted: 'Submitted',
                in_progress: 'In Progress',
                waiting_wo: 'Waiting WO',
                resolved: 'Resolved',
                closed: 'Closed',
                unrepairable: 'Unrepairable',
              };
              const colors: Record<string, string> = {
                submitted: 'bg-yellow-600',
                in_progress: 'bg-purple-600',
                waiting_wo: 'bg-orange-600',
                resolved: 'bg-green-600',
                closed: 'bg-gray-600',
                unrepairable: 'bg-red-600',
              };

              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{statusLabels[status]}</span>
                    <span className="text-sm font-semibold text-gray-900">{count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${colors[status]} h-2 rounded-full transition-all duration-300`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Activity & System Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card title="Quick Actions" className="lg:col-span-1">
          <div className="space-y-2">
            <button className="w-full flex items-center space-x-3 px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm font-medium text-blue-900">Buat Tiket Baru</span>
            </button>
            <button className="w-full flex items-center space-x-3 px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm font-medium text-green-900">Tambah User</span>
            </button>
            <button className="w-full flex items-center space-x-3 px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-sm font-medium text-purple-900">Lihat Laporan</span>
            </button>
          </div>
        </Card>

        {/* System Info */}
        <Card title="Informasi Asset BMN" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Total Asset BMN</p>
              <p className="text-2xl font-bold text-gray-900">{bmnStats?.total_assets || 0}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Asset Baik</p>
              <p className="text-2xl font-bold text-green-600">{bmnStats?.condition_baik || 0}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Asset Rusak Ringan</p>
              <p className="text-2xl font-bold text-yellow-600">{bmnStats?.condition_rusak_ringan || 0}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Asset Rusak Berat</p>
              <p className="text-2xl font-bold text-red-600">{bmnStats?.condition_rusak_berat || 0}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
