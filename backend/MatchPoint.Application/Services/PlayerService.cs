using MatchPoint.Application.DTOs;
using MatchPoint.Core.Entities;
using MatchPoint.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MatchPoint.Application.Services;

public class PlayerService(AppDbContext db) : IPlayerService
{
    public async Task<List<PlayerDto>> GetByTeamAsync(Guid teamId)
    {
        var players = await db.Players
            .Where(p => p.TeamId == teamId)
            .OrderBy(p => p.Name)
            .ToListAsync();
        return players.Select(MapToDto).ToList();
    }

    public async Task<PlayerDto> CreateAsync(Guid teamId, CreatePlayerDto dto)
    {
        var player = new Player
        {
            TeamId = teamId,
            Name = dto.Name,
            Nickname = dto.Nickname,
            ActivisionId = dto.ActivisionId,
        };
        db.Players.Add(player);
        await db.SaveChangesAsync();
        return MapToDto(player);
    }

    public async Task<PlayerDto?> UpdateAsync(Guid playerId, UpdatePlayerDto dto)
    {
        var player = await db.Players.FindAsync(playerId);
        if (player is null) return null;

        player.Name = dto.Name;
        player.Nickname = dto.Nickname;
        player.ActivisionId = dto.ActivisionId;
        await db.SaveChangesAsync();
        return MapToDto(player);
    }

    public async Task<bool> DeleteAsync(Guid playerId)
    {
        var player = await db.Players.FindAsync(playerId);
        if (player is null) return false;
        db.Players.Remove(player);
        await db.SaveChangesAsync();
        return true;
    }

    private static PlayerDto MapToDto(Player p) =>
        new(p.Id, p.Name, p.Nickname, p.ActivisionId, p.TeamId);
}
