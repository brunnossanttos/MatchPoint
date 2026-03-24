using MatchPoint.Application.DTOs;
using MatchPoint.Core.Entities;
using MatchPoint.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MatchPoint.Application.Services;

public class TeamService(AppDbContext db) : ITeamService
{
    public async Task<List<TeamDto>> GetAllAsync()
    {
        var teams = await db.Teams.ToListAsync();
        return teams.Select(MapToDto).ToList();
    }

    public async Task<TeamDto?> GetByIdAsync(Guid id)
    {
        var team = await db.Teams.FindAsync(id);
        return team is null ? null : MapToDto(team);
    }

    public async Task<TeamDto> CreateAsync(CreateTeamDto dto)
    {
        var team = new Team { Name = dto.Name };
        db.Teams.Add(team);
        await db.SaveChangesAsync();
        return MapToDto(team);
    }

    public async Task<TeamDto?> UpdateAsync(Guid id, UpdateTeamDto dto)
    {
        var team = await db.Teams.FindAsync(id);
        if (team is null) return null;

        team.Name = dto.Name;
        await db.SaveChangesAsync();
        return MapToDto(team);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var team = await db.Teams.FindAsync(id);
        if (team is null) return false;

        db.Teams.Remove(team);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<TeamDto?> UpdateEmblemPathAsync(Guid id, string emblemPath)
    {
        var team = await db.Teams.FindAsync(id);
        if (team is null) return null;

        team.EmblemPath = emblemPath;
        await db.SaveChangesAsync();
        return MapToDto(team);
    }

    private static TeamDto MapToDto(Team t) => new(t.Id, t.Name, t.EmblemPath);
}
