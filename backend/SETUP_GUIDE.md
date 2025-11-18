# 🚀 SETUP GUIDE - SIGAP TI Backend

Panduan lengkap untuk setup dan deployment Backend API SIGAP TI BPS Provinsi NTB.

---

## ✅ PRE-REQUISITES CHECKLIST

Pastikan semua requirement berikut sudah terinstall:

-   [ ] PHP >= 8.2 ([Download](https://www.php.net/downloads))
-   [ ] Composer ([Download](https://getcomposer.org/download/))
-   [ ] MySQL >= 8.0 atau MariaDB >= 10.11
-   [ ] Node.js & NPM (opsional, untuk asset compilation)
-   [ ] Git

**Verifikasi instalasi:**

```bash
php -v        # Should show PHP 8.2+
composer -V   # Should show Composer version
mysql --version
```

---

## 📥 STEP 1: Clone & Install

```bash
# Navigate to project directory
cd backend

# Install PHP dependencies
composer install

# This will install:
# - Laravel 12
# - Laravel Sanctum (Authentication)
# - All required packages
```

**Expected output:**

```
Installing dependencies from lock file...
Package operations: X installs, 0 updates, 0 removals
  - Installing symfony/...
  ...
Generating optimized autoload files
```

---

## ⚙️ STEP 2: Environment Configuration

### Create .env file

```bash
cp .env.example .env
```

### Generate Application Key

```bash
php artisan key:generate
```

This will set `APP_KEY` in your `.env` file.

### Configure Database

Edit `.env` file:

```env
# Application
APP_NAME="SIGAP TI BPS NTB"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Locale
APP_LOCALE=id
APP_FALLBACK_LOCALE=en

# Database - MySQL
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sigap_ti
DB_USERNAME=root
DB_PASSWORD=YourPasswordHere

# Filesystem
FILESYSTEM_DISK=public

# Queue (for background jobs)
QUEUE_CONNECTION=database

# Cache
CACHE_STORE=database
```

**For Laragon Users:**

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
```

**For XAMPP Users:**

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
```

---

## 🗄️ STEP 3: Database Setup

### Option A: Using MySQL Command Line

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE sigap_ti CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Verify
SHOW DATABASES;

# Exit
exit;
```

### Option B: Using phpMyAdmin

1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Click "New" in sidebar
3. Database name: `sigap_ti`
4. Collation: `utf8mb4_unicode_ci`
5. Click "Create"

### Option C: Let Laravel Create It (MySQL 8+)

```bash
# Make sure DB_DATABASE in .env matches your desired name
php artisan migrate
# If database doesn't exist, MySQL will prompt to create it
```

---

## 🔄 STEP 4: Run Migrations

```bash
# Run all migrations (creates 20 tables)
php artisan migrate

# Expected output:
# INFO  Running migrations.
# 2024_01_01_000001_create_roles_table .............. 15ms DONE
# 2024_01_01_000002_create_units_table .............. 12ms DONE
# 2024_01_01_000003_create_users_table .............. 18ms DONE
# ...
# 2024_01_01_000019_create_audit_logs_table ......... 14ms DONE
# 2025_11_17_172547_create_personal_access_tokens_table ... 16ms DONE
```

**Tables created:**

-   roles, units, users, user_roles
-   bmn_master, assets_bmn
-   tickets, ticket_attachments, ticket_diagnoses, ticket_comments
-   work_orders, work_order_spareparts
-   asset_control_cards, asset_control_card_entries, asset_control_card_entry_spareparts
-   zoom_accounts, zoom_bookings
-   notifications, audit_logs
-   personal_access_tokens

---

## 🌱 STEP 5: Seed Database

```bash
# Seed with sample data
php artisan db:seed

# This will create:
# - 5 Roles (pegawai, teknisi, admin_layanan, admin_penyedia, super_admin)
# - 5 Units (IPDS, Statistik Sosial, Produksi, Distribusi, Neraca)
# - 9 Users with various roles
# - Sample Zoom accounts
# - Sample BMN master data
```

**Default users created:**

| Email                    | Password | Role            | Purpose            |
| ------------------------ | -------- | --------------- | ------------------ |
| admin@bps.go.id          | password | Super Admin     | Full access        |
| admin.layanan@bps.go.id  | password | Admin Layanan   | Ticket management  |
| admin.penyedia@bps.go.id | password | Admin Penyedia  | WO & Control Card  |
| teknisi1@bps.go.id       | password | Teknisi         | Repair technician  |
| teknisi2@bps.go.id       | password | Teknisi         | Repair technician  |
| pegawai1@bps.go.id       | password | Pegawai         | Regular employee   |
| pegawai2@bps.go.id       | password | Pegawai         | Regular employee   |
| pegawai3@bps.go.id       | password | Pegawai         | Regular employee   |
| multi@bps.go.id          | password | Pegawai+Teknisi | Multi-role example |

⚠️ **IMPORTANT:** Change these passwords in production!

---

## 🔗 STEP 6: Storage Link

Create symbolic link for public file access:

```bash
# Windows (run as Administrator)
php artisan storage:link

# Linux/Mac
php artisan storage:link
```

This creates: `public/storage` → `storage/app/public`

**Verify:**

```bash
# Windows
dir public\storage

# Linux/Mac
ls -la public/storage
```

---

## 🚀 STEP 7: Run Development Server

```bash
php artisan serve

# Output:
# INFO  Server running on [http://127.0.0.1:8000]
# Press Ctrl+C to stop the server
```

**Alternative ports:**

```bash
php artisan serve --port=8001
```

---

## 🧪 STEP 8: Test API

### Using Browser

Open: http://localhost:8000/api/login

### Using cURL

```bash
# Login
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bps.go.id","password":"password"}'

# Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "1|xxxxxxxxxxxxx"
  }
}

# Get Profile (use token from login)
curl http://localhost:8000/api/auth/profile \
  -H "Authorization: Bearer 1|xxxxxxxxxxxxx"
```

### Using Postman

1. **Import Collection** (optional - create one)
2. **Login Request:**
    - Method: POST
    - URL: `http://localhost:8000/api/login`
    - Headers: `Content-Type: application/json`
    - Body (raw JSON):
    ```json
    {
        "email": "admin@bps.go.id",
        "password": "password"
    }
    ```
3. **Copy token** from response
4. **Set Authorization** for other requests:
    - Type: Bearer Token
    - Token: (paste token here)

---

## 🔍 TROUBLESHOOTING

### Error: "Class 'PDO' not found"

**Solution:** Enable PDO extension in php.ini

```ini
extension=pdo_mysql
```

Restart web server.

### Error: "SQLSTATE[HY000] [1045] Access denied"

**Solution:** Check DB credentials in .env

```bash
DB_USERNAME=root
DB_PASSWORD=your_actual_password
```

### Error: "Base table or view not found"

**Solution:** Run migrations

```bash
php artisan migrate:fresh --seed
```

### Error: "The storage link could not be created"

**Solution:** Delete existing link first

```bash
# Windows
rmdir public\storage
php artisan storage:link

# Linux/Mac
rm public/storage
php artisan storage:link
```

### Error: "file_put_contents(...): failed to open stream"

**Solution:** Set proper permissions

```bash
# Linux/Mac
chmod -R 775 storage bootstrap/cache

# Windows - run as Administrator or check folder permissions
```

### API returns 404 for all routes

**Solution:** Check Apache/Nginx configuration for Laravel routing

---

## 📚 ADDITIONAL COMMANDS

### Clear Cache

```bash
# Clear all cache
php artisan optimize:clear

# Clear specific cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

### Reset Database

```bash
# ⚠️ WARNING: This deletes ALL data!
php artisan migrate:fresh --seed

# Or step by step:
php artisan db:wipe          # Drop all tables
php artisan migrate          # Run migrations
php artisan db:seed          # Seed data
```

### View Routes

```bash
php artisan route:list

# Filter by API
php artisan route:list --path=api

# Search specific route
php artisan route:list --path=tickets
```

### Run Tests

```bash
php artisan test

# Run specific test
php artisan test --filter TicketTest
```

---

## 🔐 SECURITY CHECKLIST (Production)

-   [ ] Change all default passwords
-   [ ] Set `APP_ENV=production`
-   [ ] Set `APP_DEBUG=false`
-   [ ] Use strong `APP_KEY`
-   [ ] Use HTTPS
-   [ ] Configure CORS properly
-   [ ] Set up rate limiting
-   [ ] Enable firewall
-   [ ] Regular backups
-   [ ] Update dependencies regularly

---

## 📞 NEED HELP?

-   **Documentation:** See `README.md` for API endpoints
-   **Verification Report:** See `BACKEND_VERIFICATION_REPORT.md` for complete feature list
-   **Issues:** Contact IT Team BPS Provinsi NTB

---

**Setup Complete!** ✅  
Your backend API is now ready at: http://localhost:8000/api
