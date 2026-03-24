using MatchPoint.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace MatchPoint.Application;

public static class ApplicationServiceExtensions
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IChampionshipService, ChampionshipService>();
        services.AddScoped<ITeamService, TeamService>();
        services.AddScoped<IMatchService, MatchService>();
        services.AddScoped<IPlayerService, PlayerService>();
        services.AddScoped<IStatsService, StatsService>();
        return services;
    }
}
