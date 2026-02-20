import axios from "axios";
import { config, LEAGUES } from "../utils/config";
import { getCache, setCache } from "../utils/cache";
import { Match, EnrichedMatch, Odds, LeagueId } from "../types";

const CACHE_KEY_PREFIX = "odds_";

interface OddsApiBookmaker {
  key: string;
  title: string;
  markets: Array<{
    key: string;
    outcomes: Array<{ name: string; price: number }>;
  }>;
}

interface OddsApiEvent {
  id: string;
  sport_key: string;
  home_team: string;
  away_team: string;
  commence_time: string;
  bookmakers: OddsApiBookmaker[];
}

function oddsToImpliedProbability(decimalOdds: number): number {
  if (decimalOdds <= 0) return 0;
  return 1 / decimalOdds;
}

function normalizeOdds(raw: OddsApiEvent, homeTeam: string, awayTeam: string): Odds {
  // Find best bookmaker with h2h market
  for (const bookmaker of raw.bookmakers) {
    const h2h = bookmaker.markets.find((m) => m.key === "h2h");
    if (!h2h) continue;

    const homeOutcome = h2h.outcomes.find(
      (o) => o.name.toLowerCase().includes(homeTeam.toLowerCase().split(" ")[0]) ||
             o.name === raw.home_team
    );
    const awayOutcome = h2h.outcomes.find(
      (o) => o.name.toLowerCase().includes(awayTeam.toLowerCase().split(" ")[0]) ||
             o.name === raw.away_team
    );
    const drawOutcome = h2h.outcomes.find((o) => o.name === "Draw");

    if (!homeOutcome || !awayOutcome) continue;

    const rawHome = oddsToImpliedProbability(homeOutcome.price);
    const rawDraw = drawOutcome ? oddsToImpliedProbability(drawOutcome.price) : 0;
    const rawAway = oddsToImpliedProbability(awayOutcome.price);

    // Normalize to sum to 1 (remove overround)
    const total = rawHome + rawDraw + rawAway;
    return {
      home_win: rawHome / total,
      draw: rawDraw / total,
      away_win: rawAway / total,
      source: bookmaker.title,
      unavailable: false,
    };
  }

  return unavailableOdds();
}

function unavailableOdds(): Odds {
  return {
    home_win: 0,
    draw: 0,
    away_win: 0,
    source: "",
    unavailable: true,
  };
}

function leagueToSportKey(leagueId: LeagueId): string {
  return LEAGUES.find((l) => l.id === leagueId)?.oddsApiKey ?? "";
}

async function fetchOddsForLeague(leagueId: LeagueId): Promise<OddsApiEvent[]> {
  const cacheKey = `${CACHE_KEY_PREFIX}${leagueId}`;
  const cached = getCache<OddsApiEvent[]>(cacheKey);
  if (cached) return cached;

  if (!config.odds.apiKey) {
    return [];
  }

  const sportKey = leagueToSportKey(leagueId);
  if (!sportKey) return [];

  try {
    const response = await axios.get(
      `${config.odds.baseUrl}/sports/${sportKey}/odds`,
      {
        params: {
          apiKey: config.odds.apiKey,
          regions: "eu",
          markets: "h2h",
          oddsFormat: "decimal",
        },
      }
    );

    const events: OddsApiEvent[] = response.data;
    setCache(cacheKey, events, config.cacheTtlSeconds);
    return events;
  } catch (err: unknown) {
    const error = err as { message: string };
    console.error(`[OddsEnricher] Failed to fetch odds for ${leagueId}:`, error.message);
    return [];
  }
}

function fuzzyMatchTeam(matchName: string, apiName: string): boolean {
  const normalize = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6);
  return normalize(matchName) === normalize(apiName) ||
    apiName.toLowerCase().includes(matchName.toLowerCase().split(" ")[0]) ||
    matchName.toLowerCase().includes(apiName.toLowerCase().split(" ")[0]);
}

function findEventForMatch(events: OddsApiEvent[], match: Match): OddsApiEvent | null {
  // Try to match by home + away team with fuzzy comparison
  return events.find(
    (e) =>
      fuzzyMatchTeam(match.home_team, e.home_team) &&
      fuzzyMatchTeam(match.away_team, e.away_team)
  ) ?? null;
}

export async function enrichMatchesWithOdds(matches: Match[]): Promise<EnrichedMatch[]> {
  // Group matches by league
  const byLeague = new Map<LeagueId, Match[]>();
  for (const m of matches) {
    if (!byLeague.has(m.league)) byLeague.set(m.league, []);
    byLeague.get(m.league)!.push(m);
  }

  // Fetch odds per league (parallel)
  const oddsMap = new Map<LeagueId, OddsApiEvent[]>();
  await Promise.all(
    Array.from(byLeague.keys()).map(async (league) => {
      const events = await fetchOddsForLeague(league);
      oddsMap.set(league, events);
    })
  );

  return matches.map((match) => {
    const events = oddsMap.get(match.league) ?? [];
    const event = findEventForMatch(events, match);

    const odds: Odds = event
      ? normalizeOdds(event, match.home_team, match.away_team)
      : getMockOdds(match);

    return { ...match, odds };
  });
}

// ─── Mock odds for dev / missing API key ─────────────────────────────────────

function getMockOdds(match: Match): Odds {
  // Deterministic pseudo-random based on team names so results are stable
  const seed = (match.home_team.charCodeAt(0) + match.away_team.charCodeAt(0)) % 10;
  const tables: [number, number, number][] = [
    [0.50, 0.25, 0.25],
    [0.45, 0.28, 0.27],
    [0.35, 0.30, 0.35],
    [0.55, 0.22, 0.23],
    [0.40, 0.30, 0.30],
    [0.48, 0.26, 0.26],
    [0.38, 0.28, 0.34],
    [0.42, 0.27, 0.31],
    [0.33, 0.32, 0.35],
    [0.52, 0.24, 0.24],
  ];
  const [home_win, draw, away_win] = tables[seed];
  return {
    home_win,
    draw,
    away_win,
    source: "Mock",
    unavailable: false,
  };
}
