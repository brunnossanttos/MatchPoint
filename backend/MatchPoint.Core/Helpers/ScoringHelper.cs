using MatchPoint.Core.Enums;

namespace MatchPoint.Core.Helpers;

public static class ScoringHelper
{
    public static decimal GetMultiplier(ChampionshipFormat format, int? position)
    {
        if (position is null or <= 0)
            return 0m;

        return format switch
        {
            ChampionshipFormat.BR_Quads or ChampionshipFormat.BR_Trios => position switch
            {
                1      => 2.00m,
                <= 5   => 1.80m,
                <= 10  => 1.60m,
                <= 15  => 1.40m,
                <= 20  => 1.20m,
                <= 25  => 1.00m,
                <= 30  => 0.80m,
                <= 35  => 0.60m,
                <= 40  => 0.40m,
                _      => 0.20m
            },
            ChampionshipFormat.Resurgence_Trios => position switch
            {
                1     => 2.00m,
                <= 3  => 1.80m,
                <= 6  => 1.60m,
                <= 15 => 1.00m,
                _     => 0m
            },
            _ => 0m
        };
    }

    public static decimal CalculatePoints(ChampionshipFormat format, int? position, int kills)
    {
        if (position is null)
            return 0m;

        var multiplier = GetMultiplier(format, position);
        return multiplier * kills;
    }
}
