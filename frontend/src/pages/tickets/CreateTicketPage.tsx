import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ticketsApi } from '../../api/tickets';
import { bmnApi } from '../../api/bmn';
import type { CreateTicketRepairData, CreateTicketZoomData } from '../../types/ticket';

export const CreateTicketPage = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'repair' | 'zoom' }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validatingBmn, setValidatingBmn] = useState(false);
  const [bmnValidation, setBmnValidation] = useState<{
    valid: boolean;
    message?: string;
    data?: any;
  } | null>(null);

  const [repairData, setRepairData] = useState<CreateTicketRepairData>({
    title: '',
    description: '',
    location: '',
    kode_barang: '',
    nup: '',
  });

  const [zoomData, setZoomData] = useState<CreateTicketZoomData>({
    title: '',
    description: '',
    start_at: '',
    end_at: '',
    cohost_name: '',
    breakout_rooms: 0,
    participants_est: 0,
  });

  // Validate BMN when kode_barang and nup are filled
  useEffect(() => {
    const validateBmn = async () => {
      if (!repairData.kode_barang || !repairData.nup) {
        setBmnValidation(null);
        return;
      }

      const kodeBarang = repairData.kode_barang.trim();
      const nup = repairData.nup.trim();

      if (kodeBarang.length < 1 || nup.length < 1) {
        setBmnValidation(null);
        return;
      }

      try {
        setValidatingBmn(true);
        const result = await bmnApi.validateBmn(kodeBarang, nup);
        setBmnValidation(result);
        
        // Auto-fill data if valid
        if (result.valid && result.data) {
          setRepairData(prev => ({
            ...prev,
            title: prev.title || `Perbaikan ${result.data?.nama_barang}`,
            location: prev.location || result.data?.ruangan || result.data?.lokasi || '',
          }));
        }
      } catch (err) {
        console.error('Error validating BMN:', err);
        setBmnValidation({
          valid: false,
          message: 'Gagal memvalidasi BMN',
        });
      } finally {
        setValidatingBmn(false);
      }
    };

    const timeoutId = setTimeout(validateBmn, 500);
    return () => clearTimeout(timeoutId);
  }, [repairData.kode_barang, repairData.nup]);

  const handleSubmitRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate BMN first
    if (!bmnValidation || !bmnValidation.valid) {
      setError('Kode Barang dan NUP harus valid dan terdaftar di BMN Master');
      return;
    }

    setLoading(true);

    try {
      await ticketsApi.createRepairTicket(repairData);
      navigate('/tickets');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat tiket');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitZoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await ticketsApi.createZoomTicket(zoomData);
      navigate('/tickets');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat booking zoom');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/tickets')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {type === 'repair' ? 'Buat Tiket Perbaikan' : 'Booking Zoom Meeting'}
            </h1>
            <p className="text-gray-600 mt-1">
              {type === 'repair' 
                ? 'Ajukan permohonan perbaikan perangkat BMN' 
                : 'Booking ruang zoom untuk meeting atau rapat'}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Form Repair */}
        {type === 'repair' && (
          <Card>
            <form onSubmit={handleSubmitRepair} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kode Barang (KB) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={repairData.kode_barang}
                    onChange={(e) => setRepairData({ ...repairData, kode_barang: e.target.value })}
                    placeholder="Contoh: 3.02.02.01.001"
                    required
                  />
                  {validatingBmn && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="animate-spin h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Memvalidasi...
                    </p>
                  )}
                  {bmnValidation && !validatingBmn && (
                    <div className={`mt-1 text-xs flex items-start ${bmnValidation.valid ? 'text-green-600' : 'text-red-600'}`}>
                      {bmnValidation.valid ? (
                        <svg className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      )}
                      <span>{bmnValidation.message}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NUP (Nomor Urut Pendaftaran) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={repairData.nup}
                    onChange={(e) => setRepairData({ ...repairData, nup: e.target.value })}
                    placeholder="Contoh: 001"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Masukkan NUP sesuai dengan Kode Barang
                  </p>
                </div>
              </div>

              {bmnValidation?.valid && bmnValidation.data && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-900 mb-2">✓ Barang ditemukan</p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-green-800">
                    <div>
                      <span className="font-medium">Nama:</span> {bmnValidation.data.nama_barang}
                    </div>
                    <div>
                      <span className="font-medium">Merk:</span> {bmnValidation.data.merk || '-'}
                    </div>
                    <div>
                      <span className="font-medium">Tipe:</span> {bmnValidation.data.tipe_barang || '-'}
                    </div>
                    <div>
                      <span className="font-medium">Lokasi:</span> {bmnValidation.data.ruangan || bmnValidation.data.lokasi || '-'}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Judul Tiket <span className="text-red-500">*</span>
                </label>
                <Input
                  value={repairData.title}
                  onChange={(e) => setRepairData({ ...repairData, title: e.target.value })}
                  placeholder="Contoh: Komputer tidak bisa menyala"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi Masalah <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={repairData.description}
                  onChange={(e) => setRepairData({ ...repairData, description: e.target.value })}
                  placeholder="Jelaskan detail masalah yang dihadapi..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lokasi Barang Saat Ini <span className="text-red-500">*</span>
                </label>
                <Input
                  value={repairData.location}
                  onChange={(e) => setRepairData({ ...repairData, location: e.target.value })}
                  placeholder="Contoh: Ruang IT Lt. 2"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Lokasi barang yang akan diperbaiki saat ini
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  onClick={() => navigate('/tickets')}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  isLoading={loading}
                  disabled={!bmnValidation?.valid || loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Buat Tiket
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Form Zoom */}
        {type === 'zoom' && (
          <Card>
            <form onSubmit={handleSubmitZoom} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Judul Booking <span className="text-red-500">*</span>
                </label>
                <Input
                  value={zoomData.title}
                  onChange={(e) => setZoomData({ ...zoomData, title: e.target.value })}
                  placeholder="Contoh: Rapat Koordinasi Bulanan"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  value={zoomData.description || ''}
                  onChange={(e) => setZoomData({ ...zoomData, description: e.target.value })}
                  placeholder="Jelaskan tujuan atau agenda meeting..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Waktu Mulai <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    value={zoomData.start_at}
                    onChange={(e) => setZoomData({ ...zoomData, start_at: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Waktu Selesai <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    value={zoomData.end_at}
                    onChange={(e) => setZoomData({ ...zoomData, end_at: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimasi Jumlah Peserta
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={zoomData.participants_est || ''}
                    onChange={(e) => setZoomData({ ...zoomData, participants_est: parseInt(e.target.value) || 0 })}
                    placeholder="Contoh: 20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jumlah Breakout Rooms
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    value={zoomData.breakout_rooms || ''}
                    onChange={(e) => setZoomData({ ...zoomData, breakout_rooms: parseInt(e.target.value) || 0 })}
                    placeholder="Contoh: 3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Co-Host (Opsional)
                </label>
                <Input
                  value={zoomData.cohost_name || ''}
                  onChange={(e) => setZoomData({ ...zoomData, cohost_name: e.target.value })}
                  placeholder="Nama co-host meeting"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  onClick={() => navigate('/tickets')}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  isLoading={loading}
                  className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Buat Booking
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
  );
};
