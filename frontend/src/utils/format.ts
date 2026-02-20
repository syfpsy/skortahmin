import { LeagueId, OutcomeLabel, ConfidenceLabel } from "../types";

export function formatKickoff(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
  };
}

export function leagueLabel(id: LeagueId): string {
  const map: Record<LeagueId, string> = {
    premier_league: "Premier League",
    la_liga: "La Liga",
    super_lig: "Süper Lig",
  };
  return map[id] ?? id;
}

export function leagueFlag(id: LeagueId): string {
  const map: Record<LeagueId, string> = {
    premier_league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    la_liga: "🇪🇸",
    super_lig: "🇹🇷",
  };
  return map[id] ?? "🏆";
}

export function outcomeLabel(o: OutcomeLabel, homeTeam: string, awayTeam: string): string {
  if (o === "HOME_WIN") return homeTeam;
  if (o === "AWAY_WIN") return awayTeam;
  return "Draw";
}

export function confidenceColor(c: ConfidenceLabel): string {
  if (c === "HIGH") return "text-grass-400";
  if (c === "MEDIUM") return "text-gold-400";
  return "text-red-400";
}

export function confidenceBg(c: ConfidenceLabel): string {
  if (c === "HIGH") return "bg-grass-500/20 border-grass-500/40 text-grass-400";
  if (c === "MEDIUM") return "bg-gold-500/20 border-gold-500/40 text-gold-400";
  return "bg-red-500/20 border-red-500/40 text-red-400";
}

export function pct(v: number): string {
  return `${(v * 100).toFixed(0)}%`;
}
