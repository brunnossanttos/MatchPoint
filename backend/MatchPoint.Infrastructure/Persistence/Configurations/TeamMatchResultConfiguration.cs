using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MatchPoint.Core.Entities;

namespace MatchPoint.Infrastructure.Persistence.Configurations;

public class TeamMatchResultConfiguration : IEntityTypeConfiguration<TeamMatchResult>
{
    public void Configure(EntityTypeBuilder<TeamMatchResult> builder)
    {
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Points).HasPrecision(10, 2);

        builder.HasOne(r => r.Team)
               .WithMany(t => t.MatchResults)
               .HasForeignKey(r => r.TeamId)
               .OnDelete(DeleteBehavior.Restrict);

        // Um time só pode ter um resultado por jogo
        builder.HasIndex(r => new { r.MatchId, r.TeamId }).IsUnique();
    }
}
