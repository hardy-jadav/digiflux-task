import { useEffect } from 'react'
import { useStore } from '../store'
import { WMO_CODES } from '../utils/constants'

const CACHE_DURATION = 30 * 60 * 1000

export function useWeather() {
  const {
    weather,
    weatherLoading,
    weatherError,
    weatherLastFetch,
    weatherLocation,
    setWeather,
    setWeatherLoading,
    setWeatherError,
    setWeatherLocation,
  } = useStore()

  const shouldFetch = !weather || !weatherLastFetch || Date.now() - weatherLastFetch > CACHE_DURATION

  useEffect(() => {
    if (!shouldFetch && weather) return
    fetchWeather()
  }, [])

  async function fetchWeather(locationOverride) {
    setWeatherLoading(true)
    try {
      let lat, lon, locationName

      if (locationOverride) {
        ;({ lat, lon, name: locationName } = locationOverride)
      } else if (weatherLocation) {
        ;({ lat, lon, name: locationName } = weatherLocation)
      } else {
        try {
          const pos = await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
          )
          lat = pos.coords.latitude
          lon = pos.coords.longitude
          locationName = 'Your Location'
        } catch {
          lat = 19.076
          lon = 72.8777
          locationName = 'Mumbai, IN'
        }
      }

      if (locationOverride || !weatherLocation) {
        setWeatherLocation({ lat, lon, name: locationName })
      }

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,uv_index,apparent_temperature&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,wind_speed_10m_max&forecast_days=6&timezone=auto`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Weather API error')
      const raw = await res.json()

      const current = {
        temp: raw.current.temperature_2m,
        feelsLike: raw.current.apparent_temperature,
        humidity: raw.current.relative_humidity_2m,
        windSpeed: raw.current.wind_speed_10m,
        uvIndex: raw.current.uv_index,
        code: raw.current.weather_code,
        ...WMO_CODES[raw.current.weather_code] ?? { label: 'Unknown', emoji: '🌡️' },
        locationName,
      }

      const daily = raw.daily.time.slice(1, 6).map((date, i) => ({
        date,
        max: raw.daily.temperature_2m_max[i + 1],
        min: raw.daily.temperature_2m_min[i + 1],
        code: raw.daily.weather_code[i + 1],
        precip: raw.daily.precipitation_probability_max[i + 1],
        wind: raw.daily.wind_speed_10m_max[i + 1],
        ...(WMO_CODES[raw.daily.weather_code[i + 1]] ?? { label: 'Unknown', emoji: '🌡️' }),
      }))

      setWeather({ current, daily })
    } catch (e) {
      setWeatherError(e.message)
    }
  }

  return { weather, weatherLoading, weatherError, refetch: fetchWeather }
}
