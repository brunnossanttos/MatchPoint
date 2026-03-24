using System.ComponentModel.DataAnnotations;
using MatchPoint.Core.Enums;

namespace MatchPoint.Application.DTOs;

public record ChampionshipDto(
    Guid Id,
    string Name,
    ChampionshipFormat Format,
    string FormatLabel,
    DateOnly? StartDate,
    int MatchPointThreshold,
    ChampionshipStatus Status,
    int TeamCount,
    int MatchCount
);

public record CreateChampionshipDto(
    [Required, MaxLength(100)] string Name,
    ChampionshipFormat Format,
    DateOnly? StartDate,
    [Range(1, 10000)] int MatchPointThreshold
);

public record UpdateChampionshipDto(
    [Required, MaxLength(100)] string Name,
    DateOnly? StartDate,
    [Range(1, 10000)] int MatchPointThreshold,
    ChampionshipStatus Status
);

public record ChampionshipTeamEnrollDto(Guid TeamId);
