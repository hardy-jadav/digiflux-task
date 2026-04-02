import React from 'react'
import { useStore } from '../../store'

export function Skeleton({ className = '', lines = 1 }) {
  const theme = useStore(s => s.theme)
  const light = theme === 'light'
  const bg = light ? 'bg-gray-200' : 'bg-slate-800'

  if (lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`h-4 rounded animate-pulse ${bg}`}
            style={{ width: i === lines - 1 ? '60%' : '100%' }}
          />
        ))}
      </div>
    )
  }
  return (
    <div className={`rounded animate-pulse ${bg} ${className}`} />
  )
}
