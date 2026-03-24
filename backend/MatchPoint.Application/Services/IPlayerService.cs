using MatchPoint.Application.DTOs;

namespace MatchPoint.Application.Services;

public interface IPlayerService
{
    Task<List<PlayerDto>> GetByTeamAsync(Guid teamId);
    Task<PlayerDto> CreateAsync(Guid teamId, CreatePlayerDto dto);
    Task<PlayerDto?> UpdateAsync(Guid playerId, UpdatePlayerDto dto);
    Task<bool> DeleteAsync(Guid playerId);
}
