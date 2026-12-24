using System.ComponentModel.DataAnnotations;

namespace LaporWarga.Api.DTOs;

public class CreateCategoryDto
{
    [Required(ErrorMessage = "Nama kategori wajib diisi.")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "Nama kategori harus 3 sampai 50 karakter.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(200, ErrorMessage = "Deskripsi maksimal 200 karakter.")]
    public string Description { get; set; } = string.Empty;
}

public class CategoryResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}
