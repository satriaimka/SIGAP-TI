import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const ReportsPage = () => {
  const [reportType, setReportType] = useState('tickets');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    // TODO: Call export API
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Laporan & Statistik</h1>
        <p className="text-gray-600 mt-1">Buat dan unduh laporan sistem</p>
      </div>

      {/* Report Type Selection */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Pilih Jenis Laporan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            onClick={() => setReportType('tickets')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'tickets'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Laporan Tiket</h3>
                <p className="text-sm text-gray-600">Data tiket perbaikan dan zoom</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => setReportType('workorders')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'workorders'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Laporan Work Order</h3>
                <p className="text-sm text-gray-600">Data pengadaan dan vendor</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => setReportType('technician')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'technician'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Performa Teknisi</h3>
                <p className="text-sm text-gray-600">Statistik kinerja teknisi</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => setReportType('assets')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'assets'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Laporan Asset BMN</h3>
                <p className="text-sm text-gray-600">Riwayat perbaikan asset</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => setReportType('zoom')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'zoom'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Laporan Zoom</h3>
                <p className="text-sm text-gray-600">Data booking zoom meeting</p>
              </div>
            </div>
          </div>

          <div
            onClick={() => setReportType('summary')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              reportType === 'summary'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start space-x-3">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div>
                <h3 className="font-semibold text-gray-900">Ringkasan Lengkap</h3>
                <p className="text-sm text-gray-600">Laporan komprehensif semua data</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Date Range Filter */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Periode Laporan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      {/* Preview & Export */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Preview Laporan</h2>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center mb-6">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-600">Preview laporan akan muncul di sini</p>
          <p className="text-sm text-gray-500 mt-1">
            Pilih jenis laporan dan periode untuk melihat preview
          </p>
        </div>

        <div className="flex items-center justify-end space-x-3">
          <Button variant="outline">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Lihat Preview
          </Button>
          <Button onClick={handleExport} disabled={loading}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {loading ? 'Mengunduh...' : 'Unduh Excel'}
          </Button>
          <Button onClick={handleExport} disabled={loading}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            {loading ? 'Mengunduh...' : 'Unduh PDF'}
          </Button>
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div>
            <p className="text-blue-100 text-sm">Total Tiket</p>
            <p className="text-3xl font-bold mt-1">0</p>
            <p className="text-blue-100 text-xs mt-2">Periode terpilih</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div>
            <p className="text-green-100 text-sm">Tiket Selesai</p>
            <p className="text-3xl font-bold mt-1">0</p>
            <p className="text-green-100 text-xs mt-2">Tingkat penyelesaian: 0%</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div>
            <p className="text-purple-100 text-sm">Work Order</p>
            <p className="text-3xl font-bold mt-1">0</p>
            <p className="text-purple-100 text-xs mt-2">Aktif: 0 | Selesai: 0</p>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <div>
            <p className="text-teal-100 text-sm">Booking Zoom</p>
            <p className="text-3xl font-bold mt-1">0</p>
            <p className="text-teal-100 text-xs mt-2">Disetujui: 0 | Ditolak: 0</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
