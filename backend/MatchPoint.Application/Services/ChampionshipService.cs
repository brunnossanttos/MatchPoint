using MatchPoint.Application.DTOs;
using MatchPoint.Core.Entities;
using MatchPoint.Core.Enums;
using MatchPoint.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MatchPoint.Application.Services;

public class ChampionshipService(AppDbContext db) : IChampionshipService
{
    public async Task<List<ChampionshipDto>> GetAllAsync()
    {
        var list = await db.Championships
            .Include(c => c.ChampionshipTeams)
            .Include(c => c.Matches)
            .ToListAsync();

        return list.Select(MapToDto).ToList();
    }

    public async Task<ChampionshipDto?> GetByIdAsync(Guid id)
    {
        var c = await db.Championships
            .Include(c => c.ChampionshipTeams)
            .Include(c => c.Matches)
            .FirstOrDefaultAsync(c => c.Id == id);

        return c is null ? null : MapToDto(c);
    }

    public async Task<ChampionshipDto> CreateAsync(CreateChampionshipDto dto)
    {
        var c = new Championship
        {
            Name = dto.Name,
            Format = dto.Format,
            StartDate = dto.StartDate,
            MatchPointThreshold = dto.MatchPointThreshold
        };

        db.Championships.Add(c);
        await db.SaveChangesAsync();
        return MapToDto(c);
    }

    public async Task<ChampionshipDto?> UpdateAsync(Guid id, UpdateChampionshipDto dto)
    {
        var c = await db.Championships
            .Include(c => c.ChampionshipTeams)
            .Include(c => c.Matches)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (c is null) return null;

        c.Name = dto.Name;
        c.StartDate = dto.StartDate;
        c.MatchPointThreshold = dto.MatchPointThreshold;
        c.Status = dto.Status;

        await db.SaveChangesAsync();
        return MapToDto(c);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var c = await db.Championships.FindAsync(id);
        if (c is null) return false;

        db.Championships.Remove(c);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<List<TeamDto>> GetEnrolledTeamsAsync(Guid championshipId)
    {
        var teams = await db.ChampionshipTeams
            .Where(ct => ct.ChampionshipId == championshipId)
            .Include(ct => ct.Team)
            .OrderBy(ct => ct.Team.Name)
            .Select(ct => ct.Team)
            .ToListAsync();

        return teams.Select(t => new TeamDto(t.Id, t.Name, t.EmblemPath)).ToList();
    }

    public async Task<bool> EnrollTeamAsync(Guid championshipId, Guid teamId)
    {
        var alreadyEnrolled = await db.ChampionshipTeams
            .AnyAsync(ct => ct.ChampionshipId == championshipId && ct.TeamId == teamId);

        if (alreadyEnrolled) return false;

        var championshipExists = await db.Championships.AnyAsync(c => c.Id == championshipId);
        var teamExists = await db.Teams.AnyAsync(t => t.Id == teamId);

        if (!championshipExists || !teamExists) return false;

        db.ChampionshipTeams.Add(new ChampionshipTeam
        {
            ChampionshipId = championshipId,
            TeamId = teamId
        });

        await db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> RemoveTeamAsync(Guid championshipId, Guid teamId)
    {
        var ct = await db.ChampionshipTeams
            .FirstOrDefaultAsync(ct => ct.ChampionshipId == championshipId && ct.TeamId == teamId);

        if (ct is null) return false;

        db.ChampionshipTeams.Remove(ct);
        await db.SaveChangesAsync();
        return true;
    }

    private static ChampionshipDto MapToDto(Championship c) => new(
        c.Id,
        c.Name,
        c.Format,
        FormatLabel(c.Format),
        c.StartDate,
        c.MatchPointThreshold,
        c.Status,
        c.ChampionshipTeams.Count,
        c.Matches.Count
    );

    private static string FormatLabel(ChampionshipFormat f) => f switch
    {
        ChampionshipFormat.BR_Quads => "BR Quads (37 times)",
        ChampionshipFormat.BR_Trios => "BR Trios (50 times)",
        ChampionshipFormat.Resurgence_Trios => "Resurgence Trios (15 times)",
        _ => f.ToString()
    };
}
