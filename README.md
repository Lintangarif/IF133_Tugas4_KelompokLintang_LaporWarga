# Lapor Warga RT 05 - Proyek Full-Stack Kelompok (Tugas 4 IF133)

Aplikasi web pencatatan dan pemantauan aduan lingkungan RT/RW yang menghubungkan frontend Angular + TypeScript, backend ASP.NET Core 8.0 Web API, autentikasi JWT + RBAC, dan database relasional SQLite melalui Entity Framework Core.

## Identitas Kelompok

- Mata Kuliah: IF133 Pemrograman .NET (Semester Ganjil 2026/2027)
- Institusi: Program Studi Informatika, Institut Teknologi Tangerang Selatan (ITTS)
- Kelompok: Kelompok Lintang
- Anggota:
  1. Lintang Arif Setianda (1003240023) - Backend ASP.NET Core, EF Core SQLite, JWT Auth, ReportService
  2. Ratih Zahra Nur Aulia (1003240046) - Frontend Angular + TypeScript, HttpClient, AuthInterceptor, UI CRUD & Search
  3. Bayu Dwi Herdianto (1003240004) - QA Test Matrix, Postman Collection, Production Smoke Test, Dokumentasi Proyek

## Ringkasan Arsitektur & Fitur

- Backend (`backend/`): ASP.NET Core 8.0 Web API dengan pemisahan lapisan `Controllers -> Services (IReportService/ReportService) -> Data (AppDbContext/EF Core) -> SQLite`. Dilengkapi validasi DTO, `GlobalExceptionMiddleware`, CORS per environment, dan secret JWT berbasis environment variable.
- Frontend (`frontend/`): Angular 22 + TypeScript dengan standalone components, `HttpClient`, `authInterceptor` (sisipkan header Bearer dan auto logout saat `401`), `authGuard` (proteksi route `/reports` dan `/categories`), konfigurasi `environments/`, filter status, pencarian `?search=`, serta loading/error/empty state.
- Database (`laporwarga.db`): 3 tabel relasional (`Users`, `IssueCategories`, `Reports`) dengan `DeleteBehavior.Restrict`, migration EF Core, dan data seed awal (4 kategori, 3 akun uji, 3 aduan awal).

## Akun Uji Seed (Development & Local Smoke Test)

Akun berikut dibuat otomatis oleh `DbSeeder` saat database pertama kali diinisialisasi untuk kebutuhan pengujian lokal:

| Role | Username | Password | Keterangan |
| --- | --- | --- | --- |
| Admin | `adminrt` | `AdminRt123!` | Pengurus RT, dapat mengubah status aduan dan menambah kategori |
| Warga | `warga01` | `Warga123!` | Warga Blok A-12, dapat membuat/mengedit/menghapus laporan miliknya saat status `Baru` |
| Warga | `warga02` | `Warga123!` | Warga Blok B-04, untuk pengujian kepemilikan data antarwarga (`403 Forbidden`) |

## Prasyarat Lingkungan

- .NET SDK 8.0+
- Node.js 20+ dan npm 10+

## 1. Menjalankan Mode Development

Jalankan dua terminal terpisah dari folder root proyek.

Terminal 1 (Backend ASP.NET Core di `http://localhost:5000`):
```powershell
cd backend
dotnet restore
dotnet run
```
Pada mode `Development`, `Program.cs` membuat kunci JWT sementara di memori secara otomatis apabila `JWT_SECRET_KEY` tidak diset, dan Swagger UI aktif di `http://localhost:5000/swagger`.

Terminal 2 (Frontend Angular di `http://localhost:4200`):
```powershell
cd frontend
npm install
npm start
```
Buka `http://localhost:4200` di browser.

## 2. Build / Publish Artifact & Production Smoke Test

### Backend (`dotnet publish`)
```powershell
cd backend
dotnet build
dotnet publish -c Release -o publish
```

Jalankan hasil publish pada environment `Production` (wajib menetapkan `JWT_SECRET_KEY` minimal 32 karakter melalui environment variable, bukan hardcoded di repository):
```powershell
cd backend\publish
$env:ASPNETCORE_ENVIRONMENT = "Production"
$env:ASPNETCORE_URLS = "http://localhost:5000"
$env:JWT_SECRET_KEY = "GantiDenganKunciRahasiaMinimal32Karakter!"
dotnet LaporWarga.Api.dll
```

### Frontend (`ng build` + Static SPA Server)
```powershell
cd frontend
npm run build
npm run serve:dist
```
Build production tersimpan di `frontend/dist/lapor-warga-web/browser/` dan dilayani di `http://localhost:4173` oleh `serve-dist.mjs` untuk smoke test integrasi end-to-end.

## Dokumentasi & Bukti Proyek

- [API Contract Lengkap](docs/API_CONTRACT.md)
- [Postman Collection](docs/LaporWarga.postman_collection.json)
- [Laporan Final Tugas 4 (PDF)](docs/IF133_Tugas4_KelompokLintang_LaporWarga.pdf)
- [Bukti Screenshot Pengujian](docs/screenshots/)
