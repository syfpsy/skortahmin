
import { Odds, OutcomeLabel } from "../types";
import { pct } from "../utils/format";

interface Props {
  odds: Odds;
  winner?: OutcomeLabel;
}

export function OddsBar({ odds, winner }: Props) {
  if (odds.unavailable) {
    return (
      <div className="flex items-center justify-center py-2 text-xs text-white/30 italic">
        Odds unavailable
      </div>
    );
  }

  const segments = [
    { label: "H", value: odds.home_win, outcome: "HOME_WIN" as OutcomeLabel, color: "bg-accent-blue" },
    { label: "D", value: odds.draw, outcome: "DRAW" as OutcomeLabel, color: "bg-white/20" },
    { label: "A", value: odds.away_win, outcome: "AWAY_WIN" as OutcomeLabel, color: "bg-accent-purple" },
  ];

  return (
    <div className="space-y-1.5">
      {/* Bar */}
      <div className="flex h-2 rounded-full overflow-hidden gap-px">
        {segments.map((s) => (
          <div
            key={s.label}
            className={`${s.color} transition-all duration-500 ${
              winner === s.outcome ? "opacity-100" : winner ? "opacity-40" : "opacity-80"
            }`}
            style={{ width: `${s.value * 100}%` }}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex justify-between text-xs">
        {segments.map((s) => (
          <div
            key={s.label}
            className={`flex items-center gap-1 ${
              winner === s.outcome ? "text-white font-semibold" : "text-white/40"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${s.color} opacity-80`} />
            <span>{s.label}</span>
            <span className="font-mono">{pct(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
