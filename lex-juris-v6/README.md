# Lex Juris v6 — Platform Hukum Cerdas Indonesia

## Perubahan di v6

### 🐛 Bug Fix
- **Login Client & Pengacara:** Login sekarang menggunakan API nyata (`/api/auth/login`). Akun yang dibuat melalui register langsung bisa digunakan untuk login.
- **Register:** Data registrasi disimpan ke `backend/data/users.json` secara permanen.

### ✨ Fitur Baru
- **Tab Pengacara di Admin Dashboard:** Admin kini bisa melihat, menambah, dan menghapus pengacara dari tab "Pengacara".
- **Login 3 Role:** Halaman login kini menampilkan 3 tab — Client, Pengacara, dan Admin.
- **API Auth:** Endpoint baru `/api/auth/register` dan `/api/auth/login` untuk manajemen user.
- **Admin API Protected:** Endpoint tambah/hapus pengacara dilindungi token admin.

---

## Cara Menjalankan

### Backend
```bash
cd backend
npm install
node server.js
```
Backend berjalan di: http://localhost:5000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di: http://localhost:3000

---

## Akun Demo

| Role | Credential |
|------|-----------|
| Admin | username: `admin` / password: `lexjuris2024` |
| Client | email: `windi@gmail.com` / password: `client123` |
| Pengacara | Daftar dulu via halaman Register |

---

## API Endpoints Baru (v6)

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| POST | `/api/auth/register` | Register client/pengacara baru |
| POST | `/api/auth/login` | Login client/pengacara |
| GET | `/api/users` | Daftar semua user (admin only) |
| PATCH | `/api/users/:id/status` | Update status user (admin only) |
| DELETE | `/api/lawyers/:id` | Hapus pengacara (admin only) |
| PUT | `/api/lawyers/:id` | Update data pengacara (admin only) |
