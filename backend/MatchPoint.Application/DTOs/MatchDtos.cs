namespace MatchPoint.Application.DTOs;

public record MatchDto(
    Guid Id,
    int GameNumber,
    Guid ChampionshipId,
    List<TeamResultDto> Results
);

public record TeamResultDto(
    Guid Id,
    Guid TeamId,
    string TeamName,
    string? TeamEmblemPath,
    int? Position,
    int Kills,
    decimal Points,
    List<PlayerKillDto> PlayerKills
);

public record PlayerKillDto(
    Guid PlayerId,
    string PlayerName,
    string? PlayerNickname,
    int Kills
);

public record CreateMatchDto(
    int GameNumber,
    List<TeamResultInputDto> Results
);

public record TeamResultInputDto(
    Guid TeamId,
    int? Position,
    List<PlayerKillInputDto> PlayerKills,
    int? KillsOverride
);

public record PlayerKillInputDto(
    Guid PlayerId,
    int Kills
);
