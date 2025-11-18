# Role Switching Feature

## ✅ Implementasi Selesai!

Sistem sekarang memiliki **Role Switching** untuk user dengan multi-role. Fitur ini memungkinkan user untuk:

### 1. **Switch Role Dinamis**
- User dengan lebih dari 1 role dapat memilih role aktif
- UI sidebar berubah sesuai role yang dipilih
- Dashboard berubah sesuai role yang dipilih
- Menu yang tidak sesuai role disembunyikan

### 2. **Komponen yang Dibuat**

#### `RoleSwitcher.tsx`
- Dropdown selector di sidebar
- Visual badge dengan icon dan warna berbeda per role:
  - 👑 Super Admin (Purple)
  - 🎯 Admin Layanan (Blue)
  - 📦 Admin Penyedia (Green)
  - 🔧 Teknisi (Orange)
  - 👤 Pegawai (Gray)

#### `DashboardRouter.tsx`
- Router yang mengarahkan ke dashboard sesuai activeRole
- Automatic dashboard switching saat role berubah

#### Dashboard per Role:
1. **SuperAdminDashboard.tsx** - Full overview sistem
2. **AdminLayananDashboard.tsx** - Tiket management
3. **AdminPenyediaDashboard.tsx** - Work Order & Kartu Kendali
4. **TeknisiDashboard.tsx** - Assigned tickets
5. **PegawaiDashboard.tsx** - User's own tickets

### 3. **State Management**

```typescript
// authStore.ts - Added activeRole
{
  activeRole: string | null;  // Role yang sedang aktif
  switchRole: (role: string) => void;  // Function untuk ganti role
}
```

**Auto Default Role Priority:**
```
super_admin > admin_layanan > admin_penyedia > teknisi > pegawai
```

### 4. **Role-Based Menu**

Menu sidebar sekarang **filtered berdasarkan activeRole**:

| Menu | Pegawai | Teknisi | Admin Layanan | Admin Penyedia | Super Admin |
|------|---------|---------|---------------|----------------|-------------|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Tiket | ✅ | ✅ | ✅ | ✅ | ✅ |
| Work Order | ❌ | ❌ | ❌ | ✅ | ✅ |
| Kartu Kendali | ❌ | ❌ | ❌ | ✅ | ✅ |
| Booking Zoom | ✅ | ✅ | ✅ | ✅ | ✅ |
| Master BMN | ❌ | ❌ | ✅ | ❌ | ✅ |
| User Management | ❌ | ❌ | ❌ | ❌ | ✅ |
| Reports | ❌ | ❌ | ✅ | ✅ | ✅ |
| Audit Logs | ❌ | ❌ | ❌ | ❌ | ✅ |

### 5. **User Flow**

```
User Login (multi role: pegawai + teknisi)
    ↓
Default role: teknisi (priority higher)
    ↓
Dashboard → TeknisiDashboard
Sidebar → Menu teknisi
    ↓
User click RoleSwitcher → Select "Pegawai"
    ↓
activeRole changed to "pegawai"
    ↓
Auto redirect to /dashboard
Dashboard → PegawaiDashboard
Sidebar → Menu pegawai (Work Order hidden)
```

### 6. **Test User Multi-Role**

Database seeder sudah membuat user test:

```
Email: multi@bps.go.id
Password: password
Roles: pegawai + teknisi

Login → Bisa switch antara:
  - Dashboard Pegawai (submit tiket)
  - Dashboard Teknisi (kerja tiket)
```

### 7. **Persistent State**

- `activeRole` disimpan di **localStorage**
- Tetap konsisten setelah refresh
- Auto-cleared saat logout

### 8. **Next Steps**

✅ Role switching implemented
✅ Dashboard per role created
✅ Menu filtering based on role
🔄 Dashboard API integration (will populate with real data)
🔄 Role-specific pages (teknisi diagnosis, admin WO, etc)

## Testing

1. Login dengan `multi@bps.go.id`
2. Lihat RoleSwitcher di sidebar (jika punya 2+ role)
3. Klik switcher untuk ganti role
4. Dashboard dan menu otomatis berubah
5. Cek localStorage: `activeRole` key

---

**Status:** ✅ **FULLY FUNCTIONAL**
