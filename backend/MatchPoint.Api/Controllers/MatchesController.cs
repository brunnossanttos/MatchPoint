using MatchPoint.Application.DTOs;
using MatchPoint.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace MatchPoint.Api.Controllers;

[ApiController]
[Route("api/championships/{championshipId:guid}/matches")]
public class MatchesController(IMatchService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(Guid championshipId) =>
        Ok(await service.GetByChampionshipAsync(championshipId));

    [HttpGet("{matchId:guid}")]
    public async Task<IActionResult> GetById(Guid championshipId, Guid matchId)
    {
        var dto = await service.GetByIdAsync(matchId);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Guid championshipId, CreateMatchDto dto)
    {
        try
        {
            var created = await service.CreateAsync(championshipId, dto);
            return CreatedAtAction(nameof(GetById),
                new { championshipId, matchId = created.Id }, created);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { message = "Campeonato não encontrado." });
        }
    }

    [HttpPut("{matchId:guid}")]
    public async Task<IActionResult> Update(Guid championshipId, Guid matchId, CreateMatchDto dto)
    {
        var updated = await service.UpdateAsync(matchId, dto);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{matchId:guid}")]
    public async Task<IActionResult> Delete(Guid championshipId, Guid matchId)
    {
        var deleted = await service.DeleteAsync(matchId);
        return deleted ? NoContent() : NotFound();
    }
}
