namespace MatchPoint.Core.Entities;

public class Team : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    public string? EmblemPath { get; set; }

    public ICollection<Player> Players { get; set; } = [];
    public ICollection<ChampionshipTeam> ChampionshipTeams { get; set; } = [];
    public ICollection<TeamMatchResult> MatchResults { get; set; } = [];
}
