import express from "express";
import cors from "cors";
import { config } from "./utils/config";
import matchesRouter from "./routes/matches";

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    config: {
      footballApiConfigured: !!config.football.apiKey,
      oddsApiConfigured: !!config.odds.apiKey,
      llmConfigured: !!config.llm.apiKey,
      llmProvider: config.llm.provider,
      llmModel: config.llm.model,
    },
  });
});

// Mount routes — note: /leagues must come before /:id routes
app.get("/api/leagues", (_req, res) => {
  const { LEAGUES } = require("./utils/config");
  res.json({ leagues: LEAGUES.map(({ id, name }: { id: string; name: string }) => ({ id, name })) });
});

app.use("/api/matches", matchesRouter);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(config.port, () => {
  console.log(`\n⚽ SkorTahmin Backend running on http://localhost:${config.port}`);
  console.log(`   Football API: ${config.football.apiKey ? "✓ configured" : "⚠ missing (mock data)"}`);
  console.log(`   Odds API:     ${config.odds.apiKey ? "✓ configured" : "⚠ missing (mock odds)"}`);
  console.log(`   LLM API:      ${config.llm.apiKey ? `✓ configured (${config.llm.provider}/${config.llm.model})` : "⚠ missing (Stage 1 fallback)"}`);
  console.log();
});

export default app;
