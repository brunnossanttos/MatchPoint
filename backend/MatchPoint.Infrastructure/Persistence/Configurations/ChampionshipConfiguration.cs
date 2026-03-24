using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MatchPoint.Core.Entities;

namespace MatchPoint.Infrastructure.Persistence.Configurations;

public class ChampionshipConfiguration : IEntityTypeConfiguration<Championship>
{
    public void Configure(EntityTypeBuilder<Championship> builder)
    {
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Name).IsRequired().HasMaxLength(200);
        builder.Property(c => c.Format).HasConversion<string>();
        builder.Property(c => c.Status).HasConversion<string>();
        builder.Property(c => c.MatchPointThreshold).IsRequired();

        builder.HasMany(c => c.Matches)
               .WithOne(m => m.Championship)
               .HasForeignKey(m => m.ChampionshipId)
               .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(c => c.ChampionshipTeams)
               .WithOne(ct => ct.Championship)
               .HasForeignKey(ct => ct.ChampionshipId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
