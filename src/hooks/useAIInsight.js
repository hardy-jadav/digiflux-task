import { useState, useCallback } from 'react'
import { getInsight, clearInsightCache } from '../services/ai/insightService'
import { isGroqConfigured } from '../services/ai/groqService'

export function useAIInsight(domain) {
  const [insight, setInsight] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchInsight = useCallback(async (data) => {
    if (!isGroqConfigured()) {
      setError('Groq API key not configured. Add VITE_GROQ_API_KEY to your .env file.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await getInsight(domain, data, (text) => {
        setInsight(text)
        setLoading(false)
      })
    } catch (e) {
      setError(e.message)
      setLoading(false)
    }
  }, [domain])

  const refresh = useCallback(async (data) => {
    clearInsightCache(domain)
    setInsight(null)
    await fetchInsight(data)
  }, [domain, fetchInsight])

  return { insight, loading, error, fetchInsight, refresh }
}
