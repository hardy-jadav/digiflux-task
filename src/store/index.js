import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import dayjs from 'dayjs'

const generateHistory = (base, days = 7) =>
  Array.from({ length: days }, (_, i) => ({
    date: dayjs().subtract(days - 1 - i, 'day').format('MM/DD'),
    value: +(base * (0.92 + Math.random() * 0.16)).toFixed(2),
  }))

const INITIAL_TICKERS = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 189.84, change: 1.23, sector: 'Tech' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.42, change: -2.15, sector: 'Auto' },
  { symbol: 'BTC', name: 'Bitcoin', price: 67420.5, change: 3.41, sector: 'Crypto' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 175.12, change: 0.87, sector: 'Tech' },
  { symbol: 'NIFTY', name: 'Nifty 50', price: 22412.0, change: -0.34, sector: 'Index' },
].map(t => ({ ...t, history: generateHistory(t.price) }))

const INITIAL_HEALTH = {
  steps: 6240,
  stepsGoal: 10000,
  calories: 1840,
  caloriesGoal: 2200,
  sleep: 5.5,
  sleepGoal: 8,
  heartRate: 72,
  weekly: {
    steps: [7200, 8100, 5400, 9300, 6240, 0, 0],
    sleep: [7.0, 6.5, 8.2, 7.8, 5.5, 0, 0],
  },
}

const MOCK_NEWS = [
  { id: 1, category: 'Technology', title: 'Groq Achieves Record Inference Speed with New LPU Architecture', source: 'TechCrunch', time: '2h ago', excerpt: 'Groq announces breakthrough performance figures for their Language Processing Unit, claiming 10x faster inference than GPU clusters.', url: '#', image: 'https://picsum.photos/seed/tech1/400/200' },
  { id: 2, category: 'Finance', title: 'S&P 500 Climbs as Fed Signals Pause in Rate Hikes', source: 'Bloomberg', time: '3h ago', excerpt: 'Markets rallied broadly after Federal Reserve minutes revealed a cautious approach to further rate increases amid mixed economic signals.', url: '#', image: 'https://picsum.photos/seed/fin1/400/200' },
  { id: 3, category: 'Health', title: 'New Study Links Quality Sleep to 40% Reduced Cardiovascular Risk', source: 'Nature Medicine', time: '5h ago', excerpt: 'Researchers at Harvard Medical School publish landmark findings connecting 7-9 hours of quality sleep with significantly lower heart disease risk.', url: '#', image: 'https://picsum.photos/seed/hlth1/400/200' },
  { id: 4, category: 'World', title: 'Global AI Governance Summit Sets New Standards for Safety', source: 'Reuters', time: '6h ago', excerpt: 'Representatives from 40 nations agreed on a framework for AI development standards, focusing on transparency and accountability measures.', url: '#', image: 'https://picsum.photos/seed/wld1/400/200' },
  { id: 5, category: 'Technology', title: 'Open-Source AI Model Outperforms GPT-4 on Coding Benchmarks', source: 'The Verge', time: '8h ago', excerpt: 'A new open-weight model released by a research collective scores above GPT-4 on HumanEval and MBPP coding benchmarks.', url: '#', image: 'https://picsum.photos/seed/tech2/400/200' },
  { id: 6, category: 'Finance', title: 'Bitcoin Surges Past $67K as Institutional Demand Grows', source: 'CoinDesk', time: '9h ago', excerpt: 'BTC breaks through major resistance as BlackRock ETF inflows hit record weekly highs, signaling sustained institutional interest.', url: '#', image: 'https://picsum.photos/seed/fin2/400/200' },
  { id: 7, category: 'Sports', title: 'Premier League Title Race Comes Down to Final Day', source: 'ESPN', time: '10h ago', excerpt: 'Three clubs remain mathematically in contention for the Premier League title heading into the final matchday of the season.', url: '#', image: 'https://picsum.photos/seed/spt1/400/200' },
  { id: 8, category: 'World', title: 'Historic Climate Deal Reached at G20 Summit', source: 'The Guardian', time: '12h ago', excerpt: 'G20 nations commit to tripling renewable energy capacity by 2030 and phasing out coal subsidies in landmark environmental agreement.', url: '#', image: 'https://picsum.photos/seed/wld2/400/200' },
]

const INITIAL_EVENTS = [
  { id: '1', title: 'Team Standup', date: dayjs().format('YYYY-MM-DD'), time: '09:00', color: 'blue', notes: 'Daily sync' },
  { id: '2', title: 'Product Review', date: dayjs().format('YYYY-MM-DD'), time: '14:00', color: 'purple', notes: 'Q2 review session' },
  { id: '3', title: 'Gym Session', date: dayjs().add(1, 'day').format('YYYY-MM-DD'), time: '07:00', color: 'green', notes: '' },
  { id: '4', title: 'Doctor Appointment', date: dayjs().add(2, 'day').format('YYYY-MM-DD'), time: '11:30', color: 'red', notes: 'Annual checkup' },
  { id: '5', title: 'Project Deadline', date: dayjs().add(4, 'day').format('YYYY-MM-DD'), time: '18:00', color: 'amber', notes: 'Submit final deliverables' },
]

const DEFAULT_WIDGET_ORDER = ['finance', 'health', 'weather', 'news', 'calendar', 'chat']

export const useStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',
      sidebarOpen: true,
      activeWidget: null,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

      widgetOrder: DEFAULT_WIDGET_ORDER,
      setWidgetOrder: (order) => set({ widgetOrder: order }),

      refreshTriggers: { finance: 0, health: 0, weather: 0, news: 0, calendar: 0, chat: 0 },
      triggerRefresh: (id) => set(s => ({
        refreshTriggers: { ...s.refreshTriggers, [id]: (s.refreshTriggers[id] || 0) + 1 }
      })),

      tickers: INITIAL_TICKERS,
      updateTickers: (tickers) => set({ tickers }),
      tickTicker: () => {
        const { tickers } = get()
        const updated = tickers.map(t => {
          const delta = t.price * (Math.random() * 0.06 - 0.03)
          const newPrice = Math.max(0.01, +(t.price + delta).toFixed(2))
          const change = +((newPrice - t.history[0].value) / t.history[0].value * 100).toFixed(2)
          return { ...t, price: newPrice, change }
        })
        set({ tickers: updated })
      },

      health: INITIAL_HEALTH,
      tickSteps: () => {
        const { health } = get()
        const add = Math.floor(Math.random() * 150) + 50
        set({
          health: {
            ...health,
            steps: Math.min(health.steps + add, 12000),
            calories: Math.min(health.calories + Math.floor(add * 0.04), 3000),
          },
        })
      },

      weather: null,
      weatherUnit: 'C',
      weatherLocation: null,
      weatherLoading: false,
      weatherError: null,
      weatherLastFetch: null,
      setWeather: (data) => set({ weather: data, weatherLoading: false, weatherError: null, weatherLastFetch: Date.now() }),
      setWeatherLoading: (v) => set({ weatherLoading: v }),
      setWeatherError: (e) => set({ weatherError: e, weatherLoading: false }),
      setWeatherUnit: (unit) => set({ weatherUnit: unit }),
      setWeatherLocation: (loc) => set({ weatherLocation: loc }),

      articles: MOCK_NEWS,
      readArticles: new Set(),
      newsCategory: 'All',
      newsLoading: false,
      setNewsCategory: (cat) => set({ newsCategory: cat }),
      markRead: (id) => set(s => ({ readArticles: new Set([...s.readArticles, id]) })),
      setArticles: (articles) => set({ articles, newsLoading: false }),
      setNewsLoading: (v) => set({ newsLoading: v }),

      events: INITIAL_EVENTS,
      selectedDate: dayjs().format('YYYY-MM-DD'),
      calendarView: 'month',
      addEvent: (event) => set(s => ({ events: [...s.events, { ...event, id: Date.now().toString() }] })),
      removeEvent: (id) => set(s => ({ events: s.events.filter(e => e.id !== id) })),
      setSelectedDate: (date) => set({ selectedDate: date }),
      setCalendarView: (view) => set({ calendarView: view }),

      insightsCache: {},
      setInsight: (domain, insight) =>
        set(s => ({
          insightsCache: {
            ...s.insightsCache,
            [domain]: { text: insight, ts: Date.now() },
          },
        })),
      getInsight: (domain) => {
        const { insightsCache } = get()
        const cached = insightsCache[domain]
        if (!cached) return null
        if (Date.now() - cached.ts > 60 * 60 * 1000) return null
        return cached.text
      },
    }),
    {
      name: 'ai-dashboard',
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        widgetOrder: state.widgetOrder,
        weatherUnit: state.weatherUnit,
        weatherLocation: state.weatherLocation,
        events: state.events,
        readArticles: [...state.readArticles],
        insightsCache: state.insightsCache,
        health: state.health,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && Array.isArray(state.readArticles)) {
          state.readArticles = new Set(state.readArticles)
        }
      },
    }
  )
)
