using MatchPoint.Application.DTOs;

namespace MatchPoint.Application.Services;

public interface IMatchService
{
    Task<List<MatchDto>> GetByChampionshipAsync(Guid championshipId);
    Task<MatchDto?> GetByIdAsync(Guid matchId);
    Task<MatchDto> CreateAsync(Guid championshipId, CreateMatchDto dto);
    Task<MatchDto?> UpdateAsync(Guid matchId, CreateMatchDto dto);
    Task<bool> DeleteAsync(Guid matchId);
}
