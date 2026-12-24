using LaporWarga.Api.Data;
using LaporWarga.Api.DTOs;
using LaporWarga.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace LaporWarga.Api.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _context;
    private readonly ILogger<ReportService> _logger;

    public ReportService(AppDbContext context, ILogger<ReportService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<IReadOnlyList<ReportResponseDto>> GetAllAsync(string? status, string? search)
    {
        var query = _context.Reports
            .AsNoTracking()
            .Include(r => r.Category)
            .Include(r => r.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && !status.Equals("Semua", StringComparison.OrdinalIgnoreCase))
        {
            var statusTrimmed = status.Trim();
            query = query.Where(r => r.Status == statusTrimmed);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(r =>
                r.TicketCode.ToLower().Contains(term) ||
                r.Title.ToLower().Contains(term) ||
                r.Location.ToLower().Contains(term) ||
                r.Description.ToLower().Contains(term));
        }

        return await query
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReportResponseDto
            {
                Id = r.Id,
                TicketCode = r.TicketCode,
                Title = r.Title,
                Description = r.Description,
                Location = r.Location,
                Status = r.Status,
                AdminNote = r.AdminNote,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt,
                CategoryId = r.CategoryId,
                CategoryName = r.Category.Name,
                UserId = r.UserId,
                ReporterName = r.User.FullName,
                ReporterBlock = r.User.BlockNumber
            })
            .ToListAsync();
    }

    public async Task<ServiceResult<ReportResponseDto>> GetByIdAsync(int id)
    {
        var report = await _context.Reports
            .AsNoTracking()
            .Include(r => r.Category)
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (report == null)
        {
            return ServiceResult<ReportResponseDto>.Fail(404, "Not Found", $"Aduan dengan ID {id} tidak ditemukan.");
        }

        return ServiceResult<ReportResponseDto>.Ok(MapToResponse(report));
    }

    public async Task<ServiceResult<ReportResponseDto>> CreateAsync(CreateReportDto request, int currentUserId)
    {
        var category = await _context.IssueCategories.FindAsync(request.CategoryId);
        if (category == null)
        {
            return ServiceResult<ReportResponseDto>.Fail(400, "Bad Request", $"Kategori dengan ID {request.CategoryId} tidak valid.");
        }

        var nextSequence = (await _context.Reports.MaxAsync(r => (int?)r.Id) ?? 0) + 1;

        var report = new Report
        {
            TicketCode = $"LPR-{nextSequence:D3}",
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Location = request.Location.Trim(),
            Status = ReportStatuses.Baru,
            CategoryId = request.CategoryId,
            UserId = currentUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reports.Add(report);
        await _context.SaveChangesAsync();

        await _context.Entry(report).Reference(r => r.Category).LoadAsync();
        await _context.Entry(report).Reference(r => r.User).LoadAsync();

        _logger.LogInformation("Aduan baru {TicketCode} dibuat oleh user ID {UserId}.", report.TicketCode, currentUserId);

        return ServiceResult<ReportResponseDto>.Ok(MapToResponse(report), 201);
    }

    public async Task<ServiceResult<ReportResponseDto>> UpdateAsync(int id, UpdateReportDto request, int currentUserId, bool isAdmin)
    {
        var report = await _context.Reports
            .Include(r => r.Category)
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (report == null)
        {
            return ServiceResult<ReportResponseDto>.Fail(404, "Not Found", $"Aduan dengan ID {id} tidak ditemukan.");
        }

        if (!isAdmin && report.UserId != currentUserId)
        {
            return ServiceResult<ReportResponseDto>.Fail(403, "Forbidden", "Anda hanya dapat mengubah aduan milik sendiri.");
        }

        if (!isAdmin && report.Status != ReportStatuses.Baru)
        {
            return ServiceResult<ReportResponseDto>.Fail(409, "Conflict", $"Aduan berstatus '{report.Status}' tidak dapat diubah lagi oleh warga.");
        }

        var categoryExists = await _context.IssueCategories.AnyAsync(c => c.Id == request.CategoryId);
        if (!categoryExists)
        {
            return ServiceResult<ReportResponseDto>.Fail(400, "Bad Request", $"Kategori dengan ID {request.CategoryId} tidak valid.");
        }

        report.Title = request.Title.Trim();
        report.Description = request.Description.Trim();
        report.Location = request.Location.Trim();
        report.CategoryId = request.CategoryId;
        report.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        await _context.Entry(report).Reference(r => r.Category).LoadAsync();

        _logger.LogInformation("Aduan {TicketCode} diperbarui oleh user ID {UserId}.", report.TicketCode, currentUserId);

        return ServiceResult<ReportResponseDto>.Ok(MapToResponse(report));
    }

    public async Task<ServiceResult<ReportResponseDto>> UpdateStatusAsync(int id, UpdateReportStatusDto request, string? adminName)
    {
        var normalizedStatus = ReportStatuses.All
            .FirstOrDefault(s => s.Equals(request.Status.Trim(), StringComparison.OrdinalIgnoreCase));

        if (normalizedStatus == null)
        {
            return ServiceResult<ReportResponseDto>.Fail(400, "Bad Request", $"Status tidak valid. Pilihan: {string.Join(", ", ReportStatuses.All)}.");
        }

        var report = await _context.Reports
            .Include(r => r.Category)
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (report == null)
        {
            return ServiceResult<ReportResponseDto>.Fail(404, "Not Found", $"Aduan dengan ID {id} tidak ditemukan.");
        }

        report.Status = normalizedStatus;
        report.AdminNote = string.IsNullOrWhiteSpace(request.AdminNote) ? null : request.AdminNote.Trim();
        report.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation("Status aduan {TicketCode} diubah menjadi {Status} oleh {Admin}.",
            report.TicketCode, report.Status, adminName);

        return ServiceResult<ReportResponseDto>.Ok(MapToResponse(report));
    }

    public async Task<ServiceResult<bool>> DeleteAsync(int id, int currentUserId, bool isAdmin)
    {
        var report = await _context.Reports.FindAsync(id);
        if (report == null)
        {
            return ServiceResult<bool>.Fail(404, "Not Found", $"Aduan dengan ID {id} tidak ditemukan.");
        }

        if (!isAdmin && report.UserId != currentUserId)
        {
            return ServiceResult<bool>.Fail(403, "Forbidden", "Anda hanya dapat menghapus aduan milik sendiri.");
        }

        if (!isAdmin && report.Status != ReportStatuses.Baru)
        {
            return ServiceResult<bool>.Fail(409, "Conflict", $"Aduan berstatus '{report.Status}' tidak dapat dihapus oleh warga.");
        }

        _context.Reports.Remove(report);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Aduan {TicketCode} dihapus oleh user ID {UserId}.", report.TicketCode, currentUserId);

        return ServiceResult<bool>.Ok(true, 204);
    }

    private static ReportResponseDto MapToResponse(Report report) => new()
    {
        Id = report.Id,
        TicketCode = report.TicketCode,
        Title = report.Title,
        Description = report.Description,
        Location = report.Location,
        Status = report.Status,
        AdminNote = report.AdminNote,
        CreatedAt = report.CreatedAt,
        UpdatedAt = report.UpdatedAt,
        CategoryId = report.CategoryId,
        CategoryName = report.Category.Name,
        UserId = report.UserId,
        ReporterName = report.User.FullName,
        ReporterBlock = report.User.BlockNumber
    };
}
