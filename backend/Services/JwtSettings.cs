namespace LaporWarga.Api.Services;

public class JwtSettings
{
    public string Key { get; init; } = string.Empty;
    public string Issuer { get; init; } = "LaporWargaApi";
    public string Audience { get; init; } = "LaporWargaClient";
    public int ExpireHours { get; init; } = 4;
}
