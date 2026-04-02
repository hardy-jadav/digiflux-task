const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

function getKey() {
  return import.meta.env.VITE_GROQ_API_KEY || ''
}

export async function groqComplete(messages, options = {}) {
  const key = getKey()
  if (!key) throw new Error('VITE_GROQ_API_KEY is not set. Add it to your .env file.')

  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: options.model || MODEL,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 300,
      stream: false,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Groq API error ${res.status}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ''
}

export async function groqStream(messages, onChunk, options = {}) {
  const key = getKey()
  if (!key) throw new Error('VITE_GROQ_API_KEY is not set. Add it to your .env file.')

  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: options.model || MODEL,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 1024,
      stream: true,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Groq API error ${res.status}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

    for (const line of lines) {
      const json = line.replace('data: ', '').trim()
      if (json === '[DONE]') break
      try {
        const parsed = JSON.parse(json)
        const text = parsed.choices?.[0]?.delta?.content ?? ''
        if (text) {
          full += text
          onChunk(text)
        }
      } catch {
      }
    }
  }

  return full
}

export const isGroqConfigured = () => Boolean(getKey())
