import React, { useEffect, lazy, Suspense } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'

import { useStore } from './store'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { WidgetShell } from './components/layout/WidgetShell'
import { Skeleton } from './components/ui/Skeleton'
import { WIDGET_META } from './utils/constants'

const FinanceWidget = lazy(() => import('./features/finance/FinanceWidget').then(m => ({ default: m.FinanceWidget })))
const HealthWidget  = lazy(() => import('./features/health/HealthWidget').then(m => ({ default: m.HealthWidget })))
const WeatherWidget = lazy(() => import('./features/weather/WeatherWidget').then(m => ({ default: m.WeatherWidget })))
const NewsWidget    = lazy(() => import('./features/news/NewsWidget').then(m => ({ default: m.NewsWidget })))
const CalendarWidget = lazy(() => import('./features/calendar/CalendarWidget').then(m => ({ default: m.CalendarWidget })))
const ChatWidget    = lazy(() => import('./features/chat/ChatWidget').then(m => ({ default: m.ChatWidget })))

const WIDGET_COMPONENTS = {
  finance: FinanceWidget,
  health: HealthWidget,
  weather: WeatherWidget,
  news: NewsWidget,
  calendar: CalendarWidget,
  chat: ChatWidget,
}

function WidgetFallback() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-32" />
      <Skeleton lines={4} />
    </div>
  )
}

export default function App() {
  const { theme, widgetOrder, setWidgetOrder, sidebarOpen } = useStore()
  const [activeId, setActiveId] = React.useState(null)
  const light = theme === 'light'

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
    document.body.style.backgroundColor = light ? '#f8fafc' : '#0a0f1a'
    document.body.style.color = light ? '#0f172a' : '#f1f5f9'
  }, [theme, light])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = ({ active }) => setActiveId(active.id)

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over || active.id === over.id) return
    const oldIndex = widgetOrder.indexOf(active.id)
    const newIndex = widgetOrder.indexOf(over.id)
    setWidgetOrder(arrayMove(widgetOrder, oldIndex, newIndex))
  }

  const handleDragCancel = () => setActiveId(null)

  const activeMeta = activeId ? WIDGET_META[activeId] : null

  return (
    <div
      className={`flex h-screen overflow-hidden ${light ? 'bg-gray-50 text-gray-900' : 'bg-slate-950 text-slate-100'}`}
      aria-label="AI Dashboard"
    >
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar />

        <main
          className={`flex-1 overflow-y-auto p-4 md:p-6 ${light ? 'bg-gray-50' : 'bg-slate-950'}`}
          aria-label="Dashboard widgets"
          aria-live="polite"
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 auto-rows-min">
                {widgetOrder.map(id => {
                  const Component = WIDGET_COMPONENTS[id]
                  if (!Component) return null
                  return (
                    <WidgetShell key={id} id={id}>
                      <Suspense fallback={<WidgetFallback />}>
                        <Component />
                      </Suspense>
                    </WidgetShell>
                  )
                })}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeId && activeMeta ? (
                <div className={`border-2 border-blue-500/50 rounded-2xl shadow-2xl px-4 py-3 opacity-90
                  ${light ? 'bg-white' : 'bg-slate-900'}`}
                >
                  <div className="flex items-center gap-2">
                    <span>{activeMeta.icon}</span>
                    <span className={`text-sm font-semibold ${light ? 'text-gray-800' : 'text-slate-200'}`}>{activeMeta.label}</span>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          <div className="mt-8 text-center">
            <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-600'}`}>
              AI Dashboard · Hardish Jadav {new Date().getFullYear()}
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
