using LaporWarga.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LaporWarga.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.MigrateAsync();

        if (!await context.Users.AnyAsync())
        {
            var hasher = new PasswordHasher<User>();

            var admin = new User
            {
                Username = "adminrt",
                FullName = "Ketua RT 05",
                BlockNumber = "Sekretariat RT 05",
                Role = "Admin"
            };
            admin.PasswordHash = hasher.HashPassword(admin, "AdminRt123!");

            var warga1 = new User
            {
                Username = "warga01",
                FullName = "Lintang Arif",
                BlockNumber = "Blok A-12",
                Role = "Warga"
            };
            warga1.PasswordHash = hasher.HashPassword(warga1, "Warga123!");

            var warga2 = new User
            {
                Username = "warga02",
                FullName = "Ratih Zahra",
                BlockNumber = "Blok B-04",
                Role = "Warga"
            };
            warga2.PasswordHash = hasher.HashPassword(warga2, "Warga123!");

            var warga3 = new User
            {
                Username = "warga03",
                FullName = "Bayu Dwi",
                BlockNumber = "Blok C-07",
                Role = "Warga"
            };
            warga3.PasswordHash = hasher.HashPassword(warga3, "Warga123!");

            context.Users.AddRange(admin, warga1, warga2, warga3);
            await context.SaveChangesAsync();
        }

        if (!await context.IssueCategories.AnyAsync())
        {
            context.IssueCategories.AddRange(
                new IssueCategory { Name = "Penerangan", Description = "Lampu jalan mati, tiang miring, atau korsleting listrik lingkungan." },
                new IssueCategory { Name = "Infrastruktur", Description = "Jalan berlubang, saluran air mampet, dan kerusakan fasilitas umum." },
                new IssueCategory { Name = "Kebersihan", Description = "Penumpukan sampah, jadwal angkut terlewat, dan kebersihan taman." },
                new IssueCategory { Name = "Keamanan", Description = "Portal gerbang rusak, CCTV mati, dan gangguan ketertiban." }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.Reports.AnyAsync())
        {
            var users = await context.Users.ToDictionaryAsync(u => u.Username, u => u.Id);
            var categories = await context.IssueCategories.ToDictionaryAsync(c => c.Name, c => c.Id);

            context.Reports.AddRange(
                new Report
                {
                    TicketCode = "LPR-001",
                    Title = "Lampu jalan depan Blok B-04 mati total",
                    Description = "Sudah dua malam lampu PJU depan rumah Blok B-04 padam sehingga jalan gelap saat hujan.",
                    Location = "Jl. Melati Blok B-04",
                    Status = ReportStatuses.Diproses,
                    AdminNote = "Teknisi RT sudah dijadwalkan mengganti bohlam besok sore.",
                    UserId = users["warga02"],
                    CategoryId = categories["Penerangan"],
                    CreatedAt = DateTime.UtcNow.AddDays(-2),
                    UpdatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new Report
                {
                    TicketCode = "LPR-002",
                    Title = "Saluran air pertigaan Blok A tersumbat",
                    Description = "Air meluap ke badan jalan saat hujan deras karena tumpukan daun dan sampah plastik.",
                    Location = "Pertigaan Blok A-12",
                    Status = ReportStatuses.Baru,
                    UserId = users["warga01"],
                    CategoryId = categories["Infrastruktur"],
                    CreatedAt = DateTime.UtcNow.AddHours(-6)
                },
                new Report
                {
                    TicketCode = "LPR-003",
                    Title = "Pengangkutan sampah gerobak Blok C terlambat",
                    Description = "Tempat sampah komunal Blok C sudah penuh sejak kemarin pagi dan mulai berbau.",
                    Location = "TPS Sementara Blok C-07",
                    Status = ReportStatuses.Selesai,
                    AdminNote = "Sudah diangkut oleh petugas kebersihan pagi ini.",
                    UserId = users["warga03"],
                    CategoryId = categories["Kebersihan"],
                    CreatedAt = DateTime.UtcNow.AddDays(-4),
                    UpdatedAt = DateTime.UtcNow.AddDays(-3)
                }
            );
            await context.SaveChangesAsync();
        }
    }
}
