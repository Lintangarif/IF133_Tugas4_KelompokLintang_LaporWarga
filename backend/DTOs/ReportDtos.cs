using System.ComponentModel.DataAnnotations;

namespace LaporWarga.Api.DTOs;

public class CreateReportDto
{
    [Required(ErrorMessage = "Judul aduan wajib diisi.")]
    [StringLength(120, MinimumLength = 5, ErrorMessage = "Judul aduan harus 5 sampai 120 karakter.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Deskripsi masalah wajib diisi.")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "Deskripsi harus 10 sampai 1000 karakter.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lokasi kejadian wajib diisi.")]
    [StringLength(120, MinimumLength = 3, ErrorMessage = "Lokasi harus 3 sampai 120 karakter.")]
    public string Location { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Kategori aduan wajib dipilih.")]
    public int CategoryId { get; set; }
}

public class UpdateReportDto
{
    [Required(ErrorMessage = "Judul aduan wajib diisi.")]
    [StringLength(120, MinimumLength = 5, ErrorMessage = "Judul aduan harus 5 sampai 120 karakter.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Deskripsi masalah wajib diisi.")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "Deskripsi harus 10 sampai 1000 karakter.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lokasi kejadian wajib diisi.")]
    [StringLength(120, MinimumLength = 3, ErrorMessage = "Lokasi harus 3 sampai 120 karakter.")]
    public string Location { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Kategori aduan wajib dipilih.")]
    public int CategoryId { get; set; }
}

public class UpdateReportStatusDto
{
    [Required(ErrorMessage = "Status baru wajib dipilih.")]
    public string Status { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "Catatan admin maksimal 500 karakter.")]
    public string? AdminNote { get; set; }
}

public class ReportResponseDto
{
    public int Id { get; set; }
    public string TicketCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int UserId { get; set; }
    public string ReporterName { get; set; } = string.Empty;
    public string ReporterBlock { get; set; } = string.Empty;
}
