# API Documentation - Sistem Layanan Internal BPS Provinsi NTB

## Base URL

```
http://localhost:8000/api
```

## Authentication

Sistem menggunakan **Laravel Sanctum** untuk autentikasi API berbasis token.

### Login

```http
POST /login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "user": {
            "id": 1,
            "name": "John Doe",
            "email": "user@example.com",
            "roles": ["pegawai"],
            "unit": { "id": 1, "name": "IPDS" }
        },
        "token": "1|abc123def456..."
    }
}
```

### Using Token

Semua endpoint yang memerlukan autentikasi harus menyertakan header:

```
Authorization: Bearer {token}
```

---

## Role-Based Access Control (RBAC)

| Role               | Deskripsi                                                   |
| ------------------ | ----------------------------------------------------------- |
| **pegawai**        | Pegawai umum - dapat membuat tiket perbaikan & booking zoom |
| **teknisi**        | Teknisi - dapat mendiagnosis tiket yang ditugaskan          |
| **admin_layanan**  | Admin Layanan - mengelola tiket & booking zoom              |
| **admin_penyedia** | Admin Penyedia - mengelola Work Order                       |
| **super_admin**    | Super Admin - akses penuh termasuk user management          |

---

## Endpoints

### 🔐 **Authentication**

#### Get Profile

```http
GET /auth/profile
Authorization: Bearer {token}
```

#### Logout

```http
POST /auth/logout
Authorization: Bearer {token}
```

#### Logout All Devices

```http
POST /auth/logout-all
Authorization: Bearer {token}
```

#### Change Password

```http
POST /auth/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "current_password": "oldpassword123",
  "new_password": "newpassword123",
  "new_password_confirmation": "newpassword123"
}
```

#### Reset User Password (Super Admin)

```http
POST /users/{id}/reset-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "new_password": "resetpassword123",
  "new_password_confirmation": "resetpassword123"
}
```

**Roles:** super_admin

---

### 📊 **Dashboard**

#### Get Dashboard Statistics

```http
GET /dashboard
Authorization: Bearer {token}
```

**Response berdasarkan role:**

-   **Pegawai**: my_tickets stats
-   **Teknisi**: technician_stats
-   **Admin Layanan**: admin_layanan_stats
-   **Admin Penyedia**: admin_penyedia_stats
-   **Super Admin**: super_admin_stats + all others

#### Get Recent Activities

```http
GET /dashboard/activities
Authorization: Bearer {token}
```

---

### 🎫 **Tickets**

#### Get All Tickets

```http
GET /tickets?type=repair&status=submitted&my_tickets=1&per_page=15
Authorization: Bearer {token}
```

**Query Parameters:**

-   `type`: repair | zoom
-   `status`: submitted | assigned | in_progress | waiting_wo | resolved | closed | unrepairable
-   `my_tickets`: 1 (untuk melihat tiket sendiri)
-   `assigned_to_me`: 1 (untuk teknisi melihat tiket yang ditugaskan)
-   `per_page`: jumlah item per halaman (default: 15)

#### Create Repair Ticket

```http
POST /tickets/repair
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "kode_barang": "3.02.01.01.001",
  "nup": "00001",
  "description": "Laptop tidak bisa menyala",
  "attachments[]": [file1.jpg, file2.pdf]
}
```

**Roles:** pegawai, admin_layanan, super_admin

#### Create Zoom Booking Ticket

```http
POST /tickets/zoom
Authorization: Bearer {token}
Content-Type: application/json

{
  "meeting_title": "Rapat Koordinasi",
  "description": "Rapat bulanan tim",
  "start_at": "2024-02-15 09:00:00",
  "end_at": "2024-02-15 11:00:00",
  "participants_count": 50,
  "meeting_password": "rapat123"
}
```

**Roles:** pegawai, admin_layanan, super_admin

#### Get Ticket Detail

```http
GET /tickets/{id}
Authorization: Bearer {token}
```

#### Assign Ticket to Technician

```http
POST /tickets/{id}/assign
Authorization: Bearer {token}
Content-Type: application/json

{
  "assignee_id": 5
}
```

**Roles:** admin_layanan, super_admin

#### Get Recommended Technician

```http
GET /tickets/recommend/technician
Authorization: Bearer {token}
```

Returns teknisi dengan workload paling sedikit.

#### Close Ticket

```http
POST /tickets/{id}/close
Authorization: Bearer {token}
```

**Roles:** admin_layanan, super_admin

#### Get Ticket Statistics

```http
GET /tickets/statistics
Authorization: Bearer {token}
```

#### Update Ticket

```http
PATCH /tickets/{id}
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "description": "Updated description",
  "attachments[]": [file1.jpg, file2.pdf]
}
```

Only requester can update, only before ticket is assigned.

#### Cancel Ticket

```http
POST /tickets/{id}/cancel
Authorization: Bearer {token}
```

Only requester can cancel their own ticket before it's in progress.

#### Add Attachments

```http
POST /tickets/{id}/attachments
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "attachments[]": [file1.jpg, file2.pdf]
}
```

#### Delete Attachment

```http
DELETE /tickets/{ticketId}/attachments/{attachmentId}
Authorization: Bearer {token}
```

Only uploader or admin can delete.

#### Download Attachment

```http
GET /tickets/{ticketId}/attachments/{attachmentId}/download
Authorization: Bearer {token}
```

Returns file download.

---

### 🩺 **Diagnosis (Teknisi Only)**

#### Create Diagnosis

```http
POST /tickets/{id}/diagnosis
Authorization: Bearer {token}
Content-Type: application/json

{
  "diagnosis_description": "RAM rusak, perlu diganti",
  "next_action": "sparepart",
  "cost_estimate": 500000,
  "estimated_completion_days": 3,
  "sparepart_name": "RAM DDR4 8GB",
  "sparepart_spec": "Kingston DDR4 8GB 2666MHz",
  "sparepart_quantity": 1,
  "sparepart_unit": "pcs"
}
```

**next_action values:**

-   `fixed`: Langsung selesai (tidak perlu WO)
-   `unrepairable`: Tidak bisa diperbaiki
-   `sparepart`: Perlu sparepart (auto create WO)
-   `vendor`: Perlu vendor (auto create WO)
-   `license`: Perlu lisensi software (auto create WO)

**Roles:** teknisi, admin_layanan, super_admin

#### Get Diagnosis

```http
GET /tickets/{id}/diagnosis
Authorization: Bearer {token}
```

---

### 📦 **Work Orders**

#### Get All Work Orders

```http
GET /work-orders?status=requested&type=sparepart&per_page=15
Authorization: Bearer {token}
```

**Query Parameters:**

-   `status`: requested | in_procurement | delivered | completed | failed | cancelled
-   `type`: sparepart | vendor | license

#### Get Work Order Detail

```http
GET /work-orders/{id}
Authorization: Bearer {token}
```

#### Update Work Order Status

```http
PATCH /work-orders/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "in_procurement",
  "note": "Sedang dalam proses pengadaan"
}
```

**Roles:** admin_penyedia, super_admin

#### Update Vendor Information

```http
PATCH /work-orders/{id}/vendor
Authorization: Bearer {token}
Content-Type: application/json

{
  "vendor_name": "PT. Maju Bersama",
  "vendor_ref": "PO-2024-001"
}
```

**Roles:** admin_penyedia, super_admin

#### Get Work Order Statistics

```http
GET /work-orders/statistics
Authorization: Bearer {token}
```

---

### 📹 **Zoom Bookings**

#### Get All Zoom Bookings

```http
GET /zoom/bookings?status=pending&per_page=15
Authorization: Bearer {token}
```

**Query Parameters:**

-   `status`: pending | approved | rejected | completed

#### Get Zoom Booking Detail

```http
GET /zoom/bookings/{id}
Authorization: Bearer {token}
```

#### Approve Zoom Booking

```http
POST /zoom/bookings/{id}/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "zoom_account_id": 1,
  "meeting_id": "123-456-789",
  "meeting_link": "https://zoom.us/j/123456789",
  "note": "Approved untuk meeting room 1"
}
```

**Roles:** admin_layanan, super_admin

#### Reject Zoom Booking

```http
POST /zoom/bookings/{id}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "rejection_reason": "Waktu bentrok dengan rapat lain"
}
```

**Roles:** admin_layanan, super_admin

#### Get Available Zoom Accounts

```http
GET /zoom/available-accounts?start_at=2024-02-15 09:00:00&end_at=2024-02-15 11:00:00
Authorization: Bearer {token}
```

Returns akun zoom yang tidak ada booking pada waktu tersebut.

#### Get All Zoom Accounts

```http
GET /zoom/accounts
Authorization: Bearer {token}
```

**Roles:** super_admin

#### Get Zoom Statistics

```http
GET /zoom/bookings/statistics
Authorization: Bearer {token}
```

---

### 💬 **Comments**

#### Get Ticket Comments

```http
GET /tickets/{id}/comments
Authorization: Bearer {token}
```

#### Add Comment

```http
POST /tickets/{id}/comments
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "comment": "Update: Sudah diperiksa, RAM memang rusak",
  "attachment": file.jpg (optional)
}
```

#### Delete Comment

```http
DELETE /tickets/{ticketId}/comments/{commentId}
Authorization: Bearer {token}
```

Only comment owner or admin can delete.

---

### 🔔 **Notifications**

#### Get User Notifications

```http
GET /notifications?is_read=0&per_page=20
Authorization: Bearer {token}
```

#### Get Unread Count

```http
GET /notifications/unread-count
Authorization: Bearer {token}
```

#### Mark as Read

```http
POST /notifications/{id}/read
Authorization: Bearer {token}
```

#### Mark All as Read

```http
POST /notifications/read-all
Authorization: Bearer {token}
```

---

### 📦 **Assets (BMN)**

#### Get All Assets

```http
GET /assets?search=laptop&per_page=15
Authorization: Bearer {token}
```

#### Get Asset Detail with Repair History

```http
GET /assets/{id}
Authorization: Bearer {token}
```

Returns detail asset + semua tiket perbaikan + kartu kendali.

#### Search BMN Master

```http
GET /assets/search/bmn?kode_barang=3.02.01.01.001&nup=00001
Authorization: Bearer {token}
```

Digunakan untuk validasi saat membuat tiket perbairan.

#### Promote BMN to Asset

```http
POST /assets/promote
Authorization: Bearer {token}
Content-Type: application/json

{
  "kode_barang": "3.02.01.01.001",
  "nup": "00001",
  "lokasi": "Ruang IPDS"
}
```

**Roles:** admin_layanan, super_admin

---

### 👥 **User Management (Super Admin Only)**

#### Get All Users

```http
GET /users?role=teknisi&status=active&unit_id=1&per_page=15
Authorization: Bearer {token}
```

#### Create User

```http
POST /users
Authorization: Bearer {token}
Content-Type: application/json

{
  "unit_id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "081234567890",
  "status": "active",
  "role_ids": [1, 2]
}
```

#### Get User Detail

```http
GET /users/{id}
Authorization: Bearer {token}
```

#### Update User

```http
PATCH /users/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "John Doe Updated",
  "role_ids": [1, 3]
}
```

#### Update User Status

```http
PATCH /users/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "suspended"
}
```

#### Get All Roles

```http
GET /users/roles
Authorization: Bearer {token}
```

#### Get Technicians List

```http
GET /users/technicians
Authorization: Bearer {token}
```

Returns daftar teknisi aktif (untuk assignment).

---

### 🏢 **Units (Master Data)**

#### Get All Units

```http
GET /units
Authorization: Bearer {token}
```

#### Create Unit

```http
POST /units
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "IPDS",
  "description": "Integrasi Pengolahan dan Diseminasi Statistik"
}
```

**Roles:** super_admin

#### Get Unit Detail

```http
GET /units/{id}
Authorization: Bearer {token}
```

#### Update Unit

```http
PATCH /units/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "IPDS Updated"
}
```

**Roles:** super_admin

#### Delete Unit

```http
DELETE /units/{id}
Authorization: Bearer {token}
```

**Roles:** super_admin

---

### 📋 **BMN Master Management**

#### Get All BMN Master Data

```http
GET /bmn-master?search=laptop&per_page=20
Authorization: Bearer {token}
```

**Roles:** admin_layanan, super_admin

#### Create BMN Master Item

```http
POST /bmn-master
Authorization: Bearer {token}
Content-Type: application/json

{
  "kode_barang": "3.02.01.01.001",
  "nup": "00001",
  "nama_barang": "Laptop Dell Latitude",
  "merk": "Dell",
  "tipe_barang": "Latitude 5420"
}
```

**Roles:** admin_layanan, super_admin

#### Get BMN Master Detail

```http
GET /bmn-master/{id}
Authorization: Bearer {token}
```

#### Update BMN Master

```http
PATCH /bmn-master/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "nama_barang": "Updated name",
  "merk": "Updated merk"
}
```

**Roles:** admin_layanan, super_admin

#### Delete BMN Master

```http
DELETE /bmn-master/{id}
Authorization: Bearer {token}
```

**Roles:** admin_layanan, super_admin

#### Bulk Import BMN

```http
POST /bmn-master/import
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "file": bmn_data.xlsx
}
```

**Roles:** admin_layanan, super_admin

---

### 📊 **Audit Logs**

#### Get All Audit Logs

```http
GET /audit-logs?user_id=1&action=ticket_created&entity_type=Ticket&from_date=2024-01-01&per_page=20
Authorization: Bearer {token}
```

**Roles:** admin_layanan, super_admin

#### Get My Activity Logs

```http
GET /audit-logs/my-logs?per_page=20
Authorization: Bearer {token}
```

All users can see their own activity.

#### Get Audit Logs for Specific Entity

```http
GET /audit-logs/Ticket/123
Authorization: Bearer {token}
```

Returns all audit logs for Ticket with ID 123.

**Roles:** admin_layanan, super_admin

#### Get Audit Statistics

```http
GET /audit-logs/statistics
Authorization: Bearer {token}
```

**Roles:** admin_layanan, super_admin

---

### 📈 **Reports & Analytics**

#### Get Summary Report

```http
GET /reports/summary?from_date=2024-01-01&to_date=2024-01-31
Authorization: Bearer {token}
```

Returns comprehensive summary of tickets, work orders, and zoom bookings for the period.

**Roles:** admin_layanan, admin_penyedia, super_admin

#### Get Ticket Report

```http
GET /reports/tickets?type=repair&status=resolved&from_date=2024-01-01&to_date=2024-01-31
Authorization: Bearer {token}
```

Returns detailed ticket data with summary statistics.

**Roles:** admin_layanan, admin_penyedia, super_admin

#### Get Work Order Report

```http
GET /reports/work-orders?status=completed&type=sparepart&from_date=2024-01-01
Authorization: Bearer {token}
```

**Roles:** admin_layanan, admin_penyedia, super_admin

#### Get Technician Performance Report

```http
GET /reports/technician-performance?from_date=2024-01-01&to_date=2024-01-31
Authorization: Bearer {token}
```

Returns performance metrics for all technicians including:

-   Total tickets assigned
-   Completed tickets
-   In-progress tickets
-   Average completion time

**Roles:** admin_layanan, admin_penyedia, super_admin

#### Get Zoom Booking Report

```http
GET /reports/zoom-bookings?status=approved&from_date=2024-01-01
Authorization: Bearer {token}
```

**Roles:** admin_layanan, admin_penyedia, super_admin

#### Export Tickets to Excel

```http
POST /reports/export-tickets?type=repair&from_date=2024-01-01
Authorization: Bearer {token}
```

Generates Excel file (will be sent to email or return download link).

**Roles:** admin_layanan, admin_penyedia, super_admin

---

## Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "current_page": 1,
    "total": 50,
    "per_page": 15
  }
}
```

### Error Response

```json
{
    "success": false,
    "message": "Error message here"
}
```

### Validation Error

```json
{
    "message": "The given data was invalid.",
    "errors": {
        "email": ["The email field is required."],
        "password": ["The password must be at least 8 characters."]
    }
}
```

---

## Status Codes

| Code | Meaning                                  |
| ---- | ---------------------------------------- |
| 200  | OK - Request successful                  |
| 201  | Created - Resource created successfully  |
| 400  | Bad Request - Invalid request data       |
| 401  | Unauthorized - Invalid or missing token  |
| 403  | Forbidden - Insufficient permissions     |
| 404  | Not Found - Resource not found           |
| 422  | Unprocessable Entity - Validation failed |
| 500  | Internal Server Error                    |

---

## Testing dengan Postman

1. **Import Collection**: Buat collection baru di Postman
2. **Set Environment Variables**:

    - `base_url`: http://localhost:8000/api
    - `token`: (akan diisi setelah login)

3. **Login Flow**:

    ```
    POST {{base_url}}/login

    Response → Copy token → Set as {{token}} variable
    ```

4. **Authenticated Request**:
    ```
    GET {{base_url}}/dashboard
    Headers:
      Authorization: Bearer {{token}}
    ```

---

## Workflow Examples

### 1. Repair Ticket Workflow

```
1. Pegawai creates repair ticket → POST /tickets/repair
2. Admin Layanan assigns to teknisi → POST /tickets/{id}/assign
3. Teknisi diagnoses ticket → POST /tickets/{id}/diagnosis
   - If needs sparepart → Auto creates Work Order
4. Admin Penyedia processes WO → PATCH /work-orders/{id}/status
5. Teknisi marks as resolved → Ticket status = resolved
6. Admin Layanan closes ticket → POST /tickets/{id}/close
```

### 2. Zoom Booking Workflow

```
1. Pegawai creates zoom booking → POST /tickets/zoom
2. Admin Layanan checks availability → GET /zoom/available-accounts
3. Admin Layanan approves → POST /zoom/bookings/{id}/approve
   - OR rejects → POST /zoom/bookings/{id}/reject
4. Requester gets notification
```

---

## Development Notes

-   **Database**: MySQL 8.0 (layanan_internal_bpsntb)
-   **Framework**: Laravel 12
-   **Authentication**: Laravel Sanctum (API Tokens)
-   **Auto-generated codes**: Tiket repair (RPR-YYYYMM0001), Zoom (ZOM-YYYYMM0001), WO (WO-YYYYMM0001)
-   **Audit Logging**: Semua aksi penting tercatat di tabel `audit_logs`
-   **Notifications**: Auto-notify untuk events penting (tiket assigned, zoom approved, dll)
-   **File Storage**: Files disimpan di `storage/app/public/` (ticket attachments, comment attachments)
-   **File Download**: Gunakan endpoint `/tickets/{id}/attachments/{attachmentId}/download`
-   **Password**: Min 8 karakter, bisa diganti sendiri atau direset oleh admin

---

## New Features Added

### ✅ Password Management

-   User dapat mengubah password sendiri via `/auth/change-password`
-   Super admin dapat reset password user via `/users/{id}/reset-password`
-   Password lama diverifikasi sebelum update
-   Auto logout semua device setelah password direset

### ✅ Ticket Management Enhancement

-   Update ticket description & attachments sebelum di-assign
-   Cancel ticket oleh requester
-   Upload additional attachments kapan saja
-   Delete attachments (by uploader or admin)
-   Download attachments dengan endpoint khusus

### ✅ BMN Master CRUD

-   Full CRUD untuk master data BMN
-   Search functionality
-   Bulk import dari Excel/CSV (placeholder)
-   Validasi duplikasi KB+NUP

### ✅ Audit Logs View

-   View semua audit logs (admin only)
-   View activity log sendiri (all users)
-   Filter by user, action, entity, date range
-   View logs untuk specific entity (e.g., all logs for Ticket #123)
-   Audit statistics dashboard

### ✅ Reporting & Analytics

-   Summary report untuk periode tertentu
-   Ticket report dengan filters & statistics
-   Work order report dengan total cost
-   Technician performance metrics
-   Zoom booking report
-   Export to Excel (placeholder - needs implementation)

---

## Contact

For questions or issues, contact the development team.
