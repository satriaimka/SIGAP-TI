import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';

interface WorkOrder {
  id: number;
  code: string;
  type: 'sparepart' | 'vendor' | 'license';
  status: 'requested' | 'in_procurement' | 'delivered' | 'completed' | 'failed' | 'cancelled';
  ticket: {
    code: string;
    title: string;
  };
  vendor_name: string | null;
  vendor_ref: string | null;
  created_at: string;
  completed_at: string | null;
}

export const WorkOrderListPage = () => {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    // TODO: Fetch work orders from API
    setLoading(false);
  }, []);

  const getTypeBadge = (type: string) => {
    const badges: Record<string, string> = {
      sparepart: 'bg-blue-100 text-blue-700',
      vendor: 'bg-purple-100 text-purple-700',
      license: 'bg-green-100 text-green-700',
    };
    return badges[type] || 'bg-gray-100 text-gray-700';
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      requested: 'bg-yellow-100 text-yellow-700',
      in_procurement: 'bg-blue-100 text-blue-700',
      delivered: 'bg-green-100 text-green-700',
      completed: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700',
    };
    return badges[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      requested: 'Diminta',
      in_procurement: 'Dalam Pengadaan',
      delivered: 'Diterima',
      completed: 'Selesai',
      failed: 'Gagal',
      cancelled: 'Dibatalkan',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Memuat data work order...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Work Order</h1>
        <p className="text-gray-600 mt-1">Kelola pengadaan sparepart, vendor, dan lisensi</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div>
            <p className="text-yellow-100 text-sm">Diminta</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div>
            <p className="text-blue-100 text-sm">Dalam Pengadaan</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div>
            <p className="text-green-100 text-sm">Selesai</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div>
            <p className="text-red-100 text-sm">Gagal</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-gray-500 to-gray-600 text-white">
          <div>
            <p className="text-gray-100 text-sm">Dibatalkan</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="requested">Diminta</option>
              <option value="in_procurement">Dalam Pengadaan</option>
              <option value="delivered">Diterima</option>
              <option value="completed">Selesai</option>
              <option value="failed">Gagal</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipe WO
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Tipe</option>
              <option value="sparepart">Sparepart</option>
              <option value="vendor">Vendor</option>
              <option value="license">Lisensi</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Work Order List */}
      <div className="grid grid-cols-1 gap-4">
        {workOrders.length === 0 ? (
          <Card>
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-lg font-medium">Belum ada work order</p>
              <p className="text-sm mt-1">WO akan dibuat otomatis berdasarkan diagnosa teknisi</p>
            </div>
          </Card>
        ) : (
          workOrders.map((wo) => (
            <Card key={wo.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getTypeBadge(wo.type)}`}>
                      {wo.type.toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusBadge(wo.status)}`}>
                      {getStatusLabel(wo.status)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {wo.ticket.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">Tiket: {wo.ticket.code}</p>
                  {wo.vendor_name && (
                    <p className="text-sm text-gray-600">
                      Vendor: {wo.vendor_name}
                      {wo.vendor_ref && ` (Ref: ${wo.vendor_ref})`}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 mt-2">
                    Dibuat: {new Date(wo.created_at).toLocaleString('id-ID')}
                  </p>
                  {wo.completed_at && (
                    <p className="text-sm text-gray-500">
                      Selesai: {new Date(wo.completed_at).toLocaleString('id-ID')}
                    </p>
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
