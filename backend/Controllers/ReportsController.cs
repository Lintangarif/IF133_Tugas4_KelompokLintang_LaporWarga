using System.Security.Claims;
using LaporWarga.Api.DTOs;
using LaporWarga.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LaporWarga.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ReportResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ReportResponseDto>>> GetAll(
        [FromQuery] string? status = null,
        [FromQuery] string? search = null)
    {
        var reports = await _reportService.GetAllAsync(status, search);
        return Ok(reports);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ReportResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ReportResponseDto>> GetById(int id)
    {
        var result = await _reportService.GetByIdAsync(id);
        return result.Success ? Ok(result.Data) : ToProblem(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ReportResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ReportResponseDto>> Create([FromBody] CreateReportDto request)
    {
        var result = await _reportService.CreateAsync(request, GetCurrentUserId());
        if (!result.Success) return ToProblem(result);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ReportResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ReportResponseDto>> Update(int id, [FromBody] UpdateReportDto request)
    {
        var result = await _reportService.UpdateAsync(id, request, GetCurrentUserId(), User.IsInRole("Admin"));
        return result.Success ? Ok(result.Data) : ToProblem(result);
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ReportResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ReportResponseDto>> UpdateStatus(int id, [FromBody] UpdateReportStatusDto request)
    {
        var result = await _reportService.UpdateStatusAsync(id, request, User.Identity?.Name);
        return result.Success ? Ok(result.Data) : ToProblem(result);
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        var result = await _reportService.DeleteAsync(id, GetCurrentUserId(), User.IsInRole("Admin"));
        return result.Success ? NoContent() : ToProblem(result);
    }

    private int GetCurrentUserId()
    {
        var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(idClaim, out var userId) ? userId : 0;
    }

    private ObjectResult ToProblem<T>(ServiceResult<T> result) => StatusCode(
        result.StatusCode,
        new ProblemDetails
        {
            Title = result.ErrorTitle,
            Status = result.StatusCode,
            Detail = result.ErrorDetail
        });
}
