using MatchPoint.Application.DTOs;
using MatchPoint.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace MatchPoint.Api.Controllers;

[ApiController]
[Route("api/championships")]
public class ChampionshipsController(IChampionshipService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var dto = await service.GetByIdAsync(id);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateChampionshipDto dto)
    {
        var created = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateChampionshipDto dto)
    {
        var updated = await service.UpdateAsync(id, dto);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await service.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }

    [HttpGet("{id:guid}/teams")]
    public async Task<IActionResult> GetEnrolledTeams(Guid id) =>
        Ok(await service.GetEnrolledTeamsAsync(id));

    [HttpPost("{id:guid}/teams")]
    public async Task<IActionResult> EnrollTeam(Guid id, ChampionshipTeamEnrollDto dto)
    {
        var ok = await service.EnrollTeamAsync(id, dto.TeamId);
        return ok ? NoContent() : Conflict(new { message = "Time já inscrito ou não encontrado." });
    }

    [HttpDelete("{id:guid}/teams/{teamId:guid}")]
    public async Task<IActionResult> RemoveTeam(Guid id, Guid teamId)
    {
        var ok = await service.RemoveTeamAsync(id, teamId);
        return ok ? NoContent() : NotFound();
    }
}
