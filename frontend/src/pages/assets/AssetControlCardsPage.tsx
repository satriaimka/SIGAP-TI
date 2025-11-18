import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';

interface ControlCardEntry {
  id: number;
  ticket_code: string;
  asset: {
    kode_barang: string;
    nup: string;
    nama_barang: string;
    merk: string;
  };
  work_order: {
    type: 'sparepart' | 'vendor' | 'license';
    vendor_name: string | null;
    vendor_ref: string | null;
  } | null;
  spareparts: Array<{
    name: string;
    quantity: number;
    unit: string;
  }>;
  created_by: {
    name: string;
  };
  created_at: string;
}

export const AssetControlCardsPage = () => {
  const [entries, setEntries] = useState<ControlCardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // TODO: Fetch control card entries from API
    setLoading(false);
  }, []);

  const getWoTypeBadge = (type: string) => {
    const badges: Record<string, string> = {
      sparepart: 'bg-blue-100 text-blue-700',
      vendor: 'bg-purple-100 text-purple-700',
      license: 'bg-green-100 text-green-700',
    };
    return badges[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Memuat data kartu kendali...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Kartu Kendali Asset</h1>
        <p className="text-gray-600 mt-1">Riwayat perbaikan dan pengadaan per asset</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div>
            <p className="text-blue-100 text-sm">Total Entri</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div>
            <p className="text-purple-100 text-sm">Sparepart</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div>
            <p className="text-green-100 text-sm">Vendor</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <div>
            <p className="text-teal-100 text-sm">Lisensi</p>
            <p className="text-3xl font-bold mt-1">0</p>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berdasarkan kode barang, NUP, atau nama asset..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </Card>

      {/* Control Card Entries */}
      <div className="grid grid-cols-1 gap-4">
        {entries.length === 0 ? (
          <Card>
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-lg font-medium">Belum ada entri kartu kendali</p>
              <p className="text-sm mt-1">Entri akan dibuat setelah WO selesai</p>
            </div>
          </Card>
        ) : (
          entries.map((entry) => (
            <Card key={entry.id} className="hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm font-medium text-gray-500">
                        Tiket: {entry.ticket_code}
                      </span>
                      {entry.work_order && (
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getWoTypeBadge(entry.work_order.type)}`}>
                          {entry.work_order.type.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {entry.asset.nama_barang}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>KB: {entry.asset.kode_barang}</span>
                      <span>•</span>
                      <span>NUP: {entry.asset.nup}</span>
                      <span>•</span>
                      <span>Merk: {entry.asset.merk}</span>
                    </div>
                  </div>
                  <button className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium">
                    Lihat Detail
                  </button>
                </div>

                {/* Work Order Info */}
                {entry.work_order && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-900 mb-2">Informasi Work Order</p>
                    {entry.work_order.vendor_name && (
                      <p className="text-sm text-gray-600">
                        Vendor: {entry.work_order.vendor_name}
                        {entry.work_order.vendor_ref && ` (Ref: ${entry.work_order.vendor_ref})`}
                      </p>
                    )}
                  </div>
                )}

                {/* Spareparts */}
                {entry.spareparts.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">
                      Sparepart/Lisensi yang Digunakan:
                    </p>
                    <div className="space-y-2">
                      {entry.spareparts.map((sp, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                          <span className="text-sm text-gray-900">{sp.name}</span>
                          <span className="text-sm text-gray-600">
                            {sp.quantity} {sp.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-sm text-gray-500">
                  <span>Dibuat oleh: {entry.created_by.name}</span>
                  <span>{new Date(entry.created_at).toLocaleString('id-ID')}</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
