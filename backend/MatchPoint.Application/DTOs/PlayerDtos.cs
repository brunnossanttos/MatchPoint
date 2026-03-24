using System.ComponentModel.DataAnnotations;

namespace MatchPoint.Application.DTOs;

public record PlayerDto(
    Guid Id,
    string Name,
    string? Nickname,
    string? ActivisionId,
    Guid TeamId
);

public record CreatePlayerDto(
    [Required, MaxLength(200)] string Name,
    [MaxLength(100)] string? Nickname,
    [MaxLength(100)] string? ActivisionId
);

public record UpdatePlayerDto(
    [Required, MaxLength(200)] string Name,
    [MaxLength(100)] string? Nickname,
    [MaxLength(100)] string? ActivisionId
);
