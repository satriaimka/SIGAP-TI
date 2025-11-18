import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';

interface ZoomBooking {
  id: number;
  ticket_code: string;
  title: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'closed';
  requester: {
    name: string;
    unit: string;
  };
  start_at: string;
  end_at: string;
  cohost_name: string | null;
  participants_est: number | null;
  zoom_account: {
    name: string;
    email: string;
  } | null;
  meeting_link: string | null;
  passcode: string | null;
  rejection_reason: string | null;
  created_at: string;
}

export const ZoomBookingListPage = () => {
  const [bookings, setBookings] = useState<ZoomBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    // TODO: Fetch zoom bookings from API
    setLoading(false);
  }, []);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
      closed: 'bg-gray-100 text-gray-700',
    };
    return badges[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Menunggu Approval',
      approved: 'Disetujui',
      rejected: 'Ditolak',
      completed: 'Selesai',
      closed: 'Ditutup',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Memuat data booking zoom...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Booking Zoom Meeting</h1>
        <p className="text-gray-600 mt-1">Kelola peminjaman akun Zoom</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div>
            <p className="text-yellow-100 text-sm">Pending</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div>
            <p className="text-green-100 text-sm">Disetujui</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div>
            <p className="text-red-100 text-sm">Ditolak</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div>
            <p className="text-blue-100 text-sm">Selesai</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <div>
            <p className="text-teal-100 text-sm">Bulan Ini</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
              <option value="completed">Selesai</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Booking List */}
      <div className="grid grid-cols-1 gap-4">
        {bookings.length === 0 ? (
          <Card>
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <p className="text-lg font-medium">Belum ada booking zoom</p>
              <p className="text-sm mt-1">Pegawai dapat mengajukan booking melalui menu Tiket</p>
            </div>
          </Card>
        ) : (
          bookings.map((booking) => (
            <Card key={booking.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusBadge(booking.status)}`}>
                      {getStatusLabel(booking.status)}
                    </span>
                    <span className="text-sm text-gray-500">#{booking.ticket_code}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {booking.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">
                        <span className="font-medium">Pemohon:</span> {booking.requester.name}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Unit:</span> {booking.requester.unit}
                      </p>
                      {booking.cohost_name && (
                        <p className="text-gray-600">
                          <span className="font-medium">Co-host:</span> {booking.cohost_name}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-gray-600">
                        <span className="font-medium">Mulai:</span> {new Date(booking.start_at).toLocaleString('id-ID')}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Selesai:</span> {new Date(booking.end_at).toLocaleString('id-ID')}
                      </p>
                      {booking.participants_est && (
                        <p className="text-gray-600">
                          <span className="font-medium">Estimasi Peserta:</span> {booking.participants_est} orang
                        </p>
                      )}
                    </div>
                  </div>
                  {booking.status === 'approved' && booking.zoom_account && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-900">Akun: {booking.zoom_account.name}</p>
                      {booking.meeting_link && (
                        <p className="text-sm text-green-700">Link: {booking.meeting_link}</p>
                      )}
                      {booking.passcode && (
                        <p className="text-sm text-green-700">Passcode: {booking.passcode}</p>
                      )}
                    </div>
                  )}
                  {booking.status === 'rejected' && booking.rejection_reason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm font-medium text-red-900">Alasan Penolakan:</p>
                      <p className="text-sm text-red-700">{booking.rejection_reason}</p>
                    </div>
                  )}
                </div>
                <button className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium">
                  Lihat Detail
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
