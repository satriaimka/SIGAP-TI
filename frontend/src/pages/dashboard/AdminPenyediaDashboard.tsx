import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';

export const AdminPenyediaDashboard = () => {
  const { user } = useAuthStore();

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
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div>
              <p className="text-orange-100 text-sm">Dalam Pengadaan</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div>
              <p className="text-green-100 text-sm">Selesai Bulan Ini</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div>
              <p className="text-blue-100 text-sm">Kartu Kendali</p>
              <p className="text-3xl font-bold mt-1">0</p>
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Work Order Terbaru</h2>
          <div className="text-center py-8 text-gray-500">
            <p>Belum ada work order</p>
          </div>
        </Card>
    </div>
  );
};
