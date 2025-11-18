import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { userService } from '../../api/services/user.service';

interface RoleOption {
  name: string;
  description: string;
}

export const CreateUserPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    unit: '',
    roles: [] as string[],
  });

  const roleOptions: RoleOption[] = [
    { name: 'pegawai', description: 'Pemohon layanan' },
    { name: 'teknisi', description: 'Pelaksana perbaikan' },
    { name: 'admin_layanan', description: 'Pengelola tiket layanan' },
    { name: 'admin_penyedia', description: 'Pengelola WO & Kartu Kendali' },
    { name: 'super_admin', description: 'Pengelola sistem utama' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setValidationErrors({});

    // Client-side validation
    const errors: Record<string, string> = {};
    if (!formData.name) errors.name = 'Nama harus diisi';
    if (!formData.email) errors.email = 'Email harus diisi';
    if (!formData.password) errors.password = 'Password harus diisi';
    if (formData.password.length < 8) errors.password = 'Password minimal 8 karakter';
    if (formData.password !== formData.password_confirmation) {
      errors.password_confirmation = 'Konfirmasi password tidak cocok';
    }
    if (formData.roles.length === 0) {
      errors.roles = 'Pilih minimal satu role';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setLoading(false);
      return;
    }

    try {
      await userService.createUser(formData);
      alert('User berhasil dibuat!');
      navigate('/users');
    } catch (err: any) {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || 'Gagal membuat user');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (roleName: string) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.includes(roleName)
        ? prev.roles.filter((r) => r !== roleName)
        : [...prev.roles, roleName],
    }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/users')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tambah User Baru</h1>
          <p className="text-gray-600 mt-1">Buat akun pengguna baru</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Data Pribadi */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Data Pribadi</h2>
          <div className="space-y-4">
            <div>
              <Input
                label="Nama Lengkap"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Ahmad Fauzi"
              />
              {validationErrors.name && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.name}</p>
              )}
            </div>

            <div>
              <Input
                label="Email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="contoh@bps.go.id"
              />
              {validationErrors.email && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <Input
                label="Nomor Telepon"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="08xx-xxxx-xxxx"
              />
              {validationErrors.phone && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.phone}</p>
              )}
            </div>

            <div>
              <Input
                label="Unit Kerja"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="Contoh: Bagian Umum"
              />
              {validationErrors.unit && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.unit}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Password */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Keamanan</h2>
          <div className="space-y-4">
            <div>
              <Input
                label="Password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Minimal 8 karakter"
              />
              {validationErrors.password && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.password}</p>
              )}
            </div>

            <div>
              <Input
                label="Konfirmasi Password"
                type="password"
                required
                value={formData.password_confirmation}
                onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                placeholder="Ketik ulang password"
              />
              {validationErrors.password_confirmation && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.password_confirmation}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Role Selection */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Role & Hak Akses</h2>
          <p className="text-sm text-gray-600 mb-4">
            Pilih satu atau lebih role untuk user ini
          </p>
          <div className="space-y-3">
            {roleOptions.map((role) => (
              <label
                key={role.name}
                className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.roles.includes(role.name)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.roles.includes(role.name)}
                  onChange={() => toggleRole(role.name)}
                  className="mt-1 h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="ml-3 flex-1">
                  <div className="font-medium text-gray-900">
                    {role.name.replace('_', ' ').toUpperCase()}
                  </div>
                  <div className="text-sm text-gray-600">{role.description}</div>
                </div>
              </label>
            ))}
          </div>
          {validationErrors.roles && (
            <p className="text-sm text-red-600 mt-2">{validationErrors.roles}</p>
          )}
          {formData.roles.length === 0 && (
            <p className="text-sm text-orange-600 mt-2">
              Minimal pilih satu role
            </p>
          )}
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/users')}
            disabled={loading}
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={loading || formData.roles.length === 0}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Menyimpan...
              </>
            ) : (
              'Simpan User'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};
