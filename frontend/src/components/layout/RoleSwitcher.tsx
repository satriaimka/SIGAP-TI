import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

const roleConfig = {
  super_admin: {
    name: 'Super Admin',
    icon: '👑',
    color: 'bg-purple-100 text-purple-700 border-purple-300',
    activeColor: 'bg-purple-600 text-white',
  },
  admin_layanan: {
    name: 'Admin Layanan',
    icon: '🎯',
    color: 'bg-blue-100 text-blue-700 border-blue-300',
    activeColor: 'bg-blue-600 text-white',
  },
  admin_penyedia: {
    name: 'Admin Penyedia',
    icon: '📦',
    color: 'bg-green-100 text-green-700 border-green-300',
    activeColor: 'bg-green-600 text-white',
  },
  teknisi: {
    name: 'Teknisi',
    icon: '🔧',
    color: 'bg-orange-100 text-orange-700 border-orange-300',
    activeColor: 'bg-orange-600 text-white',
  },
  pegawai: {
    name: 'Pegawai',
    icon: '👤',
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    activeColor: 'bg-gray-600 text-white',
  },
};

export const RoleSwitcher = () => {
  const { user, activeRole, switchRole } = useAuthStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  if (!user || user.roles.length <= 1) {
    return null; // Tidak tampil jika hanya punya 1 role
  }

  const handleRoleSwitch = (role: string) => {
    switchRole(role);
    setIsOpen(false);
    
    // Redirect ke dashboard sesuai role
    navigate('/dashboard');
  };

  const currentRoleConfig = roleConfig[activeRole as keyof typeof roleConfig];

  return (
    <div className="relative mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-3 py-2.5 rounded-lg border transition-all flex items-center justify-between ${
          currentRoleConfig?.activeColor || 'bg-gray-600 text-white border-gray-600'
        } hover:opacity-90`}
      >
        <div className="flex items-center space-x-2">
          <span className="text-lg">{currentRoleConfig?.icon}</span>
          <div className="text-left">
            <p className="text-[10px] opacity-80 font-medium">Role Aktif</p>
            <p className="text-sm font-semibold">{currentRoleConfig?.name}</p>
          </div>
        </div>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-40">
            <div className="p-2">
              <p className="text-[10px] font-semibold text-gray-500 px-3 py-1.5 uppercase tracking-wider">
                Pilih Role
              </p>
              <div className="space-y-1">
                {user.roles.map((role) => {
                  const config = roleConfig[role as keyof typeof roleConfig];
                  const isActive = role === activeRole;

                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleSwitch(role)}
                      className={`w-full px-3 py-2 rounded-md transition-all flex items-center space-x-2.5 text-sm ${
                        isActive
                          ? config.activeColor
                          : `${config.color} hover:shadow-sm border`
                      }`}
                    >
                      <span className="text-base">{config.icon}</span>
                      <div className="text-left flex-1">
                        <p className="font-medium">{config.name}</p>
                      </div>
                      {isActive && (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
