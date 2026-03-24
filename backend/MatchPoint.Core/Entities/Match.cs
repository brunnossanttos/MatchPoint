namespace MatchPoint.Core.Entities;

public class Match : BaseEntity
{
    public int GameNumber { get; set; }

    public Guid ChampionshipId { get; set; }
    public Championship Championship { get; set; } = null!;

    public ICollection<TeamMatchResult> Results { get; set; } = [];
    public ICollection<PlayerMatchResult> PlayerResults { get; set; } = [];
}
