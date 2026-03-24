using MatchPoint.Application.DTOs;

namespace MatchPoint.Application.Services;

public interface IStatsService
{
    Task<ChampionshipStatsDto> GetChampionshipStatsAsync(Guid championshipId);
}
