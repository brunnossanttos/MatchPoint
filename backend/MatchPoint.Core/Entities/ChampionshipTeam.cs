namespace MatchPoint.Core.Entities;

public class ChampionshipTeam
{
    public Guid ChampionshipId { get; set; }
    public Championship Championship { get; set; } = null!;

    public Guid TeamId { get; set; }
    public Team Team { get; set; } = null!;

    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;
}
