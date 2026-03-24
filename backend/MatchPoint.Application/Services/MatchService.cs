using MatchPoint.Application.DTOs;
using MatchPoint.Core.Entities;
using MatchPoint.Core.Enums;
using MatchPoint.Core.Helpers;
using MatchPoint.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MatchPoint.Application.Services;

public class MatchService(AppDbContext db) : IMatchService
{
    public async Task<List<MatchDto>> GetByChampionshipAsync(Guid championshipId)
    {
        var matches = await db.Matches
            .Include(m => m.Results).ThenInclude(r => r.Team)
            .Include(m => m.PlayerResults).ThenInclude(pr => pr.Player)
            .Where(m => m.ChampionshipId == championshipId)
            .OrderBy(m => m.GameNumber)
            .ToListAsync();

        return matches.Select(MapToDto).ToList();
    }

    public async Task<MatchDto?> GetByIdAsync(Guid matchId)
    {
        var match = await db.Matches
            .Include(m => m.Results).ThenInclude(r => r.Team)
            .Include(m => m.PlayerResults).ThenInclude(pr => pr.Player)
            .FirstOrDefaultAsync(m => m.Id == matchId);

        return match is null ? null : MapToDto(match);
    }

    public async Task<MatchDto> CreateAsync(Guid championshipId, CreateMatchDto dto)
    {
        var championship = await db.Championships.FindAsync(championshipId)
            ?? throw new KeyNotFoundException($"Campeonato {championshipId} não encontrado.");

        var match = new Match
        {
            GameNumber = dto.GameNumber,
            ChampionshipId = championshipId
        };

        foreach (var r in dto.Results)
        {
            int teamKills = r.PlayerKills?.Count > 0
                ? r.PlayerKills.Sum(pk => pk.Kills)
                : (r.KillsOverride ?? 0);

            match.Results.Add(new TeamMatchResult
            {
                TeamId = r.TeamId,
                Position = r.Position,
                Kills = teamKills,
                Points = ScoringHelper.CalculatePoints(championship.Format, r.Position, teamKills)
            });

            if (r.PlayerKills?.Count > 0)
            {
                foreach (var pk in r.PlayerKills)
                {
                    match.PlayerResults.Add(new PlayerMatchResult
                    {
                        PlayerId = pk.PlayerId,
                        TeamId = r.TeamId,
                        Kills = pk.Kills
                    });
                }
            }
        }

        db.Matches.Add(match);
        await db.SaveChangesAsync();

        await CheckAndFinalizeChampionshipAsync(championshipId, match.Id);

        return await ReloadMatchDto(match.Id);
    }

    public async Task<MatchDto?> UpdateAsync(Guid matchId, CreateMatchDto dto)
    {
        var match = await db.Matches
            .Include(m => m.Results)
            .Include(m => m.PlayerResults)
            .Include(m => m.Championship)
            .FirstOrDefaultAsync(m => m.Id == matchId);

        if (match is null) return null;

        match.GameNumber = dto.GameNumber;

        db.TeamMatchResults.RemoveRange(match.Results);
        db.PlayerMatchResults.RemoveRange(match.PlayerResults);

        foreach (var r in dto.Results)
        {
            int teamKills = r.PlayerKills?.Count > 0
                ? r.PlayerKills.Sum(pk => pk.Kills)
                : (r.KillsOverride ?? 0);

            db.TeamMatchResults.Add(new TeamMatchResult
            {
                TeamId = r.TeamId,
                MatchId = matchId,
                Position = r.Position,
                Kills = teamKills,
                Points = ScoringHelper.CalculatePoints(match.Championship.Format, r.Position, teamKills)
            });

            if (r.PlayerKills?.Count > 0)
            {
                foreach (var pk in r.PlayerKills)
                {
                    db.PlayerMatchResults.Add(new PlayerMatchResult
                    {
                        MatchId = matchId,
                        PlayerId = pk.PlayerId,
                        TeamId = r.TeamId,
                        Kills = pk.Kills
                    });
                }
            }
        }

        await db.SaveChangesAsync();

        await CheckAndFinalizeChampionshipAsync(match.ChampionshipId, matchId);

        return await ReloadMatchDto(matchId);
    }

    public async Task<bool> DeleteAsync(Guid matchId)
    {
        var match = await db.Matches.FindAsync(matchId);
        if (match is null) return false;

        db.Matches.Remove(match);
        await db.SaveChangesAsync();
        return true;
    }

    private async Task CheckAndFinalizeChampionshipAsync(Guid championshipId, Guid currentMatchId)
    {
        var championship = await db.Championships.FindAsync(championshipId);
        if (championship is null || championship.Status == ChampionshipStatus.Finished) return;

        var winner = await db.TeamMatchResults
            .Where(r => r.MatchId == currentMatchId && r.Position == 1)
            .FirstOrDefaultAsync();

        if (winner is null) return;

        var previousPoints = await db.TeamMatchResults
            .Where(r => r.TeamId == winner.TeamId
                     && r.Match.ChampionshipId == championshipId
                     && r.MatchId != currentMatchId)
            .SumAsync(r => r.Points);

        if (previousPoints >= championship.MatchPointThreshold)
        {
            championship.Status = ChampionshipStatus.Finished;
            await db.SaveChangesAsync();
        }
    }

    private async Task<MatchDto> ReloadMatchDto(Guid matchId)
    {
        var m = await db.Matches
            .Include(m => m.Results).ThenInclude(r => r.Team)
            .Include(m => m.PlayerResults).ThenInclude(pr => pr.Player)
            .AsNoTracking()
            .FirstAsync(m => m.Id == matchId);
        return MapToDto(m);
    }

    private static MatchDto MapToDto(Match m) => new(
        m.Id,
        m.GameNumber,
        m.ChampionshipId,
        m.Results.Select(r => new TeamResultDto(
            r.Id,
            r.TeamId,
            r.Team.Name,
            r.Team.EmblemPath,
            r.Position,
            r.Kills,
            r.Points,
            m.PlayerResults
                .Where(pr => pr.TeamId == r.TeamId)
                .Select(pr => new PlayerKillDto(pr.PlayerId, pr.Player.Name, pr.Player.Nickname, pr.Kills))
                .ToList()
        )).ToList()
    );
}
