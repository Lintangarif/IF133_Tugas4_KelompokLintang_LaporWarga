# API Contract - Lapor Warga RT 05 (IF133 Tugas 4)

Base URL (Development & Local Production Smoke Test): `http://localhost:5000`
Swagger UI (Development atau `Swagger__Enabled=true`): `http://localhost:5000/swagger`
Authentication: `Authorization: Bearer <jwt_token>`

## Format Error Standar

Seluruh error API menggunakan RFC 7807 `application/problem+json` melalui `GlobalExceptionMiddleware`, `JwtBearerEvents`, dan validasi model DTO.

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Title": ["Judul laporan harus terdiri dari 5 hingga 120 karakter."]
  }
}
```

## Daftar Endpoint

| Method | Endpoint | Auth / Role | Deskripsi | Status Code |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Publik | Login akun warga atau admin dan menerbitkan JWT | `200`, `400`, `401` |
| `GET` | `/api/categories` | Publik | Mengambil daftar master kategori aduan | `200` |
| `POST` | `/api/categories` | Admin | Menambah kategori aduan baru | `201`, `400`, `401`, `403`, `409` |
| `GET` | `/api/reports` | Warga & Admin | Mengambil daftar aduan dengan filter opsional `?status=` dan `?search=` | `200`, `401` |
| `GET` | `/api/reports/{id}` | Warga & Admin | Mengambil detail satu aduan berdasarkan ID | `200`, `401`, `404` |
| `POST` | `/api/reports` | Warga & Admin | Membuat aduan baru dengan status awal `Baru` dan kode tiket `LPR-XXX` | `201`, `400`, `401` |
| `PUT` | `/api/reports/{id}` | Pemilik / Admin | Memperbarui aduan; warga hanya boleh mengubah miliknya saat status `Baru` | `200`, `400`, `401`, `403`, `404`, `409` |
| `PATCH` | `/api/reports/{id}/status` | Admin | Memperbarui status (`Baru`, `Diproses`, `Selesai`, `Ditolak`) dan `adminNote` | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/reports/{id}` | Pemilik / Admin | Menghapus aduan; warga hanya boleh menghapus miliknya saat status `Baru` | `204`, `401`, `403`, `404`, `409` |

## Contoh Payload Utama

### 1. `POST /api/auth/login`
Request:
```json
{
  "username": "warga01",
  "password": "<password_akun_seed>"
}
```
Response `200 OK`:
```json
{
  "token": "<jwt_token>",
  "expiresAt": "2026-12-24T20:15:00Z",
  "userId": 2,
  "username": "warga01",
  "fullName": "Budi Santoso",
  "blockNumber": "Blok A-12",
  "role": "Warga"
}
```

### 2. `GET /api/reports?status=Baru&search=lampu`
Query parameter opsional:
- `status`: `Baru`, `Diproses`, `Selesai`, `Ditolak` (abaikan atau kirim `Semua` untuk semua status)
- `search`: pencarian tidak peka huruf besar/kecil pada `ticketCode`, `title`, `location`, `description`, atau `reporterName`

### 3. `POST /api/reports` dan `PUT /api/reports/{id}`
Request:
```json
{
  "title": "Lampu pos kamling Blok A redup",
  "categoryId": 1,
  "location": "Pos Kamling Blok A",
  "description": "Lampu neon pos kamling berkedip sejak tadi malam dan perlu diganti."
}
```
Aturan validasi DTO:
- `title`: wajib, 5 sampai 120 karakter
- `categoryId`: wajib, ID kategori valid di tabel `IssueCategories`
- `location`: wajib, 3 sampai 120 karakter
- `description`: wajib, 10 sampai 1000 karakter

### 4. `PATCH /api/reports/{id}/status` (Admin)
Request:
```json
{
  "status": "Diproses",
  "adminNote": "Teknisi RT dijadwalkan mengganti lampu sore ini."
}
```
Aturan bisnis:
- Hanya akun dengan role `Admin` yang diizinkan (`403 Forbidden` jika diakses `Warga`).
- Setelah status berubah dari `Baru`, `PUT` dan `DELETE` oleh warga ditolak dengan `409 Conflict`.
