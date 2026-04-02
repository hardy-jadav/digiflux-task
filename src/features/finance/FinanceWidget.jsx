import React, { useEffect, useRef, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useStore } from '../../store'
import { useFinanceTicker } from '../../hooks/useSimulatedData'
import { useAIInsight } from '../../hooks/useAIInsight'
import { InsightPanel } from '../../components/ui/InsightPanel'
import { fmt, colorForChange, bgColorForChange } from '../../utils/formatters'

function TickerRow({ ticker, light }) {
  const prevPrice = useRef(ticker.price)
  const [flash, setFlash] = useState('')

  useEffect(() => {
    if (ticker.price !== prevPrice.current) {
      setFlash(ticker.price > prevPrice.current ? 'tick-up' : 'tick-down')
      prevPrice.current = ticker.price
      const t = setTimeout(() => setFlash(''), 600)
      return () => clearTimeout(t)
    }
  }, [ticker.price])

  const isSpecial = ticker.symbol === 'BTC'
  const displayPrice = isSpecial
    ? fmt.currency(ticker.price, 0)
    : ticker.symbol === 'NIFTY'
      ? fmt.number(ticker.price, 2)
      : fmt.currency(ticker.price)

  return (
    <div className={`flex items-center justify-between py-2 border-b last:border-0 ${light ? 'border-gray-100' : 'border-slate-800'}`}>
      <div className="flex items-center gap-2.5">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold
          ${light ? 'bg-gray-100 text-gray-600' : 'bg-slate-800 text-slate-300'}`}>
          {ticker.symbol.slice(0, 2)}
        </div>
        <div>
          <p className={`text-sm font-medium ${light ? 'text-gray-800' : 'text-slate-200'}`}>{ticker.symbol}</p>
          <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>{ticker.name}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-mono font-semibold transition-colors duration-300 ${flash || (light ? 'text-gray-800' : 'text-slate-200')}`}>
          {displayPrice}
        </p>
        <span className={`text-xs px-1.5 py-0.5 rounded-full font-mono ${bgColorForChange(ticker.change)}`}>
          {fmt.percent(ticker.change)}
        </span>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-blue-400 font-mono">${payload[0].value.toFixed(2)}</p>
    </div>
  )
}

export function FinanceWidget() {
  useFinanceTicker()
  const tickers = useStore(s => s.tickers)
  const theme = useStore(s => s.theme)
  const refreshTrigger = useStore(s => s.refreshTriggers.finance)
  const tickTicker = useStore(s => s.tickTicker)
  const [selectedTicker, setSelectedTicker] = useState('AAPL')
  const { insight, loading, error, fetchInsight, refresh } = useAIInsight('finance')
  const light = theme === 'light'

  useEffect(() => {
    if (refreshTrigger > 0) tickTicker()
  }, [refreshTrigger])

  const active = tickers.find(t => t.symbol === selectedTicker) || tickers[0]
  const totalValue = tickers.reduce((sum, t) => sum + t.price * 10, 0)
  const dayPnL = tickers.reduce((sum, t) => sum + t.price * 10 * (t.change / 100), 0)

  const handleInsight = () => {
    const data = {
      portfolio: tickers.map(t => ({
        symbol: t.symbol,
        price: t.price,
        change: t.change + '%',
        sector: t.sector,
      })),
      totalValue: fmt.currency(totalValue, 0),
      dayPnL: fmt.currency(dayPnL),
    }
    fetchInsight(data)
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className={`rounded-xl p-3 ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>Portfolio</p>
          <p className={`text-base font-mono font-semibold mt-0.5 ${light ? 'text-gray-900' : 'text-slate-100'}`}>
            {fmt.currency(totalValue, 0)}
          </p>
        </div>
        <div className={`rounded-xl p-3 ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>Day P&L</p>
          <p className={`text-base font-mono font-semibold mt-0.5 ${colorForChange(dayPnL)}`}>
            {fmt.currency(Math.abs(dayPnL))}
          </p>
        </div>
        <div className={`rounded-xl p-3 ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>Holdings</p>
          <p className={`text-base font-mono font-semibold mt-0.5 ${light ? 'text-gray-900' : 'text-slate-100'}`}>
            {tickers.length}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {tickers.map(t => (
            <button
              key={t.symbol}
              onClick={() => setSelectedTicker(t.symbol)}
              className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-colors ${
                selectedTicker === t.symbol
                  ? 'bg-blue-600 text-white'
                  : light ? 'bg-gray-100 text-gray-500 hover:text-gray-800' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.symbol}
            </button>
          ))}
        </div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={active.history} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={light ? '#e2e8f0' : '#1e293b'} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: light ? '#94a3b8' : '#64748b' }} tickLine={false} axisLine={false} />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 10, fill: light ? '#94a3b8' : '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={v => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                width={40}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        {tickers.map(t => <TickerRow key={t.symbol} ticker={t} light={light} />)}
      </div>

      <InsightPanel
        insight={insight}
        loading={loading}
        error={error}
        onFetch={handleInsight}
        onRefresh={() => refresh({
          portfolio: tickers.map(t => ({ symbol: t.symbol, change: t.change + '%' }))
        })}
        label="Analyse My Portfolio"
      />
    </div>
  )
}
