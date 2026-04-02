import React, { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { WIDGET_META } from '../../utils/constants'
import { useStore } from '../../store'

export function WidgetShell({ id, children }) {
  const meta = WIDGET_META[id] || {}
  const [minimized, setMinimized] = useState(false)
  const theme = useStore(s => s.theme)
  const triggerRefresh = useStore(s => s.triggerRefresh)
  const light = theme === 'light'

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.6 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      id={`widget-${id}`}
      style={style}
      className={`
        rounded-2xl overflow-hidden shadow-lg ring-1 transition-shadow duration-200
        ${light
          ? 'bg-white border border-gray-200 ring-black/5'
          : 'bg-slate-900 border border-slate-800 ring-white/5'
        }
        ${isDragging
          ? 'shadow-2xl border-blue-600/40 ring-blue-600/20'
          : light ? 'hover:border-gray-300' : 'hover:border-slate-700'
        }
      `}
    >
      <div className={`flex items-center justify-between px-4 py-3 border-b ${light ? 'border-gray-200' : 'border-slate-800'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <button
            className={`widget-drag-handle transition-colors cursor-grab active:cursor-grabbing shrink-0 p-0.5 rounded
              ${light ? 'text-gray-300 hover:text-gray-500' : 'text-slate-600 hover:text-slate-400'}`}
            aria-label="Drag to reorder widget"
            {...attributes}
            {...listeners}
          >
            ⠿
          </button>
          <span className="shrink-0">{meta.icon}</span>
          <span className={`text-sm font-semibold truncate ${light ? 'text-gray-800' : 'text-slate-200'}`}>{meta.label}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => triggerRefresh(id)}
            className={`group p-1.5 rounded-full transition-all duration-200
              ${light
                ? 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                : 'text-slate-500 hover:text-blue-400 hover:bg-slate-800'
              }`}
            aria-label="Refresh widget"
            title={`Refresh ${meta.label}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-180 transition-transform duration-500">
              <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
            </svg>
          </button>
          <button
            onClick={() => setMinimized(m => !m)}
            className={`p-1.5 rounded-full transition-all duration-200
              ${light
                ? 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
              }`}
            aria-label={minimized ? 'Expand widget' : 'Minimize widget'}
            title={minimized ? 'Expand' : 'Minimize'}
          >
            {minimized ? '⬆' : '⬇'}
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-4 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  )
}
