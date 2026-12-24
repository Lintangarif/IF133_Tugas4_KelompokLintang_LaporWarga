namespace LaporWarga.Api.Entities;

public class IssueCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public ICollection<Report> Reports { get; set; } = new List<Report>();
}
