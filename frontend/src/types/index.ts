export type LeagueId = "la_liga" | "premier_league" | "super_lig";

export interface Odds {
  home_win: number;
  draw: number;
  away_win: number;
  source: string;
  unavailable: boolean;
}

export interface Match {
  id: string;
  league: LeagueId;
  home_team: string;
  away_team: string;
  kickoff: string;
  venue: string | null;
  status: string;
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

export interface League {
  id: LeagueId;
  name: string;
}

export interface MatchesResponse {
  matches: PredictedMatch[];
  count: number;
}
