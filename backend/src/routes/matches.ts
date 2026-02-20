import { Router, Request, Response } from "express";
import { fetchAllMatches } from "../modules/matchFetcher";
import { enrichMatchesWithOdds } from "../modules/oddsEnricher";
import { predictMatches, predictMatch } from "../modules/predictionEngine";
import { LeagueId } from "../types";
import { clearCache } from "../utils/cache";
import { LEAGUES } from "../utils/config";

const router = Router();

// GET /api/matches?leagues=premier_league,la_liga&predict=false
router.get("/", async (req: Request, res: Response) => {
  try {
    const leagueParam = req.query.leagues as string | undefined;
    const withPredictions = req.query.predict !== "false";

    let leagueFilter: LeagueId[] | undefined;
    if (leagueParam) {
      leagueFilter = leagueParam.split(",").map((l) => l.trim()) as LeagueId[];
    }

    const matches = await fetchAllMatches(leagueFilter);
    const enriched = await enrichMatchesWithOdds(matches);

    if (!withPredictions) {
      return res.json({ matches: enriched, count: enriched.length });
    }

    const predicted = await predictMatches(enriched);
    return res.json({ matches: predicted, count: predicted.length });
  } catch (err: unknown) {
    const error = err as { message: string };
    console.error("[Route /matches] Error:", error.message);
    return res.status(500).json({ error: error.message ?? "Internal server error" });
  }
});

// GET /api/matches/:id/predict
router.get("/:id/predict", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const leagueParam = req.query.league as LeagueId | undefined;

    // Fetch all matches and find the one with this ID
    const matches = await fetchAllMatches(leagueParam ? [leagueParam] : undefined);
    const match = matches.find((m) => m.id === id);

    if (!match) {
      return res.status(404).json({ error: `Match ${id} not found` });
    }

    const [enriched] = await enrichMatchesWithOdds([match]);
    const prediction = await predictMatch(enriched);

    return res.json({ match: enriched, prediction });
  } catch (err: unknown) {
    const error = err as { message: string };
    console.error(`[Route /matches/:id/predict] Error:`, error.message);
    return res.status(500).json({ error: error.message ?? "Internal server error" });
  }
});

// GET /api/leagues — returns supported league metadata
router.get("/leagues", (_req: Request, res: Response) => {
  res.json({ leagues: LEAGUES.map(({ id, name }) => ({ id, name })) });
});

// POST /api/matches/cache/clear
router.post("/cache/clear", (_req: Request, res: Response) => {
  clearCache();
  res.json({ message: "Cache cleared" });
});

export default router;
