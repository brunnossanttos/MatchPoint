using MatchPoint.Application.DTOs;
using MatchPoint.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace MatchPoint.Api.Controllers;

[ApiController]
[Route("api/teams/{teamId:guid}/players")]
public class PlayersController(IPlayerService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(Guid teamId) =>
        Ok(await service.GetByTeamAsync(teamId));

    [HttpPost]
    public async Task<IActionResult> Create(Guid teamId, CreatePlayerDto dto)
    {
        var created = await service.CreateAsync(teamId, dto);
        return Created(string.Empty, created);
    }

    [HttpPut("{playerId:guid}")]
    public async Task<IActionResult> Update(Guid teamId, Guid playerId, UpdatePlayerDto dto)
    {
        var updated = await service.UpdateAsync(playerId, dto);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{playerId:guid}")]
    public async Task<IActionResult> Delete(Guid teamId, Guid playerId)
    {
        var deleted = await service.DeleteAsync(playerId);
        return deleted ? NoContent() : NotFound();
    }
}
