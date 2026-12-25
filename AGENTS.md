# AGENTS.md - Lapor Warga RT 05 (IF133 Pemrograman .NET)

Panduan ringkas untuk AI coding agent dan anggota tim saat melanjutkan pengembangan proyek ini (khususnya penyempurnaan menuju UAS).

## 1. Konteks Proyek
- **Mata Kuliah**: IF133 Pemrograman .NET (Semester Ganjil 2026/2027, Informatika ITTS)
- **Aplikasi**: Lapor Warga RT 05 (pencatatan dan pemantauan aduan lingkungan RT/RW)
- **Anggota Kelompok**:
  - Lintang Arif Setianda (1003240023) - Backend ASP.NET Core, EF Core SQLite, JWT Auth & RBAC
  - Ratih Zahra Nur Aulia (1003240046) - Frontend Angular + TypeScript, UI CRUD & Search
  - Bayu Dwi Herdianto (1003240004) - QA Test Matrix, Postman Collection, Smoke Test, Dokumentasi

## 2. Tech Stack & Versi Aktual
- **Backend (`backend/`)**: ASP.NET Core 8.0 Web API (`net8.0`), Entity Framework Core 8.0.8 + SQLite (`laporwarga.db`), JWT Bearer Auth (`HS256`, 4 jam), Swagger (`Swashbuckle.AspNetCore 6.6.2`).
- **Frontend (`frontend/`)**: Angular `22.3.0`, TypeScript `~6.0.2`, Standalone Components, Reactive Forms, `HttpClient`, `authInterceptor`, `authGuard`.
- **Runtime**: .NET SDK 8.0+, Node.js 20+ (`npm 11+`).

## 3. Struktur Repository
```text
IF133_Tugas4_KelompokLintang_LaporWarga/
|-- AGENTS.md
|-- README.md
|-- backend/
|   |-- Controllers/      # AuthController, CategoriesController, ReportsController
|   |-- DTOs/             # AuthDtos, CategoryDtos, ReportDtos
|   |-- Data/             # AppDbContext, DbSeeder
|   |-- Entities/         # User, IssueCategory, Report
|   |-- Middlewares/      # GlobalExceptionMiddleware (RFC 7807 ProblemDetails)
|   |-- Migrations/       # EF Core SQLite migrations
|   |-- Services/         # IReportService, ReportService, JwtSettings
|   `-- Program.cs & appsettings.{json, Development, Production}.json
|-- frontend/
|   |-- src/environments/ # environment.ts, environment.prod.ts
|   |-- src/app/core/     # guards/, interceptors/, models/, services/
|   |-- src/app/features/ # login/, reports/, categories/
|   `-- serve-dist.mjs    # static SPA server (port 4173) untuk production smoke test
`-- docs/
    |-- API_CONTRACT.md
    |-- LaporWarga.postman_collection.json
    |-- screenshots/
    `-- IF133_Tugas4_KelompokLintang_LaporWarga.pdf
```

## 4. Perintah Build, Run, dan Verification
*(Catatan Windows PowerShell: jika `npm` diblokir execution policy, jalankan lewat `cmd /c "npm ..."`.)*

### Mode Development
```powershell
# Terminal 1: Backend (http://localhost:5000 & /swagger)
cd backend
dotnet restore
dotnet run

# Terminal 2: Frontend Angular (http://localhost:4200)
cd frontend
npm install
npm start
```

### Build & Publish Production
```powershell
# Backend (hapus folder publish lama dulu agar tidak muncul recursive copy warning)
cd backend
Remove-Item -Recurse -Force publish -ErrorAction SilentlyContinue
dotnet build
dotnet publish -c Release -o publish

# Frontend production bundle -> frontend/dist/lapor-warga-web/browser/
cd frontend
npm run build
```

### Production Smoke Test
```powershell
# Terminal 1: Jalankan artifact publish dalam mode Production
cd backend\publish
$env:ASPNETCORE_ENVIRONMENT = "Production"
$env:ASPNETCORE_URLS = "http://localhost:5000"
$env:JWT_SECRET_KEY = "GantiDenganKunciRahasiaMinimal32Karakter!"
dotnet LaporWarga.Api.dll

# Terminal 2: Serve bundle Angular di http://localhost:4173
cd frontend
npm run serve:dist
```

## 5. Aturan Teknis & Keamanan (Wajib Dijaga)
1. **Jangan hardcode secret**: `JWT_SECRET_KEY` tidak boleh masuk ke `appsettings*.json` atau Git. Mode `Production` wajib gagal startup (`InvalidOperationException`) jika `JWT_SECRET_KEY` kosong atau < 32 karakter.
2. **Pemisahan lapisan**: Controller tidak boleh mengakses `AppDbContext` langsung untuk bisnis laporan; gunakan `IReportService`/`ReportService`.
3. **Aturan bisnis inti**:
   - Relasi `Users (1:N) Reports (N:1) IssueCategories` memakai `DeleteBehavior.Restrict`.
   - `Warga` hanya boleh `PUT`/`DELETE` laporan miliknya sendiri saat status masih `Baru` (selain pemilik -> `403`, status bukan `Baru` -> `409`).
   - `POST /api/categories` dan `PATCH /api/reports/{id}/status` wajib `[Authorize(Roles = "Admin")]`.
   - `LoginResponseDto` wajib menyertakan `UserId` agar kepemilikan data di UI Angular sinkron.
4. **CORS**: pertahankan konfigurasi per environment (`4200` di Development, `4173` atau origin deploy di Production); jangan buka `AllowAnyOrigin()`.
5. **Sinkronisasi kontrak**: jika menambah atau mengubah endpoint/DTO, perbarui sekaligus `docs/API_CONTRACT.md`, `docs/LaporWarga.postman_collection.json`, dan model TypeScript di `frontend/src/app/core/models/`.
6. **File terabaikan**: jangan commit `bin/`, `obj/`, `publish/`, `dist/`, `node_modules/`, atau `*.db`.

## 6. Akun Uji Seed (`DbSeeder`)
- Admin: `adminrt` / `AdminRt123!`
- Warga 1: `warga01` / `Warga123!`
- Warga 2: `warga02` / `Warga123!`

## 7. Status Saat Ini & Backlog Menuju UAS
### Sudah Selesai (Tugas 4)
- Full-stack Angular 22 + ASP.NET Core 8 + EF Core SQLite + JWT & RBAC.
- Filter `?status=` dan pencarian `?search=`.
- `dotnet publish`, `ng build`, dan 12 skenario test matrix lulus pada production smoke test.

### Prioritas Pengembangan UAS (Belum Dikerjakan)
1. **Unggah & pratinjau foto bukti aduan**: endpoint multipart upload + validasi tipe MIME (`image/jpeg`, `image/png`, `image/webp`) dan batas ukuran file + tampilan gambar di UI.
2. **Registrasi mandiri warga**: `POST /api/auth/register` dengan validasi nomor blok rumah dan halaman register di Angular.
3. **Pagination server-side**: parameter `?page=` dan `?pageSize=` serta `totalCount` pada `GET /api/reports` dan `ReportService`.
4. **Dashboard statistik RT**: endpoint ringkasan jumlah aduan per kategori dan status + tampilan kartu ringkasan untuk role `Admin`.
5. **Automated testing**: proyek xUnit + `WebApplicationFactory` untuk backend dan unit test Angular.
6. *(Opsional lanjutan)* Migrasi penyimpanan JWT dari `localStorage` ke `HttpOnly` cookie atau access + refresh token.

## 8. Git Workflow
- Buat branch baru per fitur atau perbaikan (`feat/...` atau `fix/...`), jangan langsung push eksperimen ke `main`.
- Pastikan `dotnet build` (0 error) dan `npm run build` lulus sebelum merge ke `main`.
