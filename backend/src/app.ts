import express from "express";
import cors from "cors";
import matchesRouter from "./routes/matches";
import { config, LEAGUES } from "./utils/config";

const app = express();

app.use(cors());
app.use(express.json());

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

app.get("/api/leagues", (_req, res) => {
  res.json({ leagues: LEAGUES.map(({ id, name }) => ({ id, name })) });
});

app.use("/api/matches", matchesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

export default app;
