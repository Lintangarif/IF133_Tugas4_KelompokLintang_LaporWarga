namespace LaporWarga.Api.Entities;

public class Report
{
    public int Id { get; set; }
    public string TicketCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Status { get; set; } = ReportStatuses.Baru;
    public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int CategoryId { get; set; }
    public IssueCategory Category { get; set; } = null!;
}

public static class ReportStatuses
{
    public const string Baru = "Baru";
    public const string Diproses = "Diproses";
    public const string Selesai = "Selesai";
    public const string Ditolak = "Ditolak";

    public static readonly string[] All = [Baru, Diproses, Selesai, Ditolak];
}
