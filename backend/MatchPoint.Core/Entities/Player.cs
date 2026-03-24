namespace MatchPoint.Core.Entities;

public class Player : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Nickname { get; set; }
    public string? ActivisionId { get; set; }

    public Guid TeamId { get; set; }
    public Team Team { get; set; } = null!;
}
