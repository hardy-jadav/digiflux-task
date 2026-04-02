import React, { useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useStore } from '../../store'
import { useHealthTicker } from '../../hooks/useSimulatedData'
import { useAIInsight } from '../../hooks/useAIInsight'
import { InsightPanel } from '../../components/ui/InsightPanel'
import { fmt, clamp } from '../../utils/formatters'

function ProgressRing({ value, max, color, size = 64, strokeWidth = 6, light }) {
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const pct = clamp(value / max, 0, 1)
  const offset = circumference * (1 - pct)

  return (
    <svg width={size} height={size} className="rotate-[-90deg]" aria-hidden="true">
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={light ? '#e2e8f0' : '#1e293b'} strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
    </svg>
  )
}

function MetricCard({ label, value, max, unit, color, icon, light }) {
  const pct = Math.round(clamp(value / max, 0, 1) * 100)
  return (
    <div className={`rounded-xl p-3 flex items-center gap-3 ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}>
      <div className="relative shrink-0">
        <ProgressRing value={value} max={max} color={color} light={light} />
        <div className="absolute inset-0 flex items-center justify-center text-base">
          {icon}
        </div>
      </div>
      <div className="min-w-0">
        <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>{label}</p>
        <p className={`text-sm font-mono font-semibold ${light ? 'text-gray-900' : 'text-slate-100'}`}>
          {fmt.number(value)}<span className={`text-xs ml-1 ${light ? 'text-gray-400' : 'text-slate-500'}`}>{unit}</span>
        </p>
        <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-600'}`}>{pct}% of goal</p>
      </div>
    </div>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function HealthWidget() {
  useHealthTicker()
  const health = useStore(s => s.health)
  const theme = useStore(s => s.theme)
  const refreshTrigger = useStore(s => s.refreshTriggers.health)
  const tickSteps = useStore(s => s.tickSteps)
  const { insight, loading, error, fetchInsight, refresh } = useAIInsight('health')
  const light = theme === 'light'

  useEffect(() => {
    if (health.sleep < 6 && !insight && !loading) {
      fetchInsight(health)
    }
  }, [])

  useEffect(() => {
    if (refreshTrigger > 0) tickSteps()
  }, [refreshTrigger])

  const weeklyData = DAYS.map((day, i) => ({
    day,
    steps: health.weekly.steps[i] || 0,
    sleep: health.weekly.sleep[i] || 0,
  }))

  const handleInsight = () => fetchInsight({
    steps: health.steps,
    stepsGoal: health.stepsGoal,
    calories: health.calories,
    sleep: health.sleep,
    sleepGoal: health.sleepGoal,
    heartRate: health.heartRate,
  })

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <MetricCard label="Steps" value={health.steps} max={health.stepsGoal} unit="steps" color="#3b82f6" icon="👟" light={light} />
        <MetricCard label="Sleep" value={health.sleep} max={health.sleepGoal} unit="hrs" color={health.sleep < 6 ? '#ef4444' : '#10b981'} icon="😴" light={light} />
        <MetricCard label="Calories" value={health.calories} max={health.caloriesGoal} unit="kcal" color="#f59e0b" icon="🔥" light={light} />
        <div className={`rounded-xl p-3 flex items-center gap-3 ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}>
          <div className={`shrink-0 w-16 h-16 flex items-center justify-center rounded-full ${light ? 'bg-rose-50' : 'bg-rose-900/30'}`}>
            <span className="text-2xl">❤️</span>
          </div>
          <div>
            <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>Heart Rate</p>
            <p className={`text-sm font-mono font-semibold ${light ? 'text-gray-900' : 'text-slate-100'}`}>
              {health.heartRate}<span className={`text-xs ml-1 ${light ? 'text-gray-400' : 'text-slate-500'}`}>bpm</span>
            </p>
            <p className="text-xs text-emerald-500">Normal</p>
          </div>
        </div>
      </div>

      <p className={`text-xs mb-2 ${light ? 'text-gray-500' : 'text-slate-500'}`}>Weekly Steps</p>
      <div className="h-28 mb-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={light ? '#e2e8f0' : '#1e293b'} vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 9, fill: light ? '#94a3b8' : '#64748b' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 9, fill: light ? '#94a3b8' : '#64748b' }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: light ? '#fff' : '#1e293b',
                border: `1px solid ${light ? '#e2e8f0' : '#334155'}`,
                borderRadius: 8,
                fontSize: 11,
                color: light ? '#1e293b' : '#f1f5f9'
              }}
              labelStyle={{ color: light ? '#64748b' : '#94a3b8' }}
              itemStyle={{ color: '#3b82f6' }}
            />
            <Bar dataKey="steps" fill="#3b82f6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {health.sleep < 6 && (
        <div className={`mt-2 px-3 py-2 rounded-lg text-xs
          ${light ? 'bg-amber-50 border border-amber-200 text-amber-700' : 'bg-amber-900/20 border border-amber-800/30 text-amber-400'}`}>
          ⚠️ Only {fmt.duration(health.sleep)} of sleep — below the 6h threshold.
        </div>
      )}

      <InsightPanel
        insight={insight}
        loading={loading}
        error={error}
        onFetch={handleInsight}
        onRefresh={() => refresh(health)}
        label="Get Health Insights"
      />
    </div>
  )
}
