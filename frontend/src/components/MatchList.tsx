
import { PredictedMatch, LeagueId } from "../types";
import { MatchCard } from "./MatchCard";
import { leagueLabel, leagueFlag } from "../utils/format";

interface Props {
  matches: PredictedMatch[];
  groupByLeague: boolean;
}

function groupMatches(matches: PredictedMatch[]): Map<LeagueId, PredictedMatch[]> {
  const map = new Map<LeagueId, PredictedMatch[]>();
  for (const m of matches) {
    if (!map.has(m.league)) map.set(m.league, []);
    map.get(m.league)!.push(m);
  }
  return map;
}

export function MatchList({ matches, groupByLeague }: Props) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-6xl mb-4">⚽</div>
        <h3 className="text-white/60 text-xl font-semibold mb-2">No matches found</h3>
        <p className="text-white/30 text-sm max-w-xs">
          No upcoming matches in the selected leagues for the next 7 days.
        </p>
      </div>
    );
  }

  if (!groupByLeague) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {matches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>
    );
  }

  const grouped = groupMatches(matches);

  return (
    <div className="space-y-10">
      {Array.from(grouped.entries()).map(([league, leagueMatches]) => (
        <section key={league}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">{leagueFlag(league)}</span>
            <h2 className="text-white font-bold text-xl">{leagueLabel(league)}</h2>
            <span className="text-white/30 text-sm font-medium">
              {leagueMatches.length} match{leagueMatches.length !== 1 ? "es" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {leagueMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
