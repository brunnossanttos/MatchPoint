namespace MatchPoint.Application.DTOs;

public record ChampionshipStatsDto(
    List<KillsRankingRow> TopKillers,
    List<TeamStatsRow> TeamStats
);

public record KillsRankingRow(
    int Rank,
    Guid PlayerId,
    string PlayerName,
    string? PlayerNickname,
    Guid TeamId,
    string TeamName,
    string? TeamEmblemPath,
    int TotalKills,
    int MatchesPlayed,
    decimal AvgKills
);

public record TeamStatsRow(
    Guid TeamId,
    string TeamName,
    string? TeamEmblemPath,
    int MatchesPlayed,
    int Wins,
    int Top5,
    int Top10,
    decimal AvgPoints,
    decimal AvgKills,
    decimal BestScore,
    int TotalKills
);
