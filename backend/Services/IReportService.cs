using LaporWarga.Api.DTOs;

namespace LaporWarga.Api.Services;

public sealed record ServiceResult<T>(bool Success, int StatusCode, T? Data = default, string? ErrorTitle = null, string? ErrorDetail = null)
{
    public static ServiceResult<T> Ok(T data, int statusCode = 200) => new(true, statusCode, data);
    public static ServiceResult<T> Fail(int statusCode, string title, string detail) => new(false, statusCode, default, title, detail);
}

public interface IReportService
{
    Task<IReadOnlyList<ReportResponseDto>> GetAllAsync(string? status, string? search);
    Task<ServiceResult<ReportResponseDto>> GetByIdAsync(int id);
    Task<ServiceResult<ReportResponseDto>> CreateAsync(CreateReportDto request, int currentUserId);
    Task<ServiceResult<ReportResponseDto>> UpdateAsync(int id, UpdateReportDto request, int currentUserId, bool isAdmin);
    Task<ServiceResult<ReportResponseDto>> UpdateStatusAsync(int id, UpdateReportStatusDto request, string? adminName);
    Task<ServiceResult<bool>> DeleteAsync(int id, int currentUserId, bool isAdmin);
}
