import React, { useEffect } from 'react'
import { useStore } from '../../store'

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  const theme = useStore(s => s.theme)
  const light = theme === 'light'

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative w-full ${maxWidth} border rounded-2xl shadow-2xl animate-fade-in
        ${light ? 'bg-white border-gray-200' : 'bg-slate-900 border-slate-700'}`}
      >
        <div className={`flex items-center justify-between px-5 pt-5 pb-4 border-b
          ${light ? 'border-gray-200' : 'border-slate-800'}`}
        >
          <h2 className={`text-base font-semibold ${light ? 'text-gray-900' : 'text-slate-100'}`}>{title}</h2>
          <button
            onClick={onClose}
            className={`transition-colors p-1 rounded-lg
              ${light ? 'text-gray-400 hover:text-gray-700 hover:bg-gray-100' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
