using MatchPoint.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace MatchPoint.Api.Controllers;

[ApiController]
[Route("api/championships/{championshipId:guid}/stats")]
public class StatsController(IStatsService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(Guid championshipId) =>
        Ok(await service.GetChampionshipStatsAsync(championshipId));
}
