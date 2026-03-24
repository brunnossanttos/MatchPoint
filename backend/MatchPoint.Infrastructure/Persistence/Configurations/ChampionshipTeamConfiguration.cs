using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MatchPoint.Core.Entities;

namespace MatchPoint.Infrastructure.Persistence.Configurations;

public class ChampionshipTeamConfiguration : IEntityTypeConfiguration<ChampionshipTeam>
{
    public void Configure(EntityTypeBuilder<ChampionshipTeam> builder)
    {
        // Chave composta
        builder.HasKey(ct => new { ct.ChampionshipId, ct.TeamId });

        builder.HasOne(ct => ct.Team)
               .WithMany(t => t.ChampionshipTeams)
               .HasForeignKey(ct => ct.TeamId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
