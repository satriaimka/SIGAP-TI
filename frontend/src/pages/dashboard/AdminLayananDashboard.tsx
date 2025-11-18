import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';

export const AdminLayananDashboard = () => {
  const { user } = useAuthStore();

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
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div>
              <p className="text-yellow-100 text-sm">Belum Di-assign</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div>
              <p className="text-blue-100 text-sm">Dalam Proses</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
            <div>
              <p className="text-teal-100 text-sm">Booking Zoom Pending</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Tiket Menunggu Approval</h2>
          <div className="text-center py-8 text-gray-500">
            <p>Tidak ada tiket yang menunggu</p>
          </div>
        </Card>
    </div>
  );
};
