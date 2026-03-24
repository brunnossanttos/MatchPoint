using System.ComponentModel.DataAnnotations;

namespace MatchPoint.Application.DTOs;

public record TeamDto(
    Guid Id,
    string Name,
    string? EmblemPath
);

public record CreateTeamDto([Required, MaxLength(80)] string Name);

public record UpdateTeamDto([Required, MaxLength(80)] string Name);
