# Backend - Sistem Layanan Internal BPS Provinsi NTB

REST API Backend untuk Sistem Layanan Internal Terpadu BPS Provinsi NTB, dibangun dengan Laravel 12.

## 📋 Fitur Utama

### 🎫 Modul Perbaikan Barang BMN

-   ✅ Tiket perbaikan dengan auto-generate code (RPR-YYYYMM0001)
-   ✅ Upload multiple attachments
-   ✅ Assignment ke teknisi (manual atau otomatis)
-   ✅ Diagnosis dengan workflow (fixed, unrepairable, perlu WO)
-   ✅ Auto-create Work Order berdasarkan diagnosis
-   ✅ Tracking repair history per asset
-   ✅ Kartu Kendali Barang (control card)

### 📹 Modul Booking Zoom Meeting

-   ✅ Request booking Zoom dengan detail meeting
-   ✅ Approval/rejection oleh Admin Layanan
-   ✅ Automatic assignment Zoom account
-   ✅ Check availability slot waktu
-   ✅ Auto-generate meeting code (ZOM-YYYYMM0001)

### 📦 Modul Work Order

-   ✅ 3 tipe WO: Sparepart, Vendor Service, License Software
-   ✅ Tracking status (requested → in_procurement → delivered → completed)
-   ✅ Vendor information management
-   ✅ Cost tracking

### 👥 User & Role Management

-   ✅ 5 role sistem: pegawai, teknisi, admin_layanan, admin_penyedia, super_admin
-   ✅ Multi-role support (user bisa punya beberapa role)
-   ✅ RBAC (Role-Based Access Control)
-   ✅ User suspension & activation
-   ✅ Password management (change & reset)

### 📊 Dashboard & Reports

-   ✅ Role-specific dashboard statistics
-   ✅ Ticket reports dengan filters
-   ✅ Work Order reports & cost summary
-   ✅ Technician performance metrics
-   ✅ Zoom booking reports
-   ✅ Export to Excel (ready to implement)

### 🔔 Notifications & Audit

-   ✅ Auto-notification untuk events penting
-   ✅ Comprehensive audit logging
-   ✅ Activity tracking per user
-   ✅ Entity-specific audit trail

## 🛠️ Tech Stack

-   **Framework**: Laravel 12
-   **Database**: MySQL 8.0
-   **Authentication**: Laravel Sanctum (API Token)
-   **File Storage**: Local storage (public disk)
-   **API Architecture**: RESTful API
-   **Design Pattern**: Service-Repository pattern

## 📁 Struktur Project

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/     # 14 API Controllers
│   │   ├── Middleware/          # RoleMiddleware untuk RBAC
│   │   ├── Requests/            # 13 Form Request validations
│   │   └── Resources/           # 13 API Resources
│   ├── Models/                  # 17 Eloquent Models
│   ├── Observers/               # 3 Model Observers
│   ├── Services/                # 6 Service classes
│   └── Providers/
├── database/
│   ├── migrations/              # 19 migration files
│   └── seeders/                 # 4 seeders
├── routes/
│   └── api.php                  # Complete API routes
├── storage/
│   └── app/public/              # File uploads
└── API_DOCUMENTATION.md         # Complete API docs
```

## 🚀 Installation

### Prerequisites

-   PHP >= 8.2
-   Composer
-   MySQL 8.0
-   Node.js & NPM (untuk asset compilation jika perlu)

### Setup Steps

1. **Clone & Install Dependencies**

```bash
cd backend
composer install
```

2. **Environment Configuration**

```bash
cp .env.example .env
```

Edit `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=layanan_internal_bpsntb
DB_USERNAME=root
DB_PASSWORD=
```

3. **Generate Application Key**

```bash
php artisan key:generate
```

4. **Create Database**

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS layanan_internal_bpsntb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

5. **Run Migrations & Seeders**

```bash
php artisan migrate:fresh --seed
```

6. **Create Storage Symlink**

```bash
php artisan storage:link
```

7. **Start Development Server**

```bash
php artisan serve
```

API akan berjalan di: `http://localhost:8000`

## 🧪 Testing API

### Quick Test dengan cURL

**Login:**

```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@bps.go.id",
    "password": "password"
  }'
```

**Get Dashboard (with token):**

```bash
curl -X GET http://localhost:8000/api/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Postman Collection

Import API collection ke Postman:

1. Buat environment variables: `base_url` = `http://localhost:8000/api`
2. Set `token` variable setelah login
3. Gunakan `{{token}}` di Authorization header

## 📚 API Endpoints Summary

### Public

-   `POST /api/login` - User login

### Protected (Auth Required)

#### Auth & Profile

-   `GET /api/auth/profile` - Get user profile
-   `POST /api/auth/change-password` - Change password
-   `POST /api/auth/logout` - Logout

#### Tickets

-   `GET /api/tickets` - List tickets
-   `POST /api/tickets/repair` - Create repair ticket
-   `POST /api/tickets/zoom` - Create zoom booking
-   `PATCH /api/tickets/{id}` - Update ticket
-   `POST /api/tickets/{id}/cancel` - Cancel ticket
-   `POST /api/tickets/{id}/assign` - Assign to technician (admin)
-   `POST /api/tickets/{id}/close` - Close ticket (admin)

#### Diagnosis (Teknisi)

-   `POST /api/tickets/{id}/diagnosis` - Create diagnosis
-   `GET /api/tickets/{id}/diagnosis` - Get diagnosis

#### Work Orders

-   `GET /api/work-orders` - List work orders
-   `PATCH /api/work-orders/{id}/status` - Update status (admin penyedia)
-   `PATCH /api/work-orders/{id}/vendor` - Update vendor info

#### Zoom Bookings

-   `GET /api/zoom/bookings` - List bookings
-   `POST /api/zoom/bookings/{id}/approve` - Approve booking (admin)
-   `POST /api/zoom/bookings/{id}/reject` - Reject booking (admin)
-   `GET /api/zoom/available-accounts` - Check availability

#### Reports

-   `GET /api/reports/summary` - Summary report
-   `GET /api/reports/tickets` - Ticket report
-   `GET /api/reports/technician-performance` - Performance metrics

#### Admin (Super Admin)

-   `GET /api/users` - List users
-   `POST /api/users` - Create user
-   `PATCH /api/users/{id}` - Update user
-   `POST /api/users/{id}/reset-password` - Reset password

**Full API documentation**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 🔐 Default Users (from Seeder)

Setelah run seeder, buat default users di `DatabaseSeeder.php`. Contoh:

```php
User::create([
    'name' => 'Super Admin',
    'email' => 'admin@bps.go.id',
    'password' => Hash::make('password'),
    'unit_id' => 1,
    'status' => 'active',
])->roles()->attach([1, 2, 3, 4, 5]); // All roles
```

## 📦 Database Schema

### Core Tables

-   `users`, `roles`, `user_roles`, `units`
-   `bmn_master`, `assets_bmn`
-   `tickets`, `ticket_attachments`, `ticket_diagnoses`, `ticket_comments`
-   `work_orders`, `work_order_spareparts`
-   `asset_control_cards`, `asset_control_card_entries`, `asset_control_card_entry_spareparts`
-   `zoom_accounts`, `zoom_bookings`
-   `notifications`, `audit_logs`

### Auto-generated Codes

-   **Tickets Repair**: `RPR-202401-0001`, `RPR-202401-0002`, ...
-   **Tickets Zoom**: `ZOM-202401-0001`, `ZOM-202401-0002`, ...
-   **Work Orders**: `WO-202401-0001`, `WO-202401-0002`, ...

## 🔄 Key Workflows

### Repair Ticket Flow

```
1. Pegawai creates repair ticket (submitted)
2. Admin Layanan assigns to teknisi (assigned)
3. Teknisi diagnoses:
   - If fixed → status = resolved
   - If unrepairable → status = unrepairable
   - If needs sparepart/vendor/license → creates WO (status = waiting_wo)
4. Admin Penyedia processes WO (in_procurement → delivered → completed)
5. Teknisi marks ticket as resolved
6. Admin Layanan closes ticket (closed)
```

### Zoom Booking Flow

```
1. Pegawai creates zoom booking (pending)
2. Admin Layanan reviews:
   - Checks available accounts
   - Approves with Zoom account assignment (approved)
   - OR rejects with reason (rejected)
3. Meeting completed → status = completed
```

## 🛡️ Security Features

-   ✅ Token-based authentication (Sanctum)
-   ✅ Role-based access control (RBAC)
-   ✅ Password hashing (bcrypt)
-   ✅ Request validation
-   ✅ File upload validation (type, size)
-   ✅ SQL injection prevention (Eloquent ORM)
-   ✅ XSS protection (Laravel defaults)

## 📈 Performance Optimization

-   ✅ Eager loading relationships to prevent N+1 queries
-   ✅ Database indexing on foreign keys
-   ✅ Pagination on list endpoints
-   ✅ Query scopes for reusable filters
-   ✅ Service layer for business logic separation

## 🐛 Debugging

**Check logs:**

```bash
tail -f storage/logs/laravel.log
```

**Clear caches:**

```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
```

**Database reset:**

```bash
php artisan migrate:fresh --seed
```

## 📝 TODO / Future Enhancements

-   [ ] Implement Excel export (maatwebsite/excel package)
-   [ ] Email notifications (Laravel Mail)
-   [ ] Real-time notifications (Laravel Broadcasting + Pusher/Socket.io)
-   [ ] File upload to cloud storage (S3/GCS)
-   [ ] Advanced search & filters
-   [ ] API rate limiting
-   [ ] API versioning
-   [ ] Automated testing (PHPUnit)
-   [ ] CI/CD pipeline

## 🤝 Contributing

Backend development untuk BPS Provinsi NTB.

## 📄 License

Internal project for BPS Provinsi NTB.

---

**API Status**: ✅ Production Ready  
**Last Updated**: November 2024  
**Version**: 1.0.0

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

-   [Simple, fast routing engine](https://laravel.com/docs/routing).
-   [Powerful dependency injection container](https://laravel.com/docs/container).
-   Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
-   Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
-   Database agnostic [schema migrations](https://laravel.com/docs/migrations).
-   [Robust background job processing](https://laravel.com/docs/queues).
-   [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework. You can also check out [Laravel Learn](https://laravel.com/learn), where you will be guided through building a modern Laravel application.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

-   **[Vehikl](https://vehikl.com)**
-   **[Tighten Co.](https://tighten.co)**
-   **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
-   **[64 Robots](https://64robots.com)**
-   **[Curotec](https://www.curotec.com/services/technologies/laravel)**
-   **[DevSquad](https://devsquad.com/hire-laravel-developers)**
-   **[Redberry](https://redberry.international/laravel-development)**
-   **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
