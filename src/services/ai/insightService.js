import { groqComplete } from './groqService'
import { PROMPTS } from './promptTemplates'

export async function getInsight(domain, data, onUpdate) {
  const cacheKey = `insight:${domain}`
  const cached = getCached(cacheKey)
  if (cached) {
    onUpdate(cached)
    return cached
  }

  const template = PROMPTS[domain]
  if (!template) throw new Error(`No prompt template for domain: ${domain}`)

  const { system, user } = template(data)
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ]

  const result = await groqComplete(messages, { max_tokens: 200, temperature: 0.7 })
  setCache(cacheKey, result)
  onUpdate(result)
  return result
}

function getCached(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const { text, ts } = JSON.parse(raw)
    if (Date.now() - ts > 60 * 60 * 1000) return null
    return text
  } catch {
    return null
  }
}

function setCache(key, text) {
  try {
    localStorage.setItem(key, JSON.stringify({ text, ts: Date.now() }))
  } catch {
  }
}

export function clearInsightCache(domain) {
  if (domain) {
    localStorage.removeItem(`insight:${domain}`)
  } else {
    ['finance', 'health', 'weather', 'news', 'calendar'].forEach(d =>
      localStorage.removeItem(`insight:${d}`)
    )
  }
}
