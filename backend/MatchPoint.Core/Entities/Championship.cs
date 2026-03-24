using MatchPoint.Core.Enums;

namespace MatchPoint.Core.Entities;

public class Championship : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public ChampionshipFormat Format { get; set; }
    public DateOnly? StartDate { get; set; }

    public int MatchPointThreshold { get; set; }

    public ChampionshipStatus Status { get; set; } = ChampionshipStatus.Open;

    public ICollection<ChampionshipTeam> ChampionshipTeams { get; set; } = [];
    public ICollection<Match> Matches { get; set; } = [];
}
