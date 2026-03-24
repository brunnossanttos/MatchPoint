using MatchPoint.Application.DTOs;
using MatchPoint.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MatchPoint.Application.Services;

public class StatsService(AppDbContext db) : IStatsService
{
    public async Task<ChampionshipStatsDto> GetChampionshipStatsAsync(Guid championshipId)
    {
        var teamResults = await db.TeamMatchResults
            .Include(tr => tr.Team)
            .Include(tr => tr.Match)
            .Where(tr => tr.Match.ChampionshipId == championshipId)
            .ToListAsync();

        var playerResults = await db.PlayerMatchResults
            .Include(pr => pr.Player)
            .Include(pr => pr.Team)
            .Include(pr => pr.Match)
            .Where(pr => pr.Match.ChampionshipId == championshipId)
            .ToListAsync();

        var topKillers = playerResults
            .GroupBy(pr => pr.PlayerId)
            .Select(g =>
            {
                var first = g.First();
                int totalKills = g.Sum(x => x.Kills);
                int matches = g.Select(x => x.MatchId).Distinct().Count();
                return new KillsRankingRow(
                    Rank: 0,
                    PlayerId: first.PlayerId,
                    PlayerName: first.Player.Name,
                    PlayerNickname: first.Player.Nickname,
                    TeamId: first.TeamId,
                    TeamName: first.Team.Name,
                    TeamEmblemPath: first.Team.EmblemPath,
                    TotalKills: totalKills,
                    MatchesPlayed: matches,
                    AvgKills: matches > 0 ? Math.Round((decimal)totalKills / matches, 1) : 0
                );
            })
            .OrderByDescending(r => r.TotalKills)
            .Select((r, i) => r with { Rank = i + 1 })
            .ToList();

        var teamStats = teamResults
            .GroupBy(tr => tr.TeamId)
            .Select(g =>
            {
                var first = g.First();
                int matches = g.Count();
                decimal avgPoints = matches > 0 ? Math.Round(g.Average(x => x.Points), 2) : 0;
                decimal avgKills = matches > 0 ? Math.Round((decimal)g.Sum(x => x.Kills) / matches, 1) : 0;

                return new TeamStatsRow(
                    TeamId: first.TeamId,
                    TeamName: first.Team.Name,
                    TeamEmblemPath: first.Team.EmblemPath,
                    MatchesPlayed: matches,
                    Wins: g.Count(x => x.Position == 1),
                    Top5: g.Count(x => x.Position <= 5),
                    Top10: g.Count(x => x.Position <= 10),
                    AvgPoints: avgPoints,
                    AvgKills: avgKills,
                    BestScore: g.Max(x => x.Points),
                    TotalKills: g.Sum(x => x.Kills)
                );
            })
            .OrderByDescending(r => r.AvgPoints)
            .ToList();

        return new ChampionshipStatsDto(topKillers, teamStats);
    }
}
