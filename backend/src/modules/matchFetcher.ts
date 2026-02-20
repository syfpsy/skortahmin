import axios from "axios";
import { config, LEAGUES } from "../utils/config";
import { getCache, setCache } from "../utils/cache";
import { Match, LeagueId, LeagueConfig } from "../types";

const CACHE_KEY_PREFIX = "matches_";

// Current football season year: Aug 2025 – May 2026 → season 2025
function getCurrentSeason(): number {
  const now = new Date();
  return now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
}

function getWeekDateRange(): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const dateFrom = now.toISOString().split("T")[0];
  const dateTo = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  return { dateFrom, dateTo };
}

// API-Football v3 raw fixture shape
interface RawFixture {
  fixture: {
    id: number;
    date: string;
    status: { short: string };
    venue?: { name?: string | null };
  };
  teams: {
    home: { id: number; name: string; logo?: string };
    away: { id: number; name: string; logo?: string };
  };
  league: { id: number; name: string; season: number };
}

function normalizeMatch(raw: RawFixture, league: LeagueConfig): Match {
  return {
    id: `af-${raw.fixture.id}`,
    league: league.id,
    home_team: raw.teams.home.name,
    away_team: raw.teams.away.name,
    kickoff: raw.fixture.date,
    venue: raw.fixture.venue?.name ?? null,
    status: raw.fixture.status.short,
  };
}

async function fetchLeagueMatches(league: LeagueConfig): Promise<Match[]> {
  const cacheKey = `${CACHE_KEY_PREFIX}${league.id}`;
  const cached = getCache<Match[]>(cacheKey);
  if (cached) return cached;

  if (!config.football.apiKey) {
    console.warn(`[MatchFetcher] No FOOTBALL_API_KEY — returning mock data for ${league.name}`);
    return getMockMatches(league);
  }

  const { dateFrom, dateTo } = getWeekDateRange();
  const season = getCurrentSeason();

  try {
    const response = await axios.get(`${config.football.baseUrl}/fixtures`, {
      headers: {
        "x-apisports-key": config.football.apiKey,
        "x-rapidapi-host": "v3.football.api-sports.io",
      },
      params: {
        league: league.footballDataCode, // numeric ID e.g. "39"
        season: season.toString(),
        from: dateFrom,
        to: dateTo,
      },
    });

    const raw: RawFixture[] = response.data?.response ?? [];

    // Filter to only non-finished matches (NS = Not Started, TBD = TBD)
    const scheduled = raw.filter((r) => ["NS", "TBD", "LIVE", "1H", "HT", "2H"].includes(r.fixture.status.short));

    const matches: Match[] = scheduled.map((r) => normalizeMatch(r, league));

    console.log(`[MatchFetcher] ${league.name}: ${matches.length} matches (${season} season, ${dateFrom}→${dateTo})`);
    setCache(cacheKey, matches);
    return matches;
  } catch (err: unknown) {
    const error = err as { response?: { status: number; data: unknown }; message: string };
    console.error(`[MatchFetcher] Failed to fetch ${league.name} matches:`, error.message);
    if (error.response) {
      console.error("[MatchFetcher] API response:", error.response.status, JSON.stringify(error.response.data));
    }
    // Graceful degradation: return mock data instead of throwing
    console.warn(`[MatchFetcher] Falling back to mock data for ${league.name}`);
    return getMockMatches(league);
  }
}

export async function fetchAllMatches(leagueFilter?: LeagueId[]): Promise<Match[]> {
  const targets = leagueFilter
    ? LEAGUES.filter((l) => leagueFilter.includes(l.id))
    : LEAGUES;

  const results = await Promise.allSettled(targets.map(fetchLeagueMatches));

  const matches: Match[] = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      matches.push(...result.value);
    } else {
      console.warn(`[MatchFetcher] ${targets[i].name} failed:`, result.reason?.message);
    }
  });

  return matches.sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime());
}

// ─── Mock data for dev / fallback ─────────────────────────────────────────────

function getMockMatches(league: LeagueConfig): Match[] {
  const base = new Date();
  base.setHours(20, 0, 0, 0);

  const mocksByLeague: Record<string, Array<[string, string]>> = {
    premier_league: [
      ["Arsenal", "Chelsea"],
      ["Man City", "Liverpool"],
      ["Tottenham", "Man Utd"],
    ],
    la_liga: [
      ["Real Madrid", "Barcelona"],
      ["Atletico Madrid", "Sevilla"],
      ["Valencia", "Villarreal"],
    ],
    super_lig: [
      ["Galatasaray", "Fenerbahçe"],
      ["Beşiktaş", "Trabzonspor"],
      ["Başakşehir", "Sivasspor"],
    ],
  };

  const pairs = mocksByLeague[league.id] ?? [];
  return pairs.map(([home, away], i) => ({
    id: `mock_${league.id}_${i}`,
    league: league.id,
    home_team: home,
    away_team: away,
    kickoff: new Date(base.getTime() + i * 24 * 60 * 60 * 1000).toISOString(),
    venue: null,
    status: "NS",
  }));
}
