import axios from "axios";
import { config } from "../utils/config";
import { getCache, setCache } from "../utils/cache";
import {
  EnrichedMatch,
  PredictedMatch,
  Prediction,
  OutcomeLabel,
  ConfidenceLabel,
  LLMResponse,
} from "../types";

const CACHE_KEY_PREFIX = "prediction_";

// ─── Stage 1: Statistical Pre-analysis ───────────────────────────────────────

interface Stage1Result {
  candidate: OutcomeLabel;
  margin: number;
  confidence: ConfidenceLabel;
}

function runStage1(match: EnrichedMatch): Stage1Result {
  const { odds } = match;

  if (odds.unavailable) {
    return { candidate: "HOME_WIN", margin: 0, confidence: "LOW" };
  }

  const outcomes: Array<{ label: OutcomeLabel; prob: number }> = [
    { label: "HOME_WIN", prob: odds.home_win },
    { label: "DRAW", prob: odds.draw },
    { label: "AWAY_WIN", prob: odds.away_win },
  ];

  outcomes.sort((a, b) => b.prob - a.prob);
  const [first, second] = outcomes;
  const margin = first.prob - second.prob;

  let confidence: ConfidenceLabel;
  if (margin >= 0.2) confidence = "HIGH";
  else if (margin >= 0.08) confidence = "MEDIUM";
  else confidence = "LOW";

  return { candidate: first.label, margin, confidence };
}

// ─── Stage 2: LLM Reasoning Layer ────────────────────────────────────────────

function buildPrompt(match: EnrichedMatch, stage1: Stage1Result): string {
  const { odds } = match;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return `You are a football analyst assistant. You will receive structured match data and return a JSON prediction object. Do not speculate beyond the data given.

Match: ${match.home_team} vs ${match.away_team}
League: ${match.league.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
Kickoff: ${new Date(match.kickoff).toUTCString()}

Betting Odds (Implied Probability):
  Home Win: ${odds.unavailable ? "N/A" : pct(odds.home_win)}
  Draw:     ${odds.unavailable ? "N/A" : pct(odds.draw)}
  Away Win: ${odds.unavailable ? "N/A" : pct(odds.away_win)}

Statistical Pre-analysis:
  Candidate Outcome: ${stage1.candidate}
  Confidence Margin: ${stage1.margin.toFixed(3)}
  Preliminary Confidence: ${stage1.confidence}

Based on the above, provide:
1. Your predicted outcome (HOME_WIN, DRAW, or AWAY_WIN)
2. A confidence level (LOW, MEDIUM, HIGH)
3. A 2–3 sentence reasoning narrative for a casual football fan

Respond ONLY in valid JSON matching this exact schema (no markdown, no extra text):
{"outcome": "HOME_WIN|DRAW|AWAY_WIN", "confidence": "LOW|MEDIUM|HIGH", "reasoning": "..."}`;
}

async function callOpenAI(prompt: string): Promise<LLMResponse> {
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: config.llm.model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      response_format: { type: "json_object" },
    },
    {
      headers: {
        Authorization: `Bearer ${config.llm.apiKey}`,
        "Content-Type": "application/json",
      },
    }
  );

  const content = response.data.choices[0]?.message?.content ?? "{}";
  return JSON.parse(content) as LLMResponse;
}

async function callClaude(prompt: string): Promise<LLMResponse> {
  const response = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model: config.llm.model || "claude-3-haiku-20240307",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        "x-api-key": config.llm.apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
    }
  );

  const text =
    response.data.content?.[0]?.type === "text"
      ? (response.data.content[0].text as string)
      : "{}";

  // Extract JSON from potential markdown wrapper
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in Claude response");
  return JSON.parse(jsonMatch[0]) as LLMResponse;
}

function isValidLLMResponse(obj: unknown): obj is LLMResponse {
  if (typeof obj !== "object" || obj === null) return false;
  const r = obj as Record<string, unknown>;
  const validOutcomes = ["HOME_WIN", "DRAW", "AWAY_WIN"];
  const validConf = ["LOW", "MEDIUM", "HIGH"];
  return (
    validOutcomes.includes(r.outcome as string) &&
    validConf.includes(r.confidence as string) &&
    typeof r.reasoning === "string" &&
    r.reasoning.length > 0
  );
}

async function runStage2(
  match: EnrichedMatch,
  stage1: Stage1Result
): Promise<{ response: LLMResponse; llm_backed: boolean }> {
  if (!config.llm.apiKey) {
    console.warn("[PredictionEngine] No LLM_API_KEY — using Stage 1 fallback");
    return {
      response: {
        outcome: stage1.candidate,
        confidence: stage1.confidence,
        reasoning:
          "Prediction based on implied probability analysis from betting odds. LLM reasoning unavailable (no API key configured).",
      },
      llm_backed: false,
    };
  }

  const prompt = buildPrompt(match, stage1);

  try {
    let raw: LLMResponse;
    if (config.llm.provider === "claude") {
      raw = await callClaude(prompt);
    } else {
      raw = await callOpenAI(prompt);
    }

    if (!isValidLLMResponse(raw)) {
      throw new Error("LLM response failed schema validation");
    }

    return { response: raw, llm_backed: true };
  } catch (err: unknown) {
    const error = err as { message: string };
    console.error("[PredictionEngine] LLM call failed:", error.message, "— using Stage 1 fallback");
    return {
      response: {
        outcome: stage1.candidate,
        confidence: stage1.confidence,
        reasoning:
          "Prediction based on implied probability analysis from betting odds. LLM reasoning temporarily unavailable.",
      },
      llm_backed: false,
    };
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function predictMatch(match: EnrichedMatch): Promise<Prediction> {
  const cacheKey = `${CACHE_KEY_PREFIX}${match.id}`;
  const cached = getCache<Prediction>(cacheKey);
  if (cached) return cached;

  const stage1 = runStage1(match);
  const { response, llm_backed } = await runStage2(match, stage1);

  const prediction: Prediction = {
    outcome: response.outcome,
    confidence: response.confidence,
    reasoning: response.reasoning,
    stage1_candidate: stage1.candidate,
    stage1_margin: stage1.margin,
    llm_backed,
  };

  // Cache predictions for 30 minutes (TTL shorter than match data)
  setCache(cacheKey, prediction, 1800);
  return prediction;
}

export async function predictMatches(
  matches: EnrichedMatch[]
): Promise<PredictedMatch[]> {
  const results = await Promise.allSettled(
    matches.map((m) => predictMatch(m))
  );

  return matches.map((match, i) => {
    const result = results[i];
    return {
      ...match,
      prediction: result.status === "fulfilled" ? result.value : null,
    };
  });
}
