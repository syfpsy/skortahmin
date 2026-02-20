import app from "./app";
import { config } from "./utils/config";

app.listen(config.port, () => {
  console.log(`\n⚽ SkorTahmin Backend running on http://localhost:${config.port}`);
  console.log(`   Football API: ${config.football.apiKey ? "✓ configured" : "⚠ missing (mock data)"}`);
  console.log(`   Odds API:     ${config.odds.apiKey ? "✓ configured" : "⚠ missing (mock odds)"}`);
  console.log(`   LLM API:      ${config.llm.apiKey ? `✓ configured (${config.llm.provider}/${config.llm.model})` : "⚠ missing (Stage 1 fallback)"}`);
  console.log();
});

export default app;
