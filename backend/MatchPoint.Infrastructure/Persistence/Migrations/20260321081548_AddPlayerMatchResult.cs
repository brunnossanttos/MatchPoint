using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MatchPoint.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddPlayerMatchResult : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "PlayerMatchResults",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    MatchId = table.Column<Guid>(type: "uuid", nullable: false),
                    PlayerId = table.Column<Guid>(type: "uuid", nullable: false),
                    TeamId = table.Column<Guid>(type: "uuid", nullable: false),
                    Kills = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlayerMatchResults", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlayerMatchResults_Matches_MatchId",
                        column: x => x.MatchId,
                        principalTable: "Matches",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PlayerMatchResults_Players_PlayerId",
                        column: x => x.PlayerId,
                        principalTable: "Players",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PlayerMatchResults_Teams_TeamId",
                        column: x => x.TeamId,
                        principalTable: "Teams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PlayerMatchResults_MatchId",
                table: "PlayerMatchResults",
                column: "MatchId");

            migrationBuilder.CreateIndex(
                name: "IX_PlayerMatchResults_PlayerId",
                table: "PlayerMatchResults",
                column: "PlayerId");

            migrationBuilder.CreateIndex(
                name: "IX_PlayerMatchResults_TeamId",
                table: "PlayerMatchResults",
                column: "TeamId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PlayerMatchResults");
        }
    }
}
