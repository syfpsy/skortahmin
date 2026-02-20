
import { Prediction, PredictedMatch } from "../types";
import { confidenceBg, outcomeLabel } from "../utils/format";

interface Props {
  match: PredictedMatch;
  prediction: Prediction;
}

const outcomeIcon: Record<string, string> = {
  HOME_WIN: "🏠",
  DRAW: "🤝",
  AWAY_WIN: "✈️",
};

export function PredictionPanel({ match, prediction }: Props) {
  const label = outcomeLabel(prediction.outcome, match.home_team, match.away_team);

  return (
    <div className="mt-4 animate-slide-up">
      <div className="rounded-xl border border-white/10 bg-pitch-700/60 backdrop-blur-sm p-4 space-y-3">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{outcomeIcon[prediction.outcome]}</span>
            <div>
              <p className="text-xs text-white/40 uppercase tracking-widest font-medium">Prediction</p>
              <p className="text-white font-bold text-base leading-tight">{label} wins</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Confidence badge */}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${confidenceBg(
                prediction.confidence
              )}`}
            >
              {prediction.confidence}
            </span>

            {/* LLM / Fallback badge */}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                prediction.llm_backed
                  ? "bg-accent-purple/20 border-accent-purple/40 text-purple-300"
                  : "bg-white/5 border-white/10 text-white/30"
              }`}
            >
              {prediction.llm_backed ? "🤖 AI" : "📊 Stats"}
            </span>
          </div>
        </div>

        {/* Reasoning */}
        <div className="border-t border-white/5 pt-3">
          <p className="text-sm text-white/70 leading-relaxed italic">
            "{prediction.reasoning}"
          </p>
        </div>

        {/* Stage 1 metadata */}
        <div className="flex items-center gap-4 pt-1 text-xs text-white/25">
          <span>
            Statistical candidate:{" "}
            <span className="text-white/40 font-mono">
              {outcomeLabel(prediction.stage1_candidate, match.home_team, match.away_team)}
            </span>
          </span>
          <span>
            Margin:{" "}
            <span className="text-white/40 font-mono">
              {(prediction.stage1_margin * 100).toFixed(1)}%
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
