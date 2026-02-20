
import { LeagueId } from "../types";
import { leagueLabel, leagueFlag } from "../utils/format";

const LEAGUES: LeagueId[] = ["premier_league", "la_liga", "super_lig"];

interface Props {
  selected: LeagueId[];
  onChange: (leagues: LeagueId[]) => void;
}

export function LeagueSelector({ selected, onChange }: Props) {
  const isAll = selected.length === 0;

  function toggleLeague(id: LeagueId) {
    if (selected.includes(id)) {
      const next = selected.filter((l) => l !== id);
      onChange(next);
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onChange([])}
        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border ${
          isAll
            ? "bg-grass-500 border-grass-500 text-white shadow-lg shadow-grass-500/25"
            : "border-white/10 text-white/50 hover:border-white/30 hover:text-white/80"
        }`}
      >
        All Leagues
      </button>

      {LEAGUES.map((id) => {
        const active = selected.includes(id);
        return (
          <button
            key={id}
            onClick={() => toggleLeague(id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border flex items-center gap-1.5 ${
              active
                ? "bg-accent-blue border-accent-blue text-white shadow-lg shadow-accent-blue/25"
                : "border-white/10 text-white/50 hover:border-white/30 hover:text-white/80"
            }`}
          >
            <span>{leagueFlag(id)}</span>
            <span>{leagueLabel(id)}</span>
          </button>
        );
      })}
    </div>
  );
}
