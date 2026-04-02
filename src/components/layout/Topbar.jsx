import React from 'react'
import { useStore } from '../../store'
import dayjs from 'dayjs'

export function Topbar() {
  const { toggleSidebar, theme, toggleTheme } = useStore()
  const light = theme === 'light'

  return (
    <header className={`h-16 flex items-center justify-between px-4 md:px-6 border-b shrink-0
      ${light ? 'bg-white border-gray-200' : 'bg-slate-900 border-slate-800'}`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className={`p-2 rounded-lg transition-colors
            ${light ? 'text-gray-500 hover:text-gray-800 hover:bg-gray-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <div className="hidden sm:block">
          <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>{dayjs().format('dddd, MMMM D, YYYY')}</p>
          <p className={`text-sm font-semibold ${light ? 'text-gray-900' : 'text-slate-200'}`}>AI Dashboard</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-lg transition-colors
            ${light ? 'text-gray-500 hover:text-gray-800 hover:bg-gray-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-sm font-bold text-white">
          U
        </div>
      </div>
    </header>
  )
}
