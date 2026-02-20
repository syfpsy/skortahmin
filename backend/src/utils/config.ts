import dotenv from "dotenv";
import path from "path";
import { LeagueConfig } from "../types";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const config = {
  port: parseInt(optional("PORT", "3001"), 10),

  football: {
    apiKey: optional("FOOTBALL_API_KEY", ""),
    baseUrl: optional("FOOTBALL_API_BASE_URL", "https://v3.football.api-sports.io"),
  },

  odds: {
    apiKey: optional("ODDS_API_KEY", ""),
    baseUrl: optional("ODDS_API_BASE_URL", "https://api.the-odds-api.com/v4"),
  },

  llm: {
    provider: optional("LLM_PROVIDER", "openai") as "openai" | "claude",
    apiKey: optional("LLM_API_KEY", ""),
    model: optional("LLM_MODEL", "gpt-4o-mini"),
  },

  cacheTtlSeconds: parseInt(optional("CACHE_TTL_SECONDS", "3600"), 10),
};

// API-Football v3 league IDs + The Odds API sport keys
export const LEAGUES: LeagueConfig[] = [
  {
    id: "premier_league",
    name: "Premier League",
    footballDataCode: "39",   // API-Football league ID
    oddsApiKey: "soccer_epl",
  },
  {
    id: "la_liga",
    name: "La Liga",
    footballDataCode: "140",  // API-Football league ID
    oddsApiKey: "soccer_spain_la_liga",
  },
  {
    id: "super_lig",
    name: "Türkiye Süper Lig",
    footballDataCode: "203",  // API-Football league ID
    oddsApiKey: "soccer_turkey_super_league",
  },
];
