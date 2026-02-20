export type LeagueId = "la_liga" | "premier_league" | "super_lig";

export interface Match {
  id: string;
  league: LeagueId;
  home_team: string;
  away_team: string;
  kickoff: string; // ISO8601
  venue: string | null;
  status: string;
}

export interface Odds {
  home_win: number; // implied probability 0.0–1.0
  draw: number;
  away_win: number;
  source: string;
  unavailable: boolean;
}

export interface EnrichedMatch extends Match {
  odds: Odds;
}

export type OutcomeLabel = "HOME_WIN" | "DRAW" | "AWAY_WIN";
export type ConfidenceLabel = "LOW" | "MEDIUM" | "HIGH";

export interface Prediction {
  outcome: OutcomeLabel;
  confidence: ConfidenceLabel;
  reasoning: string;
  stage1_candidate: OutcomeLabel;
  stage1_margin: number;
  llm_backed: boolean;
}

export interface PredictedMatch extends EnrichedMatch {
  prediction: Prediction | null;
}

export interface LeagueConfig {
  id: LeagueId;
  name: string;
  footballDataCode: string; // e.g. "PL", "PD", "TR1"
  oddsApiKey: string;       // e.g. "soccer_epl"
}

export interface LLMResponse {
  outcome: OutcomeLabel;
  confidence: ConfidenceLabel;
  reasoning: string;
}
