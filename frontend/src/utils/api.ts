import axios from "axios";
import { MatchesResponse, PredictedMatch, Prediction, LeagueId } from "../types";

const client = axios.create({ baseURL: "/api" });

export async function fetchMatches(
  leagues?: LeagueId[],
  predict = true
): Promise<MatchesResponse> {
  const params: Record<string, string> = { predict: String(predict) };
  if (leagues && leagues.length > 0) {
    params.leagues = leagues.join(",");
  }
  const res = await client.get<MatchesResponse>("/matches", { params });
  return res.data;
}

export async function fetchPrediction(
  matchId: string,
  league: LeagueId
): Promise<{ match: PredictedMatch; prediction: Prediction }> {
  const res = await client.get<{ match: PredictedMatch; prediction: Prediction }>(
    `/matches/${matchId}/predict`,
    { params: { league } }
  );
  return res.data;
}

export async function clearServerCache(): Promise<void> {
  await client.post("/matches/cache/clear");
}
