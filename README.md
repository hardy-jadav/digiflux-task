# AI Dashboard

A multi-domain dashboard that pulls together Finance, Health, Weather, News, Calendar, and an AI Chat into a single screen. Each widget runs independently, updates on its own schedule, and can request AI-generated insights via Groq's LLaMA 3.3 model.

Built with React 18, Vite, Tailwind CSS, Zustand, and Recharts.

---

## Getting Started

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Clone and install
git clone https://github.com/hardy-jadav/digiflux-task.git

cd Hardy-task

npm install

# 2. Set up environment variables
cp .env.example .env
```

Open `.env` and fill in your keys

```env
# Required — powers widget insights + chat (free at console.groq.com)
VITE_GROQ_API_KEY=gsk_your_key_here

# Optional — pulls live news articles (free at gnews.io, 100 req/day)
# If you skip this, the app falls back to built-in mock articles
VITE_GNEWS_API_KEY=your_gnews_key_here
```

```bash
# 3. Start the dev server
npm run dev
```

The app runs on [http://localhost:3000](http://localhost:3000). That's it.

For a production build: `npm run build && npm run preview`.

---

## Project Structure

```
src/
├── features/          ← each widget is self-contained here
│   ├── finance/       ← stock tickers, chart, portfolio summary
│   ├── health/        ← steps, calories, sleep, heart rate
│   ├── weather/       ← current conditions + 5-day forecast
│   ├── news/          ← articles by category (live or mock)
│   ├── calendar/      ← month/week view, event management
│   └── chat/          ← multi-turn AI conversation
├── services/ai/       ← Groq API client, insight cache, prompt templates
├── store/             ← single Zustand store (sliced by domain)
├── hooks/             ← useSimulatedData, useWeather, useAIInsight
├── components/
│   ├── layout/        ← Sidebar, Topbar, WidgetShell (drag-and-drop)
│   └── ui/            ← Button, Modal, Skeleton, Badge, InsightPanel
└── utils/             ← formatters, constants (WMO codes, widget meta)
```

I went with a **feature-first layout** rather than grouping by file type (all components in one folder, all hooks in another, etc.). The main reason: each widget is essentially its own mini-app with its own data, rendering logic, and AI prompt. Keeping everything co-located makes it easier to work on a widget without jumping between five different directories.

Shared stuff — the store, common hooks, reusable UI pieces — lives outside `features/` since multiple widgets depend on it.

---

## Architecture Decisions

### Why Zustand over Redux / Context

Redux felt like overkill for this. The app has six independent data domains and a handful of shared UI state (theme, sidebar, widget order). Zustand lets me define all of that in a single file with no boilerplate — no action constants, no reducers, no providers wrapping the component tree.

The `persist` middleware handles saving to `localStorage` automatically. I use `partialize` to control exactly what gets persisted (theme, layout, calendar events, cached insights) and what doesn't (live ticker prices reset on refresh — that's intentional since the simulation generates new values anyway).

### Why Groq instead of OpenAI / Claude / etc.

Groq's LLaMA 3.3-70b model was chosen for a few practical reasons:
- **Free tier** with generous rate limits for development
- **Fast inference** — the LPU architecture gives sub-second responses
- **OpenAI-compatible API** — so if you wanted to swap to OpenAI later, it's mostly a URL change

The API key is exposed client-side because this is a portfolio demo. In a real deployment you'd proxy requests through a serverless function (Vercel Edge, Cloudflare Workers, etc.) to keep the key on the server.

### Why dnd-kit for drag and drop

I considered react-beautiful-dnd (now deprecated) and just building my own with HTML drag events. dnd-kit won because:
- Still actively maintained
- Touch-friendly out of the box
- Tree-shakeable — you import only what you use
- Supports keyboard reordering for accessibility

The dragging is restricted to the handle icon (⠿) so it doesn't interfere with clicking buttons or interacting with widget content.

### Code splitting with React.lazy

Each widget is lazily loaded:

```js
const FinanceWidget = lazy(() =>
  import('./features/finance/FinanceWidget').then(m => ({ default: m.FinanceWidget }))
)
```

This keeps the initial bundle small — users only download widget code when it actually renders. A `Skeleton` component acts as the loading fallback so the layout doesn't jump around.

### Recharts for data viz

Considered D3, Victory, and Chart.js. Recharts was the best fit because:
- Built specifically for React — components compose naturally
- `ResponsiveContainer` handles resize without custom logic
- Lightweight enough for a dashboard that only needs line charts and bar charts

### Tailwind CSS

Used Tailwind v3 with a few customisations in `tailwind.config.js`:
- Custom font family (DM Sans + IBM Plex Mono)
- Extended colour palette with darker slate values for the dark theme
- Custom animations (fade-in, slide-up, pulse-slow) for transitions

Dark mode uses the `class` strategy — toggled via Zustand state and applied to `<html>`.

---

## How AI Insights Work

There are two distinct AI features in the dashboard:

### 1. Per-Widget Insights

Every widget (except Chat) has an "AI Insight" button. When clicked, it:

1. Collects the widget's **current data** (e.g., portfolio tickers, health metrics, forecast)
2. Builds a prompt from `src/services/ai/promptTemplates.js`
3. Sends it to Groq's `/v1/chat/completions` endpoint (non-streaming)
4. Displays the response in a collapsible panel below the widget content

Each domain has a tailored system prompt. For example, the finance prompt reads:

> *"You are a concise financial analyst. Provide exactly 2-3 bullet point insights using ✅ for positive signals and ⚠️ for risks. Keep total response under 80 words. Only reference the data provided."*

The key design choices for prompts:
- **Role assignment** — tells the model to act as a domain expert
- **Strict format** — emoji bullets, word limits, specific count of points
- **Data grounding** — only the widget's real data is injected, so the model doesn't hallucinate external info
- **Constraint reminders** — explicitly tells the model to reference only what it's given

### 2. AI Chat Widget

The Chat widget is a full multi-turn conversation powered by **streaming SSE**. It:

1. Lets you pick a "context" domain (Finance, Health, Weather, etc.)
2. Sets the system prompt accordingly
3. Streams tokens in real time with a typing indicator
4. Preserves conversation history for follow-up questions

Quick prompt buttons give one-click access to common questions per domain.

### Caching

Insights are cached in `localStorage` with a **60-minute TTL**. The cache key is `insight:{domain}`, and each entry stores the response text + timestamp. If you ask for an insight again within the hour, it returns instantly from cache. You can force a refresh with the "Refresh" button which clears the cache for that domain and re-fetches.

---

## Live Data & Simulation

| Widget   | How it updates                                    | Interval   |
|----------|---------------------------------------------------|------------|
| Finance  | Gaussian random walk (±0-3%) on each ticker price | 10 seconds |
| Health   | Steps increment by 50–200 until daily cap         | 30 seconds |
| Weather  | Real API call to Open-Meteo                       | 30 minutes (cached) |
| News     | GNews API or mock rotation on category change     | On interaction |
| Calendar | User-driven (add/remove events)                   | Manual |

The Finance and Health simulations use `setInterval` inside custom hooks (`useFinanceTicker`, `useHealthTicker`) with proper cleanup on unmount. State updates go through Zustand, so only the subscribing components re-render — the whole dashboard doesn't repaint when a stock ticks.

Weather uses the browser's Geolocation API when available, falling back to Mumbai (19.076°N, 72.878°E) if permission is denied.

---

## Assumptions & Tradeoffs

**Client-side API keys.** The Groq key is embedded in the browser bundle via Vite's `import.meta.env`. This is fine for a demo — anyone can get a free key anyway — but wouldn't fly in production. A thin backend proxy would solve this.

**No auth / no backend.** Everything runs in the browser. `localStorage` is the only persistence layer. This keeps deployment dead simple (static hosting) but obviously doesn't support multiple users or cross-device sync.

**Mock news as the default.** The GNews free tier caps at 100 requests/day and CORS behaviour is inconsistent. Rather than have the News widget break for people who don't want to sign up, the app ships with realistic mock articles that rotate by category.

**Simulated financial data.** The stock prices are random walks, not real market data. This was a deliberate scope decision — integrating a real market API (Alpha Vantage, Polygon) would add complexity without demonstrating anything new architecturally.

**60-minute insight TTL.** This balances API usage against staleness. Finance data changes every 10 seconds, so a cached insight from 59 minutes ago might be outdated. I chose the longer TTL because Groq's free tier has rate limits and the insights are more about demonstrating the AI flow than being real-time accurate.

**No TypeScript.** The spec didn't call for it. JSDoc annotations are used in the service layer to provide type hints for editors that support them.

**Single Zustand store.** All domain state (finance, health, events, etc.) lives in one store with logical slicing. This works well at this scale. If the app grew significantly, breaking into separate stores per domain would reduce selector complexity.

---

## API Keys Reference

| Service    | Where to get it                                   | Cost          | Needed?   |
|------------|---------------------------------------------------|---------------|-----------|
| Groq       | [console.groq.com](https://console.groq.com)      | Free tier     | Yes (for AI) |
| GNews      | [gnews.io](https://gnews.io)                      | Free (100/day)| No — mock fallback built in |
| Open-Meteo | [open-meteo.com](https://open-meteo.com)           | Free, no key  | Automatic |
