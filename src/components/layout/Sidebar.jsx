import React from 'react'
import { useStore } from '../../store'
import { WIDGET_META } from '../../utils/constants'

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, widgetOrder, theme } = useStore()
  const light = theme === 'light'

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 flex flex-col
          border-r transition-all duration-300 ease-in-out
          ${light ? 'bg-white border-gray-200' : 'bg-slate-900 border-slate-800'}
          ${sidebarOpen ? 'w-52 translate-x-0' : 'w-0 -translate-x-full lg:w-16 lg:translate-x-0'}
          lg:relative lg:z-auto
        `}
        aria-label="Sidebar navigation"
      >
        <div className={`flex items-center gap-3 px-4 py-4 border-b h-16 ${light ? 'border-gray-200' : 'border-slate-800'}`}>
          <div className="shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-sm">
            ⬛
          </div>
          {sidebarOpen && (
            <span className={`font-semibold text-sm truncate ${light ? 'text-gray-900' : 'text-slate-100'}`}>AI Dashboard</span>
          )}
        </div>

        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
          {widgetOrder.map(id => {
            const meta = WIDGET_META[id]
            if (!meta) return null
            return (
              <a
                key={id}
                href={`#widget-${id}`}
                className={`flex items-center gap-3 px-4 py-2.5 transition-colors rounded-lg mx-2
                  ${light
                    ? 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                  }`}
                title={meta.label}
              >
                <span className="shrink-0 text-base">{meta.icon}</span>
                {sidebarOpen && (
                  <span className="text-sm font-medium truncate">{meta.label}</span>
                )}
              </a>
            )
          })}
        </nav>

        <div className={`p-3 border-t ${light ? 'border-gray-200' : 'border-slate-800'}`}>
          <button
            onClick={toggleSidebar}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg transition-colors text-sm
              ${light
                ? 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
              }`}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <span className={`transition-transform duration-300 ${sidebarOpen ? 'rotate-180' : ''}`}>
              ▶
            </span>
            {sidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
