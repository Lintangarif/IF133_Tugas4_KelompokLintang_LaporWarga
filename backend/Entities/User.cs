namespace LaporWarga.Api.Entities;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string BlockNumber { get; set; } = string.Empty;
    public string Role { get; set; } = "Warga";

    public ICollection<Report> Reports { get; set; } = new List<Report>();
}
