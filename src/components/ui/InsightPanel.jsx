import React from 'react'
import { Button } from './Button'
import { Skeleton } from './Skeleton'
import { useStore } from '../../store'

export function InsightPanel({ insight, loading, error, onFetch, onRefresh, label = 'AI Insight' }) {
  const theme = useStore(s => s.theme)
  const light = theme === 'light'

  return (
    <div className="mt-3">
      {!insight && !loading && !error && (
        <Button variant="insight" size="sm" onClick={onFetch} icon="✨">
          {label}
        </Button>
      )}

      {loading && (
        <div className={`mt-2 p-3 rounded-xl border
          ${light ? 'bg-blue-50 border-blue-200' : 'bg-blue-950/30 border-blue-800/30'}`}>
          <div className={`flex items-center gap-2 text-xs mb-2 ${light ? 'text-blue-600' : 'text-blue-400'}`}>
            <span className="animate-spin">⟳</span> Generating insight…
          </div>
          <Skeleton lines={3} />
        </div>
      )}

      {error && (
        <div className={`mt-2 p-3 rounded-xl border text-xs
          ${light ? 'bg-red-50 border-red-200 text-red-600' : 'bg-red-950/30 border-red-800/30 text-red-400'}`}>
          <p className="font-medium mb-1">⚠️ {error}</p>
          <Button variant="ghost" size="xs" onClick={onFetch}>Retry</Button>
        </div>
      )}

      {insight && !loading && (
        <div className={`mt-2 p-3 rounded-xl border animate-fade-in
          ${light ? 'bg-blue-50 border-blue-200' : 'bg-blue-950/30 border-blue-800/30'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium flex items-center gap-1 ${light ? 'text-blue-600' : 'text-blue-400'}`}>
              ✨ AI Insight
            </span>
            <button
              onClick={onRefresh}
              className={`group p-1 rounded-md transition-colors
                ${light ? 'text-gray-400 hover:text-blue-600 hover:bg-blue-100' : 'text-slate-500 hover:text-blue-400 hover:bg-slate-800/60'}`}
              title="Regenerate insight"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-180 transition-transform duration-300">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
              </svg>
            </button>
          </div>
          <p className={`text-xs leading-relaxed whitespace-pre-line ${light ? 'text-gray-700' : 'text-slate-300'}`}>{insight}</p>
        </div>
      )}
    </div>
  )
}
