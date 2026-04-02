import React, { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { useStore } from '../../store'
import { useAIInsight } from '../../hooks/useAIInsight'
import { InsightPanel } from '../../components/ui/InsightPanel'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { EVENT_COLORS } from '../../utils/constants'

function generateCalendarDays(year, month) {
  const firstDay = dayjs(`${year}-${month + 1}-01`)
  const daysInMonth = firstDay.daysInMonth()
  const startDow = firstDay.day()

  const days = []
  for (let i = 0; i < startDow; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)
  return days
}

const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export function CalendarWidget() {
  const { events, selectedDate, addEvent, removeEvent, setSelectedDate, theme } = useStore()
  const refreshTrigger = useStore(s => s.refreshTriggers.calendar)
  const { insight, loading, error, fetchInsight, refresh } = useAIInsight('calendar')
  const light = theme === 'light'

  const today = dayjs()
  const [viewDate, setViewDate] = useState(today)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', date: today.format('YYYY-MM-DD'), time: '09:00', color: 'blue', notes: '' })

  useEffect(() => {
    if (refreshTrigger > 0) setViewDate(dayjs())
  }, [refreshTrigger])

  const year = viewDate.year()
  const month = viewDate.month()
  const calDays = generateCalendarDays(year, month)

  const eventsForDay = (day) => {
    if (!day) return []
    const dateStr = dayjs(`${year}-${month + 1}-${day}`).format('YYYY-MM-DD')
    return events.filter(e => e.date === dateStr)
  }

  const selectedEvents = events.filter(e => e.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    addEvent(form)
    setShowModal(false)
    setForm({ title: '', date: today.format('YYYY-MM-DD'), time: '09:00', color: 'blue', notes: '' })
  }

  const handleInsight = () => {
    const upcoming = events
      .filter(e => dayjs(e.date).isAfter(dayjs().subtract(1, 'day')))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 10)
    fetchInsight({ events: upcoming })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setViewDate(d => d.subtract(1, 'month'))}
          className={`p-1.5 rounded-lg transition-colors
            ${light ? 'text-gray-500 hover:text-gray-800 hover:bg-gray-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
        >
          ‹
        </button>
        <span className={`text-sm font-semibold ${light ? 'text-gray-800' : 'text-slate-200'}`}>
          {viewDate.format('MMMM YYYY')}
        </span>
        <button
          onClick={() => setViewDate(d => d.add(1, 'month'))}
          className={`p-1.5 rounded-lg transition-colors
            ${light ? 'text-gray-500 hover:text-gray-800 hover:bg-gray-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {DOW.map(d => (
          <div key={d} className={`text-center text-xs py-1 ${light ? 'text-gray-400' : 'text-slate-600'}`}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 mb-4">
        {calDays.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />
          const dateStr = dayjs(`${year}-${month + 1}-${day}`).format('YYYY-MM-DD')
          const isToday = dateStr === today.format('YYYY-MM-DD')
          const isSelected = dateStr === selectedDate
          const dayEvents = eventsForDay(day)

          return (
            <button
              key={day}
              onClick={() => setSelectedDate(dateStr)}
              className={`
                relative h-9 rounded-lg text-xs font-medium transition-colors flex flex-col items-center justify-start pt-1 gap-0.5
                ${isSelected
                  ? 'bg-blue-600 text-white'
                  : isToday
                    ? light ? 'bg-blue-50 text-blue-600' : 'bg-blue-950 text-blue-400'
                    : light
                      ? 'hover:bg-gray-100 text-gray-600'
                      : 'hover:bg-slate-800 text-slate-400'
                }
              `}
            >
              <span>{day}</span>
              {dayEvents.length > 0 && (
                <div className="flex gap-0.5">
                  {dayEvents.slice(0, 3).map((ev, i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full"
                      style={{ background: EVENT_COLORS[ev.color]?.dot || '#3b82f6' }}
                    />
                  ))}
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className={`border-t pt-3 ${light ? 'border-gray-200' : 'border-slate-800'}`}>
        <div className="flex items-center justify-between mb-2">
          <p className={`text-xs font-medium ${light ? 'text-gray-500' : 'text-slate-400'}`}>
            {dayjs(selectedDate).format('ddd, MMM D')} · {selectedEvents.length} event{selectedEvents.length !== 1 ? 's' : ''}
          </p>
          <Button variant="ghost" size="xs" onClick={() => setShowModal(true)} icon="＋">
            Add
          </Button>
        </div>

        {selectedEvents.length === 0 ? (
          <p className={`text-xs py-2 text-center ${light ? 'text-gray-400' : 'text-slate-600'}`}>No events — enjoy your day!</p>
        ) : (
          <div className="space-y-1.5 max-h-32 overflow-y-auto scrollbar-thin">
            {selectedEvents.map(ev => (
              <div
                key={ev.id}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg group
                  ${light ? 'bg-gray-50' : 'bg-slate-800/60'}`}
              >
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: EVENT_COLORS[ev.color]?.dot || '#3b82f6' }}
                />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-medium truncate ${light ? 'text-gray-800' : 'text-slate-200'}`}>{ev.title}</p>
                  <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>{ev.time}</p>
                </div>
                <button
                  onClick={() => removeEvent(ev.id)}
                  className={`opacity-0 group-hover:opacity-100 text-xs transition-all
                    ${light ? 'text-gray-400 hover:text-red-500' : 'text-slate-600 hover:text-red-400'}`}
                  aria-label="Delete event"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <InsightPanel
        insight={insight}
        loading={loading}
        error={error}
        onFetch={handleInsight}
        onRefresh={() => refresh({ events: events.slice(0, 10) })}
        label="Optimise My Week"
      />

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Event">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className={`text-xs mb-1 block ${light ? 'text-gray-500' : 'text-slate-400'}`}>Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Event title"
              required
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                ${light
                  ? 'bg-gray-50 border-gray-300 text-gray-800 placeholder-gray-400'
                  : 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-600'
                }`}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`text-xs mb-1 block ${light ? 'text-gray-500' : 'text-slate-400'}`}>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${light
                    ? 'bg-gray-50 border-gray-300 text-gray-800'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                  }`}
              />
            </div>
            <div>
              <label className={`text-xs mb-1 block ${light ? 'text-gray-500' : 'text-slate-400'}`}>Time</label>
              <input
                type="time"
                value={form.time}
                onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${light
                    ? 'bg-gray-50 border-gray-300 text-gray-800'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                  }`}
              />
            </div>
          </div>
          <div>
            <label className={`text-xs mb-1 block ${light ? 'text-gray-500' : 'text-slate-400'}`}>Colour</label>
            <div className="flex gap-2">
              {Object.entries(EVENT_COLORS).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, color: key }))}
                  className={`w-6 h-6 rounded-full transition-all ${val.bg} ${
                    form.color === key
                      ? `ring-2 ring-offset-2 scale-110 ${light ? 'ring-gray-800 ring-offset-white' : 'ring-white ring-offset-slate-900'}`
                      : ''
                  }`}
                  aria-label={`Color: ${key}`}
                />
              ))}
            </div>
          </div>
          <div>
            <label className={`text-xs mb-1 block ${light ? 'text-gray-500' : 'text-slate-400'}`}>Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Optional notes…"
              rows={2}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none
                ${light
                  ? 'bg-gray-50 border-gray-300 text-gray-800 placeholder-gray-400'
                  : 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-600'
                }`}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" size="sm" className="flex-1">
              Add Event
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
