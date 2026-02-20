import { useState } from "react";
import { PredictedMatch } from "../types";
import { formatKickoff, leagueFlag, leagueLabel } from "../utils/format";
import { OddsBar } from "./OddsBar";
import { PredictionPanel } from "./PredictionPanel";

interface Props {
  match: PredictedMatch;
}

export function MatchCard({ match }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { date, time } = formatKickoff(match.kickoff);
  const hasPrediction = match.prediction !== null;

  return (
    <article className="rounded-2xl border border-white/8 bg-pitch-800/80 backdrop-blur-sm p-5 hover:border-white/15 transition-all duration-300 animate-fade-in">
      {/* League + Date header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5 text-xs text-white/40 font-medium">
          <span>{leagueFlag(match.league)}</span>
          <span className="uppercase tracking-widest">{leagueLabel(match.league)}</span>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/50 font-medium">{date}</p>
          <p className="text-xs text-white/30">{time}</p>
        </div>
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between gap-4 mb-5">
        {/* Home team */}
        <div className="flex-1 text-right">
          <p className="text-white font-bold text-lg leading-tight truncate">
            {match.home_team}
          </p>
          <p className="text-xs text-white/30 mt-0.5">Home</p>
        </div>

        {/* VS divider */}
        <div className="flex-shrink-0 flex flex-col items-center">
          <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
            <span className="text-white/50 text-xs font-black tracking-tighter">VS</span>
          </div>
        </div>

        {/* Away team */}
        <div className="flex-1">
          <p className="text-white font-bold text-lg leading-tight truncate">
            {match.away_team}
          </p>
          <p className="text-xs text-white/30 mt-0.5">Away</p>
        </div>
      </div>

      {/* Odds bar */}
      <div className="mb-4">
        <OddsBar
          odds={match.odds}
          winner={match.prediction?.outcome}
        />
      </div>

      {/* Venue */}
      {match.venue && (
        <p className="text-xs text-white/20 mb-3 truncate">
          📍 {match.venue}
        </p>
      )}

      {/* Expand / Collapse prediction */}
      {hasPrediction && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 border border-white/8 hover:border-white/20 text-white/60 hover:text-white/90 hover:bg-white/5"
        >
          <span className="text-base">
            {expanded ? "▲" : "▼"}
          </span>
          <span>{expanded ? "Hide Prediction" : "View Prediction"}</span>
          {!expanded && match.prediction && (
            <span
              className={`ml-auto text-xs px-2 py-0.5 rounded-full border font-bold ${
                match.prediction.confidence === "HIGH"
                  ? "bg-grass-500/20 border-grass-500/40 text-grass-400"
                  : match.prediction.confidence === "MEDIUM"
                  ? "bg-gold-500/20 border-gold-500/40 text-gold-400"
                  : "bg-red-500/20 border-red-500/40 text-red-400"
              }`}
            >
              {match.prediction.confidence}
            </span>
          )}
        </button>
      )}

      {!hasPrediction && (
        <div className="w-full py-2.5 px-4 rounded-xl text-sm text-white/20 text-center border border-white/5 bg-white/2">
          Prediction unavailable
        </div>
      )}

      {/* Prediction panel */}
      {expanded && match.prediction && (
        <PredictionPanel match={match} prediction={match.prediction} />
      )}
    </article>
  );
}
