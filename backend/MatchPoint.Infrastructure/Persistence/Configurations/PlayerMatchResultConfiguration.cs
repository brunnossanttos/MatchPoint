using MatchPoint.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MatchPoint.Infrastructure.Persistence.Configurations;

public class PlayerMatchResultConfiguration : IEntityTypeConfiguration<PlayerMatchResult>
{
    public void Configure(EntityTypeBuilder<PlayerMatchResult> builder)
    {
        builder.HasKey(p => p.Id);

        builder.HasOne(p => p.Match)
            .WithMany(m => m.PlayerResults)
            .HasForeignKey(p => p.MatchId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(p => p.Player)
            .WithMany()
            .HasForeignKey(p => p.PlayerId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(p => p.Team)
            .WithMany()
            .HasForeignKey(p => p.TeamId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
