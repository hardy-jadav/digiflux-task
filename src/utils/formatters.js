import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

export const fmt = {
  currency: (val, decimals = 2) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val),

  number: (val, decimals = 0) =>
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val),

  percent: (val, decimals = 2) => {
    const sign = val >= 0 ? '+' : ''
    return `${sign}${val.toFixed(decimals)}%`
  },

  temp: (val, unit = 'C') => {
    if (unit === 'F') return `${Math.round(val * 9 / 5 + 32)}°F`
    return `${Math.round(val)}°C`
  },

  date: (d, format = 'MMM D') => dayjs(d).format(format),

  timeAgo: (d) => dayjs(d).fromNow(),

  duration: (hours) => {
    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)
    return `${h}h ${m}m`
  },
}

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

export const colorForChange = (val) =>
  val >= 0
    ? 'text-emerald-400'
    : 'text-red-400'

export const bgColorForChange = (val) =>
  val >= 0
    ? 'bg-emerald-500/10 text-emerald-400'
    : 'bg-red-500/10 text-red-400'
