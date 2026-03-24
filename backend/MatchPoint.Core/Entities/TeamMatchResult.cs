namespace MatchPoint.Core.Entities;

public class TeamMatchResult : BaseEntity
{
    public Guid MatchId { get; set; }
    public Match Match { get; set; } = null!;

    public Guid TeamId { get; set; }
    public Team Team { get; set; } = null!;

    public int? Position { get; set; }

    public int Kills { get; set; }

    public decimal Points { get; set; }
}
