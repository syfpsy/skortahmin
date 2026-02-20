# ⚽ SkorTahmin — Football Match Outcome Predictor

AI-powered football predictions for **Premier League**, **La Liga**, and **Türkiye Süper Lig**. Combines live betting odds with LLM reasoning to generate match outcome predictions.

---

## Architecture

```
Frontend (React + Vite)          →  /api proxy  →  Backend (Express + TypeScript)
                                                          │
                                         ┌────────────────┼────────────────┐
                                         ▼                ▼                ▼
                                   Match Fetcher    Odds Enricher    Prediction Engine
                                         │                │                │
                                   football-data.org  the-odds-api   OpenAI / Claude
```

### Prediction Pipeline

1. **Match Fetcher** — Queries football-data.org for upcoming matches, normalizes into a unified schema, caches for 1 hour.
2. **Odds Enricher** — Fetches h2h odds from The Odds API, normalizes to implied probability percentages (removing bookmaker overround).
3. **Prediction Engine**:
   - **Stage 1 (Statistical)**: Derives candidate outcome from highest implied probability; computes confidence margin.
   - **Stage 2 (LLM)**: Sends structured prompt to OpenAI/Claude with full context. Falls back gracefully to Stage 1 if LLM is unavailable or returns bad JSON.

---

## Quick Start

### 1. Configure API keys

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and add your keys:

| Variable | Source |
|---|---|
| `FOOTBALL_API_KEY` | [football-data.org](https://www.football-data.org/client/register) (free tier) |
| `ODDS_API_KEY` | [the-odds-api.com](https://the-odds-api.com/) (free tier) |
| `LLM_API_KEY` | OpenAI or Anthropic |
| `LLM_PROVIDER` | `openai` or `claude` |
| `LLM_MODEL` | e.g. `gpt-4o-mini` or `claude-3-5-haiku-20241022` |

> **No keys required to run!** Without API keys, the app runs on mock data + statistical predictions.

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:3001`

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## API Reference

| Endpoint | Description |
|---|---|
| `GET /api/health` | Server status + config check |
| `GET /api/leagues` | Supported leagues list |
| `GET /api/matches` | All matches with predictions |
| `GET /api/matches?leagues=premier_league,la_liga` | Filtered by league |
| `GET /api/matches?predict=false` | Matches without predictions (faster) |
| `GET /api/matches/:id/predict` | Predict a single match |
| `POST /api/matches/cache/clear` | Clear all caches |

---

## Supported Leagues

| League | Code | Odds Sport Key |
|---|---|---|
| Premier League 🏴󠁧󠁢󠁥󠁮󠁧󠁿 | `PL` | `soccer_epl` |
| La Liga 🇪🇸 | `PD` | `soccer_spain_la_liga` |
| Türkiye Süper Lig 🇹🇷 | `TR1` | `soccer_turkey_super_league` |

---

## Graceful Degradation

| Failure | Behavior |
|---|---|
| Football API key missing | Uses mock match data |
| Odds API key missing | Uses deterministic mock odds |
| LLM API key missing | Stage 1 statistical prediction shown |
| LLM returns bad JSON | Fallback to Stage 1, badge shows "📊 Stats" |
| Odds unavailable for a match | Match shown with "odds unavailable" flag |
| Football API error | Partial results from other leagues shown |

---

## Extending

- **New league**: Add entry to `LEAGUES` array in `backend/src/utils/config.ts`
- **New LLM**: Add adapter in `predictionEngine.ts` and a new `LLM_PROVIDER` value
- **Historical form**: Implement a Module 1.5 that fetches last-N results per team and injects into `EnrichedMatch` — the prediction engine prompt template will pick it up automatically
