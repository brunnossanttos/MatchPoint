using MatchPoint.Application.DTOs;

namespace MatchPoint.Application.Services;

public interface IChampionshipService
{
    Task<List<ChampionshipDto>> GetAllAsync();
    Task<ChampionshipDto?> GetByIdAsync(Guid id);
    Task<ChampionshipDto> CreateAsync(CreateChampionshipDto dto);
    Task<ChampionshipDto?> UpdateAsync(Guid id, UpdateChampionshipDto dto);
    Task<bool> DeleteAsync(Guid id);
    Task<List<TeamDto>> GetEnrolledTeamsAsync(Guid championshipId);
    Task<bool> EnrollTeamAsync(Guid championshipId, Guid teamId);
    Task<bool> RemoveTeamAsync(Guid championshipId, Guid teamId);
}
