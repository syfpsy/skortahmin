import { useState } from "react";
import { LeagueId } from "./types";
import { useMatches } from "./hooks/useMatches";
import { LeagueSelector } from "./components/LeagueSelector";
import { MatchList } from "./components/MatchList";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { clearServerCache } from "./utils/api";

export default function App() {
  const [selectedLeagues, setSelectedLeagues] = useState<LeagueId[]>([]);
  const [groupByLeague, setGroupByLeague] = useState(true);
  const { matches, state, error, reload } = useMatches(selectedLeagues);

  async function handleClearCache() {
    await clearServerCache();
    reload();
  }

  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const dateRange = `${now.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${weekEnd.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;

  return (
    <div className="min-h-screen bg-pitch-900 font-display">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-pitch-900 via-pitch-800 to-[#0d1b2a] pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.06)_0%,_transparent_60%)] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="py-8 border-b border-white/5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-3xl">⚽</span>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Skor<span className="text-grass-400">Tahmin</span>
                </h1>
              </div>
              <p className="text-white/40 text-sm ml-11">
                AI-powered football predictions · {dateRange}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Group toggle */}
              <button
                onClick={() => setGroupByLeague((g) => !g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                  groupByLeague
                    ? "border-white/20 bg-white/10 text-white/80"
                    : "border-white/8 text-white/30 hover:text-white/50"
                }`}
              >
                Group by League
              </button>

              {/* Reload */}
              <button
                onClick={reload}
                disabled={state === "loading"}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-all duration-200 disabled:opacity-30"
              >
                🔄 Refresh
              </button>

              {/* Clear cache */}
              <button
                onClick={handleClearCache}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/10 text-white/30 hover:text-white/60 hover:border-white/20 transition-all duration-200"
              >
                Clear Cache
              </button>
            </div>
          </div>

          {/* Stats bar */}
          {state === "success" && (
            <div className="flex items-center gap-6 mt-4 ml-11 animate-fade-in">
              <Stat label="Matches" value={matches.length} />
              <Stat
                label="With Predictions"
                value={matches.filter((m) => m.prediction !== null).length}
              />
              <Stat
                label="AI Backed"
                value={matches.filter((m) => m.prediction?.llm_backed).length}
                highlight
              />
              <Stat
                label="High Confidence"
                value={matches.filter((m) => m.prediction?.confidence === "HIGH").length}
                color="text-grass-400"
              />
            </div>
          )}
        </header>

        {/* League Selector */}
        <div className="py-5 border-b border-white/5">
          <LeagueSelector selected={selectedLeagues} onChange={setSelectedLeagues} />
        </div>

        {/* Main content */}
        <main className="py-8">
          {state === "loading" && <LoadingState />}
          {state === "error" && <ErrorState message={error ?? "Unknown error"} onRetry={reload} />}
          {state === "success" && (
            <MatchList matches={matches} groupByLeague={groupByLeague} />
          )}
        </main>

        {/* Footer */}
        <footer className="py-8 border-t border-white/5 text-center">
          <p className="text-white/20 text-xs">
            SkorTahmin — Predictions are for entertainment only. Always gamble responsibly.
          </p>
          <p className="text-white/10 text-xs mt-1">
            Powered by football-data.org · The Odds API · OpenAI / Claude
          </p>
        </footer>
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  highlight?: boolean;
  color?: string;
}

function Stat({ label, value, highlight, color }: StatProps) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className={`text-lg font-black ${color ?? (highlight ? "text-accent-purple" : "text-white")}`}>
        {value}
      </span>
      <span className="text-white/30 text-xs">{label}</span>
    </div>
  );
}
