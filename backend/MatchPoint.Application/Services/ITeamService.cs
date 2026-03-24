using MatchPoint.Application.DTOs;

namespace MatchPoint.Application.Services;

public interface ITeamService
{
    Task<List<TeamDto>> GetAllAsync();
    Task<TeamDto?> GetByIdAsync(Guid id);
    Task<TeamDto> CreateAsync(CreateTeamDto dto);
    Task<TeamDto?> UpdateAsync(Guid id, UpdateTeamDto dto);
    Task<bool> DeleteAsync(Guid id);
    Task<TeamDto?> UpdateEmblemPathAsync(Guid id, string emblemPath);
}
