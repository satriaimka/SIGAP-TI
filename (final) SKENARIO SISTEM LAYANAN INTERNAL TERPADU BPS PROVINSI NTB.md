**SKENARIO SISTEM LAYANAN INTERNAL TERPADU BPS PROVINSI NTB**

***Modul: Perbaikan Barang BMN & Booking Zoom Meeting***

-----
**🔷 I. Pendahuluan Sistem**

Sistem Layanan Internal BPS NTB adalah platform terpadu yang digunakan untuk memfasilitasi berbagai kebutuhan layanan internal pegawai, terutama:

1. **Tiket Perbaikan Barang BMN**
1. **Tiket Booking Zoom Meeting**

Sistem ini dibangun dengan arsitektur **three-tier architecture**:

- **Frontend:** React.js
- **Backend:** Laravel 12 (REST API)
- **Database:** MySQL 8

Sistem mengutamakan:

- Ketepatan data BMN
- Transparansi proses
- Akuntabilitas pekerjaan teknisi
- Kerapian laporan perbaikan barang
- Efisiensi pengelolaan layanan
- Kemudahan tracking riwayat
-----
**🔷 II. Definisi Aktor**

1. **Pegawai**
   1. Pemohon layanan.
   1. Mengajukan tiket perbaikan barang.
   1. Mengajukan tiket booking Zoom.
   1. Melihat progres tiket.
   1. Memberikan komentar (sebagai komunikasi).
1. **Admin Layanan**
   1. Mengelola seluruh tiket masuk.
   1. Melakukan validasi awal.
   1. Menugaskan teknisi (dengan rekomendasi teknisi paling sedikit beban).
   1. Mengawasi progres.
   1. Menutup tiket.
   1. Menyetujui/menolak peminjaman Zoom.
   1. Menentukan akun Zoom yang digunakan.
1. **Teknisi**
   1. Menerima tiket perbaikan barang.
   1. Melakukan diagnosa.
   1. Menentukan apakah:
      1. Bisa diperbaiki langsung,
      1. Membutuhkan sparepart,
      1. Membutuhkan vendor,
      1. Membutuhkan lisensi,
      1. Atau barang tidak bisa diperbaiki.
   1. Melakukan perbaikan.
   1. Memberikan update melalui komentar.
1. **Admin Penyedia**
   1. Menangani Work Order (WO) sparepart/vendor/lisensi.
   1. Mengisi kartu kendali setelah WO selesai.
   1. Mengupdate status pengadaan.
1. **Super Admin**
   1. Membuat akun pengguna.
   1. Memberikan role (multirole diperbolehkan).
   1. Mengelola unit.
   1. Mengelola akun Zoom.
-----
**🔷 III. Kendali Data BMN**

Sistem menggunakan dua referensi BMN:

1. **bmn\_master**\
   Berisi seluruh daftar BMN BPS NTB (read-only).\
   Digunakan untuk validasi awal.
1. **assets\_bmn**\
   Berisi daftar BMN yang sudah pernah dilayani.\
   Digunakan untuk menyimpan riwayat perbaikan & kartu kendali.

Jika pegawai mengajukan tiket perbaikan barang dan **barang tersebut belum ada di assets\_bmn tetapi ada di bmn\_master**, admin layanan dapat membuatnya menjadi **aset operasional**.

-----
**🔷 IV. Skenario Lengkap: Perbaikan Barang BMN**

**1. Pengajuan Tiket oleh Pegawai**

Pegawai membuka menu **Perbaikan Barang** dan mengisi form:

- Kode Barang (KB)
- NUP
- Lokasi barang saat ini
- Judul kerusakan
- Deskripsi kerusakan
- Upload foto kerusakan (opsional)

Setelah submit:

1. Backend memvalidasi:
   1. KB + NUP harus ada di bmn\_master atau assets\_bmn.
   1. Lokasi wajib ada.
1. merk\_snapshot otomatis diisi dari BMN.
1. Tiket dibuat dengan status **submitted**.
1. Nomor tiket otomatis dihasilkan.

Pegawai dapat melihat tiket di menu **Tiket Saya**.

-----
**2. Admin Layanan Menerima Tiket**

Admin Layanan melihat semua tiket baru dengan status **submitted**.

Admin Layanan:

- Memeriksa kelengkapan data.
- Jika barang belum pernah diperbaiki sebelumnya:
  - Admin mempromosikan data BMN menjadi **assets\_bmn** (1 klik).
- Sistem memberikan **rekomendasi teknisi** berdasarkan jumlah tiket paling sedikit.

Admin Layanan memilih teknisi dan klik **Assign**.

Status tiket → **assigned**\
Assignee → teknisi yang dipilih

-----
**3. Teknisi Menerima Tiket**

Teknisi membuka daftar tiket dengan status **assigned**.

Teknisi membuka detail tiket dan melihat:

- Info barang
- Info pemohon
- Deskripsi kerusakan
- File yang dikirim pegawai
- Riwayat layanan (jika ada)

Teknisi melakukan pemeriksaan fisik dan pengujian.

-----
**4. Teknisi Melakukan Diagnosa**

Teknisi mengisi form diagnosa:

- **inspection\_note** (catatan hasil pengecekan)
- **root\_cause** (penyebab kerusakan)
- **final\_problem\_type** = hardware / software / lainnya
- **can\_repair\_directly**
  - Jika bisa → teknisi mengisi repair\_action & repair\_result
- **next\_action**
  - none
  - sparepart
  - vendor
  - license
- **next\_action\_note**
- **repairable** = TRUE/FALSE
- Jika tidak bisa diperbaiki → isi unrepairable\_reason

Jika:

**A. Bisa langsung diperbaiki**

- Tiket diselesaikan teknisi
- Status → **resolved**

**B. Butuh Sparepart**

Sistem membuat Work Order otomatis:

- WO type = sparepart
- Daftar sparepart akan diisi teknisi:
  - nama sparepart
  - jumlah
  - unit (unit/paket/lisensi)

Status tiket → **waiting\_wo**

**C. Butuh Vendor**

- WO type = vendor
- vendor\_name wajib diisi oleh admin penyedia

**D. Butuh Lisensi**

- WO type = license
- lisensi diisi sebagai item WO (dengan unit = lisensi)
- vendor opsional

**E. Barang Tidak Bisa Diperbaiki**

- Status tiket → **unrepairable**
- Admin layanan menutup tiket.
-----
**5. Admin Penyedia Menangani WO**

Admin Penyedia melihat daftar Work Order:

- Jika WO tipe sparepart:
  - Mencari supplier
  - Membeli sparepart
  - Menerima sparepart
  - Update status WO → delivered
- Jika WO tipe vendor:
  - Admin penghubung vendor
  - Proses oleh vendor
  - Setelah bekerja → status → completed
- Jika WO tipe lisensi:
  - Membeli lisensi
  - Update status → completed
-----
**6. Admin Penyedia Mengisi Kartu Kendali**

Setelah WO berstatus **final**:

- sparepart → delivered
- vendor/lisensi → completed

Admin penyedia mengisi **Kartu Kendali**:

Isi kartu kendali:

- Kode barang
- NUP
- Nama barang
- Merk barang
- Sparepart (jika ada)
- Vendor (jika ada)
- Lisensi (jika ada)

Kartu kendali menyimpan **riwayat per perbaikan**, bukan per kartu.

Satu aset → satu kartu kendali (dengan banyak entri).

-----
**7. Admin Layanan Menutup Tiket**

Setelah WO selesai & kartu kendali diisi:

- Admin Layanan mengubah status tiket → **closed**

Pegawai mendapatkan notifikasi bahwa perbaikan telah selesai.

-----
**8. Riwayat Perbaikan Barang**

Pegawai / Admin / Teknisi dapat membuka riwayat BMN:

- Tiket perbaikan sebelumnya
- Diagnosa teknisi
- WO sparepart/vendor/lisensi
- Kartu kendali
- Catatan komentar

Setiap barang dapat memiliki riwayat sebanyak apapun.

-----
**🔷 V. Skenario Lengkap: Booking Zoom Meeting**

**1. Pegawai Membuat Tiket Booking Zoom**

Pegawai mengisi form:

- Judul meeting
- Deskripsi meeting
- Tanggal meeting
- Waktu mulai
- Waktu selesai
- Nama co-host
- Jumlah breakout room
- Jumlah peserta
- Upload file (opsional)

Sistem membuat tiket:

- type = zoom
- status = submitted

Data booking disimpan di tabel zoom\_bookings.

-----
**2. Admin Layanan Memproses Booking Zoom**

Admin Layanan melihat tiket zoom dan:

- Memeriksa jadwal
- Memeriksa data peserta
- Memilih salah satu dari 3 akun Zoom yang tersedia
- Menyetujui atau menolak

Jika disetujui:

- Isi zoom\_account\_id
- Isi meeting\_link
- Isi passcode
- Status → approved

Jika ditolak:

- Isi rejection\_reason
- Status → rejected
-----
**3. Pegawai Melihat Status Booking Zoom**

Pegawai akan melihat status:

- pending
- approved → muncul link + passcode
- rejected → muncul alasan
- completed → sudah selesai digunakan
-----
**🔷 VI. Komentar dalam Tiket (Pengganti Chat)**

Komentar digunakan untuk berkomunikasi antara:

**Tiket Perbaikan Barang:**

- Pegawai pemohon
- Admin layanan
- Teknisi
- Admin penyedia (jika WO ada)

**Tiket Zoom:**

- Pegawai
- Admin layanan

Komentar memiliki:

- isi komentar
- file attachment (opsional)
- user yang mengirim
- timestamp

Komentar tidak real-time, tetapi ringan dan aman.

-----
**🔷 VII. Struktur Bisnis Sistem**

Secara umum sistem mengikuti alur:

1. **Pengajuan tiket**
1. **Validasi**
1. **Penugasan**
1. **Diagnosa**
1. **Penentuan WO**
1. **Pengadaan oleh admin penyedia**
1. **Kartu kendali**
1. **Penutupan tiket**
1. **Pelaporan riwayat**
-----
**🔷 VIII. Modul Modul Tambahan**

**1. Notifikasi**

- Untuk tiket baru
- Untuk tiket di-assign
- Untuk WO selesai
- Untuk zoom disetujui
- Untuk tiket closed

**2. Audit Log**

Semua aktivitas penting dicatat:

- membuat tiket
- update status tiket
- assign teknisi
- update WO
- penutupan tiket
- pengisian kartu kendali

**3. Unit / Bagian**

- Setiap user bisa memiliki unit.
- Laporan bisa difilter per unit.

**4. Multi-role**

User bisa memiliki lebih dari satu role.\
Contoh:

- Pegawai + Teknisi
- Admin layanan + Pegawai
- Admin penyedia + Pegawai
-----
**🔷 IX. Alur Kondisi Khusus (Edge Cases)**

1. **Barang tidak ada di bmn\_master**\
   → tiket ditolak otomatis.
1. **Barang ada di bmn\_master tapi tidak di assets\_bmn**\
   → admin dapat membuat aset baru dari master.
1. **Teknisi salah memasukkan diagnosa**\
   → dapat diperbaiki sebelum tiket ditutup.
1. **Pengadaan sparepart tidak tersedia**\
   → admin penyedia dapat mengubah WO menjadi **failed**.
1. **Barang rusak berat tidak dapat diperbaiki**\
   → status tiket → unrepairable\
   → admin layanan menutup tiket.
-----
**🔷 X. Penutup**

Sistem ini dirancang untuk:

- Mengoptimalkan pelayanan internal
- Mempermudah pegawai mendapatkan layanan
- Mengurangi beban administrasi manual
- Memberikan riwayat lengkap perbaikan BMN
- Mencatat penggunaan layanan Zoom secara terpusat
- Memberikan dashboard progres yang jelas
- Membantu proses monitoring dan pelaporan di BPS NTB

Dengan alur yang sangat terstruktur dan database yang solid, sistem ini siap digunakan untuk operasional jangka panjang.

