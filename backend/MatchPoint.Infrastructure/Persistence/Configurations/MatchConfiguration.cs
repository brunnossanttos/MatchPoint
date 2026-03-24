using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MatchPoint.Infrastructure.Persistence.Configurations;

public class MatchConfiguration : IEntityTypeConfiguration<MatchPoint.Core.Entities.Match>
{
    public void Configure(EntityTypeBuilder<MatchPoint.Core.Entities.Match> builder)
    {
        builder.HasKey(m => m.Id);

        builder.HasMany(m => m.Results)
               .WithOne(r => r.Match)
               .HasForeignKey(r => r.MatchId)
               .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(m => new { m.ChampionshipId, m.GameNumber }).IsUnique();
    }
}
