using MatchPoint.Application.DTOs;
using MatchPoint.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace MatchPoint.Api.Controllers;

[ApiController]
[Route("api/teams")]
public class TeamsController(ITeamService service, IWebHostEnvironment env) : ControllerBase
{
    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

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
    public async Task<IActionResult> Create(CreateTeamDto dto)
    {
        var created = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateTeamDto dto)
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

    [HttpPost("{id:guid}/emblem")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadEmblem(Guid id, IFormFile file)
    {
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            return BadRequest(new { message = "Formato inválido. Use JPG, PNG ou WebP." });

        var webRoot = env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        var emblemDir = Path.Combine(webRoot, "emblems");
        Directory.CreateDirectory(emblemDir);

        var fileName = $"{id}{ext}";
        var filePath = Path.Combine(emblemDir, fileName);

        await using (var stream = System.IO.File.Create(filePath))
            await file.CopyToAsync(stream);

        var updated = await service.UpdateEmblemPathAsync(id, $"/emblems/{fileName}");
        return updated is null ? NotFound() : Ok(updated);
    }
}
