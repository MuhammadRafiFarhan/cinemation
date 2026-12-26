# Cinemation
Butuh Node.js 20.6+ dan MySQL 8.

1. Database: `mysql -u root -p < api/schema.sql`
2. Backend: isi `api/.env`, lalu `cd api && npm install && npm start` (port 4000)
3. Frontend: `cd web && npm install && npm run dev` (http://localhost:3000)

Admin: username `admin`, password `admin` (dibuat otomatis saat API pertama kali jalan).
Sebelum online: ganti password admin dan JWT_SECRET.

Alur awal: login admin, tambah Studio, lalu tambah Jadwal. Setelah itu film bisa dipesan.
Pembayaran masih simulasi (belum ada payment gateway).
