# Setup Notifikasi Email & WhatsApp

## 📧 **EMAIL NOTIFICATION SETUP**

### 1. **Menggunakan Gmail SMTP**

Update `.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=sigap.ti@bps.go.id
MAIL_PASSWORD=your_app_password_here
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@bps.go.id"
MAIL_FROM_NAME="SIGAP TI BPS NTB"
```

**Cara mendapatkan App Password Gmail:**

1. Login ke Google Account
2. Buka https://myaccount.google.com/security
3. Enable "2-Step Verification"
4. Buka "App passwords"
5. Generate password untuk "Mail"
6. Copy password ke `MAIL_PASSWORD`

### 2. **Menggunakan SMTP Server BPS (Jika ada)**

```env
MAIL_MAILER=smtp
MAIL_HOST=mail.bps.go.id
MAIL_PORT=587
MAIL_USERNAME=sigap.ti@bps.go.id
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
```

### 3. **Testing Email (Development)**

Gunakan Mailtrap.io atau log:

```env
MAIL_MAILER=log
```

Email akan tersimpan di `storage/logs/laravel.log`

---

## 📱 **WHATSAPP NOTIFICATION SETUP**

### 1. **Menggunakan Fonnte (Recommended)**

**Daftar Fonnte:**

1. Buka https://fonnte.com
2. Register akun
3. Beli paket (mulai Rp 75.000/bulan)
4. Dapatkan API Token

**Update `.env`:**

```env
WHATSAPP_API_URL=https://api.fonnte.com
WHATSAPP_API_KEY=your_fonnte_token_here
```

**Fitur Fonnte:**

-   ✅ Multi-device WhatsApp
-   ✅ No banned risk
-   ✅ API stabil
-   ✅ Dashboard monitoring

### 2. **Alternatif: Wablas**

```env
WHATSAPP_API_URL=https://solo.wablas.com
WHATSAPP_API_KEY=your_wablas_token_here
```

Ubah `WhatsAppService.php` sesuaikan format API Wablas.

### 3. **Disable WhatsApp (Development)**

Biarkan kosong atau hapus dari .env:

```env
WHATSAPP_API_KEY=
```

WhatsApp notification akan di-skip otomatis.

---

## 🔔 **NOTIFICATION CHANNELS**

Setiap notification bisa pilih channel:

```php
$notificationService->create(
    $userId,
    'Judul Notifikasi',
    'Isi pesan notifikasi',
    ['database', 'email', 'whatsapp'], // Channel pilihan
    'https://app.url/tickets/123' // Optional action URL
);
```

**Channel Options:**

-   `database` → Notifikasi di aplikasi (wajib, default)
-   `email` → Kirim ke email user
-   `whatsapp` → Kirim ke nomor HP user

**Strategi Channel per Notifikasi:**

| Event                       | Database | Email | WhatsApp |
| --------------------------- | -------- | ----- | -------- |
| Ticket Created              | ✅       | ✅    | ❌       |
| Ticket Assigned (Teknisi)   | ✅       | ✅    | ✅       |
| Ticket Assigned (Requester) | ✅       | ✅    | ❌       |
| Diagnosis Created           | ✅       | ✅    | ✅       |
| Work Order Created          | ✅       | ✅    | ❌       |
| Work Order Completed        | ✅       | ✅    | ✅       |
| Ticket Resolved             | ✅       | ✅    | ✅       |
| Zoom Approved               | ✅       | ✅    | ✅       |
| Zoom Rejected               | ✅       | ✅    | ✅       |
| Comment Added               | ✅       | ✅    | ❌       |

---

## 🧪 **TESTING NOTIFICATIONS**

### Test Email:

```bash
php artisan tinker
```

```php
use App\Mail\TicketNotification;
use Illuminate\Support\Facades\Mail;

Mail::to('your@email.com')->send(
    new TicketNotification(
        'Test Notifikasi',
        'Ini adalah test email dari SIGAP TI',
        'http://localhost:5173/tickets/1'
    )
);
```

### Test WhatsApp:

```php
use App\Services\WhatsAppService;

$wa = app(WhatsAppService::class);
$wa->sendTicketNotification(
    '081234567890',
    'Test WhatsApp',
    'Ini adalah test WhatsApp dari SIGAP TI'
);
```

### Test Full Notification:

```php
use App\Services\NotificationService;

$notif = app(NotificationService::class);
$notif->create(
    1, // user_id
    'Test Lengkap',
    'Test notifikasi ke semua channel',
    ['database', 'email', 'whatsapp'],
    'http://localhost:5173'
);
```

---

## ⚙️ **KONFIGURASI LANJUTAN**

### 1. **Queue untuk Performance**

Untuk production, gunakan queue agar tidak blocking:

**Install Redis (Recommended):**

```bash
composer require predis/predis
```

**Update `.env`:**

```env
QUEUE_CONNECTION=redis
```

**Update NotificationService.php:**

```php
use Illuminate\Support\Facades\Mail;

// Ganti
Mail::to($email)->send(new TicketNotification(...));

// Dengan
Mail::to($email)->queue(new TicketNotification(...));
```

**Run Queue Worker:**

```bash
php artisan queue:work
```

### 2. **Rate Limiting WhatsApp**

Tambahkan di `WhatsAppService.php`:

```php
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;

protected function sendMessage(string $phone, string $message): bool
{
    // Rate limit: max 10 pesan per menit per nomor
    $key = 'whatsapp:' . $phone;

    if (RateLimiter::tooManyAttempts($key, 10)) {
        Log::warning("WhatsApp rate limit exceeded for {$phone}");
        return false;
    }

    RateLimiter::hit($key, 60);

    // ... existing code
}
```

### 3. **Custom Email Template**

Edit `resources/views/emails/ticket-notification.blade.php` sesuai branding BPS.

### 4. **Logging & Monitoring**

Semua notification dicatat di logs:

-   Email: `storage/logs/laravel.log`
-   WhatsApp: `storage/logs/laravel.log`
-   Database: `notifications` table

---

## 🚨 **TROUBLESHOOTING**

### Email tidak terkirim?

1. ✅ Check `MAIL_*` config di `.env`
2. ✅ Test koneksi SMTP: `telnet smtp.gmail.com 587`
3. ✅ Check firewall/network
4. ✅ Lihat logs: `storage/logs/laravel.log`
5. ✅ Test dengan Mailtrap dulu

### WhatsApp tidak terkirim?

1. ✅ Check `WHATSAPP_API_KEY` valid
2. ✅ Check nomor HP user ada & format benar (08xxx)
3. ✅ Check saldo/kuota Fonnte
4. ✅ Test API langsung dengan curl
5. ✅ Lihat logs error

### User tidak terima notifikasi?

1. ✅ Check email/phone user sudah diisi
2. ✅ Check spam folder untuk email
3. ✅ Check nomor WhatsApp aktif
4. ✅ Check logs untuk error
5. ✅ Test channel satu-satu

---

## 📝 **PRODUCTION CHECKLIST**

-   [ ] Setup SMTP credentials (Gmail App Password / BPS SMTP)
-   [ ] Beli & setup Fonnte API token
-   [ ] Update `FRONTEND_URL` ke domain production
-   [ ] Enable queue (Redis) untuk performance
-   [ ] Test semua notification scenarios
-   [ ] Setup monitoring & alerting
-   [ ] Backup notification logs
-   [ ] Document user untuk whitelist email/WA
