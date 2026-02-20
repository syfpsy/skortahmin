import { useState, useEffect, useCallback } from "react";
import { PredictedMatch, LeagueId } from "../types";
import { fetchMatches } from "../utils/api";

export type LoadState = "idle" | "loading" | "success" | "error";

interface UseMatchesResult {
  matches: PredictedMatch[];
  state: LoadState;
  error: string | null;
  reload: () => void;
}

export function useMatches(leagues: LeagueId[]): UseMatchesResult {
  const [matches, setMatches] = useState<PredictedMatch[]>([]);
  const [state, setState] = useState<LoadState>("idle");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    setError(null);
    try {
      const data = await fetchMatches(leagues.length > 0 ? leagues : undefined, true);
      setMatches(data.matches);
      setState("success");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } }; message: string };
      const msg = e.response?.data?.error ?? e.message ?? "Unknown error";
      setError(msg);
      setState("error");
    }
  }, [leagues.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
  }, [load]);

  return { matches, state, error, reload: load };
}
