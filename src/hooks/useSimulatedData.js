import { useEffect, useRef } from 'react'
import { useStore } from '../store'

export function useFinanceTicker() {
  const tickTicker = useStore(s => s.tickTicker)
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(tickTicker, 10000)
    return () => clearInterval(intervalRef.current)
  }, [tickTicker])
}

export function useHealthTicker() {
  const tickSteps = useStore(s => s.tickSteps)
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(tickSteps, 30000)
    return () => clearInterval(intervalRef.current)
  }, [tickSteps])
}
