import React, { useState, useRef, useEffect } from 'react'
import { useStore } from '../../store'
import { useWeather } from '../../hooks/useWeather'
import { useAIInsight } from '../../hooks/useAIInsight'
import { InsightPanel } from '../../components/ui/InsightPanel'
import { Skeleton } from '../../components/ui/Skeleton'
import { fmt } from '../../utils/formatters'
import dayjs from 'dayjs'

function LocationSearch({ currentName, onSelect, theme }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const inputRef = useRef(null)
  const wrapperRef = useRef(null)
  const light = theme === 'light'

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus()
  }, [open])

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
        setResults([])
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.length < 2) { setResults([]); return }
    const timeout = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en`)
        const data = await res.json()
        setResults(data.results || [])
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => clearTimeout(timeout)
  }, [query])

  const handleSelect = (result) => {
    const name = [result.name, result.admin1, result.country].filter(Boolean).join(', ')
    onSelect({ lat: result.latitude, lon: result.longitude, name })
    setOpen(false)
    setQuery('')
    setResults([])
  }

  const handleUseMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSelect({ lat: pos.coords.latitude, lon: pos.coords.longitude, name: 'Your Location' })
        setOpen(false)
        setQuery('')
        setResults([])
      },
      () => {},
      { timeout: 5000 }
    )
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={`text-xs mt-0.5 flex items-center gap-1 transition-colors
          ${light ? 'text-gray-500 hover:text-blue-600' : 'text-slate-500 hover:text-blue-400'}`}
        title="Change location"
      >
        📍 {currentName || 'Unknown'}
        <span className="text-[10px] opacity-60">✎</span>
      </button>
    )
  }

  return (
    <div ref={wrapperRef} className="relative mt-1">
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city…"
          className={`w-40 px-2.5 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500
            ${light
              ? 'bg-gray-50 border-gray-300 text-gray-800 placeholder-gray-400'
              : 'bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-500'
            }`}
        />
        <button
          onClick={handleUseMyLocation}
          className={`px-2 py-1.5 text-xs rounded-lg transition-colors
            ${light ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          title="Use my location"
        >
          📍
        </button>
        <button
          onClick={() => { setOpen(false); setQuery(''); setResults([]) }}
          className={`px-1.5 py-1 text-xs rounded transition-colors
            ${light ? 'text-gray-400 hover:text-gray-600' : 'text-slate-500 hover:text-slate-300'}`}
        >
          ✕
        </button>
      </div>

      {(results.length > 0 || searching) && (
        <div className={`absolute top-full left-0 mt-1 w-56 rounded-lg border shadow-xl z-10 max-h-48 overflow-y-auto
          ${light ? 'bg-white border-gray-200' : 'bg-slate-800 border-slate-700'}`}
        >
          {searching && (
            <div className={`px-3 py-2 text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>Searching…</div>
          )}
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r)}
              className={`w-full text-left px-3 py-2 text-xs transition-colors
                ${light ? 'text-gray-700 hover:bg-gray-50' : 'text-slate-300 hover:bg-slate-700'}`}
            >
              <span className="font-medium">{r.name}</span>
              {r.admin1 && <span className={light ? 'text-gray-400' : 'text-slate-500'}>, {r.admin1}</span>}
              {r.country && <span className={light ? 'text-gray-400' : 'text-slate-500'}>, {r.country}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function WeatherWidget() {
  const { weatherUnit, setWeatherUnit, weatherLocation, theme } = useStore()
  const refreshTrigger = useStore(s => s.refreshTriggers.weather)
  const { weather, weatherLoading, weatherError, refetch } = useWeather()
  const { insight, loading: insightLoading, error: insightError, fetchInsight, refresh } = useAIInsight('weather')
  const light = theme === 'light'

  useEffect(() => {
    if (refreshTrigger > 0) refetch()
  }, [refreshTrigger])

  const handleLocationChange = (loc) => {
    refetch(loc)
  }

  const handleInsight = () => {
    if (!weather) return
    fetchInsight({
      location: weatherLocation?.name,
      current: {
        temp: fmt.temp(weather.current.temp, weatherUnit),
        feelsLike: fmt.temp(weather.current.feelsLike, weatherUnit),
        condition: weather.current.label,
        humidity: weather.current.humidity + '%',
        wind: weather.current.windSpeed + ' km/h',
        uvIndex: weather.current.uvIndex,
      },
      forecast: weather.daily.map(d => ({
        date: dayjs(d.date).format('ddd MMM D'),
        max: fmt.temp(d.max, weatherUnit),
        min: fmt.temp(d.min, weatherUnit),
        condition: d.label,
        precipitation: d.precip + '%',
      })),
    })
  }

  if (weatherLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 rounded-xl" />
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (weatherError) {
    return (
      <div className="text-center py-6">
        <p className={`text-sm mb-3 ${light ? 'text-gray-500' : 'text-slate-500'}`}>⚠️ {weatherError}</p>
        <button onClick={() => refetch()} className="text-blue-400 text-sm hover:underline">
          Retry
        </button>
      </div>
    )
  }

  if (!weather) return null

  const { current, daily } = weather

  return (
    <div>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-4xl">{current.emoji}</span>
            <div>
              <p className={`text-3xl font-mono font-bold ${light ? 'text-gray-900' : 'text-slate-100'}`}>
                {fmt.temp(current.temp, weatherUnit)}
              </p>
              <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>
                Feels like {fmt.temp(current.feelsLike, weatherUnit)}
              </p>
            </div>
          </div>
          <p className={`text-sm ${light ? 'text-gray-500' : 'text-slate-400'}`}>{current.label}</p>
          <LocationSearch
            currentName={weatherLocation?.name}
            onSelect={handleLocationChange}
            theme={theme}
          />
        </div>

        <div className="text-right space-y-1">
          <div className={`flex items-center gap-1 rounded-lg p-0.5 mb-2
            ${light ? 'bg-gray-100' : 'bg-slate-800'}`}
          >
            {['C', 'F'].map(u => (
              <button
                key={u}
                onClick={() => setWeatherUnit(u)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  weatherUnit === u
                    ? 'bg-blue-600 text-white'
                    : light ? 'text-gray-500 hover:text-gray-700' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>💧 {current.humidity}%</p>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>💨 {current.windSpeed} km/h</p>
          <p className={`text-xs ${light ? 'text-gray-500' : 'text-slate-500'}`}>☀️ UV {current.uvIndex}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {daily.map((day) => (
          <div
            key={day.date}
            className={`rounded-xl p-2 text-center ${light ? 'bg-gray-50 border border-gray-100' : 'bg-slate-800/60'}`}
          >
            <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-500'}`}>{dayjs(day.date).format('ddd')}</p>
            <p className="text-lg my-1">{day.emoji}</p>
            <p className={`text-xs font-medium ${light ? 'text-gray-800' : 'text-slate-200'}`}>{fmt.temp(day.max, weatherUnit)}</p>
            <p className={`text-xs ${light ? 'text-gray-400' : 'text-slate-600'}`}>{fmt.temp(day.min, weatherUnit)}</p>
            {day.precip > 20 && (
              <p className="text-xs text-blue-500 mt-0.5">💧{day.precip}%</p>
            )}
          </div>
        ))}
      </div>

      <InsightPanel
        insight={insight}
        loading={insightLoading}
        error={insightError}
        onFetch={handleInsight}
        onRefresh={() => {
          if (weather) refresh({
            location: weatherLocation?.name,
            forecast: daily.map(d => ({ date: d.date, condition: d.label }))
          })
        }}
        label="Get Outfit Suggestions"
      />
    </div>
  )
}
